import { BriefcaseBusiness, Building2, ClipboardList, FileCheck, Files, HeartHandshake, Hospital, House, LayoutDashboard, LifeBuoy, MapPin, Settings, ShieldCheck, Sparkles, Users, WalletCards } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type RoleId = 'hr' | 'insurance' | 'operations' | 'member' | 'provider'
export type WorkspacePermission = 'view-overview' | 'view-pulse' | 'preview-role-sections'
export type NavigationItem = { id: string; name: string; icon: LucideIcon; description: string }
export type Role = {
  id: RoleId
  name: string
  short: string
  audience: string
  purpose: string
  welcome: string
  briefing: string
  icon: LucideIcon
  permissions: readonly WorkspacePermission[]
  sections: NavigationItem[]
  metrics: { label: string; value: string; note: string }[]
}

const permissions = ['view-overview', 'view-pulse', 'preview-role-sections'] as const

export const roles: Role[] = [
  {
    id: 'hr', name: 'HR / Client', short: 'Employer', audience: 'For people teams', icon: Building2, permissions,
    purpose: 'Manage employee coverage and see what matters across your workforce.',
    welcome: 'See how your team’s coverage and enrollment are shaping up.',
    briefing: 'Workforce Health Pulse',
    sections: [
      {id:'employees',name:'Employee Directory',icon:Users,description:''},
      {id:'families',name:'Family & Dependents',icon:Building2,description:''},
      {id:'enrollment',name:'Enrollment Center',icon:ClipboardList,description:''},
      {id:'census',name:'Census Import',icon:Files,description:''},
      {id:'benefits',name:'Plans & Benefits',icon:ShieldCheck,description:''},
      {id:'policies',name:'Policies & Renewals',icon:WalletCards,description:''},
      {id:'cards',name:'Digital Cards',icon:Hospital,description:''},
      {id:'analytics',name:'Workforce Analytics',icon:FileCheck,description:''},
      {id:'communications',name:'Support & Communications',icon:LayoutDashboard,description:''},
      {id:'reports',name:'Documents & Reports',icon:LifeBuoy,description:''},
      {id:'settings',name:'HR Settings',icon:Files,description:''}
    ],
    metrics: [{ label: 'Covered employees', value: '248', note: 'Northstar Studio demo group' }, { label: 'Enrollment drafts', value: '3', note: 'In the sample roster' }, { label: 'Benefits plans', value: '2', note: 'Sample plan options' }],
  },
  {
    id: 'insurance', name: 'Insurance Partner', short: 'Insurer', audience: 'For insurers', icon: ShieldCheck, permissions,
    purpose: 'See portfolio activity, review claims signals and prepare for renewals.',
    welcome: 'See the claims, policy and renewal activity in your sample portfolio.',
    briefing: 'Portfolio Risk Pulse',
    sections: [
      {id:'portfolio',name:'Portfolio Overview',icon:Users,description:'Review the distribution of assigned claims and policy exposure.'},
      {id:'accounts',name:'Corporate Accounts',icon:Building2,description:'Inspect Northstar Studio’s active contracts and covered workforce.'},
      {id:'policies',name:'Policies',icon:ClipboardList,description:'Compare plan benefits, policy dates and recorded claim values.'},
      {id:'claims',name:'Claims Oversight',icon:Files,description:'Trace each assigned claim from submission through settlement.'},
      {id:'escalations',name:'Escalation Desk',icon:ShieldCheck,description:'Review advisory referrals and send an outcome to TPA Operations.'},
      {id:'funding',name:'Claims Pool & Funding',icon:WalletCards,description:'Review insurer funding and available pool funds.'},
      {id:'finance',name:'Financial Performance',icon:WalletCards,description:'Reconcile approved liabilities, payments and outstanding balances.'},
      {id:'network',name:'Provider Insights',icon:Hospital,description:'Compare facility billing volume and network participation.'},
      {id:'renewals',name:'Renewals & Forecast',icon:FileCheck,description:'Estimate annual demand under base and higher-use assumptions.'},
      {id:'reports',name:'Reports & Exports',icon:LayoutDashboard,description:'Download the portfolio ledger or the claim-level register.'},
      {id:'communications',name:'TPA Communications',icon:LifeBuoy,description:'Follow the correspondence attached to each partner referral.'},
      {id:'activity',name:'Audit & Activity',icon:Files,description:'Trace advisory decisions by case, date and reviewer.'},
      {id:'settings',name:'Partner Settings',icon:Settings,description:'Set queue density and review funding responsibilities.'}
    ],
    metrics: [{ label: 'Client groups', value: '12', note: 'Sample portfolio' }, { label: 'Claims in review', value: '7', note: 'Sample review queue' }, { label: 'Upcoming renewals', value: '2', note: 'Sample renewal cycle' }],
  },
  {
    id: 'operations', name: 'TPA Operations', short: 'Operations', audience: 'For administrators', icon: ClipboardList, permissions,
    purpose: 'Coordinate claims, service requests and work across the care network.',
    welcome: 'Get a quick read on the work that needs attention across your service queues.',
    briefing: 'Operations Command Briefing',
    sections: [
      { id: 'queue', name: 'Pre-Authorization Desk', icon: ClipboardList, description: 'Review care requests and record review decisions.' },
      { id: 'claims', name: 'Claims Operations', icon: Files, description: 'Review claims, documents and settlement stages.' },
      { id: 'members', name: 'Member Registry', icon: Users, description: 'Look up household coverage and eligibility.' },
      { id: 'network', name: 'Provider Network', icon: Hospital, description: 'Inspect facilities and their case activity.' },
      { id: 'enrollment', name: 'Administrative Reviews', icon: ClipboardList, description: 'Review workforce requests and partner escalations.' },
      { id: 'clients', name: 'Corporate Clients', icon: Building2, description: 'Review enrollment and policy activity.' },
      { id: 'partners', name: 'Insurance Partners', icon: ShieldCheck, description: 'Inspect portfolio assignments.' },
      { id: 'inbox', name: 'Communications Center', icon: LifeBuoy, description: 'Manage conversations and case follow-up.' },
      { id: 'bridge', name: 'Bridge Funding Reviews', icon: WalletCards, description: 'Review bridge requests as Finance Head.' },
      { id: 'finance', name: 'Financial Operations', icon: WalletCards, description: 'Reconcile requested and approved amounts.' },
      { id: 'reports', name: 'Reports & Analytics', icon: LayoutDashboard, description: 'Explore case activity across the operation.' },
      { id: 'audit', name: 'Audit & Activity', icon: ClipboardList, description: 'Inspect browser-local operational history.' },
      { id: 'settings', name: 'TPA Settings', icon: Settings, description: 'Manage your workspace preferences.' },
    ],
    metrics: [{ label: 'Open work items', value: '18', note: 'Sample service queue' }, { label: 'Partner facilities', value: '9', note: 'Sample network' }, { label: 'Unassigned items', value: '3', note: 'Sample triage view' }],
  },
  {
    id: 'member', name: 'Member', short: 'Member', audience: 'For covered members', icon: HeartHandshake, permissions,
    purpose: 'Understand your benefits, find care and follow your requests.',
    welcome: 'Find what matters for your coverage and see where to go next.',
    briefing: 'Your Care Briefing',
    sections: [
      { id: 'card', name: 'My Health Card', icon: WalletCards, description: 'Digital cards for your household.' },
      { id: 'coverage', name: 'My Coverage', icon: ShieldCheck, description: 'Understand your plan and benefits.' },
      { id: 'utilization', name: 'Benefit Utilization', icon: LayoutDashboard, description: 'Review settled spending against annual limits.' },
      { id: 'family', name: 'My Family', icon: Users, description: 'See who is covered.' },
      { id: 'find-care', name: 'Find Care', icon: MapPin, description: 'Explore fictional providers.' },
      { id: 'need-care', name: 'I Need Care', icon: HeartHandshake, description: 'Start a guided request.' },
      { id: 'requests', name: 'My Care Requests', icon: ClipboardList, description: 'Follow your care requests.' },
      { id: 'claims', name: 'My Claims', icon: ClipboardList, description: 'Track household claim activity.' },
      { id: 'documents', name: 'My Documents', icon: Files, description: 'Find documents.' },
      { id: 'support', name: 'Support Center', icon: LifeBuoy, description: 'Get help with your workspace.' },
      { id: 'settings', name: 'Profile and Settings', icon: Settings, description: 'Review your profile and preferences.' },
    ],
    metrics: [],
  },
  {
    id: 'provider', name: 'Provider', short: 'Provider', audience: 'For care facilities', icon: Hospital, permissions,
    purpose: 'Coordinate eligibility, authorizations and follow-up for patient care.',
    welcome: 'See the requests and service updates that matter to your facility.',
    briefing: 'Provider Action Desk',
    sections: [
      { id: 'eligibility', name: 'Member Verification', icon: ShieldCheck, description: 'Verify patient coverage, policy validity and benefit limits.' },
      { id: 'encounters', name: 'Patient Encounters', icon: Users, description: 'Manage hospital admissions, clinic visits and diagnostic orders.' },
      { id: 'authorizations', name: 'Pre-Authorizations', icon: ClipboardList, description: 'Submit care requests and follow up on TPA reviews.' },
      { id: 'cases', name: 'Active Cases', icon: HeartHandshake, description: 'Consolidated overview of ongoing treatments.' },
      { id: 'claims', name: 'Claims & Billing', icon: Files, description: 'Submit invoices, manage itemized bills and review TPA decisions.' },
      { id: 'reports', name: 'Facility Claims Reports', icon: FileCheck, description: 'Find facility claims, submitted bills and approvals by status.' },
      { id: 'documents', name: 'Documents & Reports', icon: FileCheck, description: 'Manage clinical attachments, pre-authorization letters and reports.' },
      { id: 'settlements', name: 'Settlement Tracking', icon: WalletCards, description: 'Track approved funds, payment processing and settled balances.' },
      { id: 'communications', name: 'TPA Communications', icon: LifeBuoy, description: 'Direct messaging channel with TPA operations coordinators.' },
      { id: 'analytics', name: 'Provider Analytics', icon: LayoutDashboard, description: 'Operational metrics, approval rates and turnaround performance.' },
      { id: 'profile', name: 'Facility Profile', icon: Hospital, description: 'Facility credentials, specialties and network terms.' },
      { id: 'settings', name: 'Settings', icon: Settings, description: 'Operational density preferences and local data controls.' },
    ],
    metrics: [{ label: 'Coverage checks', value: '8', note: 'Sample facility activity' }, { label: 'Open requests', value: '4', note: 'Sample authorization queue' }, { label: 'Care locations', value: '2', note: 'Harbor Clinic demo group' }],
  },
]

export const getRole = (id?: string | null) => roles.find((role) => role.id === id)
export const coreNavigation: NavigationItem[] = [
  { id: '', name: 'Overview', icon: LayoutDashboard, description: 'Workspace overview' },
  { id: 'pulse', name: 'CrescentCare Pulse', icon: Sparkles, description: 'Role-specific briefing' },
]
export const guidanceNavigation: NavigationItem[] = [
  { id: 'guide', name: 'Guide & Help Center', icon: LifeBuoy, description: 'Find help for your workspace' },
  { id: 'about', name: 'About Environment', icon: ShieldCheck, description: 'Understand the scope of the preview' },
]
export function workspaceNavigation(role: Role): NavigationItem[] {
  if (role.id === 'hr' || role.id === 'insurance') return [{...coreNavigation[0],name:role.id==='hr'?'Workforce Home':'Partner Home'},coreNavigation[1],...role.sections]
  if (role.id === 'operations') return [{...coreNavigation[0],name:'Operations Home'},coreNavigation[1],...role.sections]
  if (role.id === 'provider') return [{...coreNavigation[0],name:'Provider Home',icon:Hospital},coreNavigation[1],...role.sections]
  return role.id === 'member'
    ? [{ id: '', name: 'MyCare Home', icon: House, description: 'Your personal coverage and care overview' }, coreNavigation[1], ...role.sections]
    : [...coreNavigation, ...role.sections]
}
export const routes = {
  home: '/',
  login: (role?: RoleId) => role ? `/demo/${role}` : '/demo',
  portal: (role: RoleId, section = '') => `/portal/${role}${section ? '/' + section : ''}`,
}
