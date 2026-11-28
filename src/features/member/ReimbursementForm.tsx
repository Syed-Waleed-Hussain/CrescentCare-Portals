import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, InputField, Select } from '../../components/ui'
import { money, primary } from '../../data/memberData'
import type { BenefitId, Member } from '../../data/memberTypes'
import type { PolicyContract } from '../../data/policies'
import { maxReimbursementDocuments, reimbursementDocumentTypes, reimbursementFormats, validReimbursementAttachment, type ReimbursementAttachment, type ReimbursementDocumentType } from '../../data/reimbursement'
import { useMyCare } from '../../stores/member'
import { my } from './shared'

type Row = { id: number; type: ReimbursementDocumentType; file?: ReimbursementAttachment['file']; error?: string }

export function ReimbursementForm({ contract, people, onCancel }: { contract: PolicyContract; people: Member[]; onCancel: () => void }) {
  const submit = useMyCare(state => state.submitReimbursement)
  const navigate = useNavigate()
  const [submissionId] = useState(() => crypto.randomUUID())
  const activePeople = people.filter(person => person.status === 'Active')
  const benefits = contract.plan.benefits.filter(benefit => benefit.id !== 'room')
  const [memberId, setMemberId] = useState(activePeople[0]?.id ?? '')
  const [benefit, setBenefit] = useState<BenefitId>(benefits[0].id)
  const [amount, setAmount] = useState('')
  const [rows, setRows] = useState<Row[]>([{ id: 1, type: 'Invoice' }])
  const [nextRow, setNextRow] = useState(2)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')

  function changeRow(id: number, patch: Partial<Row>) {
    setRows(previous => previous.map(row => row.id === id ? { ...row, ...patch } : row))
  }

  function confirm(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    const value = Number(amount)
    if (!activePeople.some(person => person.id === memberId) || !Number.isSafeInteger(value) || value < 1 || value > 9999999) {
      setError('Select an enrolled patient and enter a whole PKR amount from 1 to 9,999,999.')
      return
    }
    if (rows.some(row => !row.file || row.error)) {
      setError('Choose a supported fictional file for each document row or remove the row.')
      return
    }
    if (!preview) {
      setPreview(true)
      return
    }
    const claim = submit({
      submissionId, policyId: contract.id, memberId, benefit, amount: value,
      attachments: rows.map(row => ({ type: row.type, file: row.file! })),
    })
    if (!claim) {
      setError('The claim could not be recorded. Check the selected policy and patient.')
      return
    }
    navigate(my('claims/' + claim))
  }

  return <section className="my-panel" aria-labelledby="reimbursement-heading">
    <h2 id="reimbursement-heading">{preview ? 'Review reimbursement' : 'Add reimbursement claim'}</h2>
    <p>Claimant {primary.name} · {contract.kind} · {contract.id}</p>
    <form className="reimbursement-form" onSubmit={confirm}>
      {preview ? <>
        <dl className="my-facts">
          <div><dt>Patient</dt><dd>{activePeople.find(person => person.id === memberId)?.name}</dd></div>
          <div><dt>Benefit</dt><dd>{benefits.find(item => item.id === benefit)?.name}</dd></div>
          <div><dt>Claim amount</dt><dd>{money(Number(amount))}</dd></div>
        </dl>
        <ul>{rows.map(row => <li key={row.id}>{row.type} · {row.file?.format} · {row.file?.bytes} bytes</li>)}</ul>
      </> : <>
        <div className="my-claim-filters">
          <Select label="Patient" value={memberId} onChange={event => setMemberId(event.target.value)}>
            {activePeople.map(person => <option key={person.id} value={person.id}>{person.name} · {person.relation}</option>)}
          </Select>
          <Select label="Benefit" value={benefit} onChange={event => setBenefit(event.target.value as BenefitId)}>
            {benefits.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </Select>
          <InputField label="Claim amount (PKR)" type="number" min={1} max={9999999} required value={amount} onChange={event => setAmount(event.target.value)}/>
        </div>
        <fieldset className="reimbursement-documents"><legend>Supporting documents</legend>
          <p>PDF, PNG or JPEG, up to 8 MB per file. Only type, format and size are saved. Use fictional files.</p>
          {rows.map((row, index) => <div className="reimbursement-document" key={row.id}>
            <Select label={'Document ' + (index + 1) + ' type'} value={row.type} onChange={event => changeRow(row.id, { type: event.target.value as ReimbursementDocumentType })}>
              {reimbursementDocumentTypes.map(type => <option key={type}>{type}</option>)}
            </Select>
            <InputField label={'Document ' + (index + 1) + ' file'} type="file" accept={Object.keys(reimbursementFormats).join(',')} onChange={event => {
              const file = event.target.files?.[0]
              const format = file && reimbursementFormats[file.type as keyof typeof reimbursementFormats]
              const metadata = file && format ? { format, bytes: file.size } : undefined
              const valid = metadata && validReimbursementAttachment({ type: row.type, file: metadata })
              changeRow(row.id, {
                file: valid ? metadata : undefined,
                error: file && !valid ? 'Choose a non-empty PDF, PNG or JPEG up to 8 MB.' : undefined,
              })
            }}/>
            <Button variant="ghost" disabled={rows.length <= 1} aria-label={'Remove document ' + (index + 1)} onClick={() => setRows(rows.filter(item => item.id !== row.id))}>Remove</Button>
            {row.error && <p role="alert">{row.error}</p>}
            {row.file && <small>{row.file.format} · {row.file.bytes} bytes</small>}
          </div>)}
          <div><Button variant="secondary" disabled={rows.length >= maxReimbursementDocuments} onClick={() => {
            setRows([...rows, { id: nextRow, type: 'Medical Report' }])
            setNextRow(nextRow + 1)
          }}>Add document</Button></div>
        </fieldset>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="my-actions">
        <Button variant="secondary" onClick={preview ? () => setPreview(false) : onCancel}>{preview ? 'Back to form' : 'Cancel'}</Button>
        <Button type="submit">{preview ? 'Submit claim' : 'Preview claim'}</Button>
      </div>
    </form>
  </section>
}
