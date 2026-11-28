import { useState } from 'react'
import { Button, InputField, Select } from '../../components/ui'
import { plan } from '../../data/memberData'
import { useMyCare } from '../../stores/member'
import { validate, type CensusRow } from './model'
const fields=['id','name','dob','relation','employeeId','planId','department'] as const
async function boundWorkbook(file:File){
  const raw=new Uint8Array(await file.arrayBuffer()),view=new DataView(raw.buffer)
  for(let offset=raw.length-22;offset>=0;offset--){
    if(view.getUint32(offset,true)!==0x06054b50||offset+22+view.getUint16(offset+20,true)!==raw.length)continue
    const count=view.getUint16(offset+10,true)
    let position=view.getUint32(offset+16,true),size=0
    if(count>64||view.getUint16(offset+4,true)!==0||view.getUint16(offset+6,true)!==0)break
    for(let entry=0;entry<count;entry++){
      if(position+46>offset||view.getUint32(position,true)!==0x02014b50)throw Error('Invalid workbook directory')
      size+=view.getUint32(position+24,true)
      const nameSize=view.getUint16(position+28,true)
      const name=new TextDecoder().decode(raw.subarray(position+46,position+46+nameSize))
      if(size>4*1024*1024||/vbaProject/i.test(name))throw Error('Workbook exceeds demo limits')
      position+=46+nameSize+view.getUint16(position+30,true)+view.getUint16(position+32,true)
    }
    if(position===offset)return
    break
  }
  throw Error('Invalid XLSX archive')
}
const blank:CensusRow={id:'',name:'',dob:'',relation:'Child',employeeId:'CC-M-1048',planId:plan.id,department:''}
export function Enrollment({importing,employee}:{importing?:boolean;employee?:string}){
  const {startWork,covered}=useMyCare()
  const [rows,setRows]=useState<CensusRow[]>(importing?[]:[{...blank,employeeId:employee??blank.employeeId}])
  const [message,notify]=useState(''),[preview,setPreview]=useState(false),[loading,setLoading]=useState(false)
  async function load(file?:File){
    setRows([]);setPreview(false);notify('')
    if(!file||!file.name.toLowerCase().endsWith('.xlsx')||file.size>262144){notify('Choose a synthetic XLSX workbook up to 256 KB.');return}
    setLoading(true)
    try{
      await boundWorkbook(file)
      const {default:read}=await import('read-excel-file/browser')
      const [sheet]=await read(file)
      const values=sheet?.data
      if(!values||values.length>101||fields.some((key,i)=>values[0]?.[i]!==key))throw Error()
      setRows(values.slice(1).map(cells=>Object.fromEntries(fields.map((key,i)=>[key,cells[i] instanceof Date?cells[i].toISOString().slice(0,10):String(cells[i]??'').trim()])) as CensusRow))
    }catch{notify('The workbook could not be read. Use the template and up to 100 data rows.')}
    finally{setLoading(false)}
  }
  const errors=rows.map(row=>validate(row,rows,covered))
  return <section className="ops-panel"><h2>{importing?'Census worksheet':'Enrollment request'}</h2>
  {importing&&<><a href="/demo-census.xlsx" download>Download demo census template</a><InputField label="Census workbook" type="file" accept=".xlsx" disabled={loading} onChange={e=>void load(e.target.files?.[0])}/></>}
  {loading&&<p role="status">Reading workbook…</p>}
  {rows.map((row,i)=><fieldset key={i} className="business-fields"><legend>{importing?'Worksheet row '+(i+2):'Member '+(i+1)}</legend>{fields.map(key=>key==='relation'&&!preview?<Select key={key} label="Relationship" value={row.relation} onChange={e=>setRows(rows.map((r,j)=>i===j?{...r,relation:e.target.value}:r))}><option>Employee</option><option>Spouse</option><option>Child</option></Select>:<InputField key={key} label={key==='dob'?'DOB (YYYY-MM-DD)':key} value={row[key]} readOnly={preview} onChange={e=>setRows(rows.map((r,j)=>i===j?{...r,[key]:e.target.value}:r))}/>)}{errors[i]&&<p>{errors[i]}</p>}</fieldset>)}
  {rows.length===0&&!importing&&<p>Use Add row to begin another request.</p>}
  <div className="ops-actions">{!importing&&!preview&&<Button variant="secondary" onClick={()=>setRows([...rows,{...blank}])}>Add row</Button>}
  {rows.length>0&&<Button disabled={errors.some(Boolean)} onClick={()=>setPreview(!preview)}>{preview?'Edit rows':'Preview enrollment'}</Button>}
  {preview&&<Button onClick={()=>{const error=startWork('Enrollment',importing?'Census enrollment batch':'Household enrollment',rows);notify(error||'Draft saved. Open it in Enrollment to submit for TPA review.');if(!error){setRows([]);setPreview(false)}}}>Save enrollment draft</Button>}</div>
  <p role="status">{message}</p></section>
}

