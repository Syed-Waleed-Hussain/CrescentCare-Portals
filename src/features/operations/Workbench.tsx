import { claimMember, claimPolicyId } from '../../data/policies'
import { ledger, roster } from '../business/model'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge, Button, Dialog, InputField, SearchInput, Select, Toast, Drawer } from '../../components/ui'
import { careOptions, claimStatuses, coverageActive, demoDate, formatDate, formatTime, memberById, members, money, plan, policy, providerById, providers } from '../../data/memberData'
import type { ClaimStatus } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'
import { dateOf, isClaim, overdue, pathOf, prioritized, transitions, type Case } from './model'

export const ops=(section='')=>'/portal/operations'+(section?'/'+section:'')
export function CaseList({rows}:{rows:Case[]}) {
  return <div className="ops-list">{rows.length?rows.map(row=><Link key={row.id} to={ops(pathOf(row))}><span><strong>{row.id}</strong><small>{memberById(row.memberId)?.name} · {providerById(row.providerId)?.name??'Provider unassigned'}</small></span><span><Badge tone={overdue(row)?'warning':'info'}>{row.status}</Badge><small>{isClaim(row)?money(row.requested):careOptions[row.type].label}</small></span></Link>):<p className="ops-empty">No cases match this view.</p>}</div>
}
export function Filter({label,value,onChange,choices}:{label:string;value:string;onChange:(v:string)=>void;choices:[string,string][]}) {
  return <Select label={label} value={value} onChange={e=>onChange(e.target.value)}><option value="">All {label.toLowerCase()}</option>{choices.map(([id,title])=><option key={id} value={id}>{title}</option>)}</Select>
}
export function Desk({kind}:{kind:'queue'|'claims'|'finance'}) {
  const state=useMyCare(),[params,set]=useSearchParams()
  const val=(k:string)=>params.get(k)??''
  const change=(k:string,v:string)=>{const next=new URLSearchParams(params);if(v)next.set(k,v);else next.delete(k);set(next,{replace:true})}
  const rows:Case[]=kind==='queue'?state.requests.filter(r=>r.type!=='reimbursement'):state.claims
  const filtered=rows.filter(r=>[r.id,memberById(r.memberId)?.name,providerById(r.providerId)?.name].join(' ').toLowerCase().includes(val('q').toLowerCase()) && (!val('status')||r.status===val('status')) && (!val('member')||r.memberId===val('member')) && (!val('provider')||r.providerId===val('provider')) && (!val('type')||r.type===val('type')) && (!val('date')||dateOf(r).slice(0,10)===val('date'))).sort(val('sort')==='new'?(a,b)=>dateOf(b).localeCompare(dateOf(a)):prioritized)
  const claims=filtered.filter(isClaim)
  const incomplete=claims.filter(r=>['Approved','Payment Processing','Settled'].includes(r.status) && !(r.approved && r.approved>0 && r.approved<=r.requested))
  const { approved, settled } = ledger(claims)
  return <>{kind!=='queue' && <div className="ops-stats">{[['Requested',money(claims.reduce((s,r)=>s+r.requested,0))],['Approved',money(approved)],['Settled',money(settled)],['Approved outstanding',money(approved-settled)]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>}
    {incomplete.length>0&&<p role="alert">Incomplete approval data for {incomplete.map(r=>r.id).join(', ')}. Financial totals are partial.</p>}
    <section className="ops-panel"><SearchInput label="Search cases" placeholder="Search reference, provider or member" value={val('q')} onChange={e=>change('q',e.target.value)}/><div className="ops-filters">
    <Filter label="Statuses" value={val('status')} onChange={v=>change('status',v)} choices={claimStatuses.slice(0,kind==='queue'?5:claimStatuses.length).map(s=>[s,s])}/>
    <Filter label="Providers" value={val('provider')} onChange={v=>change('provider',v)} choices={providers.map(p=>[p.id,p.name])}/>
    <Filter label="Members" value={val('member')} onChange={v=>change('member',v)} choices={members.map(p=>[p.id,p.name])}/>
    <Filter label="Types" value={val('type')} onChange={v=>change('type',v)} choices={[...new Set(rows.map(r=>r.type))].map(t=>[t,t])}/>
    <InputField label="Submission date" type="date" value={val('date')} onChange={e=>change('date',e.target.value)}/>
    <Select label="Sort cases" value={val('sort')} onChange={e=>change('sort',e.target.value)}><option value="">Operational priority</option><option value="new">Newest first</option></Select></div>
    <h2>{kind==='finance'?'Ledger reconciliation':'Case register'} <Badge>{filtered.length}</Badge></h2>{kind==='finance'&&<p>Outstanding is approved value awaiting simulated settlement. Open a claim to inspect its ledger.</p>}<CaseList rows={filtered}/></section></>
}
const verbs:Record<ClaimStatus,string>={'Submitted':'Submit','Under Review':'Start review','More Information Required':'Request information','Approved':'Approve','Rejected':'Reject','Payment Processing':'Start payment processing','Settled':'Record settlement','Returned':'Return','Cancelled':'Cancel returned claim','Payment On Hold':'Place payment on hold','Payment Being Redone':'Retry payment'}
export function CaseDetail({row}:{row:Case}){
  const state=useMyCare(), [action,setAction]=useState<ClaimStatus|'Internal note'>(),[reason,setReason]=useState(''),[amount,setAmount]=useState(''),[error,setError]=useState(''),[toast,setToast]=useState(''),[context,setContext]=useState(false)
  const people = roster(state.covered)
  const member = isClaim(row) ? claimMember(row, people) : people.find(person => person.id === row.memberId)
  const docs=state.documents.filter(d=>d.claimId===row.id||d.careRequestId===row.id)
  const funding = state.fundingCases.find(item => item.claimId === row.id)
  const escalation=state.work.find(w=>w.kind==='Escalation'&&w.claimId===row.id)
  const missing=isClaim(row)?row.missing?.label:row.status==='More Information Required'?row.events.at(-1)?.note:undefined
  function submit(){if(!action)return;const problem=state.review(row.id,action,reason,Number(amount));if(problem){setError(problem);return}setAction(undefined);setToast('Demo record updated · '+row.id)}
  return <><Link to={ops(isClaim(row)?'claims':'queue')}>Back to case register</Link><header className="workspace-title"><p>{isClaim(row)?'Claim review':'Authorization review'}</p><h1>{row.id}</h1><Badge tone="info">{row.status}</Badge></header>
    <div className="ops-columns"><section className="ops-panel"><h2>Case review</h2><p>{isClaim(row)?row.type:careOptions[row.type].label} · {formatDate(dateOf(row))}</p><h3>{member?.name ?? 'Member unavailable'}</h3><p>{providerById(row.providerId)?.name??'Provider unassigned'}</p><Button variant="secondary" onClick={()=>setContext(true)}>Eligibility and policy</Button>
    {!isClaim(row)&&row.estimatedAmount!==undefined&&<p>Estimated request · {money(row.estimatedAmount)}</p>}
    {isClaim(row)&&<dl><dt>Policy</dt><dd>{claimPolicyId(row)}</dd><dt>Requested</dt><dd>{money(row.requested)}</dd><dt>Approved</dt><dd>{row.approved===undefined?'Awaiting decision':money(row.approved)}</dd><dt>Settled</dt><dd>{row.status==='Settled'&&row.approved!==undefined?money(row.approved):'No settlement recorded'}</dd></dl>}
    {isClaim(row) && row.payment && <p>Settlement {row.payment.reference} · {formatDate(row.payment.recordedAt)}</p>}
    {isClaim(row) && <><p>Current version {row.version ?? 1}</p>{row.requirement && <p>Written requirement · {row.requirement}</p>}
      {row.priorVersions?.map(version => <details key={version.version}><summary>Version {version.version} · {version.status}</summary><p>{money(version.requested)} requested{version.approved !== undefined && ' · ' + money(version.approved) + ' previously validated'}</p>{version.requirement && <p>{version.requirement}</p>}{version.events.map(event => <p key={event.id}>{event.label} · {formatTime(event.at)}</p>)}</details>)}
      {!!row.paymentAttempts?.length && <details><summary>Payment attempts</summary>{row.paymentAttempts.map((attempt, index) => <p key={index}>{attempt.reference} · {attempt.state} · {formatTime(attempt.at)} {attempt.reason}</p>)}</details>}
    </>}
    {isClaim(row)&&<div className="ops-actions">{escalation&&<Link to={ops('enrollment/'+escalation.id)}>Partner escalation · {escalation.status}</Link>}{(!escalation||escalation.status==='Completed')&&<Button variant="secondary" onClick={()=>setToast(state.startWork('Escalation','Partner review · '+row.id,[],row.id)||'Escalation sent to the demo partner.')}>Escalate to partner</Button>}</div>}
    {isClaim(row) && (funding && funding.status !== 'Returned' ? <p>Insurer funding · {funding.status}</p> : row.status === 'Approved' && <Button variant="secondary" onClick={() => setToast(state.sendForFunding(row.id) ?? 'Claim sent to insurer funding.')}>Send for insurer funding</Button>)}
    {!isClaim(row) && row.admissionDetails && <section><h3>Admission details</h3><p>{row.admissionDetails.physician} · {row.admissionDetails.admissionDate} · {row.admissionDetails.expectedDays} days</p><dl><dt>Presenting complaint</dt><dd>{row.admissionDetails.presentingComplaint}</dd><dt>Initial diagnosis</dt><dd>{row.admissionDetails.initialDiagnosis}</dd><dt>Proposed treatment</dt><dd>{row.admissionDetails.treatment}</dd><dt>Sender</dt><dd>{row.admissionDetails.sender} · {row.admissionDetails.senderContact}</dd></dl></section>}
    <h3>Document checklist</h3>{missing&&<p><Badge tone="warning">Required</Badge> {missing}</p>}{docs.map(d=><p key={d.id}>{d.title} · {formatDate(d.date)}</p>)}{!docs.length&&<p>No linked document metadata.</p>}{!isClaim(row)&&<p>Review requirements · {careOptions[row.type].checklist.join(' · ')}</p>}
    <div className="ops-actions">{([...transitions(row),'Internal note'] as const).map(a=><Button key={a} variant="secondary" onClick={()=>{setAction(a);setError('');setReason('');setAmount('');setToast('')}}>{a==='Internal note'?'Add reviewer note':a==='Under Review'&&row.status==='Returned'?'Create corrected version':verbs[a]}</Button>)}</div></section>
    <section className="ops-panel"><h2>Case timeline</h2>{[...row.events].reverse().map(e=><div className="ops-event" key={e.id}><strong>{e.label}</strong><small>{formatTime(e.at)}</small><p>{e.note}</p></div>)}<h3>Internal reviewer notes</h3>{state.audit.filter(a=>a.record===row.id&&a.action==='Internal note').map(a=><p key={a.id}>{a.reason} · {formatTime(a.at)}</p>)}{!state.audit.some(a=>a.record===row.id&&a.action==='Internal note')&&<p>No reviewer notes yet.</p>}</section></div>
    <Drawer id="case-context" title="Eligibility and policy" open={context && !!member} onClose={()=>setContext(false)}><h3>{member?.name ?? 'Member unavailable'}</h3><p>{member && coverageActive(member)?'Eligible':'Blocked'} under {plan.name} on {formatDate(demoDate)}. {member?.status} member · {policy.id}</p><p>{formatDate(policy.startsOn)} – {formatDate(policy.endsOn)}</p><Link to={ops('members/'+row.memberId)}>Open registry record</Link></Drawer>
    <Dialog id="ops-decision" title={action==='Internal note'?'Internal reviewer note':'Confirm decision'} open={!!action} onClose={()=>setAction(undefined)}><form onSubmit={e=>{e.preventDefault();submit()}}><p>{action !== 'Internal note' && 'This decision is recorded in the preview only. '}{row.id} · {action==='Internal note'?'Visible to operations staff only':row.status+' → '+action}</p>{action==='Under Review'&&row.status==='Returned'&&<InputField label="Corrected amount (PKR)" type="number" value={amount} onChange={e=>setAmount(e.target.value)}/>}{action==='Approved'&&isClaim(row)&&<InputField label="Approved amount (whole PKR)" type="number" value={amount} onChange={e=>setAmount(e.target.value)}/>}<InputField label={action==='Internal note'?'Reviewer note':'Decision reason'} value={reason} onChange={e=>setReason(e.target.value)}/>{error&&<p role="alert">{error}</p>}<div className="dialog-actions"><Button variant="secondary" onClick={()=>setAction(undefined)}>Cancel</Button><Button type="submit">Confirm {action==='Internal note'?'note':'action'}</Button></div></form></Dialog><Toast message={toast}/></>
}

