import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import IconBase from '@/components/ui/IconBase'

interface NavItem {
  to: string
  labelKey: string
  icon: string
  end?: boolean
}

const SECTIONS: { titleKey: string; items: NavItem[] }[] = [
  {
    titleKey: 'appNav.main',
    items: [{ to: '/app', labelKey: 'appNav.dashboard', icon: 'dashboard', end: true }],
  },
  {
    titleKey: 'appNav.manage',
    items: [
      { to: '/app/imoveis', labelKey: 'appNav.properties', icon: 'building' },
      { to: '/app/contratos', labelKey: 'appNav.contracts', icon: 'file-signature' },
      { to: '/app/inquilinos', labelKey: 'appNav.tenants', icon: 'users' },
      { to: '/app/cobrancas', labelKey: 'appNav.charges', icon: 'banknote' },
      { to: '/app/manutencao', labelKey: 'appNav.maintenance', icon: 'wrench' },
    ],
  },
  {
    titleKey: 'appNav.account',
    items: [{ to: '/app/configuracoes', labelKey: 'appNav.settings', icon: 'settings' }],
  },
]

export default function AppSidebar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed)
  const sidebarMobileOpen = useUiStore((s) => s.sidebarMobileOpen)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const toggleSidebarMobile = useUiStore((s) => s.toggleSidebarMobile)
  const logout = useAuthStore((s) => s.logout)

  const navLinkClass = (active: boolean) =>
    `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      sidebarCollapsed ? 'justify-center' : ''
    } ${active ? 'is-sidebar-active' : 'is-sidebar-inactive'}`

  const widthStyle = sidebarCollapsed ? '90px' : '280px'

  return (
    <aside
      style={{ width: widthStyle }}
      className={`surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-[transform,width] duration-300 lg:static lg:translate-x-0 ${
        sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className={`flex items-center pt-7 pb-6 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
        <NavLink to="/app" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">
            <IconBase name="key" size={18} />
          </span>
          {!sidebarCollapsed && (
            <span data-brand-text className="text-lg font-semibold">
              {t('brand')}
            </span>
          )}
        </NavLink>
        {!sidebarCollapsed && (
          <button
            type="button"
            className="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex"
            onClick={toggleSidebar}
            title={t('appNav.collapse')}
          >
            <IconBase name="chevron-right" size={14} className="rotate-180" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">
        {SECTIONS.map((section) => (
          <nav key={section.titleKey}>
            {!sidebarCollapsed && (
              <h3 className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">{t(section.titleKey)}</h3>
            )}
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => navLinkClass(isActive)}
                    title={sidebarCollapsed ? t(item.labelKey) : undefined}
                    onClick={() => toggleSidebarMobile(false)}
                  >
                    <IconBase name={item.icon} size={20} />
                    {!sidebarCollapsed && <span className="flex-1">{t(item.labelKey)}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-auto space-y-3 border-t border-themed py-4">
        {!sidebarCollapsed && (
          <div className="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
            <p className="text-xs font-medium text-muted">{t('appNav.proTitle')}</p>
            <p className="mt-0.5 text-sm font-semibold text-heading">{t('appNav.proDesc')}</p>
            <NavLink
              to="/app/contratos"
              className="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              {t('appNav.viewPlans')}
            </NavLink>
          </div>
        )}
        <button
          type="button"
          className={navLinkClass(false)}
          title={sidebarCollapsed ? t('appNav.logout') : undefined}
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          <IconBase name="logout" size={20} />
          {!sidebarCollapsed && <span>{t('appNav.logout')}</span>}
        </button>
      </div>
    </aside>
  )
}
