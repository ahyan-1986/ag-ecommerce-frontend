import { Link } from 'react-router-dom'
import { Check, Sparkles, ArrowRight, Gift, Users, Banknote, CalendarClock } from 'lucide-react'
import { PublicStoreLayout } from '../layouts/PublicStoreLayout'
import { TierBadge } from '../components/tier/TierBadge'

const TIER_COLUMNS = ['M', 'BP', 'BA'] as const

const PACKAGES = [
  { rank: 'M' as const, qty: '1 Bottle', free: '—', unit: 'RM 250', total: 'RM 250', pv: '250 PV', points: '250 pts' },
  { rank: 'M' as const, qty: '3 Bottles', free: '—', unit: 'RM 208', total: 'RM 624', pv: '624 PV', points: '624 pts' },
  { rank: 'M' as const, qty: '6 Bottles', free: '—', unit: 'RM 188', total: 'RM 1,128', pv: '1,128 PV', points: '1,128 pts' },
  { rank: 'BP' as const, qty: '15 Bottles', free: '+1 Free Bottle', unit: 'RM 188', total: 'RM 2,820', pv: '2,820 PV', points: '2,820 pts' },
  { rank: 'BA' as const, qty: '54 Bottles', free: '+6 Free Bottles', unit: 'RM 188', total: 'RM 10,152', pv: '10,152 PV', points: '10,152 pts' },
]

const COMPARISON_ROWS = [
  {
    label: 'Single-Order Qualification',
    note: 'PV cannot be accumulated across multiple orders',
    values: ['0 – 2,499 PV', '2,500 – 9,999 PV (Single Order)', '≥ 10,000 PV (Single Order)'],
  },
  {
    label: '1. Introducer Incentive',
    note: 'Initial purchase only • Differential upline • Credited +7 days at 00:00',
    values: ['5%', '8%', '10%'],
  },
  {
    label: '2. Personal Rebate / Repurchase',
    note: 'Repeat purchases • Active account • Differential upline • Credited +7 days',
    values: ['5%', '8%', '10%'],
  },
  {
    label: '3. Team Performance Incentive',
    note: 'Compress system • Min. 1 PV personal repurchase/month • Credited 5th of next month',
    values: ['—', '1st Gen 5% · 2nd Gen 10%', '1st Gen 5% · 2nd Gen 10%'],
  },
  {
    label: '4. Brand Ambassador Incentive',
    note: '3% of own PV + downline M & BP group (breaks away at next BA) • Min. 1 PV/month',
    values: ['—', '—', '3% Group Sales'],
  },
  {
    label: '5. Ambassador Mentorship Incentive',
    note: '1% of each 1st-Gen downline BA breakaway group • Min. 1 PV/month',
    values: ['—', '—', '1% on 1st-Gen BAs'],
  },
  {
    label: 'Loyalty Redemption Points',
    note: 'Use points at checkout or withdraw to bank account',
    values: [true, true, true],
  },
]

export default function MembershipPage() {
  return (
    <PublicStoreLayout>
      <div className="space-y-12 pb-12">
        {/* Hero */}
        <div className="rounded-[2.25rem] bg-gradient-to-br from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-2 border-orange-100 p-8 sm:p-12 text-center space-y-4 shadow-soft">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-extrabold text-[#FF5A36]">
            <Sparkles className="w-4 h-4 text-[#FFB800]" />
            OFFICIAL ASCEND GROUP COMPENSATION PLAN
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900">
            3 Clear Ranks. 5 Powerful Incentives.
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            Qualify in a single order as a <strong>Member</strong>, <strong>Brand Partner (≥ 2,500 PV)</strong>, or{' '}
            <strong>Brand Ambassador (≥ 10,000 PV)</strong> and unlock daily +7-day rebates and monthly leadership rewards.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-primary !px-8">
              Join Ascend Group <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/shop" className="btn-secondary !px-7">
              Browse Packages
            </Link>
          </div>
        </div>

        {/* Page 1: Official AG Packages Table */}
        <div className="bg-white rounded-3xl border-2 border-orange-100 shadow-soft overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-[#FFF7F2] via-[#FFFDF5] to-[#F2FEFA] border-b border-orange-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Official Qualification Packages</h2>
              <p className="text-xs font-semibold text-slate-500">
                Single-order PV determines your rank (PV cannot be accumulated across orders).
              </p>
            </div>
            <Link to="/shop" className="text-xs font-extrabold text-[#FF5A36] hover:underline">
              Order Now →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="bg-orange-50/40 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-orange-100">
                  <th className="py-3.5 px-5">Tier</th>
                  <th className="py-3.5 px-4">Bottles</th>
                  <th className="py-3.5 px-4">Free Item</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4">Package Total</th>
                  <th className="py-3.5 px-4">PV Earned</th>
                  <th className="py-3.5 px-5">Loyalty Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {PACKAGES.map((pkg) => (
                  <tr key={pkg.qty} className="hover:bg-orange-50/30 transition">
                    <td className="py-3.5 px-5"><TierBadge rank={pkg.rank} size="xs" /></td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-900">{pkg.qty}</td>
                    <td className="py-3.5 px-4 font-bold text-[#00A37B]">{pkg.free}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-semibold">{pkg.unit}</td>
                    <td className="py-3.5 px-4 font-black text-slate-900">{pkg.total}</td>
                    <td className="py-3.5 px-4 font-extrabold text-[#FF5A36]">{pkg.pv}</td>
                    <td className="py-3.5 px-5 font-bold text-slate-700">{pkg.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3-Tier Comparison Table */}
        <div className="bg-white rounded-3xl border-2 border-orange-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-[#FFF7F2] via-[#FFFDF5] to-[#F2FEFA] border-b-2 border-orange-100">
                  <th className="p-5 text-xs font-extrabold uppercase tracking-wider text-slate-500 w-[34%]">
                    Incentive &amp; Rules
                  </th>
                  {TIER_COLUMNS.map((code) => (
                    <th key={code} className="p-5 text-center">
                      <TierBadge rank={code} size="md" />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-orange-50/30 transition">
                    <td className="p-5">
                      <p className="font-extrabold text-slate-900 text-sm">{row.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{row.note}</p>
                    </td>
                    {row.values.map((val, i) => (
                      <td key={i} className="p-5 text-center">
                        {typeof val === 'boolean' ? (
                          val ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-[#00A37B]">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="text-slate-300 font-bold">—</span>
                          )
                        ) : (
                          <span className="text-xs sm:text-sm font-extrabold text-slate-800">{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Settlement & Withdrawal Rules (Pages 2–9) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Gift, title: '+7 Days Daily Settlement', desc: 'Introducer & Personal Repurchase Incentives are credited at 00:00, exactly 7 days after purchase date.', color: 'from-[#FF5A36] to-[#FF8A00]' },
            { icon: CalendarClock, title: '5th of Following Month', desc: 'Team Performance (5%/10%), BA Incentive (3%), and Ambassador Mentorship (1%) are settled monthly on the 5th (min. 1 PV/mo).', color: 'from-[#00C896] to-[#06B6D4]' },
            { icon: Users, title: 'Compress & Breakaway', desc: 'Members compress into their upline BP/BA for Team Performance; BA groups cleanly break away with 1% Mentorship on 1st-Gen BAs.', color: 'from-[#FFB800] to-[#F59E0B]' },
            { icon: Banknote, title: 'Weekly Bank Withdrawals', desc: 'RM 100 standard min (RM 0 fee); below RM 100 incurs RM 2.50 flat admin fee. Cutoff: Sunday 11:59:59 PM → Payout: Every Wednesday.', color: 'from-[#EC4899] to-[#8B5CF6]' },
          ].map((c) => (
            <div key={c.title} className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.color} text-white flex items-center justify-center`}>
                <c.icon className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-base">{c.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </PublicStoreLayout>
  )
}
