import { useLocation } from 'react-router-dom'
import { CareJourney, Requests } from './Care'
import { Claims, ClaimDetail } from './Claims'
import { Coverage, Family, Wallet } from './Coverage'
import { Directory, ProviderDetail } from './Directory'
import { Utilization } from './Utilization'
import { Home } from './Home'
import { Documents, Profile, Support } from './Services'
import { PolicySelector } from './policySelection'

export function MemberScreen({ section, record }: { section?: string; record?: string }) {
  const policySection = !section || ['card', 'coverage', 'utilization', 'family', 'claims', 'settings'].includes(section)
  return <>{policySection && !record && <PolicySelector/>}<Screen section={section} record={record}/></>
}

function Screen({ section, record }: { section?: string; record?: string }) {
  const { search } = useLocation()
  switch (section) {
    case 'card': return <Wallet />
    case 'coverage': return <Coverage />
    case 'utilization': return <Utilization />
    case 'family': return <Family />
    case 'find-care': return record ? <ProviderDetail key={record} id={record} /> : <Directory />
    case 'need-care': return <CareJourney confirmation={record} />
    case 'requests': return <Requests id={record} />
    case 'claims': return record ? <ClaimDetail key={record} id={record} /> : <Claims />
    case 'documents': return <Documents />
    case 'support': return <Support key={search} />
    case 'settings': return <Profile />
    default: return <Home />
  }
}
