import { demoDate, providerById } from '../../data/memberData'
import type { CareRequest, Claim, ClaimStatus, MemberRecords } from '../../data/memberTypes'
import type { PulseAlert } from '../../data/pulse'

export type Case = Claim | CareRequest
export const isClaim = (row: Case): row is Claim => 'requested' in row
export const dateOf = (row: Case) => isClaim(row) ? row.submittedAt : row.createdAt
export const pathOf = (row: Case) => (isClaim(row) ? 'claims/' : 'queue/') + row.id
export const open = (row: Case) => ['Submitted','Under Review','More Information Required'].includes(row.status)
export const overdue = (row: Case) => open(row) && Date.parse(demoDate + 'T23:59:59Z') - Date.parse(dateOf(row)) >= 3 * 86400000
export const prioritized = (a: Case,b: Case) => Number(overdue(b))-Number(overdue(a)) || Number(b.status === 'More Information Required')-Number(a.status === 'More Information Required') || dateOf(a).localeCompare(dateOf(b)) || a.id.localeCompare(b.id)
export function transitions(row: Case): ClaimStatus[] {
  switch (row.status) {
    case 'Submitted': return ['Under Review']
    case 'More Information Required': return isClaim(row) && row.missing ? [] : ['Under Review']
    case 'Under Review': return ['More Information Required','Approved','Rejected']
    case 'Approved': return isClaim(row) ? ['Payment Processing'] : []
    case 'Payment Processing': return ['Settled', 'Payment On Hold']
    case 'Payment On Hold': return ['Payment Being Redone']
    case 'Payment Being Redone': return ['Settled', 'Payment On Hold']
    case 'Returned': return ['Under Review', 'Cancelled']
    default: return []
  }
}
export type Audit = { id: string; record: string; actor: string; action: string; at: string; previous?: string; current?: string; reason?: string }
export function operationsAlerts({claims,requests}: Pick<MemberRecords,'claims'|'requests'>): PulseAlert[] {
  const rows: Case[] = [...requests.filter(r=>r.type !== 'reimbursement'),...claims]
  const pending = rows.filter(open).sort(prioritized)
  const alerts: PulseAlert[] = pending.map(row=>{
    const last=row.events.at(-1)!
    const missing=row.status==='More Information Required'
    return { id: ['ops',row.id,row.status,last.at].join('-'), role:'operations', severity:overdue(row)||missing?'attention':'information', priority:overdue(row)?'High':'Medium',
      title: missing ? 'Documentation outstanding' : overdue(row) ? 'Review window exceeded' : 'Ready for review',
      summary: row.id+' · '+row.status, reason:overdue(row)?'Open for at least three days at the demo reporting date.':'The current case status requires follow-up.',
      target:pathOf(row), action:'Review '+row.id, source:{id:row.id,sourceId:row.id,at:last.at} }
  })
  const providers = [...new Set(pending.map(row=>row.providerId).filter((id):id is string=>!!id))].sort()
  for(const id of providers){
    const cases=pending.filter(row=>row.providerId===id)
    if(cases.length<2)continue
    alerts.push({id:'ops-backlog-'+id+'-'+cases.map(r=>r.id).sort().join('-'),role:'operations',severity:'attention',priority:'Medium',title:'Facility backlog',summary:providerById(id)?.name+' · '+cases.length+' open cases',reason:'Two or more open cases reference this facility in the shared register.',target:'network/'+id,action:'Inspect facility workload',source:{id,sourceId:id,at:demoDate}})
  }
  const resolved=rows.filter(r=>!open(r)).sort((a,b)=>b.events.at(-1)!.at.localeCompare(a.events.at(-1)!.at))[0]
  if(resolved) alerts.push({id:'ops-result-'+resolved.id+'-'+resolved.status,role:'operations',severity:'positive',priority:'Low',title:'Recent decision recorded',summary:resolved.id+' · '+resolved.status,reason:'Latest completed review in the shared records.',target:pathOf(resolved),action:'View decision',source:{id:resolved.id,sourceId:resolved.id,at:resolved.events.at(-1)!.at}})
  return alerts
}

