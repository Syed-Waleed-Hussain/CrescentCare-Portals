import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button } from '../components/ui'
import { getRole, routes, type RoleId } from '../data/roles'
import { useDemo } from '../stores/demo'
import { useMyCare } from '../stores/member'
import { householdOf } from '../features/business/model'
import { PublicHeader } from './Entry'
import '../design/operations.css'
import '../design/experience.css'

const scenarios=[
  ['family','Employee & family coverage','From an enrollment request to a card in MyCare.'],
  ['care','Cashless care journey','Follow a planned admission across member, facility and operations.'],
  ['claim','Claim & settlement','Follow an invoice through the shared financial ledger.'],
  ['escalation','Insurer escalation','Trace an advisory review without transferring claim authority.'],
] as const
type Scenario=typeof scenarios[number][0]
type Step={role:RoleId; path:string; title:string; result:string; done:boolean; reference?:string}
const storageKey='crescent-experience'
function readRun():{id:Scenario;at:string;visited?:number[]}|null{
  try{return JSON.parse(sessionStorage.getItem(storageKey)??'null')}catch{return null}
}
export default function Experience(){
  const [run,setRun]=useState(readRun)
  const [manual,setManual]=useState<number|null>(null)
  const navigate=useNavigate()
  const role=useDemo(s=>s.activeRole)
  const enter=useDemo(s=>s.enter)
  const state=useMyCare()
  const enrollment=state.work.find(w=>w.kind==='Enrollment'&&w.events[0].at>=(run?.at??'')&&w.rows.some(r=>r.employeeId==='CC-M-1048'))
  const approvedMember=enrollment?.rows.find(r=>r.employeeId==='CC-M-1048')
  const care=state.requests.find(r=>r.createdAt>=(run?.at??'')&&r.providerId==='willow-hospital'&&r.type==='hospital')
  const claim=state.claims.find(c=>householdOf(state.covered).some(m=>m.id===c.memberId)&&c.submittedAt>=(run?.at??'')&&c.providerId==='willow-hospital')
  const escalation=state.work.find(w=>w.kind==='Escalation'&&w.claimId==='CLM-26002'&&w.events[0].at>=(run?.at??''))
  const steps:Record<Scenario,Step[]>={
    family:[
      {role:'hr',path:enrollment?'enrollment/'+enrollment.id:'employees/CC-M-1048',title:'Request a dependent addition',result:'Enter an unused synthetic ID and a valid child DOB, then preview, save and submit in Enrollment Center.',done:!!enrollment&&enrollment.status!=='Draft',reference:enrollment?.id},
      {role:'operations',path:'enrollment/'+(enrollment?.id??''),title:'Review the enrollment request',result:'Start review and approve the validated synthetic enrollment.',done:enrollment?.status==='Approved',reference:enrollment?.id},
      {role:'member',path:'card?member='+(approvedMember?.id??''),title:'Show the new digital card',result:'The approved dependent appears in the household wallet.',done:!!approvedMember&&state.covered.some(m=>m.id===approvedMember.id),reference:approvedMember?.id},
    ],
    care:[
      {role:'member',path:'need-care',title:'Submit a planned hospital request',result:'Choose a household member and Willow Quay Hospital, then submit the request.',done:!!care,reference:care?.id},
      {role:'provider',path:'authorizations/'+(care?.id??''),title:'Inspect the assigned authorization',result:'Willow Quay can open the same care reference from its facility queue.',done:!!care,reference:care?.id},
      {role:'operations',path:'queue/'+(care?.id??''),title:'Record an authorization decision',result:'Start review and approve or reject through the existing controls.',done:!!care&&['Approved','Rejected'].includes(care.status),reference:care?.id},
      {role:'member',path:'requests/'+(care?.id??''),title:'Show the member timeline',result:'MyCare shows the decision on the original care request.',done:!!care&&['Approved','Rejected'].includes(care.status),reference:care?.id},
    ],
    claim:[
      {role:'provider',path:'claims',title:'Submit a synthetic invoice',result:'Use Willow Quay Hospital and submit an itemized demo claim for Ahmed Khan or his household.',done:!!claim,reference:claim?.id},
      {role:'operations',path:'claims/'+(claim?.id??''),title:'Review and settle the demo claim',result:'Review, validate the approved amount and record simulated settlement.',done:claim?.status==='Settled',reference:claim?.id},
      {role:'provider',path:'claims/'+(claim?.id??''),title:'Inspect Provider settlement',result:'The facility case reads Settled.',done:claim?.status==='Settled',reference:claim?.id},
      {role:'member',path:'claims/'+(claim?.id??''),title:'Inspect MyCare timeline',result:'The same claim reference shows the simulated settlement.',done:claim?.status==='Settled',reference:claim?.id},
      {role:'insurance',path:'finance',title:'Inspect assigned portfolio totals',result:'The settled amount contributes to the shared portfolio ledger.',done:claim?.status==='Settled',reference:claim?.id},
    ],
    escalation:[
      {role:'operations',path:'claims/CLM-26002',title:'Flag a claim for advisory review',result:'Escalate the existing diagnostics claim to Harbor Mutual.',done:!!escalation,reference:'CLM-26002'},
      {role:'insurance',path:'escalations/'+(escalation?.id??''),title:'Ask for clarification',result:'Submit a written clarification request.',done:!!escalation?.events.some(e=>e.status==='Clarification requested'),reference:escalation?.id},
      {role:'operations',path:'enrollment/'+(escalation?.id??''),title:'Respond from TPA',result:'Send a written clarification response.',done:!!escalation?.events.some(e=>e.status==='Clarification answered'),reference:escalation?.id},
      {role:'insurance',path:'escalations/'+(escalation?.id??''),title:'Record the advisory outcome',result:'Record a written recommendation.',done:escalation?.status==='Completed',reference:escalation?.id},
      {role:'operations',path:'claims/CLM-26002',title:'Return to the original claim',result:'The partner outcome appears beside TPA-controlled claim actions.',done:escalation?.status==='Completed',reference:'CLM-26002'},
    ],
  }
  const observation:Record<Scenario,number[]>={family:[2],care:[1,3],claim:[2,3,4],escalation:[4]}
  const path=run?steps[run.id].map((step,index)=>({...step,done:step.done&&(!observation[run.id].includes(index)||!!run.visited?.includes(index))})):[]
  const first=path.findIndex(step=>!step.done)
  const index=manual??(first<0?Math.max(0,path.length-1):first)
  const current=path[index]
  function start(id:Scenario){
    const existing=readRun()
    const next=existing?.id===id?existing:{id,at:new Date().toISOString()}
    sessionStorage.setItem(storageKey,JSON.stringify(next));setRun(next);setManual(null)
  }
  return <><PublicHeader/><main id="main-content" className="site-wrap ops experience">
    <header className="ops-hero"><div><small>CRESCENTCARE EXPERIENCE · DEMO</small><h1>Experience one connected healthcare journey.</h1><p>Choose a scenario and follow real updates across the five workspaces.</p></div></header>
    <div className="experience-scenarios">{scenarios.map(([id,title,description])=><Button key={id} variant={run?.id===id?'primary':'secondary'} aria-pressed={run?.id===id} onClick={()=>start(id)}><strong>{title}</strong><small>{description}</small></Button>)}</div>
    {current&&<div className="ops-columns"><section className="ops-panel"><h2>Scenario progress</h2><progress aria-label="Scenario progress" max={path.length} value={path.filter(s=>s.done).length}/><ol>{path.map((step,i)=><li key={step.title}><Button variant={i===index?'primary':'ghost'} disabled={i>0&&!path[i-1].done} onClick={()=>setManual(i)}>{step.title}</Button> {step.done&&<Badge tone="success">Verified</Badge>}</li>)}</ol></section><section className="ops-panel"><Badge tone="info">{getRole(current.role)?.name}</Badge><h2>{current.title}</h2><p>{current.result}</p><p>{current.reference?'Reference · '+current.reference:'Reference appears after submission.'}</p><div className="ops-actions"><Button onClick={()=>{if(run&&observation[run.id].includes(index)){sessionStorage.setItem(storageKey,JSON.stringify({...run,visited:[...new Set([...(run.visited??[]),index])]}))}if(current.role==='provider')state.setActiveFacility('willow-hospital');enter(current.role);navigate(routes.portal(current.role,current.path))}}>Open guided step</Button><Button variant="secondary" onClick={()=>setManual(0)}>Restart walkthrough</Button></div><p>Restart returns to the first step and keeps existing case history.</p></section></div>}
    <Link onClick={()=>sessionStorage.removeItem(storageKey)} to={role?routes.portal(role):'/'}>Exit to {role?getRole(role)?.name:'portal selection'}</Link>
  </main></>
}

