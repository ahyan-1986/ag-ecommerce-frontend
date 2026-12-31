import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { DollarSign, ShoppingCart, Users, Award, Clock, AlertTriangle, Megaphone, Play, ArrowRight } from 'lucide-react'
import { ordersApi } from '../../api/orders'
import { announcementApi } from '../../api/announcement'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: ordersApi.dashboardStats,
  })
  const { data: announcements = [] } = useQuery({
    queryKey: ['admin-dashboard-announcements'],
    queryFn: announcementApi.getActive,
  })

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#FF5A36] border-t-transparent" />
      </div>
    )
  }

  const cards = [
    { label: 'Total Revenue', value: `RM ${(stats?.totalRevenue ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`, icon: DollarSign, grad: 'from-[#FF5A36] to-[#FF8A00]' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: ShoppingCart, grad: 'from-[#00C896] to-[#06B6D4]' },
    { label: 'Active Members', value: stats?.totalCustomers ?? 0, icon: Users, grad: 'from-[#FFB800] to-[#F59E0B]' },
    { label: 'Approved Dealers', value: stats?.totalDealers ?? 0, icon: Award, grad: 'from-[#8B5CF6] to-[#EC4899]' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: Clock, grad: 'from-amber-400 to-orange-500' },
    { label: 'Low Stock SKUs', value: stats?.lowStockProducts ?? 0, icon: AlertTriangle, grad: 'from-rose-500 to-pink-500' },
  ]

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Ascend Group Backoffice</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Executive Overview</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time e-commerce sales, member growth, and MLM bonus operations.</p>
        </div>
        <Link to="/admin/affiliate" className="btn-primary !py-2.5 !px-5 !text-xs">
          <Play className="w-4 h-4" /> Run Daily Bonus Process <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-3xl border-2 border-orange-100 p-5 shadow-soft flex items-center justify-between">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{c.label}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{c.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.grad} text-white flex items-center justify-center shadow-sm`}>
              <c.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Monthly Revenue (MYR)</h2>
          <p className="text-xs text-slate-500">Sales trend across the last 12 months</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.monthlyRevenue ?? []}>
              <defs>
                <linearGradient id="agRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF5A36" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FF5A36" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#FFE4DC" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{ background: '#FFFFFF', border: '2px solid #FFE4DC', borderRadius: 16, color: '#0F172A' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#FF5A36" strokeWidth={3} fill="url(#agRevGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active Announcements */}
      {announcements.length > 0 && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#FF5A36]" /> Active Member Announcements
          </h2>
          <div className="space-y-2">
            {announcements.slice(0, 3).map((a) => (
              <div key={a.id} className="rounded-2xl bg-orange-50/50 border border-orange-100 p-4">
                <p className="font-extrabold text-sm text-slate-900">{a.title}</p>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
