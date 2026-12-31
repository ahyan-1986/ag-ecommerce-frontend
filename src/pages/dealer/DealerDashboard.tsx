import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { affiliateApi } from '../../api/affiliate'
import { ShoppingCart, Users, Crown, TrendingUp, Award } from 'lucide-react'
import { TierBadge } from '../../components/tier/TierBadge'

export default function DealerDashboard() {
  const { user } = useAuth()
  const { isZh } = useLanguage()

  const { data: networkStats } = useQuery({
    queryKey: ['dealer-network-stats'],
    queryFn: affiliateApi.myNetworkStats,
  })

  return (
    <div className="space-y-6">
      {/* Bright Dopamine Welcome Banner */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-2 border-orange-100 shadow-soft relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-[#FFB800]" />
            <span className="text-[#FF5A36] text-xs font-extrabold uppercase tracking-wider">
              {isZh ? 'Ascend Group 品牌合伙人中心' : 'Ascend Group Partner Portal'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isZh ? `欢迎回来，${user?.firstName}！` : `Welcome back, ${user?.firstName}!`}
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm max-w-xl">
            {isZh
              ? '管理您的订单、查看团队组织树，并实时追踪 AG 官方 5 大奖励收益。'
              : 'Track your orders, grow your Ascend network tree, and monitor your Official AG 5-Incentive rewards.'}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          to="/dealer/orders"
          className="flex items-center gap-4 p-5 rounded-3xl bg-white border-2 border-orange-100 hover:border-[#FF5A36] shadow-soft transition group"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF8A00] flex items-center justify-center text-white shrink-0">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <p className="font-extrabold text-slate-900 text-sm">{isZh ? '合伙人订单' : 'Partner Orders'}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {isZh ? '选购官方 AG 套装并累积 PV' : 'Order official AG packages and earn PV'}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-4 p-5 rounded-3xl bg-white border-2 border-amber-100 shadow-soft">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFB800] to-[#F59E0B] flex items-center justify-center text-white shrink-0">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="font-extrabold text-slate-900 text-sm">{isZh ? '当前级别' : 'Current Rank'}</p>
            <div className="mt-1">
              <TierBadge rank={user?.memberRank || user?.highestRank} size="xs" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5 rounded-3xl bg-white border-2 border-emerald-100 shadow-soft sm:col-span-2 lg:col-span-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00C896] to-[#06B6D4] flex items-center justify-center text-white shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
              {isZh ? '累计奖励收益' : 'Total Rewards Earned'}
            </p>
            <p className="text-xl font-black text-[#00A37B]">
              RM {(networkStats?.totalEarned || 0).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border-2 border-orange-100 shadow-soft sm:col-span-2 lg:col-span-3">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-[#FF5A36] shrink-0">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 text-base">
                {isZh ? '拓展您的 Ascend 团队' : 'Grow Your Ascend Network'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {networkStats?.totalDownline
                  ? `You currently have ${networkStats.totalDownline} active member(s) in your network.`
                  : 'Share your personal replicated link to earn RM10 Cash Vouchers and 5%–10% Introducer Incentives!'}
              </p>
            </div>
          </div>
          <Link to="/referral" className="btn-primary !py-2.5 !px-6 !text-xs shrink-0">
            {isZh ? '分享推广链接' : 'Share Referral Link'}
          </Link>
        </div>
      </div>
    </div>
  )
}
