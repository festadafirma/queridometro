import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Building2,
  Vote,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Zap,
} from 'lucide-react'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/empresas', icon: Building2, label: 'Empresas' },
  { to: '/admin/votacoes', icon: Vote, label: 'Votações' },
  { to: '/admin/resultados', icon: BarChart3, label: 'Resultados' },
  { to: '/admin/configuracoes', icon: Settings, label: 'Configurações' },
]

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    toast.success('Até logo! 👋')
    navigate('/admin/login')
  }

  const NavItems = () => (
    <>
      {navItems.map(({ to, icon: Icon, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-body font-medium transition-all duration-200',
              isActive
                ? 'bg-brand-500/15 text-brand-300 border border-brand-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            )
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </>
  )

  return (
    <div className="min-h-screen bg-surface-0 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/8 bg-surface-50 fixed inset-y-0 left-0 z-30">
        <SidebarContent user={user} onSignOut={handleSignOut}>
          <NavItems />
        </SidebarContent>
      </aside>

      {/* Sidebar Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 inset-y-0 w-72 bg-surface-50 border-r border-white/8 flex flex-col animate-slide-down">
            <SidebarContent user={user} onSignOut={handleSignOut}>
              <NavItems />
            </SidebarContent>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar mobile */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/8 bg-surface-50 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-sm">Queridômetro</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarContent({
  user,
  onSignOut,
  children,
}: {
  user: any
  onSignOut: () => void
  children: React.ReactNode
}) {
  return (
    <>
      {/* Logo */}
      <div className="p-5 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-tight">Queridômetro</p>
            <p className="text-xs text-slate-500 font-body">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {children}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-white/8">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-200">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-brand-300 text-xs font-bold font-mono">
              {user?.email?.[0]?.toUpperCase() ?? 'A'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-200 font-body truncate">
              {user?.email ?? 'Admin'}
            </p>
            <p className="text-xs text-slate-500 font-body">Administrador</p>
          </div>
          <button
            onClick={onSignOut}
            className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-all duration-200"
            title="Sair"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </>
  )
}
