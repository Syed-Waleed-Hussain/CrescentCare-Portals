import { facilityEntitlement } from '../../data/entitlements'
import { partner, roster } from '../business/model'
import { Review } from '../business/Review'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, CalendarDays, Layers3, Radio } from 'lucide-react'
import { Badge, Button, InputField, SearchInput, Select } from '../../components/ui'
import { coverageActive, demoDate, employer, formatDate, formatTime, memberById, members, money, plan, policy, primary, providerById, providers } from '../../data/memberData'
import { getRole } from '../../data/roles'
import { useMyCare } from '../../stores/member'
import { useDemo } from '../../stores/demo'
import { CaseDetail, CaseList, Desk, Filter, ops } from './Workbench'
import { pathOf, isClaim, open, operationsAlerts, overdue, prioritized } from './model'
import '../../design/operations.css'

function useCases(){const {claims,requests}=useMyCare();return [...claims,...requests.filter(r=>r.type!=='reimbursement')].sort(prioritized)}
function ActivityLog({limit}:{limit?:number}){
  const {audit,requests,claims,tickets}=useMyCare()
  const events=[...audit,...[...requests,...claims].flatMap(r=>r.events.filter(e=>!audit.some(a=>a.id===e.id)).map((e,i)=>({id:r.id+e.id,record:r.id,actor:e.id.startsWith('receipt')?'Member':e.note.includes('Created in this browser')?'Member':'Demo record',action:e.label,at:e.at,reason:e.note,previous:i?r.events[i-1].label:'',current:e.label}))),...tickets.map(t=>({id:t.id,record:t.id,actor:t.providerId?'Provider':'Member',action:'Support request created',at:t.createdAt,reason:t.subject,previous:'',current:'Submitted for review'}))].sort((a,b)=>b.at.localeCompare(a.at))
  return <div>{events.slice(0,limit).map(e=><div className="ops-event" key={e.id}><small>{formatTime(e.at)} · {e.actor}</small><strong>{e.action} · {e.record}</strong>{!limit&&<p>{e.previous&&e.previous+' → '}{e.current} {e.reason&&' · '+e.reason}</p>}</div>)}</div>
}
function WorkspaceSearch(){
  const rows=useCases(),[query,setQuery]=useState('')
  const catalog=[
    ...rows.map(r=>({name:r.id+' · '+memberById(r.memberId)?.name,path:pathOf(r)})),
    ...members.map(m=>({name:m.name+' · '+m.id,path:'members/'+m.id})),
    ...providers.map(p=>({name:p.name,path:'network/'+p.id})),
    ...getRole('operations')!.sections.map(s=>({name:s.name,path:s.id}))
  ]
  const matches=catalog.filter(r=>r.name.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="ops-panel"><SearchInput label="Search operations workspace" placeholder="Find a case, member, facility or workspace" value={query} onChange={e=>setQuery(e.target.value)}/>{query.trim()&&<div>{matches.slice(0,10).map(r=><Link className="ops-line" key={r.path} to={ops(r.path)}>{r.name}</Link>)}{!matches.length&&<p>No matching records.</p>}</div>}</section>
}
function Home(){
  const state=useMyCare(), rows=useCases(), backlog=rows.filter(open), dispositions=useDemo(s=>s.dispositions)
  const previous=useDemo(s=>s.previousOperationsEntry)
  const changed=previous?rows.filter(r=>r.events.some(e=>e.at>previous)).length:0
  const alerts=operationsAlerts(state).filter(a=>!dispositions[a.id]).slice(0,3)
  const activeProviders=providers.map(p=>({...p,count:backlog.filter(r=>r.providerId===p.id).length})).filter(p=>p.count).sort((a,b)=>b.count-a.count)
  return <><header className="ops-hero"><div><small><Radio size={16}/> OPERATIONS COMMAND CENTER</small><h1>Good morning, Operations Team.</h1><p>{backlog.length} cases await follow-up across {activeProviders.length} facilities.</p>{previous&&<p>{changed} cases updated since your previous operations session.</p>}</div><span><CalendarDays size={18}/> {formatDate(demoDate)}</span></header>
    <div className="ops-stats">{[['Active cases',backlog.length],['Pending authorizations',state.requests.filter(r=>r.type!=='reimbursement'&&open(r)).length],['Claims under review',state.claims.filter(r=>r.status==='Under Review').length],['Information required',rows.filter(r=>r.status==='More Information Required').length],['Overdue',rows.filter(overdue).length],['Recorded decisions',rows.filter(r=>!open(r)).length]].map(([label,n])=><div key={label}><small>{label}</small><strong>{n}</strong></div>)}</div>
    <div className="ops-columns"><section className="ops-panel ops-brief"><div className="ops-caption"><Activity size={18}/> OPERATIONS PULSE</div><h2>Recommended actions</h2>{alerts.map(a=><Link key={a.id} className="ops-recommend" to={ops(a.target)}><span><Badge tone={a.priority==='High'?'warning':'info'}>{a.priority}</Badge> {a.title}</span><small>{a.summary}</small></Link>)}{!alerts.length&&<p>All current recommendations have been reviewed.</p>}<Link to={ops('pulse')}>Open full briefing</Link></section><section className="ops-panel"><div className="ops-caption"><Layers3 size={18}/> NETWORK</div><h2>Provider workload</h2>{activeProviders.map(p=><Link className="ops-line" key={p.id} to={ops('network/'+p.id)}>{p.name}<Badge>{p.count} open</Badge></Link>)}{!activeProviders.length&&<p>No open provider cases.</p>}</section></div>
    <WorkspaceSearch/><section className="ops-panel"><h2>Priority work queue</h2><p>Three-day review window · outstanding information first within each SLA group</p><CaseList rows={backlog.slice(0,6)}/></section><div className="ops-columns"><section className="ops-panel"><h2>Latest activity</h2><ActivityLog limit={4}/></section><section className="ops-panel"><h2>Quick actions</h2>{[['queue','Review authorizations'],['claims','Open claims'],['members','Find a member'],['inbox','Open support messages']].map(([path,name])=><Link className="ops-line" key={path} to={ops(path)}>{name}</Link>)}</section></div></>
}
function Registry({network,record}:{network:boolean;record?:string}){
  const rows=useCases(),[query,setQuery]=useState(''),[filter,choose]=useState(''),[status,setStatus]=useState(''),[client,setClient]=useState('')
  const added=useMyCare(s=>s.covered)
  const registry=roster(added)
  const p=providerById(record),m=registry.find(member=>member.id===record)
  if(record)return <section className="ops-panel"><Link to={ops(network?'network':'members')}>Back to directory</Link>{network&&p?<><h2>{p.name}</h2><p>{p.type} · {p.city} · {p.inNetwork?'In network':'Outside network'}</p><p>{p.specialties.join(' · ')}</p><p>{p.area} · {p.contact}</p><p>{facilityEntitlement(p.id,policy.id)?.status??'Facility relationship unconfigured'}. Contract terms unavailable. {rows.filter(r=>r.providerId===p.id&&open(r)).length} open cases.</p></>:!network&&m?<><h2>{m.name}</h2><p>{m.id} · {m.relation} · {primary.name} household</p><h3>{coverageActive(m)?'Eligible':'Blocked'} · {plan.name}</h3><p>{m.status} enrollment with {employer.name}. Policy {policy.id} covers {formatDate(policy.startsOn)} through {formatDate(policy.endsOn)}. Assessed against the synthetic register on {formatDate(demoDate)}.</p>{plan.benefits.map(b=><p key={b.id}>{b.name} · {money(b.amount)} {b.unit}</p>)}</>:<p>Record unavailable.</p>}<h3>Linked cases</h3><CaseList rows={rows.filter(r=>network?r.providerId===record:r.memberId===record)}/></section>
  const entries=network?providers.filter(p=>(!filter||p.type===filter)&&(!status||String(p.inNetwork)===status)).map(p=>({id:p.id,name:p.name,detail:p.type+' · '+p.city})):registry.filter(m=>(!filter||m.policyId===filter)&&(!status||m.status===status)&&(!client||client===policy.employerId)).map(m=>({id:m.id,name:m.name,detail:m.relation+' · '+plan.name}))
  const visible=entries.filter(e=>(e.name+' '+e.id).toLowerCase().includes(query.toLowerCase()))
  return <section className="ops-panel"><SearchInput label="Directory search" placeholder={network?'Facility name or ID':'Member name or ID'} value={query} onChange={e=>setQuery(e.target.value)}/><div className="ops-filters"><Filter label={network?'Facility types':'Policies'} value={filter} onChange={choose} choices={network?['Hospital','Clinic','Lab'].map(t=>[t,t]):[[policy.id,policy.id]]}/><Filter label="Statuses" value={status} onChange={setStatus} choices={network?[['true','In network'],['false','Outside network']]:[['Active','Active'],['Inactive','Inactive']]}/>{!network&&<Filter label="Clients" value={client} onChange={setClient} choices={[[employer.id,employer.name]]}/>}</div>{visible.map(e=><Link className="ops-line" key={e.id} to={ops((network?'network/':'members/')+e.id)}><span><strong>{e.name}</strong><small>{e.id}</small></span>{e.detail}</Link>)}{!visible.length&&<p>No matching records.</p>}</section>
}
function Inbox(){
  const adminCount=useMyCare(s=>s.work.filter(w=>w.kind!=='Escalation'&&w.status!=='Draft').length)
  const {tickets,communicate,audit}=useMyCare(),[q,setQ]=useState(''),[group,setGroup]=useState('Member'),[selected,select]=useState(''),[body,setBody]=useState(''),[message,notify]=useState('')
  const visible=tickets.filter(t=>((group==='Member'&&!t.providerId)||(group==='Provider'&&!!t.providerId))&&(t.subject+' '+t.id+' '+t.status).toLowerCase().includes(q.toLowerCase()))
  const businessThreads = useMyCare(s => s.work).filter(row => row.status !== 'Draft' &&
    (group === 'Corporate Client' ? row.kind === 'Message' && !row.partnerId : group === 'Insurance Partner' && row.kind === 'Escalation' && row.partnerId === partner.id) &&
    (row.subject + ' ' + row.id).toLowerCase().includes(q.toLowerCase()))
  const ticket=visible.find(t=>t.id===selected)??visible[0]
  function act(action:Parameters<typeof communicate>[1]){if(ticket&&communicate(ticket.id,action,body)){setBody('');notify('Demo conversation updated.')}else notify('Enter a message to continue.')}
  return <><section className="ops-panel"><Link to={ops('enrollment')}>Administrative reviews · {adminCount} submitted HR requests</Link></section><div className="ops-columns"><section className="ops-panel"><Select label="Correspondent" value={group} onChange={e=>{setGroup(e.target.value);setBody('')}}>{['Member','Provider','Corporate Client','Insurance Partner'].map(g=><option key={g}>{g}</option>)}</Select><SearchInput label="Search conversations" value={q} onChange={e=>{setQ(e.target.value);setBody('')}}/>{visible.map(t=><Button key={t.id} variant="secondary" onClick={()=>{select(t.id);setBody('')}}>{t.id} · {t.subject}</Button>)}{businessThreads.map(row => <Link className="ops-line" key={row.id} to={ops('enrollment/'+row.id)}>{row.subject}<Badge>{row.status}</Badge></Link>)}{!visible.length&&!businessThreads.length&&<p>No matching {group.toLowerCase()} conversations.</p>}</section><section className="ops-panel">{ticket?<><Badge>{ticket.status}</Badge><h2>{ticket.subject}</h2><p>{ticket.id} · {memberById(ticket.memberId)?.name}</p>{ticket.claimId&&<Link to={ops('claims/'+ticket.claimId)}>Open {ticket.claimId}</Link>}{audit.filter(a=>a.record===ticket.id).slice().reverse().map(a=><p key={a.id}><strong>{a.action}</strong> · {a.reason} · {formatTime(a.at)}</p>)}{ticket.status!=='Resolved'&&<InputField label="Message or internal note" value={body} onChange={e=>setBody(e.target.value)}/>}<div className="ops-actions">{(ticket.status==='Resolved'?['Reopen'] as const:['Reply','Internal note','Resolve'] as const).map(a=><Button variant="secondary" key={a} onClick={()=>act(a)}>{a}</Button>)}</div><p role="status">{message}</p></>:<><h2>Conversation detail</h2><p>Select a conversation to review its messages and case history.</p></>}</section></div></>
}
function Reports(){
  const rows=useCases()
  return <div className="ops-columns">{['Cases by status','Claims by provider'].map((title,i)=>{
    const counts=new Map<string,number>();for(const row of rows.filter(r=>!i||isClaim(r))){const key=i?row.providerId??'unassigned':row.status;counts.set(key,(counts.get(key)??0)+1)}
    return <section className="ops-panel" key={title}><h2>{title}</h2><p>Case count · all recorded dates · shared demo register</p>{[...counts].map(([key,n])=><div className="ops-bar" key={key}><span>{i?providerById(key)?.name??'Unassigned':key} <b>{n}</b></span><meter min={0} max={Math.max(...counts.values())} value={n} aria-label={key}/>{i?<Link to={ops('claims?provider='+key)}>View claims</Link>:<span><Link to={ops('claims?status='+encodeURIComponent(key))}>Claims</Link> · <Link to={ops('queue?status='+encodeURIComponent(key))}>Authorizations</Link></span>}</div>)}{!counts.size&&<p>No recorded cases.</p>}</section>})}</div>
}
export default function Operations({section,record}:{section?:string;record?:string}){
  const state=useMyCare(),rows=useCases()
  const def=getRole('operations')!.sections.find(s=>s.id===section)
  const item=rows.find(r=>r.id===record&&(section==='claims'?isClaim(r):!isClaim(r)))
  let screen
  switch(section){
    case 'claims': case 'queue': case 'finance': screen=record?(item?<CaseDetail row={item}/>:<p>Case unavailable.</p>):<Desk kind={section}/>;break
    case 'members':case 'network':screen=<Registry network={section==='network'} record={record}/>;break
    case 'inbox':screen=<Inbox/>;break
    case 'enrollment':screen=<section className="ops-panel"><Review role="operations" record={record}/></section>;break
    case 'reports':screen=<Reports/>;break
    case 'audit':screen=<section className="ops-panel"><h2>Recorded activity</h2><p>Browser-local demo events and sample history.</p><ActivityLog/></section>;break
    case 'settings':screen=<section className="ops-panel"><h2>Queue appearance</h2><label><input type="checkbox" checked={state.compactQueue} onChange={e=>state.setCompact(e.target.checked)}/> Compact case rows</label><h3>Demo reviewer permissions</h3><p>Review cases, request information and record simulated decisions in this browser. The role selector provides access to synthetic workspaces.</p></section>;break
    case 'clients':screen=<section className="ops-panel"><h2>{employer.name}</h2><p>{roster(state.covered).length} enrolled lives · {roster(state.covered).filter(m=>coverageActive(m)).length} active · {policy.id} · {plan.name}</p><p>{state.claims.length} claims · {rows.filter(open).length} open cases · {state.tickets.filter(t=>t.status!=='Resolved').length} open conversations</p>{roster(state.covered).map(m=><Link className="ops-line" key={m.id} to={ops('members/'+m.id)}>{m.name}<Badge>{m.relation}</Badge></Link>)}</section>;break
    case 'partners':screen=<section className="ops-panel"><Badge tone="info">Demo assignment</Badge><h2>Configured synthetic portfolio</h2><p>{partner.name} has advisory review scope for {partner.policyId}.</p><Link to={ops('clients')}>Inspect client policy</Link></section>;break
    default:screen=<Home/>
  }
  return <div className={'ops '+(state.compactQueue?'ops-compact':'')}>{def&&!(record&&item)&&<header className="workspace-title"><p>Operations workspace</p><h1>{def.name}</h1><div>{def.description}</div></header>}{screen}</div>
}

