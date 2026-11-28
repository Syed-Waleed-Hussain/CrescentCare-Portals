import { useId } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck } from 'lucide-react'
import { Badge, Button } from '../../components/ui'
import { formatDate } from '../../data/memberData'
import { routes, type Role } from '../../data/roles'
import { rankRecommendations, useRoleAlerts } from './priorities'
import { Cora } from './Cora'

export function PriorityBriefing({ role, onClose }: { role: Role; onClose: () => void }) {
  const title = useId()
  const alerts = useRoleAlerts(role.id)
  const priorities = rankRecommendations(role.id, alerts).slice(0, 3)
  const first = priorities[0]
  const positive = alerts.filter(alert => alert.severity === 'positive').slice(0, 2)
  return <section className="priority-briefing" aria-labelledby={title}>
    <div className="priority-heading">
      <div><p className="priority-kicker">CrescentCare Intelligence · {role.name}</p><h1 id={title}>CrescentCare Priority Briefing</h1><p>{first ? 'Here’s what to review first in your workspace.' : 'All Clear. There are no open priorities that need your attention.'}</p></div>
      <Cora mood={first?.severity === 'attention' ? 'attention' : 'welcome'} />
    </div>
    {first ? <div className="priority-items">{priorities.map((item, index) => <article key={item.id} className="priority-item">
      <Badge tone={item.severity === 'attention' ? 'warning' : 'info'}>{item.priority} priority</Badge>
      <h2>{item.title}</h2><p>{item.summary}</p>
      <details><summary>Why this recommendation?</summary><p>{item.reason} Reference {item.sourceId} · {formatDate(item.evidence.at)}.</p></details>
      <p>{item.recommendedAction}. {item.outcome}</p>
      <Link onClick={onClose} className={'button button--' + (index ? 'secondary' : 'primary')} to={item.targetRoute}>{index ? item.recommendedAction : 'Take Recommended Action'} <ArrowRight size={16}/></Link>
    </article>)}</div> : positive.length > 0 && <ul className="priority-positive">{positive.map(item => <li key={item.id}><CircleCheck size={16}/><Link to={routes.portal(role.id, item.target)} onClick={onClose}>{item.title}</Link></li>)}</ul>}
    <div className="priority-actions">
      <Button onClick={onClose} variant="secondary">Dismiss briefing</Button>
      <Link onClick={onClose} to={routes.portal(role.id)}>Continue to Dashboard</Link>
      <Link onClick={onClose} to={routes.portal(role.id, 'pulse')}>View All Priorities</Link>
      <Link onClick={onClose} to={routes.portal(role.id, 'guide')}>Guide &amp; Help Center</Link>
    </div>
  </section>
}
