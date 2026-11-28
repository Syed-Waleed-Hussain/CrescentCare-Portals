import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Badge, Button, Dialog, InputField, Select } from '../../components/ui'
import { money } from '../../data/memberData'
import { useMyCare } from '../../stores/member'
import { fundingActors, fundingRules, poolMetrics, type FundingAction, type FundingActor } from './funding'
import { scopedClaims } from './model'
import { GroupedFunding } from './GroupedFunding'

export function FundingDesk({ finance = false }: { finance?: boolean }) {
  const { fundingCases, fundingIdentity, setFundingIdentity, advanceFunding, claims, covered } = useMyCare()
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash.startsWith('#funding-') && !hash.startsWith('#group-')) return
    const target = document.getElementById(hash.slice(1))
    const frame = requestAnimationFrame(() => { target?.focus(); target?.scrollIntoView({ block: 'center' }) })
    return () => cancelAnimationFrame(frame)
  }, [hash])
  const [financeHead, setFinanceHead] = useState(false)
  const [pending, setPending] = useState<{ id: string; action: FundingAction }>()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const actor: FundingActor = finance ? (financeHead ? 'Finance Head' : 'TPA Operations') : fundingIdentity
  const assigned = scopedClaims(claims, covered)
  const scoped = fundingCases.filter(item => finance ? ['Bridge Requested', 'Bridge Cleared', 'Bridge Funded'].includes(item.status) || item.history.some(event => event.action === 'Request bridge') : assigned.some(claim => claim.id === item.claimId))
  const metrics = poolMetrics(fundingCases.filter(item => assigned.some(claim => claim.id === item.claimId)), assigned)
  return <>
    <header className="workspace-title"><p>{finance ? 'TPA Operations' : 'Insurance Partner'}</p><h1>{finance ? 'Bridge Funding Reviews' : 'Claims Pool & Funding'}</h1><div>Funding decisions are recorded in the preview only.</div></header>
    <section className="ops-panel">
      {finance ? <Select label="Operations identity" value={actor} onChange={event => setFinanceHead(event.target.value === 'Finance Head')}><option>TPA Operations</option><option>Finance Head</option></Select>
      : <Select label="Partner identity" value={fundingIdentity} onChange={event => setFundingIdentity(event.target.value as typeof fundingIdentity)}>{fundingActors.map(identity => <option key={identity}>{identity}</option>)}</Select>}
      {!finance && <div className="ops-stats">{Object.entries({
        'Pool balance': metrics.balance, 'Committed unpaid': metrics.committed, 'Free for new approvals': metrics.free,
        'Pool paid': metrics.poolPaid, 'Owed for bridge funding': metrics.bridgeOwed,
        'Bridge allocations awaiting payment': metrics.bridgeCommitted,
      }).map(([label, amount]) => <div key={label}><small>{label}</small><strong>{money(amount)}</strong></div>)}</div>}
      {!finance && <p><Badge tone={metrics.free < 10000 ? 'warning' : 'success'}>{metrics.free < 10000 ? 'Low available funds' : 'Pool available'}</Badge> · Harbor Mutual</p>}
    </section>
    {!finance && <section className="ops-panel"><h2>Approved claims awaiting TPA validation</h2>
      <p>These amounts enter the funding pipeline when Operations sends the validated claim.</p>
      <div className="ops-list">{assigned.filter(claim => claim.status === 'Approved' && !scoped.some(item => item.claimId === claim.id)).map(claim =>
        <Link key={claim.id} to={'/portal/insurance/claims/' + claim.id}><strong>{claim.id}</strong><span>{money(claim.approved ?? 0)} · {claim.type}</span></Link>)}</div>
      {assigned.every(claim => claim.status !== 'Approved' || scoped.some(item => item.claimId === claim.id)) && <p>All approved cases have entered the funding pipeline.</p>}
    </section>}
    <GroupedFunding actor={actor} cases={scoped} claims={assigned} available={metrics.free} finance={finance}/>
    <section className="ops-panel"><h2>{finance ? 'Bridge requests' : 'Funding pipeline'}</h2>
      {scoped.length === 0 && <p>{finance ? 'No bridge funding requests.' : 'Claims appear here once TPA Operations validates them and sends them for funding.'}</p>}
      {scoped.map(item => <article className="guide-card" id={'funding-' + item.claimId} tabIndex={-1} key={item.claimId}>
        <h3><Link to={finance ? '/portal/operations/claims/' + item.claimId : '/portal/insurance/claims/' + item.claimId}>{item.claimId}</Link></h3>
        <p>{money(item.amount)} · <Badge>{item.status}</Badge></p>
        <div className="guide-controls">{(Object.keys(fundingRules) as FundingAction[]).filter(action => !item.activeGroupId && fundingRules[action].actor === actor && fundingRules[action].from === item.status)
          .map(action => <Button key={action} variant="secondary" onClick={() => { setPending({ id: item.claimId, action }); setError(''); setReason('') }}>{action}</Button>)}</div>
        <details><summary>Funding history</summary><ul>{[...item.history].reverse().map(event => <li key={event.id}>{event.id} · {event.actor} · {event.action} · {event.at.slice(0, 10)}{event.reason && ' · ' + event.reason}</li>)}</ul></details>
      </article>)}
    </section>
    <p role="status">{message}</p>
    {pending && <Dialog id="confirm-funding" open title={pending.action} onClose={() => setPending(undefined)}>
      <form onSubmit={event => {
        event.preventDefault()
        const problem = advanceFunding(pending.id, pending.action, reason, actor)
        if (problem) { setError(problem); return }
        setMessage(pending.action + ' recorded for ' + pending.id)
        setPending(undefined)
      }}>
        <p>{pending.id} · {actor}. This records a local decision.</p>
        <InputField label="Reason" value={reason} onChange={event => setReason(event.target.value)} required={!!fundingRules[pending.action].minimum}/>
        {error && <p role="alert">{error}</p>}
        <div className="dialog-actions"><Button variant="secondary" onClick={() => setPending(undefined)}>Cancel</Button><Button type="submit">Confirm</Button></div>
      </form>
    </Dialog>}
  </>
}
