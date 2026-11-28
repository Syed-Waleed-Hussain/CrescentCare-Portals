import { householdOf } from '../business/model'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, CircleHelp, HeartHandshake, ShieldCheck, TriangleAlert } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Badge, Button, InputField, Select } from '../../components/ui'
import { careBenefit, careOptions, coverageActive, formatDate, money, plan, policy, preAuthorizations, providerById, providers } from '../../data/memberData'
import type { CareType } from '../../data/memberTypes'
import { useMyCare, validateCareStep } from '../../stores/member'
import { Avatar, Back, MemberTitle, RecordMissing, Status, Timeline, my } from './shared'

const steps = ['Family member', 'Type of care', 'Provider', 'Coverage', 'Checklist', 'Review']
const types = Object.entries(careOptions) as [CareType, typeof careOptions[CareType]][]

export function CareJourney({ confirmation }: { confirmation?: string }) {
  const { draft, updateDraft, submitDraft, requests, covered } = useMyCare()
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(draft.step)
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const option = draft.type ? careOptions[draft.type] : undefined
  const household=householdOf(covered)
  const member = household.find(m=>m.id===draft.memberId)
  const provider = providerById(draft.providerId)
  const benefit = draft.type ? careBenefit(draft.type, provider) : undefined
  const step = draft.step

  useEffect(() => {
    if (previous.current === step) return
    previous.current = step
    heading.current?.focus()
  }, [step])

  function goNext(event: React.FormEvent) {
    event.preventDefault()
    const validation = validateCareStep(draft, step)
    if (validation) { setError(validation); return }
    setError('')
    if (step < 6) { updateDraft({ step: step + 1 }); return }
    const id = submitDraft()
    if (id) navigate(my('need-care/' + id), { replace: true })
    else setError('Review the earlier steps and complete every required field.')
  }

  if (confirmation) {
    const request = requests.find((record) => record.id === confirmation)
    if (!request) return <RecordMissing back={my('need-care')} label="I Need Care" />
    return <><MemberTitle title="I Need Care" description="Your request has been saved." /><section className="my-panel my-confirmation"><span className="my-avatar my-avatar--mint"><Check size={30}/></span><Badge tone="success">Submitted</Badge><h2>Request submitted</h2><p>Your reference is <strong>{request.id}</strong>. You can follow its status in My Care Requests.</p><div className="my-actions"><Link className="button button--primary" to={my('requests/' + request.id)}>View request timeline <ArrowRight size={17}/></Link><Link className="button button--secondary" to={my()}>Back to MyCare Home</Link></div></section></>
  }

  return <><MemberTitle title="I Need Care" description="Choose who needs care and prepare a request in a few guided steps." />
    <div className="my-emergency"><TriangleAlert size={20}/><p><strong>Medical emergency?</strong> Seek emergency medical help immediately. Do not wait for a demo insurance approval.</p></div>
    <div className="my-split my-journey">
      <aside className="my-panel my-journey-progress"><h2>Request progress</h2><ol>{steps.map((name, index) => <li key={name} aria-current={step === index + 1 ? 'step' : undefined}><span>{step > index + 1 ? <Check size={15}/> : index + 1}</span>{name}</li>)}</ol><p>Draft saved on this device.</p></aside>
      <form className="my-panel my-journey-form" onSubmit={goNext} noValidate>
        <motion.div key={step} initial={{ opacity: reduced ? 1 : .5 }} animate={{ opacity: 1 }} transition={{ duration: .18 }}>
          <p className="my-eyebrow">Step {step} of {steps.length}</p>
          <h2 tabIndex={-1} ref={heading}>{steps[step - 1]}</h2>
          {step === 1 && <fieldset className="my-choice-list"><legend>Who needs care?</legend>{household.filter(m=>coverageActive(m)).map((person) => <label key={person.id}><input type="radio" name="care-member" value={person.id} checked={draft.memberId === person.id} onChange={() => { updateDraft({ memberId: person.id, checklist: false }); setError('') }}/><Avatar member={person}/><span><strong>{person.name}</strong><small>{person.relation}</small></span></label>)}</fieldset>}
          {step === 2 && <fieldset className="my-choice-list"><legend>What would you like to do?</legend>{types.map(([id, care]) => <label key={id}><input type="radio" name="care-type" value={id} checked={draft.type === id} onChange={() => { updateDraft({ type: id, providerId: '', checklist: false, amount: '' }); setError('') }}/><span><strong>{care.label}</strong><small>{care.description}</small></span></label>)}</fieldset>}
          {step === 3 && <><p>{option?.providerType ? 'Choose a fictional provider for this request.' : 'You can link a demo provider to the sample expense.'}</p><Select label={option?.providerType ? 'Select provider' : 'Select provider (optional)'} value={draft.providerId} onChange={(event) => { updateDraft({ providerId: event.target.value, checklist: false }); setError('') }}><option value="">Choose a provider</option>{providers.filter((place) => !option?.providerType || place.type === option.providerType).map((place) => <option value={place.id} key={place.id}>{place.name} · {place.city}</option>)}</Select></>}
          {step === 4 && benefit && <div className="my-stage-note"><ShieldCheck size={24}/><div><h3>{benefit.name}</h3><p>{member && coverageActive(member) ? 'Active demo coverage' : 'Review coverage dates'} · {plan.name} plan through {formatDate(policy.endsOn)}</p><p><strong>{money(benefit.amount)}</strong> {benefit.unit}</p><p>{benefit.requirement}</p>{provider && <p>{provider.inNetwork ? 'This facility participates in the demo network.' : 'This facility is outside the demo network.'}</p>}<p>Final eligibility and balances are outside this simulation.</p></div></div>}
          {step === 5 && <div className="my-stack"><p>Use sample information when reviewing these items.</p><ul className="my-list">{option?.checklist.map((item) => <li key={item}>{item}</li>)}</ul>{draft.type === 'reimbursement' && <InputField label="Sample amount (PKR)" inputMode="numeric" value={draft.amount} onChange={(event) => updateDraft({ amount: event.target.value })}/>}<label className="my-check"><input type="checkbox" checked={draft.checklist} onChange={(event) => { updateDraft({ checklist: event.target.checked }); setError('') }}/> I reviewed the demo checklist</label></div>}
          {step === 6 && <><p>Check the details before submitting your request.</p><dl className="my-facts"><div><dt>Family member</dt><dd>{member?.name}</dd></div><div><dt>Type of care</dt><dd>{option?.label}</dd></div><div><dt>Provider</dt><dd>{provider?.name ?? 'No provider selected'}</dd></div>{draft.type === 'reimbursement' && <div><dt>Sample expense</dt><dd>{money(Number(draft.amount))}</dd></div>}</dl></>}
        </motion.div>
        {error && <p className="my-error" role="alert">{error}</p>}
        <div className="my-journey-actions">{step > 1 && <Button variant="secondary" onClick={() => { setError(''); updateDraft({ step: step - 1 }) }}>Back</Button>}<Button type="submit">{step === 6 ? 'Submit request' : 'Continue'} <ArrowRight size={17}/></Button></div>
      </form>
    </div>
  </>
}

export function Requests({ id }: { id?: string }) {
  const { requests, claims, documents, respondToRequest, covered } = useMyCare()
  const [response,setResponse]=useState('')
  const household=householdOf(covered)
  const visible=requests.filter(r=>household.some(m=>m.id===r.memberId))
  const request = visible.find((record) => record.id === id)
  if (id && !request) return <RecordMissing back={my('requests')} label="My Care Requests" />
  if (request) {
    const claim = claims.find((entry) => entry.careRequestId === request.id)
    const authorization = preAuthorizations.find((entry) => entry.careRequestId === request.id)
    const letter = documents.find((entry) => entry.careRequestId === request.id)
    return <><Back to={my('requests')}>My Care Requests</Back><MemberTitle title={request.id} description={`${careOptions[request.type].label} · ${household.find(m=>m.id===request.memberId)?.name}`} action={<Status status={request.status} />} />
      <div className="my-split"><section className="my-panel"><h2>Request timeline</h2><Timeline events={request.events}/></section><section className="my-panel"><h2>Request details</h2><dl className="my-facts"><div><dt>Provider</dt><dd>{providerById(request.providerId)?.name ?? 'No provider selected'}</dd></div><div><dt>Created</dt><dd>{formatDate(request.createdAt)}</dd></div>{authorization && <div><dt>Demo pre-authorization</dt><dd>{authorization.id}</dd></div>}</dl><p>{request.status === 'More Information Required' ? 'Information requested: '+request.events.at(-1)?.note : request.status === 'Approved' || authorization ? 'The sample scenario records an approved pre-authorization.' : 'This request is saved for simulated review.'}</p>{request.status==='More Information Required'&&<form onSubmit={e=>{e.preventDefault();if(respondToRequest(request.id,response))setResponse('')}}><InputField label="Additional information" required value={response} onChange={e=>setResponse(e.target.value)}/><Button type="submit" disabled={!response.trim()}>Send response</Button></form>}<div className="my-actions">{claim && <Link className="my-text-link" to={my('claims/' + claim.id)}>Track linked claim</Link>}{letter && <Link className="my-text-link" to={my('documents?category=Pre-authorization+letters')}>View Authorization Letter</Link>}<Link className="my-text-link" to={my('support?member=' + request.memberId)}><CircleHelp size={16}/> Get help</Link></div></section></div>
    </>
  }
  return <><MemberTitle title="My Care Requests" description="Follow your demo admissions, clinic visits, diagnostics and reimbursement requests." action={<Link className="button button--primary" to={my('need-care')}><HeartHandshake size={18}/> I Need Care</Link>}/>
    <div className="my-stack">{[...visible].reverse().map((record) => <Link className="my-panel my-record-row" key={record.id} to={my('requests/' + record.id)}><span><strong>{careOptions[record.type].label}</strong><small>{record.id} · {household.find(m=>m.id===record.memberId)?.name} · {formatDate(record.createdAt)}</small></span><Status status={record.status}/><ArrowRight size={18}/></Link>)}</div>
  </>
}
