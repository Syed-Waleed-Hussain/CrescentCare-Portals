import { demoDate, employer, members, plan, policy } from '../../data/memberData'
import type { Claim, Member } from '../../data/memberTypes'
import type { PulseAlert } from '../../data/pulse'
import { claimMember, claimPolicyId, contractById } from '../../data/policies'

export const partner = { id: 'INS-HARBOR', name: 'Harbor Mutual', policyId: policy.id, employerId: employer.id, startsOn: policy.startsOn, endsOn: policy.endsOn, scope: 'Claims oversight and advisory review' }
export type CensusRow = { id:string; name:string; dob:string; relation:string; employeeId:string; planId:string; department:string }
export type Work = {
  id:string; kind:'Correction'|'Coverage'|'Enrollment'|'Renewal'|'Card'|'Message'|'Escalation'; subject:string; change?: MemberChange; rows:CensusRow[]; claimId?:string; partnerId?:string
  status:string; events:{actor:string; body:string; at:string; status:string}[]
}
export type MemberChange={memberId:string; name?:string; dob?:string; department?:string; contact?:string; status?:Member['status']; planId?:string}
export const roster=(added:Covered[])=>[...members.filter(m=>!added.some(a=>a.id===m.id)),...added]
export const householdOf=(added:Covered[])=>roster(added).filter(m=>m.id==='CC-M-1048'||('employeeId'in m?m.employeeId==='CC-M-1048':m.relation!=='Employee'))
export type Covered = Member & { employeeId:string; department:string; dob?:string; contact?:string }
export function validate(row:CensusRow, rows:CensusRow[], covered:Member[]) {
  if(!/^[A-Z][A-Z0-9-]{3,24}$/.test(row.id)||!row.name.trim()) return 'Enter a valid uppercase ID and name.'
  if([...members,...covered].some(m=>m.id===row.id)||rows.filter(m=>m.id===row.id).length>1) return 'Duplicate member ID.'
  const age=ageOf(row.dob)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(row.dob)||!Number.isFinite(Date.parse(row.dob))||new Date(row.dob).toISOString().slice(0,10)!==row.dob||age<0||age>100) return 'Enter a valid DOB in YYYY-MM-DD format.'
  if(row.planId!==plan.id) return 'Requires policy configuration/review. Select Essential.'
  if(row.relation==='Employee') return age<18||!row.department.trim()?'Employees must be adults with a department.':''
  if(!['Spouse','Child'].includes(row.relation)|| (row.relation==='Child'?age>=26:age<18)) return 'Review the demo relationship and age rules.'
  if(![...members,...covered,...rows].some(m=>m.id===row.employeeId&&m.relation==='Employee')) return 'Link this dependent to an employee ID.'
  return ''
}
export function ageOf(dob:string){
  return Number(demoDate.slice(0,4))-Number(dob.slice(0,4))-Number(dob.slice(5)>demoDate.slice(5))
}
export function scopedClaims(claims:Claim[], covered:Member[], partnerId=partner.id) {
  if(partnerId!==partner.id||demoDate<partner.startsOn||demoDate>partner.endsOn)return []
  const people = roster(covered as Covered[])
  return claims.filter(claim => {
    const contract = contractById(claimPolicyId(claim))
    return contract?.insurerId === partnerId && !!claimMember(claim, people)
  })
}
export function ledger(claims:Claim[]){
  return claims.reduce((total,c)=>{
    total.requested+=c.requested
    if(c.approved!==undefined && !['Returned', 'Cancelled', 'Rejected'].includes(c.status)){
      total.approved+=c.approved
      if(c.status==='Settled')total.settled+=c.approved
      else total.outstanding+=c.approved
    }
    return total
  },{requested:0,approved:0,settled:0,outstanding:0})
}
export function businessAlerts(role:'hr'|'insurance', work:Work[], claims:Claim[]=[]):PulseAlert[]{
  const relevant=work.filter(w=>role==='hr'?w.kind!=='Escalation':['Partner review','Acknowledged','Clarification answered'].includes(w.status)&&w.partnerId===partner.id)
  const alerts:PulseAlert[]=relevant.filter(w=>!['Approved','Rejected','Completed'].includes(w.status)).map(w=>({
    id:w.id+'-'+w.status+'-'+w.events.at(-1)?.at,role,title:w.subject,summary:w.status,reason:'The shared workflow currently records '+w.status.toLowerCase()+'.',severity:'attention',priority:'High',
    target:(role==='hr'?'enrollment':'escalations')+'/'+w.id,action:role==='hr'?'Open enrollment and requests':'Open escalation',source:{id:w.id,sourceId:w.id,at:w.events.at(-1)!.at}
  }))
  if(role==='insurance'){
    for(const claim of claims.filter(c=>c.missing)){
      const at=claim.missing!.requestedAt
      alerts.push({id:'partner-doc-'+claim.id+'-'+at,role,title:'Claim documentation outstanding',summary:claim.id,reason:'The assigned claim has an open document requirement.',severity:'attention',priority:'Medium',target:'claims/'+claim.id,action:'Inspect claim',source:{id:claim.id,sourceId:claim.id,at}})
    }
  }
  if((Date.parse(policy.endsOn)-Date.parse(demoDate))/86400000<=45)alerts.push({id:role+'-renewal-'+policy.endsOn,role,title:'Group policy renewal approaching',summary:policy.id,reason:'The demo policy ends within 45 days of the reporting date.',severity:'information',priority:'Medium',target:role==='hr'?'policies':'renewals',action:'Review policy renewal',source:{id:policy.id,sourceId:policy.id,at:demoDate}})
  return alerts
}

