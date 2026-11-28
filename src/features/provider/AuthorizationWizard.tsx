import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, InputField, Select } from '../../components/ui'
import { demoDate, providerById } from '../../data/memberData'
import { facilityEntitlement } from '../../data/entitlements'
import type { Document } from '../../data/memberTypes'
import { routes } from '../../data/roles'
import { useMyCare } from '../../stores/member'
import { roster } from '../business/model'
import { Cora } from '../guidance/Cora'

const steps = ['Find patient', 'Clinical information', 'Admission details', 'Documents', 'Sender and submit']
const documentTypes = ['ID back', 'Health card', 'Medical report', 'Lab report', 'Other evidence']
const normalized = (value: string) => value.replace(/[^a-z0-9]/gi, '').toLowerCase()
const fictionalNationalId = (id: string) => '00000-000' + id.slice(-4) + '-0'

export function AuthorizationWizard() {
  const { activeFacilityId, covered, submitProviderAuthorization } = useMyCare()
  const facility = providerById(activeFacilityId)
  const [step, setStep] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (step > 0) heading.current?.focus() }, [step])
  const [lookup, setLookup] = useState('')
  const [query, setQuery] = useState('')
  const [data, setData] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<{ title: string; file: NonNullable<Document['file']> }[]>([])
  const [doctype, setDoctype] = useState(documentTypes[0])
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const eligible = roster(covered).filter(member => member.status === 'Active' && facilityEntitlement(activeFacilityId, member.policyId))
  const results = query ? eligible.filter(member => [member.id, fictionalNationalId(member.id), 'CARD-' + member.id].some(id => normalized(id) === query)) : []
  const patient = results.find(member => member.id === data.patient)
  const field = (name: string, label: string, type = 'text') => <InputField label={label} type={type} required value={data[name] ?? ''} onChange={event => setData({ ...data, [name]: event.target.value })}/>
  const number = (name: string) => Number(data[name])
  const validContact = (name: string) => {
    const contact = (data[name] ?? '').replace(/[\s()-]/g, '')
    return /^\+?\d{7,15}$/.test(contact)
  }

  const requiredDocuments = documentTypes.slice(0, 2)
  const missing = requiredDocuments.filter(title => !files.some(item => item.title === title))
  function attach(file: NonNullable<Document['file']>) {
    setFiles(current => [...current, { title: doctype, file }])
    setError('')
    const next = missing.find(title => title !== doctype)
    if (next) setDoctype(next)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (step === 0 && (!patient || !validContact('patientContact'))) return setError('Select a patient and enter a contact number with at least seven digits.')
    if (step === 1 && !['complaint', 'diagnosis', 'treatment'].every(name => data[name]?.trim())) return setError('Complete all three clinical fields.')
    if (step === 2 && (!data.physician?.trim() || !data.admission || !['cost', 'stay'].every(name => Number.isSafeInteger(number(name)) && number(name) > 0))) return setError('Enter the physician, admission date, whole-PKR estimate and positive whole days.')
    if (step === 3 && missing.length > 0) return setError('Add an ID back and a health card before continuing.')
    if (step < 4) { setStep(step + 1); return }
    if (!patient || !validContact('senderContact')) return setError('Enter a sender contact number with at least seven digits.')
    const id = submitProviderAuthorization({
      memberId: patient.id, type: 'hospital', estimatedAmount: number('cost'), note: '',
      details: {
        presentingComplaint: data.complaint.trim(), initialDiagnosis: data.diagnosis.trim(), treatment: data.treatment.trim(),
        physician: data.physician.trim(), admissionDate: data.admission, expectedDays: number('stay'),
        patientContact: data.patientContact.trim(), sender: facility!.name + ' intake desk', senderContact: data.senderContact.trim(),
      },
      attachments: files,
    })
    if (id) setReference(id)
    else setError('The submission could not be recorded. Recheck the patient and active facility.')
  }

  if (reference) return <section className="prv-panel"><div className="priority-heading"><div><h2>Authorization submitted</h2><p role="status">Reference {reference}. TPA Operations can now review this request.</p></div><Cora mood="success"/></div><Link to={routes.portal('provider', 'authorizations/' + reference)}>Open authorization</Link></section>
  if (facility?.type !== 'Hospital') return <section className="prv-panel"><h2>Hospital admission authorization</h2><p>Select a hospital workspace to use this form.</p><Link to={routes.portal('provider', 'authorizations')}>Back to authorizations</Link></section>

  return <section className="prv-panel">
    <Link to={routes.portal('provider', 'authorizations')}>Back to authorizations</Link>
    <h1>New admission authorization</h1>
    <p>Use fictional records and attachments. The request is recorded in the preview only.</p>
    <progress aria-label="Authorization steps" value={step + 1} max={steps.length}/>
    <h2 tabIndex={-1} ref={heading}>{step + 1} of {steps.length} · {steps[step]}</h2>
    {step === 0 && <div className="guide-controls"><InputField label="National ID or health card number" value={lookup} onChange={event => setLookup(event.target.value)}/><Button onClick={() => { setQuery(normalized(lookup)); setData({ ...data, patient: '' }); setError('') }}>Find patient</Button><p>Fictional lookup example 00000-0001048-0 or CARD-CC-M-1048.</p>{query && !results.length && <p role="status">No eligible patient found.</p>}</div>}
    <form className="my-stack" onSubmit={submit}>
      {step === 0 && <>
        <Select label="Patient and health card policy" required value={data.patient ?? ''} onChange={event => setData({ ...data, patient: event.target.value })}><option value="">Choose an eligible patient</option>{results.map(member => <option key={member.id} value={member.id}>{member.name} · {member.policyId}</option>)}</Select>
        {field('patientContact', 'Patient contact number', 'tel')}
      </>}
      {step === 1 && <>{field('complaint', 'Presenting complaint')}{field('diagnosis', 'Initial diagnosis')}{field('treatment', 'Treatment description')}</>}
      {step === 2 && <>{field('physician', 'Treating physician')}{field('admission', 'Admission date', 'date')}{field('cost', 'Expected cost (PKR)', 'number')}{field('stay', 'Expected length of stay (days)', 'number')}</>}
      {step === 3 && <>
        <Select label="Document type" value={doctype} onChange={event => setDoctype(event.target.value)}>{documentTypes.map(type => <option key={type}>{type}</option>)}</Select>
        <InputField label="Fictional attachment" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          const formats: Record<string, string> = { 'application/pdf': 'PDF', 'image/png': 'PNG', 'image/jpeg': 'JPEG', pdf: 'PDF', png: 'PNG', jpg: 'JPEG', jpeg: 'JPEG' }
          const format = formats[file.type || file.name.split('.').pop()?.toLowerCase() || '']
          if (!format || !file.size || file.size > 8 * 1024 * 1024) return setError('Use a non-empty PDF, PNG or JPEG up to 8 MB.')
          attach({ bytes: file.size, format })
        }}/>
        <Button variant="secondary" onClick={() => attach({ bytes: 2048, format: 'PDF' })}>Attach sample {doctype}</Button>
        <p role="status">{missing.length ? 'Still required: ' + missing.join(', ') : 'Both required documents attached.'}</p>
        <ul>{files.map(({ title, file }, index) => <li key={index}>{title} · {file.format} <Button variant="ghost" onClick={() => setFiles(files.filter((_, position) => position !== index))}>Remove {title}</Button></li>)}</ul>
      </>}
      {step === 4 && <><p>{facility.name} · {facility.name} intake desk · {demoDate}</p>{field('senderContact', 'Sender contact number', 'tel')}<p>Submitting forwards the request to TPA Operations for review.</p></>}
      {error && <p role="alert">{error}</p>}
      <div className="guide-controls">{step > 0 && <Button variant="secondary" onClick={() => { setStep(step - 1); setError('') }}>Back</Button>}<Button type="submit">{step === 4 ? 'Submit authorization' : 'Continue'}</Button></div>
    </form>
  </section>
}
