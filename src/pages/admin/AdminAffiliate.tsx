import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Play,
  RotateCcw,
  CheckCircle2,
  Terminal,
  Settings2,
  ListChecks,
  Network,
  Sparkles,
  AlertCircle,
  Loader2,
  Search,
  Calendar,
  Eye,
} from 'lucide-react'
import { affiliateApi } from '../../api/affiliate'
import { usersApi } from '../../api/users'
import { MLMNetworkTree } from '../../components/ui/MLMNetworkTree'
import { TierBadge } from '../../components/tier/TierBadge'
import { BonusStatementDetailModal } from '../../components/bonus/BonusStatementDetailModal'

type Tab = 'bonus-process' | 'settings' | 'commissions' | 'network'

export default function AdminAffiliate() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('bonus-process')

  // ── AG Daily (+7d) & Monthly (5th) Bonus Process State ─────────────────────
  const todayStr = new Date().toISOString().slice(0, 10)
  const thisMonthStr = todayStr.slice(0, 7)
  const [runType, setRunType] = useState<'daily' | 'monthly'>('daily')
  const [stmtDate, setStmtDate] = useState(todayStr)
  const [isRerun, setIsRerun] = useState(false)
  const [includeAllUnbonused, setIncludeAllUnbonused] = useState(true)
  const [ignore7DayHold, setIgnore7DayHold] = useState(true)
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)
  const [selectedStmtId, setSelectedStmtId] = useState<string | null>(null)
  const [processFeedback, setProcessFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const handleRunTypeChange = (nextType: 'daily' | 'monthly') => {
    setRunType(nextType)
    setStmtDate(nextType === 'monthly' ? thisMonthStr : todayStr)
  }

  const { data: runsData, isLoading: runsLoading } = useQuery({
    queryKey: ['admin-bonus-runs'],
    queryFn: () => affiliateApi.listBonusRuns({ page: 1, pageSize: 20 }),
    enabled: tab === 'bonus-process',
  })

  const activeRunId = selectedRunId || runsData?.items?.[0]?.id || null

  const { data: runDetail } = useQuery({
    queryKey: ['admin-bonus-run-detail', activeRunId],
    queryFn: () => affiliateApi.getBonusRunDetail(activeRunId!),
    enabled: tab === 'bonus-process' && !!activeRunId,
  })

  const calcMut = useMutation({
    mutationFn: () =>
      affiliateApi.calculateDailyBonus({
        stmtDate,
        runType,
        isRerun,
        includeAllUnbonused,
        ignore7DayHold,
      }),
    onSuccess: (res) => {
      setSelectedRunId(res.run.id)
      setProcessFeedback({
        type: 'ok',
        text: `Calculated ${res.run.runType.toUpperCase()} statement ${res.run.stmtDate}: ${res.run.earnerCount} earner(s), RM ${res.run.totalBonusPayout.toFixed(2)} ready for review & confirmation.`,
      })
      qc.invalidateQueries({ queryKey: ['admin-bonus-runs'] })
      qc.invalidateQueries({ queryKey: ['admin-bonus-run-detail', res.run.id] })
    },
    onError: (err: any) => {
      setProcessFeedback({ type: 'err', text: err?.response?.data?.error || 'Bonus calculation failed' })
    },
  })

  const confirmMut = useMutation({
    mutationFn: (runId: string) => affiliateApi.confirmDailyBonus(runId),
    onSuccess: (res) => {
      setProcessFeedback({
        type: 'ok',
        text: `Confirmed ${res.run.runType.toUpperCase()} statement ${res.run.stmtDate}! Incentives credited to all earner wallets and locked.`,
      })
      qc.invalidateQueries({ queryKey: ['admin-bonus-runs'] })
      qc.invalidateQueries({ queryKey: ['admin-bonus-run-detail', res.run.id] })
    },
    onError: (err: any) => {
      setProcessFeedback({ type: 'err', text: err?.response?.data?.error || 'Confirmation failed' })
    },
  })

  // ── Official AG Compensation Plan Settings State ───────────────────────────
  const { data: settings } = useQuery({
    queryKey: ['admin-affiliate-settings'],
    queryFn: affiliateApi.getSettings,
    enabled: tab === 'settings',
  })

  const [introM, setIntroM] = useState(5)
  const [introBP, setIntroBP] = useState(8)
  const [introBA, setIntroBA] = useState(10)
  const [repM, setRepM] = useState(5)
  const [repBP, setRepBP] = useState(8)
  const [repBA, setRepBA] = useState(10)
  const [teamGen1, setTeamGen1] = useState(5)
  const [teamGen2, setTeamGen2] = useState(10)
  const [baRate, setBaRate] = useState(3)
  const [mentorRate, setMentorRate] = useState(1)
  const [bpMinPV, setBpMinPV] = useState(2500)
  const [baMinPV, setBaMinPV] = useState(10000)
  const [monthlyMinPV, setMonthlyMinPV] = useState(1)
  const [holdDays, setHoldDays] = useState(7)
  const [minPayout, setMinPayout] = useState(100)
  const [belowMinFee, setBelowMinFee] = useState(2.5)
  const [isActive, setIsActive] = useState(true)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    if (!settings) return
    setIsActive(settings.isActive)
    if (settings.minPayoutAmt) setMinPayout(settings.minPayoutAmt)
    if (settings.withdrawalBelowMinFee !== undefined) setBelowMinFee(settings.withdrawalBelowMinFee)
    if (settings.teamPerfGen1Rate) setTeamGen1(settings.teamPerfGen1Rate)
    if (settings.teamPerfGen2Rate) setTeamGen2(settings.teamPerfGen2Rate)
    if (settings.baIncentiveRate) setBaRate(settings.baIncentiveRate)
    if (settings.baMentorshipRate) setMentorRate(settings.baMentorshipRate)
    if (settings.brandPartnerMinPv) setBpMinPV(settings.brandPartnerMinPv)
    if (settings.brandAmbassadorMinPv) setBaMinPV(settings.brandAmbassadorMinPv)
    if (settings.monthlyMinPersonalPv) setMonthlyMinPV(settings.monthlyMinPersonalPv)
    if (settings.dailySettlementDays !== undefined) setHoldDays(settings.dailySettlementDays)
    try {
      const ir = JSON.parse(settings.introducerRates || '{}')
      if (ir.M !== undefined) setIntroM(ir.M)
      if (ir.BP !== undefined) setIntroBP(ir.BP)
      if (ir.BA !== undefined) setIntroBA(ir.BA)
    } catch { /* defaults */ }
    try {
      const rr = JSON.parse(settings.repurchaseRates || '{}')
      if (rr.M !== undefined) setRepM(rr.M)
      if (rr.BP !== undefined) setRepBP(rr.BP)
      if (rr.BA !== undefined) setRepBA(rr.BA)
    } catch { /* defaults */ }
  }, [settings])

  const saveSettingsMut = useMutation({
    mutationFn: () =>
      affiliateApi.updateSettings({
        introducerRates: { M: introM, BP: introBP, BA: introBA },
        repurchaseRates: { M: repM, BP: repBP, BA: repBA },
        teamPerfGen1Rate: teamGen1,
        teamPerfGen2Rate: teamGen2,
        baIncentiveRate: baRate,
        baMentorshipRate: mentorRate,
        brandPartnerMinPv: bpMinPV,
        brandAmbassadorMinPv: baMinPV,
        monthlyMinPersonalPv: monthlyMinPV,
        dailySettlementDays: holdDays,
        minPayoutAmt: minPayout,
        withdrawalBelowMinFee: belowMinFee,
        isActive,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-affiliate-settings'] })
      setSavedMsg(true)
      setTimeout(() => setSavedMsg(false), 2500)
    },
  })

  // ── Commissions Tab ────────────────────────────────────────────────────────
  const { data: commsData } = useQuery({
    queryKey: ['admin-all-commissions'],
    queryFn: () => affiliateApi.listCommissions({ page: 1 }),
    enabled: tab === 'commissions',
  })

  // ── Network Inspector Tab ──────────────────────────────────────────────────
  const [userSearch, setUserSearch] = useState('')
  const [treeUserId, setTreeUserId] = useState<string | null>(null)
  const { data: usersData } = useQuery({
    queryKey: ['admin-users-tree-search', userSearch],
    queryFn: () => usersApi.list({ search: userSearch, pageSize: 10 }),
    enabled: tab === 'network',
  })
  const { data: adminTree } = useQuery({
    queryKey: ['admin-network-tree', treeUserId],
    queryFn: () => affiliateApi.adminNetworkTree(treeUserId!),
    enabled: tab === 'network' && !!treeUserId,
  })

  const tabs: { id: Tab; label: string; icon: typeof Play }[] = [
    { id: 'bonus-process', label: 'Daily & Monthly Bonus Process', icon: Play },
    { id: 'settings', label: 'AG Plan Rules & Rates', icon: Settings2 },
    { id: 'commissions', label: 'Incentive Ledger', icon: ListChecks },
    { id: 'network', label: 'Network Tree', icon: Network },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Official AG Compensation Engine</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">AG Bonus Process Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Run Daily (+7d Introducer &amp; Repurchase) and Monthly (5th Team Performance, BA 3%, Mentorship 1%) cycles, inspect logs, and confirm payouts.
          </p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border-2 border-orange-100 w-fit shadow-soft">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm'
                : 'text-slate-600 hover:bg-orange-50 hover:text-[#FF5A36]'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1: DAILY & MONTHLY BONUS PROCESS RUNNER & OBSERVER ────────── */}
      {tab === 'bonus-process' && (
        <div className="space-y-6">
          {processFeedback && (
            <div
              className={`rounded-2xl px-5 py-3.5 text-sm font-bold flex items-center gap-2 ${
                processFeedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-600 border border-rose-200'
              }`}
            >
              {processFeedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {processFeedback.text}
            </div>
          )}

          {/* Runner Control Bar */}
          <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FFB800]" /> Run AG Bonus Calculation
              </h2>
              <div className="flex gap-1.5 bg-orange-50 p-1 rounded-2xl border border-orange-100">
                <button
                  type="button"
                  onClick={() => handleRunTypeChange('daily')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    runType === 'daily' ? 'bg-[#FF5A36] text-white' : 'text-slate-600 hover:text-[#FF5A36]'
                  }`}
                >
                  Daily (+7d: Introducer &amp; Repurchase)
                </button>
                <button
                  type="button"
                  onClick={() => handleRunTypeChange('monthly')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    runType === 'monthly' ? 'bg-violet-600 text-white' : 'text-slate-600 hover:text-violet-600'
                  }`}
                >
                  Monthly (5th: Team Perf + BA 3% + Mentor 1%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3">
                <label className="label flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#FF5A36]" /> {runType === 'monthly' ? 'Bonus Month' : 'Statement Date'}
                </label>
                <input
                  type={runType === 'monthly' ? 'month' : 'date'}
                  value={stmtDate}
                  onChange={(e) => setStmtDate(e.target.value)}
                  className="input"
                />
              </div>
              <div className="md:col-span-5 flex flex-wrap items-center gap-4 pb-2.5">
                {runType === 'daily' && (
                  <>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeAllUnbonused}
                        onChange={(e) => setIncludeAllUnbonused(e.target.checked)}
                        className="rounded border-orange-300 text-[#FF5A36]"
                      />
                      All unbonused paid orders
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ignore7DayHold}
                        onChange={(e) => setIgnore7DayHold(e.target.checked)}
                        className="rounded border-orange-300 text-[#FF5A36]"
                      />
                      Ignore +7d hold (Demo)
                    </label>
                  </>
                )}
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRerun}
                    onChange={(e) => setIsRerun(e.target.checked)}
                    className="rounded border-orange-300 text-[#FF5A36]"
                  />
                  Rerun (overwrite unconfirmed)
                </label>
              </div>
              <div className="md:col-span-4 flex gap-2 justify-end">
                <button
                  onClick={() => {
                    setProcessFeedback(null)
                    calcMut.mutate()
                  }}
                  disabled={calcMut.isPending}
                  className="btn-primary !py-3 !px-5 !text-xs flex-1"
                >
                  {calcMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : isRerun ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isRerun ? `Rerun ${runType === 'monthly' ? 'Monthly' : 'Daily'}` : `Calculate ${runType === 'monthly' ? 'Monthly' : 'Daily'} Bonus`}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Run History Sidebar */}
            <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-orange-100 p-5 shadow-soft space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">Bonus Run History</h3>
              {runsLoading ? (
                <p className="text-xs text-slate-400 py-6 text-center">Loading runs...</p>
              ) : !runsData?.items?.length ? (
                <p className="text-xs text-slate-400 py-6 text-center">No bonus runs yet. Click Calculate Bonus above.</p>
              ) : (
                <div className="space-y-2 max-h-[540px] overflow-y-auto">
                  {runsData.items.map((r: any) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRunId(r.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition ${
                        activeRunId === r.id
                          ? 'border-[#FF5A36] bg-orange-50/70'
                          : 'border-slate-100 hover:border-orange-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-slate-900">{r.stmtDate}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${r.runType === 'monthly' ? 'bg-violet-100 text-violet-700' : 'bg-orange-100 text-[#E84420]'}`}>
                            {r.runType || 'daily'}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            r.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500">
                        <span>{r.earnerCount} earners • PV {(r.totalPv || r.totalBv || 0).toFixed(0)}</span>
                        <span className="text-[#FF5A36] font-black">RM {(r.totalBonusPayout || 0).toFixed(2)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Run Observer */}
            <div className="lg:col-span-8 space-y-5">
              {runDetail ? (
                <>
                  <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                          {(runDetail.run.runType || 'daily').toUpperCase()} Statement: {runDetail.run.stmtDate}
                        </p>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          Status:{' '}
                          <span className={runDetail.run.status === 'confirmed' ? 'text-[#00A37B]' : 'text-amber-600'}>
                            {runDetail.run.status.toUpperCase()}
                          </span>
                        </h3>
                      </div>
                      {runDetail.run.status === 'calculated' && (
                        <button
                          onClick={() => confirmMut.mutate(runDetail.run.id)}
                          disabled={confirmMut.isPending}
                          className="btn-mint !py-2.5 !px-5 !text-xs"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {confirmMut.isPending ? 'Crediting Wallets...' : 'Confirm & Credit Wallets'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {[
                        { label: 'Total PV', val: (runDetail.run.totalPv || runDetail.run.totalBv || 0).toFixed(0) },
                        { label: 'Introducer', val: `RM ${(runDetail.run.totalIntroducerBonus ?? 0).toFixed(2)}` },
                        { label: 'Repurchase', val: `RM ${(runDetail.run.totalRepurchaseBonus ?? 0).toFixed(2)}` },
                        { label: 'Team Perf', val: `RM ${(runDetail.run.totalTeamPerfBonus ?? 0).toFixed(2)}` },
                        { label: 'BA 3%', val: `RM ${(runDetail.run.totalBaIncentiveBonus ?? 0).toFixed(2)}` },
                        { label: 'Mentor 1%', val: `RM ${(runDetail.run.totalBaMentorshipBonus ?? 0).toFixed(2)}` },
                      ].map((m) => (
                        <div key={m.label} className="rounded-2xl bg-orange-50/60 border border-orange-100 p-3">
                          <p className="text-[10px] font-extrabold uppercase text-slate-400">{m.label}</p>
                          <p className="text-sm font-black text-slate-900 mt-1">{m.val}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Execution Logs */}
                  <div className="bg-white rounded-3xl border-2 border-emerald-100 p-6 shadow-soft space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-[#00A37B]" /> AG Bonus Engine Execution Logs
                    </h3>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 font-mono text-[11px] text-slate-700 space-y-1 max-h-64 overflow-y-auto">
                      {(runDetail.logs || []).map((line: string, idx: number) => (
                        <div
                          key={idx}
                          className={
                            line.includes('====')
                              ? 'font-extrabold text-[#FF5A36] pt-1'
                              : line.includes('CONFIRM COMPLETE') || line.includes('DONE')
                              ? 'font-extrabold text-[#00A37B]'
                              : ''
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Member Breakdown Table */}
                  <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Member Incentive Statements ({runDetail.records?.length || 0})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            <th className="py-2.5 pr-2">Member</th>
                            <th className="py-2.5 pr-2">Rank</th>
                            <th className="py-2.5 pr-2 text-right">Intro</th>
                            <th className="py-2.5 pr-2 text-right">Repurch</th>
                            <th className="py-2.5 pr-2 text-right">Team</th>
                            <th className="py-2.5 pr-2 text-right">BA 3%</th>
                            <th className="py-2.5 pr-2 text-right">Mentor 1%</th>
                            <th className="py-2.5 pr-2 text-right">Total</th>
                            <th className="py-2.5 text-right">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-orange-50">
                          {(runDetail.records || []).map((rec: any) => (
                            <tr key={rec.id} className="hover:bg-orange-50/40">
                              <td className="py-2.5 pr-2">
                                <p className="font-extrabold text-slate-900">{rec.memberName}</p>
                                <p className="font-mono text-[10px] text-slate-400">{rec.memberCode}</p>
                              </td>
                              <td className="py-2.5 pr-2"><TierBadge rank={rec.highestRank} size="xs" /></td>
                              <td className="py-2.5 pr-2 text-right font-bold text-[#00A37B]">{(rec.introducerBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 pr-2 text-right font-bold text-cyan-600">{(rec.repurchaseBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 pr-2 text-right font-bold text-amber-600">{(rec.teamPerfBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 pr-2 text-right font-bold text-rose-600">{(rec.baIncentiveBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 pr-2 text-right font-bold text-violet-600">{(rec.baMentorshipBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 pr-2 text-right font-black text-slate-900">RM {(rec.totalBonus ?? 0).toFixed(2)}</td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedStmtId(rec.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold text-[11px]"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-3xl border-2 border-dashed border-orange-200 p-12 text-center text-sm font-bold text-slate-400">
                  Select a bonus run on the left or click &ldquo;Calculate Bonus&rdquo; above.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: OFFICIAL AG PLAN CONFIGURATION ─────────────────────────── */}
      {tab === 'settings' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 sm:p-8 shadow-soft space-y-6 max-w-4xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Official AG Compensation Plan Parameters</h2>
            {savedMsg && (
              <span className="text-xs font-extrabold text-[#00A37B] bg-emerald-50 px-3 py-1 rounded-full">
                Saved successfully!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Introducer — Member (%)</label>
              <input type="number" step="0.5" value={introM} onChange={(e) => setIntroM(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Introducer — Brand Partner (%)</label>
              <input type="number" step="0.5" value={introBP} onChange={(e) => setIntroBP(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Introducer — Brand Ambassador (%)</label>
              <input type="number" step="0.5" value={introBA} onChange={(e) => setIntroBA(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">Repurchase — Member (%)</label>
              <input type="number" step="0.5" value={repM} onChange={(e) => setRepM(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Repurchase — Brand Partner (%)</label>
              <input type="number" step="0.5" value={repBP} onChange={(e) => setRepBP(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Repurchase — Brand Ambassador (%)</label>
              <input type="number" step="0.5" value={repBA} onChange={(e) => setRepBA(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">Team Perf 1st Gen (%)</label>
              <input type="number" step="0.5" value={teamGen1} onChange={(e) => setTeamGen1(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Team Perf 2nd Gen (%)</label>
              <input type="number" step="0.5" value={teamGen2} onChange={(e) => setTeamGen2(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">BA Breakaway Incentive (%)</label>
              <input type="number" step="0.5" value={baRate} onChange={(e) => setBaRate(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">Ambassador Mentorship (%)</label>
              <input type="number" step="0.5" value={mentorRate} onChange={(e) => setMentorRate(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">BP Single-Order Min PV</label>
              <input type="number" value={bpMinPV} onChange={(e) => setBpMinPV(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">BA Single-Order Min PV</label>
              <input type="number" value={baMinPV} onChange={(e) => setBaMinPV(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">Monthly Min Personal PV</label>
              <input type="number" value={monthlyMinPV} onChange={(e) => setMonthlyMinPV(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Daily Settlement Hold (Days)</label>
              <input type="number" value={holdDays} onChange={(e) => setHoldDays(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Standard Min Withdrawal (RM)</label>
              <input type="number" value={minPayout} onChange={(e) => setMinPayout(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Below-Min Admin Fee (RM)</label>
              <input type="number" step="0.5" value={belowMinFee} onChange={(e) => setBelowMinFee(Number(e.target.value))} className="input" />
            </div>
          </div>

          <button onClick={() => saveSettingsMut.mutate()} disabled={saveSettingsMut.isPending} className="btn-primary !px-8">
            {saveSettingsMut.isPending ? 'Saving...' : 'Save AG Plan Settings'}
          </button>
        </div>
      )}

      {/* ── TAB 3: INCENTIVE LEDGER ───────────────────────────────────────── */}
      {tab === 'commissions' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-3">Date</th>
                <th className="py-3 pr-3">Ref / Order No.</th>
                <th className="py-3 pr-3">Earner</th>
                <th className="py-3 pr-3">Incentive Type</th>
                <th className="py-3 pr-3 text-right">Basis PV</th>
                <th className="py-3 pr-3 text-right">Rate</th>
                <th className="py-3 pr-3 text-right">Payout</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {(commsData?.items || []).map((c: any) => (
                <tr key={c.id} className="hover:bg-orange-50/40">
                  <td className="py-3 pr-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString('en-MY')}</td>
                  <td className="py-3 pr-3 font-mono font-bold text-slate-800">{c.orderNo}</td>
                  <td className="py-3 pr-3 font-bold text-slate-900">
                    {c.referrer ? `${c.referrer.firstName} ${c.referrer.lastName}` : c.referrerId.slice(0, 8)}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-100 text-[#E84420]">
                      {c.bonusType || 'INTRODUCER'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right font-semibold">{(c.orderBv || c.saleAmount || 0).toFixed(2)}</td>
                  <td className="py-3 pr-3 text-right font-bold">{c.commissionRate}%</td>
                  <td className="py-3 pr-3 text-right font-black text-[#00A37B]">+RM {c.commissionAmt.toFixed(2)}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${c.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── TAB 4: NETWORK TREE INSPECTOR ─────────────────────────────────── */}
      {tab === 'network' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-orange-100 p-5 shadow-soft space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search member name or email..."
                className="input !pl-10 !py-2.5 !text-xs"
              />
            </div>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {(usersData?.items || []).map((u) => (
                <button
                  key={u.id}
                  onClick={() => setTreeUserId(u.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between ${
                    treeUserId === u.id ? 'border-[#FF5A36] bg-orange-50' : 'border-slate-100 hover:bg-orange-50/40'
                  }`}
                >
                  <div>
                    <p className="font-extrabold text-xs text-slate-900">{u.firstName} {u.lastName}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </div>
                  <TierBadge rank={u.memberRank || u.highestRank} size="xs" />
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-8 bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft">
            {adminTree ? (
              <MLMNetworkTree root={adminTree} allowAdminNav onSelectNode={(uid) => setTreeUserId(uid)} />
            ) : (
              <p className="text-sm text-slate-400 text-center py-12">Select a member on the left to inspect their sponsor tree (you can click View Upline all the way up to Root).</p>
            )}
          </div>
        </div>
      )}

      {selectedStmtId && (
        <BonusStatementDetailModal
          statementId={selectedStmtId}
          mode="admin"
          onClose={() => setSelectedStmtId(null)}
        />
      )}
    </div>
  )
}
