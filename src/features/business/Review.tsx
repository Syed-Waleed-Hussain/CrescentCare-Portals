import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, InputField } from '../../components/ui'
import { formatTime } from '../../data/memberData'
import { useMyCare } from '../../stores/member'
import { partner, type Work } from './model'

export function Review({role,record,kind}:{role:'hr'|'insurance'|'operations';record?:string;kind?:Work['kind']}){
  const {work,advanceWork}=useMyCare()
  const [body,setBody]=useState(''),[error,setError]=useState('')
  const visible=work.filter(w=>(!kind||w.kind===kind)&&(role==='insurance'?w.partnerId===partner.id:role==='hr'?w.kind!=='Escalation':w.status!=='Draft'))
  const base=role==='insurance'?'escalations':'enrollment'
  if(!record)return <div className="ops-list">{visible.map(w=><Link key={w.id} to={'/portal/'+role+'/'+base+'/'+w.id}><span><strong>{w.subject}</strong><small>{w.id} · {w.kind}</small></span><Badge>{w.status}</Badge></Link>)}{!visible.length&&<p>No requests in this queue.</p>}</div>
  const row=visible.find(w=>w.id===record)
  if(!row)return <p>Request unavailable in this workspace.</p>
  const actions:Record<string,string[]>={
    'hr:Draft':['Submitted'],'hr:More Information Required':['Under Review'],
    'operations:Submitted':['Under Review'],'operations:Under Review':['More Information Required','Approved','Rejected'],
    'insurance:Partner review':['Acknowledged','Clarification requested','Completed'],
    'insurance:Acknowledged':['Clarification requested','Completed'],
    'insurance:Clarification answered':['Clarification requested','Completed'],
    'operations:Clarification requested':['Clarification answered']
  }
  const available=actions[role+':'+row.status]??[]
  return <section className="ops-panel"><Link to={'/portal/'+role+'/'+base}>Back to requests</Link><h2>{row.subject}</h2><Badge>{row.status}</Badge>
  {row.claimId&&<p><Link to={'/portal/'+role+'/claims/'+row.claimId}>{row.claimId}</Link></p>}
  {row.change&&<dl>{Object.entries(row.change).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
  {row.rows.map(r=><p key={r.id}>{r.id} · {r.name} · {r.relation} · {r.planId}</p>)}
  {row.events.map((e,i)=><div key={i} className="ops-event"><strong>{e.status} · {e.actor}</strong><small>{formatTime(e.at)}</small><p>{e.body}</p></div>)}
  {available.length>0&&<><InputField label="Response or reason" value={body} onChange={e=>setBody(e.target.value)}/><div className="ops-actions">{available.map(next=><Button key={next} variant="secondary" onClick={()=>{const problem=advanceWork(row.id,next,body);setError(problem);if(!problem)setBody('')}}>{next==='Completed'?'Record review outcome':next}</Button>)}</div></>}{error&&<p role="alert">{error}</p>}</section>
}

