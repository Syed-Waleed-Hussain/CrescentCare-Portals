import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, InputField, Select } from '../../components/ui'
import { plan } from '../../data/memberData'
import type { Member } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'

export function MemberChangeForm({member}:{member:Member}){
  const start=useMyCare(s=>s.startWork)
  const [kind,setKind]=useState<'Correction'|'Coverage'|'Card'>('Correction')
  const [name,setName]=useState(member.name),[dob,setDob]=useState(''),[department,setDepartment]=useState('Studio'),[contact,setContact]=useState('')
  const [status,setStatus]=useState(member.status),[message,setMessage]=useState('')
  return <form className="ops-panel" onSubmit={event=>{
    event.preventDefault()
    const change=kind==='Correction'?{name,dob,department,contact}:kind==='Coverage'?{status,planId:plan.id}:{}
    const error=start(kind,kind+' · '+member.name,[],undefined,{memberId:member.id,...change})
    setMessage(error||'Draft saved. Open Enrollment Center to submit it for TPA review.')
  }}><h2>Request an administrative change</h2>
    <Select label="Change type" value={kind} onChange={e=>{setKind(e.target.value as typeof kind);setMessage('')}}><option>Correction</option><option>Coverage</option><option value="Card">Card reissue</option></Select>
    {kind==='Correction'&&<div className="ops-filters"><InputField label="Corrected name" required value={name} onChange={e=>setName(e.target.value)}/><InputField label="Corrected birth date" type="date" required value={dob} onChange={e=>setDob(e.target.value)}/><InputField label="Department" required value={department} onChange={e=>setDepartment(e.target.value)}/><InputField label="Synthetic contact email" type="email" value={contact} onChange={e=>setContact(e.target.value)}/></div>}
    {kind==='Coverage'&&<><p>Configured plan · {plan.name}</p><Select label="Requested coverage" value={status} onChange={e=>setStatus(e.target.value as Member['status'])}><option>Active</option><option>Inactive</option></Select></>}
    <div className="ops-actions"><Button type="submit">Save change draft</Button><Link to="/portal/hr/enrollment">Open Enrollment Center</Link></div><p role="status">{message}</p>
  </form>
}

