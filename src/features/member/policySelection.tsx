import { useSearchParams } from 'react-router-dom'
import { Select } from '../../components/ui'
import { contractById, contracts, policyMembers } from '../../data/policies'
import { useMyCare } from '../../stores/member'
import { householdOf } from '../business/model'

export function useMemberPolicy() {
  const [params] = useSearchParams()
  const preferred = useMyCare(state => state.memberPolicyId)
  const covered = useMyCare(state => state.covered)
  const household = householdOf(covered)
  const contract = contractById(params.get('policy')) ?? contractById(preferred) ?? contracts[0]
  return { contract, household, people: policyMembers(contract, household) }
}

export function PolicySelector() {
  const { contract } = useMemberPolicy()
  const [params, setParams] = useSearchParams()
  const select = useMyCare(state => state.selectMemberPolicy)
  return <div className="my-policy-selection">
    <Select label="Active policy" value={contract.id} onChange={event => {
      select(event.target.value)
      const next = new URLSearchParams(params)
      next.set('policy', event.target.value)
      next.delete('member')
      setParams(next, { replace: true })
    }}>
      {contracts.map(item => <option key={item.id} value={item.id}>{item.kind} · {item.id}</option>)}
    </Select>
  </div>
}
