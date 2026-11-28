import { PartnerBrief } from './PartnerBrief'
import { claimPolicyId } from '../../data/policies'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, InputField, SearchInput, Select } from '../../components/ui'
import { coverageActive, demoDate, employer, formatDate, money, plan, policy, providerById, providers } from '../../data/memberData'
import { getRole } from '../../data/roles'
import { useMyCare } from '../../stores/member'
import { useDemo } from '../../stores/demo'
import { MemberChangeForm } from './MemberChange'
import { Enrollment } from './Enrollment'
import { Review } from './Review'
import { WorkforceAnalytics, WorkforceReports } from './Reporting'
import { businessAlerts, ledger, partner, roster, scopedClaims, type Work } from './model'
import '../../design/operations.css'
import '../../design/business.css'

function Request({kind}:{kind:Work['kind']}){
  const start=useMyCare(s=>s.startWork)
  const [subject,setSubject]=useState(''),[message,setMessage]=useState('')
  return <form className="ops-panel" onSubmit={e=>{e.preventDefault();const error=start(kind,subject);setMessage(error||'Draft saved. Open Enrollment to submit for TPA review.');if(!error)setSubject('')}}><h2>Draft {kind.toLowerCase()} request</h2><InputField label="Request subject" value={subject} onChange={e=>setSubject(e.target.value)}/><Button type="submit">Save request</Button><p role="status">{message}</p></form>
}

export default function Business({role,section,record}:{role:'hr'|'insurance';section?:string;record?:string}){
  const state=useMyCare(),dispositions=useDemo(s=>s.dispositions)
  const [query,setQuery]=useState(''),[filter,setFilter]=useState(''),[assignment,setAssignment]=useState(partner.id)
  const [coverage,setCoverage]=useState(''),[planFilter,setPlanFilter]=useState('')
  const hr=role==='hr',base='/portal/'+role,all=roster(state.covered)
  const employees=all.filter(m=>m.relation==='Employee')
  const claims=scopedClaims(state.claims,state.covered,assignment)
  const visibleClaims=claims.filter(c=>c.id.toLowerCase().includes(query.toLowerCase())&&(!filter||c.status===filter))
  const selected=claims.find(c=>c.id===record)
  const totals=ledger(claims)
  const statusCounts=[...new Set(claims.map(c=>c.status))].map(s=>[s,claims.filter(c=>c.status===s).length] as const)
  const name=hr?'CrescentCare Workforce':'CrescentCare Partner Intelligence'
  const title=getRole(role)?.sections.find(s=>s.id===section)?.name
  const alerts=businessAlerts(role,state.work,claims).filter(a=>!dispositions[a.id]).slice(0,3)
  const policyCard=<section className="ops-panel business-policy"><h2>{employer.name}</h2><p>{policy.id} · {plan.name} · {all.filter(m=>coverageActive(m)).length} covered lives</p><p>{formatDate(policy.startsOn)} through {formatDate(policy.endsOn)}</p>{!hr&&<Badge tone="info">Configured assignment · {partner.id}</Badge>}</section>
  const benefits=<section className="ops-panel"><h2>{plan.name} benefit schedule</h2>{plan.benefits.map(b=><p key={b.id}>{b.name} · {money(b.amount)} {b.unit}</p>)}</section>
  const finance=<section className="ops-panel"><h2>Claims ledger</h2><div className="ops-stats">{Object.entries(totals).map(([label,value])=><div key={label}><small>{label}</small><strong>{money(value)}</strong></div>)}</div><p>Outstanding is approved value awaiting simulated settlement.</p><p>Loss ratio · Not available in current demo. It requires incurred claims and earned premium.</p></section>
  const chart=<section className="ops-panel business-distribution"><h2>Claims by status</h2><p>Case count · all recorded dates · assigned shared claims</p>{statusCounts.map(([status,n])=><div className="ops-bar" key={status}><span>{status}<b>{n}</b></span><meter aria-label={status} max={claims.length} value={n}/></div>)}{!claims.length&&<p>No assigned claims.</p>}</section>
  const profile=all.find(m=>m.id===record)
  const rosterPanel=<section className="ops-panel"><SearchInput label="Search employees" value={query} onChange={e=>setQuery(e.target.value)}/><Select label="Department" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All departments</option>{[...new Set(['Studio',...state.covered.map(m=>m.department).filter(Boolean)])].map(d=><option key={d}>{d}</option>)}</Select><div className="ops-filters"><Select label="Coverage status" value={coverage} onChange={e=>setCoverage(e.target.value)}><option value="">All coverage statuses</option><option>Active</option><option>Inactive</option></Select><Select label="Plan" value={planFilter} onChange={e=>setPlanFilter(e.target.value)}><option value="">All plans</option><option value={plan.id}>{plan.name}</option></Select></div><div className="ops-list">{employees.filter(m=>(m.name+' '+m.id).toLowerCase().includes(query.toLowerCase())&&(!filter||('department'in m?m.department:'Studio')===filter)&&(!coverage||(coverageActive(m)?'Active':'Inactive')===coverage)&&(!planFilter||m.planId===planFilter)).map(m=><Link key={m.id} to={base+'/employees/'+m.id}><strong>{m.name}</strong><span>{m.id} · {plan.name} · {m.status} · {all.filter(d=>'employeeId'in d&&d.employeeId===m.id).length} dependents</span></Link>)}</div><Link className="button button--secondary" to={base+'/enrollment?employee=new'}>Add employee or dependent</Link></section>
  let content
  if(!section)content=<><header className="ops-hero business-hero"><div><small>{name}</small><h1>{hr?'Welcome, Northstar benefits team.':'Your portfolio at a glance.'}</h1><p>{hr?'Better benefits. Happier teams.':'Clarity across your portfolio.'}</p></div></header><div className="business-home-layout">{policyCard}<section className="ops-panel"><h2>{hr?'Workforce coverage':'Portfolio oversight'}</h2>{hr?<p>{employees.length} employees · {all.length-employees.length} dependents · {state.work.filter(w=>w.kind==='Enrollment'&&!['Approved','Rejected'].includes(w.status)).length} pending enrollments</p>:<p>{claims.length} claims · {state.work.filter(w=>w.partnerId===partner.id&&w.status!=='Completed').length} open escalations</p>}<Link to={base+(hr?'/employees':'/claims')}>{hr?'Open employee directory':'Open claims register'}</Link></section><section className="ops-panel business-actions"><h2>Recommended actions</h2>{alerts.map(a=><Link className="ops-recommend" key={a.id} to={base+'/'+a.target}><strong>{a.title}</strong><small>{a.reason}</small></Link>)}{!alerts.length&&<p>All Clear</p>}<Link to={base+'/pulse'}>Open Pulse</Link></section>{hr?benefits:chart}</div></>
  else switch(section){
    case 'employees':content=record?(profile?<><section className="ops-panel"><h2>{profile.name}</h2><p>{profile.id} · {plan.name} · {profile.status}</p>{all.filter(m=>('employeeId'in m&&m.employeeId===profile.id)).map(m=><p key={m.id}><Link to={base+'/employees/'+m.id}>{m.name}</Link> · {m.relation}</p>)}</section><MemberChangeForm key={profile.id} member={profile}/>{profile.relation==='Employee'&&<Enrollment employee={profile.id}/>}</>:<p>Employee unavailable.</p>):rosterPanel;break
    case 'enrollment':content=record?<Review role={role} record={record}/>:<><Enrollment/><section className="ops-panel"><h2>Request history</h2><Review role={role}/></section></>;break
    case 'census':content=<Enrollment importing/>;break
    case 'families':case 'cards':content=<><section className="ops-panel"><h2>Covered households</h2>{all.map(m=><p key={m.id}>{m.name} · {m.relation} · {plan.name} · {m.status}</p>)}</section>{section==='cards'&&<Request kind="Card"/>}</>;break
    case 'benefits':content=benefits;break
    case 'communications':content=<>{hr&&<Request kind="Message"/>}<section className="ops-panel"><h2>Shared conversation history</h2><Review role={role} kind={hr?'Message':'Escalation'}/></section></>;break
    case 'policies':case 'renewals':content=<>{policyCard}{hr?<Request kind="Renewal"/>:null}</>;break
    case 'analytics':content=<>{policyCard}<section className="ops-panel"><h2>Enrollment distribution</h2><p>Covered lives · {formatDate(demoDate)} · shared roster</p>{['Employee','Spouse','Child'].map(r=><p key={r}>{r} · {all.filter(m=>m.relation===r).length}</p>)}<p>Individual claims details are restricted.</p></section><WorkforceAnalytics claims={claims} roster={all} authorizationCount={state.requests.filter(request => request.type !== 'reimbursement' && all.some(member => member.id === request.memberId)).length}/></>;break
    case 'portfolio':case 'accounts':content=<><Select label="Assignment" value={assignment} onChange={e=>setAssignment(e.target.value)}><option value={partner.id}>{partner.name}</option><option value="unconfigured">Unconfigured relationships</option></Select>{assignment===partner.id?<>{policyCard}{chart}<Link to={base+'/policies'}>Inspect policies</Link></>:<section className="ops-panel">No policies assigned to this relationship.</section>}</>;break
    case 'claims':content=record?(selected?<section className="ops-panel"><h2>{selected.id}</h2><p>{claimPolicyId(selected)} · {selected.status} · {money(selected.requested)}</p><p>{selected.missing?'Documents outstanding':'No open document request'}</p><p>Current version {selected.version ?? 1}</p>
      {selected.requirement && <p>Written requirement · {selected.requirement}</p>}
      {selected.priorVersions?.map(version => <details key={version.version}><summary>Version {version.version} · {version.status}</summary><p>{money(version.requested)} requested · {version.requirement ?? 'No written requirement'}</p></details>)}
      {selected.payment && <p>Payment {selected.payment.reference} · {formatDate(selected.payment.recordedAt)}</p>}{selected.events.map(e=><div key={e.id} className="ops-event">{e.label} · {formatDate(e.at)}</div>)}</section>:<p>Claim unavailable for this assignment.</p>):<section className="ops-panel"><SearchInput label="Search claims" value={query} onChange={e=>setQuery(e.target.value)}/><Select label="Claim status" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All statuses</option>{statusCounts.map(([s])=><option key={s}>{s}</option>)}</Select><div className="ops-list">{visibleClaims.map(c=><Link key={c.id} to={base+'/claims/'+c.id}>{c.id}<span>{c.status} · {money(c.requested)}</span></Link>)}</div>{!visibleClaims.length&&<p>No matching assigned claims.</p>}</section>;break
    case 'escalations':case 'activity':content=<section className="ops-panel"><Review role={role} record={record}/></section>;break
    case 'finance':content=<>{finance}{chart}</>;break
    case 'network':content=<section className="ops-panel"><h2>Facility distribution</h2>{providers.filter(p=>claims.some(c=>c.providerId===p.id)).map(p=><p key={p.id}>{providerById(p.id)?.name} · {p.type} · {p.inNetwork?'In network':'Outside network'} · {claims.filter(c=>c.providerId===p.id).length} claims</p>)}</section>;break
    case 'reports':content=hr?<WorkforceReports claims={claims} roster={all}/>:<section className="ops-panel"><h2>{hr?'Group policy summary':'Portfolio financial export'}</h2><a download="crescentcare-demo-report.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(hr?'policy,covered lives\n'+policy.id+','+all.length:'metric,PKR\n'+Object.entries(totals).map(e=>e.join(',')).join('\n'))}>Download CSV</a></section>;break
    default:content=<section className="ops-panel"><h2>Workspace preferences</h2><label><input type="checkbox" checked={state.compactQueue} onChange={e=>state.setCompact(e.target.checked)}/> Compact case rows</label><p>{hr?'Organization scope · '+employer.name:'Demo scope · '+partner.scope}</p></section>
  }
  return <div className={'ops business business-'+role+(state.compactQueue?' ops-compact':'')}>{section&&<header className="workspace-title"><p>{name}</p><h1>{title}</h1></header>}{content}{!hr && section && !record && assignment === partner.id && <PartnerBrief section={section} claims={claims} work={state.work}/>}</div>
}

