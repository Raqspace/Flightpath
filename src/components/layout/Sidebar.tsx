import type { AppView } from '../../types'

interface NavItem {
  id: AppView
  label: string
  getDescription: (caseLabel?: string) => string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  {
    id: 'command',
    label: 'Command Center',
    getDescription: (label) => label ?? 'Prompt & agents',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    id: 'intake',
    label: 'New disruption',
    getDescription: () => 'Look up a flight',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
  },
  {
    id: 'recovery',
    label: 'Recovery Options',
    getDescription: () => 'Ranked paths forward',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
  },
  {
    id: 'approval',
    label: 'Approval',
    getDescription: () => 'Authorize agent action',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'activity',
    label: 'Activity & Evidence',
    getDescription: () => 'Timeline & documents',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

interface SidebarProps {
  activeView: AppView
  onNavigate: (view: AppView) => void
  mobileOpen: boolean
  onMobileClose: () => void
  caseLabel?: string
  caseStatus?: 'none' | 'in_progress' | 'action_required' | 'resolved'
}

export function Sidebar({
  activeView,
  onNavigate,
  mobileOpen,
  onMobileClose,
  caseLabel,
  caseStatus = 'none',
}: SidebarProps) {
  const handleNav = (view: AppView) => {
    onNavigate(view)
    onMobileClose()
  }

  const statusText =
    caseStatus === 'action_required'
      ? 'Approval required'
      : caseStatus === 'resolved'
        ? 'Action completed'
        : caseStatus === 'in_progress'
          ? 'Recovery in progress'
          : 'No active case'

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-stone-900/40 lg:hidden" onClick={onMobileClose} aria-hidden />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-stone-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-stone-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f]">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-stone-900">Flightpath</p>
            <p className="text-xs text-stone-500">Disruption Recovery</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-[#1e3a5f] text-white'
                    : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-stone-400'}>{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className={`truncate text-xs ${isActive ? 'text-blue-100' : 'text-stone-400'}`}>
                    {item.getDescription(caseLabel)}
                  </p>
                </div>
              </button>
            )
          })}
        </nav>

        <div className="border-t border-stone-200 p-4">
          <div className="rounded-lg bg-stone-50 p-3">
            <p className="text-xs font-medium text-stone-700">Case status</p>
            <p className="mt-1 text-xs text-stone-500">{statusText}</p>
            {caseStatus === 'action_required' && (
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="text-xs text-amber-700">Action required</span>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
