import { useState, type ReactNode } from 'react'
import type { AppView } from '../../types'
import { Sidebar } from './Sidebar'

interface AppLayoutProps {
  activeView: AppView
  onNavigate: (view: AppView) => void
  title: string
  subtitle?: string
  children: ReactNode
  headerAction?: ReactNode
  caseLabel?: string
  caseStatus?: 'none' | 'in_progress' | 'action_required' | 'resolved'
  immersive?: boolean
}

export function AppLayout({
  activeView,
  onNavigate,
  title,
  subtitle,
  children,
  headerAction,
  caseLabel,
  caseStatus,
  immersive = false,
}: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        activeView={activeView}
        onNavigate={onNavigate}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        caseLabel={caseLabel}
        caseStatus={caseStatus}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {!immersive && (
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white/80 px-4 backdrop-blur-sm lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
              <div>
                <h1 className="text-base font-semibold text-stone-900">{title}</h1>
                {subtitle && <p className="text-xs text-stone-500">{subtitle}</p>}
              </div>
            </div>
            {headerAction}
          </header>
        )}

        {immersive && (
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4 lg:hidden">
            <button
              type="button"
              className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <p className="text-sm font-semibold text-stone-900">Flightpath</p>
            <div className="w-9" />
          </div>
        )}

        <main
          className={`flex min-h-0 flex-1 flex-col ${
            immersive ? 'overflow-hidden p-0' : 'overflow-auto p-4 lg:p-8'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
