import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Copy, CheckCircle2, Users, Crown, Sparkles, GitBranch } from 'lucide-react'
import { affiliateApi } from '../../api/affiliate'
import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'
import { MLMNetworkTree } from '../../components/ui/MLMNetworkTree'
import { TierBadge } from '../../components/tier/TierBadge'

export default function ReferralPage() {
  const { user } = useAuth()
  const { isZh } = useLanguage()
  const [copied, setCopied] = useState(false)

  const { data: stats } = useQuery({
    queryKey: ['mlm-network-stats'],
    queryFn: affiliateApi.myNetworkStats,
  })
  const { data: sponsor } = useQuery({
    queryKey: ['my-sponsor'],
    queryFn: affiliateApi.mySponsor,
  })
  const { data: tree, isLoading: treeLoading } = useQuery({
    queryKey: ['my-network-tree'],
    queryFn: affiliateApi.myNetworkTree,
  })

  const code = stats?.myReferralCode || user?.referralCode || ''
  const referralUrl = code ? `${window.location.origin}/register/${code}` : ''

  const handleCopy = () => {
    if (!referralUrl) return
    navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
          {isZh ? '积分与奖励' : 'Loyalty & Rewards'}
        </p>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          {isZh ? '我的 Ascend 圈层' : 'My Ascend Circle'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {isZh
            ? '查看您的推荐网络树、好友会员层级，以及 15% 推荐回馈与高达 45% 领袖级差奖金。'
            : 'Explore your referral circle tree, member tier badges, 15% Rebate Bonus (L0/L1/L2) and Leadership Bonus (up to 45%).'}
        </p>
      </div>

      {/* Share Link + KPI Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-gradient-to-r from-[#FFF4F1] via-white to-[#ECFEF9] rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFB800]" />
              {isZh ? '专属邀请注册链接' : 'Your Personal Invite Link'}
            </h2>
            <TierBadge rank={user?.memberRank || user?.highestRank} size="sm" />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 bg-white border border-orange-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 truncate">
              {referralUrl || '—'}
            </div>
            <button onClick={handleCopy} className="btn-primary !py-2.5 !px-5 !text-xs shrink-0">
              {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? (isZh ? '已复制!' : 'Copied!') : (isZh ? '复制链接' : 'Copy Link')}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border-2 border-emerald-100 p-6 shadow-soft flex flex-col justify-between">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            {isZh ? '推荐人 (上线)' : 'Invited By (Sponsor)'}
          </p>
          {sponsor?.hasSponsor ? (
            <div className="mt-2 space-y-1">
              <p className="font-extrabold text-slate-900 text-base">{sponsor.firstName} {sponsor.lastName}</p>
              <div className="flex items-center gap-2">
                <TierBadge rank={(sponsor as any).memberRank} size="xs" />
                <span className="font-mono text-xs font-bold text-[#00A37B]">{sponsor.referralCode}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm font-bold text-slate-600 mt-2">Ascend Group Direct</p>
          )}
        </div>
      </div>

      {/* Aameba RB & LRB Rate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-5 shadow-soft">
          <p className="text-[11px] font-extrabold uppercase text-slate-400">{isZh ? '直推人数 (L1)' : 'Direct Circle (L1)'}</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats?.directReferrals ?? 0}</p>
          <p className="text-xs font-bold text-[#00A37B] mt-1">15% Rebate Bonus (RB)</p>
        </div>
        <div className="bg-white rounded-3xl border-2 border-cyan-100 p-5 shadow-soft">
          <p className="text-[11px] font-extrabold uppercase text-slate-400">{isZh ? '总圈层人数' : 'Total Circle Size'}</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats?.totalDownline ?? 0}</p>
          <p className="text-xs font-bold text-cyan-600 mt-1">L0 / L1 / L2 = 15% each</p>
        </div>
        <div className="bg-white rounded-3xl border-2 border-amber-100 p-5 shadow-soft">
          <p className="text-[11px] font-extrabold uppercase text-slate-400">{isZh ? '领袖级差奖 (LRB)' : 'Leadership Bonus (LRB)'}</p>
          <p className="text-xl font-black text-slate-900 mt-1.5">15% • 30% • 45%</p>
          <p className="text-xs font-bold text-amber-600 mt-1 flex items-center gap-1">
            <Crown className="w-3.5 h-3.5" /> S1 / S2 / S3 Differential
          </p>
        </div>
        <div className="bg-white rounded-3xl border-2 border-emerald-100 p-5 shadow-soft">
          <p className="text-[11px] font-extrabold uppercase text-slate-400">{isZh ? '累计获得奖金' : 'Total Bonus Earned'}</p>
          <p className="text-3xl font-black text-[#00A37B] mt-1">{(stats?.totalEarned ?? 0).toFixed(2)} pts</p>
          <p className="text-xs font-bold text-slate-400 mt-1">1 pt = RM 1.00</p>
        </div>
      </div>

      {/* Interactive Sponsor Tree with Tier Badges */}
      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 sm:p-7 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-[#FF5A36]" />
            {isZh ? 'Ascend 圈层网络图' : 'Ascend Circle Network Tree'}
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
            <Users className="w-4 h-4 text-[#00C896]" /> {stats?.totalDownline ?? 0} {isZh ? '位成员' : 'members'}
          </span>
        </div>
        {treeLoading ? (
          <p className="text-sm text-slate-400 py-10 text-center">Loading your circle tree...</p>
        ) : tree ? (
          <MLMNetworkTree root={tree} />
        ) : (
          <p className="text-sm text-slate-400 py-10 text-center">No circle members yet. Share your link to start growing!</p>
        )}
      </div>
    </div>
  )
}
