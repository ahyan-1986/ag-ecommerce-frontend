import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CalendarCheck,
  Sparkles,
  Share2,
  Gift,
  Cake,
  Users,
  CheckCircle2,
  AlertCircle,
  Dices,
} from 'lucide-react'
import { roadmapApi } from '../../api/roadmap'
import { useAuth } from '../../contexts/AuthContext'

const STREAK_DAYS = [
  { day: 1, pts: 5 },
  { day: 2, pts: 5 },
  { day: 3, pts: 10 },
  { day: 4, pts: 10 },
  { day: 5, pts: 15 },
  { day: 6, pts: 15 },
  { day: 7, pts: 25 },
]

const SHARE_PLATFORMS = [
  { key: 'whatsapp', label: 'WhatsApp', color: 'bg-emerald-500 text-white' },
  { key: 'facebook', label: 'Facebook', color: 'bg-blue-500 text-white' },
  { key: 'instagram', label: 'Instagram', color: 'bg-gradient-to-r from-pink-500 to-amber-500 text-white' },
  { key: 'tiktok', label: 'TikTok', color: 'bg-slate-800 text-white' },
  { key: 'xhs', label: 'Xiaohongshu (XHS)', color: 'bg-rose-500 text-white' },
]

const COMMUNITIES = [
  { name: 'Wellness & Gut Health Circle', members: '1,240+ members', tag: 'Seabuck · Tribiotics · Fitobiotics', accent: 'from-orange-50 to-amber-50 border-orange-200' },
  { name: 'Glow & Botanical Beauty Club', members: '860+ members', tag: 'Lumibiotics · Cleanser · Hydra Mist', accent: 'from-pink-50 to-rose-50 border-pink-200' },
  { name: 'Healthy Coffee & Lifestyle Hub', members: '620+ members', tag: 'Wellness Coffee · Daily Routines', accent: 'from-emerald-50 to-teal-50 border-emerald-200' },
]

export default function RewardsHubPage() {
  const qc = useQueryClient()
  const { user } = useAuth()
  const [spinning, setSpinning] = useState(false)
  const [spinPrize, setSpinPrize] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const { data: status } = useQuery({
    queryKey: ['engagement-status'],
    queryFn: roadmapApi.getEngagementStatus,
  })

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['engagement-status'] })
    qc.invalidateQueries({ queryKey: ['member-dashboard'] })
    qc.invalidateQueries({ queryKey: ['my-wallet'] })
    qc.invalidateQueries({ queryKey: ['my-vouchers'] })
  }

  const checkInMut = useMutation({
    mutationFn: roadmapApi.dailyCheckIn,
    onSuccess: (res) => {
      setFeedback({ type: 'ok', text: `Day ${res.streakDay} Check-in complete! +${res.pointsAwarded} Loyalty Points credited!` })
      invalidateAll()
    },
    onError: (e: any) => setFeedback({ type: 'err', text: e?.response?.data?.error || 'Check-in failed' }),
  })

  const shareMut = useMutation({
    mutationFn: (platform: string) =>
      roadmapApi.shareAndEarn({ productName: 'Seabuck Elixir & AG Wellness', platform }),
    onSuccess: (res, platform) => {
      const shareUrl = `${window.location.origin}/shop?ref=${user?.referralCode || ''}`
      navigator.clipboard?.writeText(shareUrl).catch(() => {})
      setFeedback({ type: 'ok', text: `Shared to ${platform.toUpperCase()}! Link copied & +${res.pointsAwarded} Loyalty Points earned!` })
      invalidateAll()
    },
    onError: (e: any) => setFeedback({ type: 'err', text: e?.response?.data?.error || 'Share failed' }),
  })

  const spinMut = useMutation({
    mutationFn: async () => {
      setSpinning(true)
      await new Promise((r) => setTimeout(r, 900))
      return roadmapApi.playSpin()
    },
    onSuccess: (res) => {
      setSpinning(false)
      setSpinPrize(res.prizeLabel)
      setFeedback({ type: 'ok', text: `Congratulations! You won ${res.prizeLabel} on Play & Redeem!` })
      invalidateAll()
    },
    onError: (e: any) => {
      setSpinning(false)
      setFeedback({ type: 'err', text: e?.response?.data?.error || 'No spins remaining today' })
    },
  })

  const birthdayMut = useMutation({
    mutationFn: roadmapApi.claimBirthday,
    onSuccess: (res) => {
      setFeedback({ type: 'ok', text: `Happy Birthday! Voucher ${res.voucherCode} (RM20) added to My Vouchers!` })
      invalidateAll()
    },
    onError: (e: any) => setFeedback({ type: 'err', text: e?.response?.data?.error || 'Birthday claim failed' }),
  })

  const streak = status?.currentStreak ?? 0

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Member Benefits Hub</p>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Daily Check-in, Play &amp; Share Rewards</h1>
        <p className="text-sm text-slate-500 mt-1">
          Check in daily, spin Play &amp; Redeem, share products on social media, and claim your Birthday Treat!
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-5 py-3.5 text-sm font-bold flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-600 border border-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {feedback.text}
        </div>
      )}

      {/* ── 1. Daily Check-In 7-Day Streak ────────────────────────────────── */}
      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 sm:p-7 shadow-soft space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-[#FF5A36]" /> Daily Check-in Streak
            </h2>
            <p className="text-xs text-slate-500">
              Current streak: <strong className="text-[#FF5A36]">{streak} day(s)</strong> • Collect up to +25 Loyalty Points on Day 7!
            </p>
          </div>
          <button
            onClick={() => checkInMut.mutate()}
            disabled={status?.checkedInToday || checkInMut.isPending}
            className="btn-primary !py-2.5 !px-6 !text-xs disabled:opacity-50"
          >
            {status?.checkedInToday ? 'Checked In Today ✓' : `Check In (+${status?.nextRewardPoints ?? 5} pts)`}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {STREAK_DAYS.map((d) => {
            const done = d.day <= streak
            return (
              <div
                key={d.day}
                className={`rounded-2xl p-3 text-center border-2 transition ${
                  done
                    ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 text-[#00A37B]'
                    : d.day === streak + 1 && !status?.checkedInToday
                    ? 'bg-orange-50 border-[#FF5A36] text-[#FF5A36]'
                    : 'bg-slate-50 border-slate-100 text-slate-400'
                }`}
              >
                <p className="text-[10px] font-black uppercase">Day {d.day}</p>
                <p className="text-sm font-black mt-1">+{d.pts}</p>
                <p className="text-[9px] font-bold">{done ? 'Claimed' : 'pts'}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 2. Play & Redeem Wheel + Birthday Treat ───────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] rounded-3xl border-2 border-orange-200 p-6 shadow-soft flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#FF5A36] text-[11px] font-extrabold border border-orange-200">
              <Dices className="w-3.5 h-3.5" /> Play &amp; Redeem
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">Daily Lucky Spin Wheel</h2>
            <p className="text-xs text-slate-600">
              1 free spin every day! Win up to <strong>+50 Loyalty Points</strong> or an instant <strong>RM10 Cash Voucher</strong>.
            </p>
          </div>

          <div className="flex items-center justify-center py-4">
            <div
              className={`w-36 h-36 rounded-full bg-gradient-to-tr from-[#FF5A36] via-[#FFB800] to-[#00C896] p-1.5 shadow-pop flex items-center justify-center transition-transform duration-700 ${
                spinning ? 'animate-spin' : ''
              }`}
            >
              <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center text-center p-3">
                <Sparkles className="w-6 h-6 text-[#FFB800] mb-1" />
                <span className="text-xs font-black text-slate-900">
                  {spinning ? 'Spinning...' : spinPrize || 'Win Points or RM10!'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => spinMut.mutate()}
            disabled={(status?.spinsLeftToday ?? 0) <= 0 || spinMut.isPending}
            className="btn-primary w-full disabled:opacity-50"
          >
            <Gift className="w-4 h-4" />
            {(status?.spinsLeftToday ?? 0) > 0 ? 'Spin Now (1 Free Spin Left)' : 'Come Back Tomorrow!'}
          </button>
        </div>

        {/* Share & Earn + Birthday Treat */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border-2 border-cyan-100 p-6 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-cyan-600" /> Share &amp; Earn Points
              </h2>
              <span className="text-xs font-extrabold text-[#00A37B]">
                {status?.sharesToday ?? 0} / {status?.dailyShareCap ?? 3} today
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Share your personal store link to social media and earn <strong>+5 Loyalty Points</strong> per share!
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {SHARE_PLATFORMS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => shareMut.mutate(p.key)}
                  disabled={shareMut.isPending || (status?.sharesToday ?? 0) >= (status?.dailyShareCap ?? 3)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-sm hover:opacity-90 transition disabled:opacity-40 ${p.color}`}
                >
                  {p.label} (+5 pts)
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 rounded-3xl border-2 border-pink-200 p-6 shadow-soft flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Cake className="w-5 h-5 text-pink-500" /> Birthday Month Treat
              </h2>
              <p className="text-xs text-slate-600">
                Enjoy an exclusive <strong>RM20 Birthday Voucher</strong> during your birthday month!
              </p>
            </div>
            <button
              onClick={() => birthdayMut.mutate()}
              disabled={status?.birthdayClaimed || !status?.birthdayEligible || birthdayMut.isPending}
              className="btn-mint !py-2.5 !px-5 !text-xs shrink-0 disabled:opacity-50"
            >
              {status?.birthdayClaimed ? 'Claimed ✓' : 'Claim RM20'}
            </button>
          </div>
        </div>
      </div>

      {/* ── 3. Product Communities (Page 4 #9) ────────────────────────────── */}
      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-[#00A37B]" /> Exclusive Product Communities
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMMUNITIES.map((c) => (
            <div key={c.name} className={`rounded-2xl bg-gradient-to-br ${c.accent} border-2 p-5 space-y-2`}>
              <p className="text-sm font-extrabold text-slate-900">{c.name}</p>
              <p className="text-xs font-bold text-[#FF5A36]">{c.tag}</p>
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-bold text-slate-500">{c.members}</span>
                <span className="px-3 py-1 rounded-full bg-white text-xs font-extrabold text-[#00A37B] border border-emerald-200">
                  Joined ✓
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
