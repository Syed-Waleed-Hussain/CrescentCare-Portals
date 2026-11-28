import { facilityEntitlement } from '../../data/entitlements'
import { policy } from '../../data/memberData'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Building2, FlaskConical, Heart, Hospital, MapPin, Search } from 'lucide-react'
import { Badge, Button, Dialog, EmptyState, IconButton, SearchInput, Select } from '../../components/ui'
import { providerById, providers } from '../../data/memberData'
import type { Provider } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'
import { Back, MemberTitle, RecordMissing, my } from './shared'

const icons = { Hospital, Clinic: Building2, Lab: FlaskConical }
const unique = (values: string[]) => [...new Set(values)].sort()

function ProviderBadges({ provider }: { provider: Provider }) {
  return <div className="my-badges"><Badge tone={provider.inNetwork ? 'success' : 'neutral'}>{facilityEntitlement(provider.id,policy.id) ? 'Demo network' : 'Outside demo network'}</Badge>{provider.cashless && <Badge tone="info">Cashless scenario</Badge>}</div>
}

function LocationArt() {
  return <svg viewBox="0 0 370 235" className="my-map" aria-hidden="true">
    <defs><pattern id="mycare-map-grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M0 0h35v35" fill="none" stroke="currentColor" strokeOpacity=".16"/></pattern></defs>
    <path d="M0 0h370v235H0Z" fill="url(#mycare-map-grid)"/>
    <g fill="none" stroke="currentColor" strokeWidth="4" strokeOpacity=".35"><path d="M-30 190C104 23 161 280 405 48"/><path d="M-3 50C118 13 233 201 376 169"/><path d="M193-15c-64 131-27 197 30 263M303-20c-70 172-30 236-52 272"/></g>
    <g fill="currentColor"><circle cx="85" cy="130" r="5"/><circle cx="295" cy="131" r="7"/><circle cx="147" cy="75" r="4"/><path d="M204 71c-17 0-30 13-30 30 0 23 30 48 30 48s30-25 30-48c0-17-13-30-30-30Zm0 42a12 12 0 1 1 0-24 12 12 0 0 1 0 24Z" fillRule="evenodd"/></g>
  </svg>
}

export function Directory() {
  const [params, setParams] = useSearchParams()
  const favorites = useMyCare((state) => state.favorites)
  const toggle = useMyCare((state) => state.toggleFavorite)
  const query = params.get('q') ?? ''
  const city = params.get('city') ?? ''
  const type = params.get('type') ?? ''
  const specialty = params.get('specialty') ?? ''
  const cashless = params.has('cashless')
  const saved = params.has('saved')

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const results = providers.filter((provider) => provider.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!city || provider.city === city) && (!type || provider.type === type) && (!specialty || provider.specialties.includes(specialty)) &&
    (!cashless || provider.cashless) && (!saved || favorites.includes(provider.id)))

  return <><MemberTitle title="Find Care" description="Explore fictional facilities included in the CrescentCare demo." />
    <div className="my-panel my-filters">
      <SearchInput label="Search providers" value={query} placeholder="Search by provider name" onChange={(event) => setFilter('q', event.target.value)} />
      <div className="my-filter-grid">
        <Select label="City" value={city} onChange={(event) => setFilter('city', event.target.value)}><option value="">All cities</option>{unique(providers.map((provider) => provider.city)).map((city) => <option key={city}>{city}</option>)}</Select>
        <Select label="Provider type" value={type} onChange={(event) => setFilter('type', event.target.value)}><option value="">All types</option>{Object.keys(icons).map((value) => <option key={value}>{value}</option>)}</Select>
        <Select label="Specialty" value={specialty} onChange={(event) => setFilter('specialty', event.target.value)}><option value="">All specialties</option>{unique(providers.flatMap((provider) => provider.specialties)).map((value) => <option key={value}>{value}</option>)}</Select>
      </div>
      <div className="my-actions"><label className="my-check"><input type="checkbox" checked={cashless} onChange={(event) => setFilter('cashless', event.target.checked ? '1' : '')}/> Cashless scenarios</label><label className="my-check"><input type="checkbox" checked={saved} onChange={(event) => setFilter('saved', event.target.checked ? '1' : '')}/> Saved providers</label></div>
    </div>
    <div className="my-split my-directory-layout">
      <section className="my-stack" aria-label="Provider results"><p className="my-result-count" role="status">{results.length} {results.length === 1 ? 'provider' : 'providers'} found</p>
        {results.length ? results.map((provider) => {
          const Icon = icons[provider.type]
          const favorite = favorites.includes(provider.id)
          return <article className="my-panel my-provider" key={provider.id}><span className="my-avatar my-avatar--sky"><Icon size={23}/></span>
            <div><ProviderBadges provider={provider} /><h2><Link to={my('find-care/' + provider.id)}>{provider.name}</Link></h2><p>{provider.type} · {provider.city} · {provider.specialties.join(', ')}</p><Link className="my-text-link" to={my('find-care/' + provider.id)}>View provider <ArrowUpRight size={15}/></Link></div>
            <IconButton label={favorite ? `Remove ${provider.name} from saved providers` : `Save ${provider.name}`} aria-pressed={favorite} onClick={() => toggle(provider.id)}><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></IconButton>
          </article>
        }) : <div className="my-panel"><EmptyState icon={<Search />} title={saved && !favorites.length ? 'No saved providers yet' : 'No matching providers'}><p>Try a different search or broaden your filters.</p><Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button></EmptyState></div>}
      </section>
      <aside className="my-panel my-location"><LocationArt /><div><h2>Explore by city</h2><p>Explore sample locations across Karachi, Lahore and Islamabad. This illustration shows a fictional network.</p></div></aside>
    </div>
  </>
}

export function ProviderDetail({ id }: { id: string }) {
  const provider = providerById(id)
  const navigate = useNavigate()
  const { draft, startDraft, favorites, toggleFavorite } = useMyCare()
  const [replace, setReplace] = useState(false)
  if (!provider) return <RecordMissing back={my('find-care')} label="Find Care" />
  const type = provider.type === 'Hospital' ? 'hospital' : provider.type === 'Clinic' ? 'clinic' : 'lab'
  const favorite = favorites.includes(id)

  function openCare() {
    if (draft.providerId !== id) startDraft({ type, providerId: id })
    navigate(my('need-care'))
  }

  return <><Back to={my('find-care')}>Find Care</Back><MemberTitle title={provider.name} description={`${provider.type} · ${provider.city} · Fictional demo provider`} action={<Button variant="secondary" aria-pressed={favorite} onClick={() => toggleFavorite(id)}><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /> {favorite ? 'Saved provider' : 'Save provider'}</Button>} />
    <div className="my-split"><section className="my-panel"><ProviderBadges provider={provider} /><h2>Services and specialties</h2><p>{provider.specialties.join(' · ')}</p><ul className="my-list">{provider.services.map((service) => <li key={service}>{service}</li>)}</ul>
      <h3>Before you start</h3><p>Choose a family member and review the demo plan’s requirements. Requests are simulated on this device.</p><Button onClick={() => draft.providerId !== id && (draft.memberId || draft.type) ? setReplace(true) : openCare()}>Start Care Request</Button>
    </section><aside className="my-panel my-location"><LocationArt /><div><h2><MapPin size={20} /> Location and contact</h2><p>{provider.area}<br />{provider.city}</p><p>{provider.contact}<br />Sample contact for this demo</p></div></aside></div>
    <Dialog id="replace-draft" title="Start a new care draft?" open={replace} onClose={() => setReplace(false)}><p>Starting a new request replaces your saved draft.</p><div className="dialog-actions"><Button variant="secondary" onClick={() => setReplace(false)}>Keep draft</Button><Button onClick={openCare}>Start new draft</Button></div></Dialog>
  </>
}
