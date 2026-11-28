import { useState } from 'react'
import { Button, Dialog, InputField, Select } from '../../components/ui'
import { formatDate, money } from '../../data/memberData'
import type { Claim } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'
import { groupDecisions, type FundingActor, type FundingCase, type GroupCommand, type GroupDecision } from './funding'

export function GroupedFunding({ actor, cases, claims, available, finance }: {
  actor: FundingActor; cases: FundingCase[]; claims: Claim[]; available: number; finance: boolean
}) {
  const { fundingGroups, decideFundingGroup } = useMyCare()
  const [selection, setSelection] = useState<string[]>([])
  const [decision, setDecision] = useState<GroupDecision>('Pool approval')
  const [confirmation, setConfirmation] = useState<GroupCommand>()
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const eligible = cases.filter(item => item.status === 'Pending Review' && !item.activeGroupId)
  const selected = eligible.filter(item => selection.includes(item.claimId))
  const groups = fundingGroups.filter(group => group.members.every(item => claims.some(claim => claim.id === item.id)) && (!finance || !!group.bridgeId))
  const canDecide = !finance && (actor === 'Partner Admin' || actor === 'Partner Reviewer')
  const open = (command: GroupCommand) => {
    setReason('')
    setError('')
    setConfirmation(command)
  }
  const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
  const confirmationGroup = confirmation?.action !== 'Create group' ? groups.find(group => group.id === confirmation?.groupId) : undefined
  const total = selected.reduce((sum, item) => sum + item.amount, 0)
  const selectionCount = confirmation?.action === 'Allocate bridge group' ? confirmation.selectedIds?.length ?? 0 : 0
  const selectedAmount = confirmationGroup?.members.filter(item => confirmation?.action === 'Allocate bridge group' && confirmation.selectedIds?.includes(item.id)).reduce((sum, item) => sum + item.amount, 0) ?? 0

  return <section className="ops-panel">
    <h2>{finance ? 'Grouped bridge requests' : 'Grouped decisions'}</h2>
    {canDecide && eligible.length > 0 && <>
      <fieldset><legend>Select validated claims</legend>{eligible.map(item => <label className="phase09-check" key={item.claimId}>
        <input type="checkbox" checked={selection.includes(item.claimId)} onChange={() => setSelection(toggle(selection, item.claimId))}/>
        {item.claimId} · {money(item.amount)}
      </label>)}</fieldset>
      <div className="guide-controls">
        <Select label="Funding decision" value={decision} onChange={event => setDecision(event.target.value as GroupDecision)}>
          {groupDecisions.map(value => <option key={value}>{value}</option>)}
        </Select>
        <div><p>{selected.length} selected · {money(total)} · {money(available)} free in pool</p>
          <Button disabled={!selected.length} onClick={() => open({
            action: 'Create group', decision, claimIds: selected.map(item => item.claimId), reason: '', requestId: 'FDG-' + crypto.randomUUID().slice(0, 12),
          })}>Review grouped decision</Button>
        </div>
      </div>
    </>}
    {groups.length === 0 && <p>No grouped decisions recorded.</p>}
    {groups.map(group => {
      const allocated = group.members.filter(item => group.selected.includes(item.id))
      const paid = allocated.filter(item => claims.some(claim => claim.id === item.id && claim.status === 'Settled'))
      const button = (action: Exclude<GroupCommand['action'], 'Create group'>, selectedIds?: string[], label?: string) =>
        <Button variant="secondary" onClick={() => open({ action, groupId: group.id, reason: '', selectedIds })}>{label ?? action}</Button>
      return <article className="guide-card" key={group.id} id={'group-' + group.id} tabIndex={-1}>
        <h3>{group.bridgeId ?? group.id} · {group.decision}</h3>
        <p>{group.stage} · {group.members.length} claims · {money(group.amount)} requested · {group.poolId}</p>
        {group.bridgeId && <p>{money(allocated.reduce((sum, item) => sum + item.amount, 0))} selected · {money(paid.reduce((sum, item) => sum + item.amount, 0))} owed after payment</p>}
        <ul>{group.members.map(item => <li key={item.id}>{item.id} · {money(item.amount)}</li>)}</ul>
        <div className="guide-controls">
          {group.stage === 'Pending approval' && actor === 'Partner Admin' && group.owner !== actor && <>{button('Approve group')}{button('Reject group')}</>}
          {group.stage === 'Pending approval' && actor === group.owner && button('Withdraw group')}
          {group.stage === 'Awaiting Finance Head' && actor === 'Finance Head' && <>{button('Approve bridge group')}{button('Reject bridge group')}</>}
          {group.stage === 'Awaiting selection' && actor === 'Partner Admin' && button('Allocate bridge group', [])}
          {group.stage === 'Closed' && actor === 'Partner Admin' && allocated.filter(item => claims.some(claim => claim.id === item.id && claim.status === 'Approved'))
            .map(item => <span key={item.id}>{button('Release bridge claim', [item.id], 'Release ' + item.id)}</span>)}
        </div>
        <details><summary>Decision history</summary>
          <ul>{group.history.map((event, index) => <li key={index}>{event.action} · {event.actor} · {formatDate(event.at)} · {money(event.amount)}{event.reason && ' · ' + event.reason}</li>)}</ul>
        </details>
      </article>
    })}
    <p role="status">{message}</p>
    {confirmation && <Dialog id="grouped-funding-confirmation" open title={confirmation.action === 'Create group' ? 'Confirm grouped decision' : confirmation.action} onClose={() => setConfirmation(undefined)}>
      <form onSubmit={event => {
        event.preventDefault()
        const result = decideFundingGroup({ ...confirmation, reason }, actor)
        if (result) { setError(result); return }
        setMessage('Recorded ' + (confirmation.action === 'Create group' ? confirmation.requestId : confirmation.groupId))
        setSelection([])
        setConfirmation(undefined)
      }}>
        <p>{confirmation.action === 'Create group'
          ? confirmation.decision + ' · ' + selected.length + ' claims · ' + money(total)
          : confirmationGroup?.id + ' · ' + (confirmationGroup?.members.length ?? 0) + ' claims · ' + money(confirmationGroup?.amount ?? 0)}</p>
        <p>Preview record only. No transfer will occur.</p>
        {confirmation.action === 'Create group' && <p>{confirmation.claimIds.join(', ')}</p>}
        {confirmation.action === 'Allocate bridge group' && <fieldset>
          <legend>Claims to fund</legend>
          {confirmationGroup?.members.map(item => <label className="phase09-check" key={item.id}>
            <input type="checkbox" checked={confirmation.selectedIds?.includes(item.id)} onChange={() =>
              setConfirmation({ ...confirmation, selectedIds: toggle(confirmation.selectedIds ?? [], item.id) })}/>
            {item.id} · {money(item.amount)}
          </label>)}
          <p>{selectionCount} selected · {money(selectedAmount)}. Remaining claims return to pending review.</p>
        </fieldset>}
        <InputField label="Group decision reason" value={reason} onChange={event => setReason(event.target.value)}/>
        {error && <p role="alert">{error}</p>}
        <div className="dialog-actions"><Button variant="secondary" onClick={() => setConfirmation(undefined)}>Cancel</Button><Button type="submit">Confirm group</Button></div>
      </form>
    </Dialog>}
  </section>
}
