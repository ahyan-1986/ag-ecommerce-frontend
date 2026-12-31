import { type ReactNode } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { LayoutDashboard, ShoppingCart, User, LogOut, Sparkles, Wallet } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage, LanguageSwitcher } from '../contexts/LanguageContext'
import { AscendLogo } from '../components/brand/AscendLogo'

export function DealerLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const { isZh } = useLanguage()

  const navItems = [
    { to: '/dealer', label: isZh ? '合伙人首页' : 'Partner Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dealer/orders', label: isZh ? '批发订单' : 'Partner Orders', icon: ShoppingCart },
    { to: '/dealer/wallet', label: isZh ? '奖金钱包' : 'Commission Wallet', icon: Wallet },
    { to: '/dealer/profile', label: isZh ? '个人资料' : 'Partner Profile', icon: User },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-[#FFFDF9]">
      {/* Bright Dopamine Sidebar */}
      <aside className="w-64 flex flex-col bg-white border-r-2 border-orange-100 shadow-soft">
        <div className="flex h-16 items-center justify-between px-4 border-b border-orange-100">
          <Link to="/" className="shrink-0">
            <AscendLogo size="sm" />
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="px-4 py-3">
          <span className="text-[10px] font-black tracking-[0.18em] uppercase px-3 py-1.5 rounded-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50 text-[#FF5A36] border border-orange-200/80">
            <Sparkles className="h-3 w-3 text-[#FFB800]" />
            {isZh ? '品牌合伙人中心' : 'Partner Portal'}
          </span>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm'
                    : 'text-slate-600 hover:bg-orange-50 hover:text-[#FF5A36]'
                }`
              }
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-orange-100">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF5A36] to-[#FFB800] flex items-center justify-center text-white text-xs font-black">
              {user?.firstName?.[0]?.toUpperCase() ?? 'P'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-slate-900 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-xs font-bold text-rose-500 hover:bg-rose-50 transition-colors w-full px-3 py-2 rounded-xl border border-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" /> {isZh ? '退出登录' : 'Sign Out'}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#FFFDF9]">{children}</main>
    </div>
  )
}
