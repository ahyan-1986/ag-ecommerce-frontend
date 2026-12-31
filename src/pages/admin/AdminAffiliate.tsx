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
} from 'lucide-react'
import { affiliateApi } from '../../api/affiliate'
import { usersApi } from '../../api/users'
import { MLMNetworkTree } from '../../components/ui/MLMNetworkTree'
import { TierBadge } from '../../components/tier/TierBadge'

type Tab = 'bonus-process' | 'settings' | 'commissions' | 'network'

export default function AdminAffiliate() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<Tab>('bonus-process')

  // ── Daily Bonus Process Runner State ───────────────────────────────────────
  const todayStr = new Date().toISOString().slice(0, 10)
  const [stmtDate, setStmtDate] = useState(todayStr)
  const [isRerun, setIsRerun] = useState(false)
  const [includeAllUnbonused, setIncludeAllUnbonused] = useState(true)
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)
  const [processFeedback, setProcessFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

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
    mutationFn: () => affiliateApi.calculateDailyBonus({ stmtDate, isRerun, includeAllUnbonused }),
    onSuccess: (res) => {
      setSelectedRunId(res.run.id)
      setProcessFeedback({
        type: 'ok',
        text: `Calculated statement ${res.run.stmtDate}: ${res.run.earnerCount} earner(s), ${res.run.totalBonusPayout.toFixed(2)} pts ready for review & confirmation.`,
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
        text: `Confirmed statement ${res.run.stmtDate}! Loyalty Points credited to all earners and locked.`,
      })
      qc.invalidateQueries({ queryKey: ['admin-bonus-runs'] })
      qc.invalidateQueries({ queryKey: ['admin-bonus-run-detail', res.run.id] })
    },
    onError: (err: any) => {
      setProcessFeedback({ type: 'err', text: err?.response?.data?.error || 'Confirmation failed' })
    },
  })

  // ── MLM Settings State ─────────────────────────────────────────────────────
  const { data: settings } = useQuery({
    queryKey: ['admin-affiliate-settings'],
    queryFn: affiliateApi.getSettings,
    enabled: tab === 'settings',
  })
  const [rbL0, setRbL0] = useState(15)
  const [rbL1, setRbL1] = useState(15)
  const [rbL2, setRbL2] = useState(15)
  const [lrbS1, setLrbS1] = useState(15)
  const [lrbS2, setLrbS2] = useState(30)
  const [lrbS3, setLrbS3] = useState(45)
  const [minDownlines, setMinDownlines] = useState(10)
  const [minSpend, setMinSpend] = useState(8000)
  const [minS1Legs, setMinS1Legs] = useState(5)
  const [minS2Legs, setMinS2Legs] = useState(5)
  const [minPayout, setMinPayout] = useState(50)
  const [feeRate, setFeeRate] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [savedMsg, setSavedMsg] = useState(false)

  useEffect(() => {
    if (!settings) return
    setIsActive(settings.isActive)
    setMinPayout(settings.minPayoutAmt ?? 50)
    const sAny = settings as any
    if (sAny.oneStarMinDownlines) setMinDownlines(sAny.oneStarMinDownlines)
    if (sAny.oneStarMinSpend) setMinSpend(sAny.oneStarMinSpend)
    if (sAny.twoStarMinS1Legs) setMinS1Legs(sAny.twoStarMinS1Legs)
    if (sAny.threeStarMinS2Legs) setMinS2Legs(sAny.threeStarMinS2Legs)
    if (sAny.withdrawalFeeRate !== undefined) setFeeRate(sAny.withdrawalFeeRate)
    try {
      const rb = JSON.parse(settings.mlmLevelRates)
      if (Array.isArray(rb) && rb.length >= 3) {
        setRbL0(rb[0]); setRbL1(rb[1]); setRbL2(rb[2])
      }
    } catch { /* defaults */ }
    try {
      const lrb = JSON.parse(sAny.leadershipRates || '{}')
      if (lrb.S1 !== undefined) setLrbS1(lrb.S1)
      if (lrb.S2 !== undefined) setLrbS2(lrb.S2)
      if (lrb.S3 !== undefined) setLrbS3(lrb.S3)
    } catch { /* defaults */ }
  }, [settings])

  const saveSettingsMut = useMutation({
    mutationFn: () =>
      affiliateApi.updateSettings({
        mlmLevelRates: [rbL0, rbL1, rbL2],
        leadershipRates: { S1: lrbS1, S2: lrbS2, S3: lrbS3 },
        mlmDepth: 3,
        oneStarMinDownlines: minDownlines,
        oneStarMinSpend: minSpend,
        twoStarMinS1Legs: minS1Legs,
        threeStarMinS2Legs: minS2Legs,
        minPayoutAmt: minPayout,
        withdrawalFeeRate: feeRate,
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
    { id: 'bonus-process', label: 'Daily Bonus Process', icon: Play },
    { id: 'settings', label: 'RB / LRB & Rank Rules', icon: Settings2 },
    { id: 'commissions', label: 'Bonus Ledger', icon: ListChecks },
    { id: 'network', label: 'Network Tree', icon: Network },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Aameba-Aligned Engine</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">MLM &amp; Bonus Process Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Calculate daily Rebate (RB) &amp; Leadership (LRB) runs, observe execution logs, and confirm payouts.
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

      {/* ── TAB 1: DAILY BONUS PROCESS RUNNER & OBSERVER ──────────────────── */}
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
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFB800]" /> Run Daily Bonus Calculation (ProcessBonusDailyCalc)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3">
                <label className="label flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#FF5A36]" /> Statement Date
                </label>
                <input
                  type="date"
                  value={stmtDate}
                  onChange={(e) => setStmtDate(e.target.value)}
                  className="input"
                />
              </div>
              <div className="md:col-span-5 flex flex-wrap items-center gap-4 pb-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAllUnbonused}
                    onChange={(e) => setIncludeAllUnbonused(e.target.checked)}
                    className="rounded border-orange-300 text-[#FF5A36]"
                  />
                  Include all unbonused paid orders
                </label>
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
                  {isRerun ? 'Rerun Bonus' : 'Calculate Bonus'}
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
                <div className="space-y-2 max-h-[520px] overflow-y-auto">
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
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-slate-900">{r.stmtDate}</span>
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
                        <span>{r.earnerCount} earners • BV {r.totalBv.toFixed(0)}</span>
                        <span className="text-[#FF5A36] font-black">{r.totalBonusPayout.toFixed(2)} pts</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Run Observer (Summary + Live Process Logs + Member Breakdown) */}
            <div className="lg:col-span-8 space-y-5">
              {runDetail ? (
                <>
                  {/* KPI Summary + Confirm Button */}
                  <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                          Statement Date: {runDetail.run.stmtDate}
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
                          {confirmMut.isPending ? 'Crediting Wallets...' : 'Confirm & Credit Loyalty Wallets'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Company Sales', val: `RM ${runDetail.run.totalCompanySales.toFixed(2)}` },
                        { label: 'Total BV', val: runDetail.run.totalBv.toFixed(2) },
                        { label: 'Rebate Bonus (RB)', val: `${runDetail.run.totalRebateBonus.toFixed(2)} pts` },
                        { label: 'Leadership (LRB)', val: `${runDetail.run.totalLeadershipBonus.toFixed(2)} pts` },
                      ].map((m) => (
                        <div key={m.label} className="rounded-2xl bg-orange-50/60 border border-orange-100 p-3.5">
                          <p className="text-[10px] font-extrabold uppercase text-slate-400">{m.label}</p>
                          <p className="text-base font-black text-slate-900 mt-1">{m.val}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step-by-step Bonus Process Log Observer */}
                  <div className="bg-white rounded-3xl border-2 border-emerald-100 p-6 shadow-soft space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-[#00A37B]" /> Bonus Process Execution &amp; Payout Summary Logs
                    </h3>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 font-mono text-[11px] text-slate-700 space-y-1 max-h-64 overflow-y-auto">
                      {(runDetail.logs || []).map((line: string, idx: number) => (
                        <div
                          key={idx}
                          className={
                            line.includes('====')
                              ? 'font-extrabold text-[#FF5A36] pt-1'
                              : line.includes('CONFIRM COMPLETE') || line.includes('Step 7/7')
                              ? 'font-extrabold text-[#00A37B]'
                              : ''
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Per-Member Daily Bonus Statement Table */}
                  <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Member Daily Bonus Statements ({runDetail.records?.length || 0})
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            <th className="py-2.5 pr-3">Member</th>
                            <th className="py-2.5 pr-3">Rank</th>
                            <th className="py-2.5 pr-3 text-right">PBV</th>
                            <th className="py-2.5 pr-3 text-right">GBV</th>
                            <th className="py-2.5 pr-3 text-right">RB (pts)</th>
                            <th className="py-2.5 pr-3 text-right">LRB (pts)</th>
                            <th className="py-2.5 text-right">Total Payout</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-orange-50">
                          {(runDetail.records || []).map((rec: any) => (
                            <tr key={rec.id} className="hover:bg-orange-50/40">
                              <td className="py-2.5 pr-3">
                                <p className="font-extrabold text-slate-900">{rec.memberName}</p>
                                <p className="font-mono text-[10px] text-slate-400">{rec.memberCode}</p>
                              </td>
                              <td className="py-2.5 pr-3">
                                <TierBadge rank={rec.highestRank} size="xs" />
                              </td>
                              <td className="py-2.5 pr-3 text-right font-semibold text-slate-600">{rec.pbv.toFixed(2)}</td>
                              <td className="py-2.5 pr-3 text-right font-semibold text-slate-600">{rec.gbv.toFixed(2)}</td>
                              <td className="py-2.5 pr-3 text-right font-bold text-[#00A37B]">{rec.rebateBonus.toFixed(2)}</td>
                              <td className="py-2.5 pr-3 text-right font-bold text-violet-600">{rec.leadershipBonus.toFixed(2)}</td>
                              <td className="py-2.5 text-right font-black text-slate-900">{rec.totalBonus.toFixed(2)} pts</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-3xl border-2 border-dashed border-orange-200 p-12 text-center text-sm font-bold text-slate-400">
                  Select a bonus run on the left or click &ldquo;Calculate Bonus&rdquo; to observe the full Aameba bonus process.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: RB / LRB & RANK CONFIGURATION ──────────────────────────── */}
      {tab === 'settings' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 sm:p-8 shadow-soft space-y-6 max-w-4xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Aameba-Aligned Bonus &amp; Rank Rules</h2>
            {savedMsg && (
              <span className="text-xs font-extrabold text-[#00A37B] bg-emerald-50 px-3 py-1 rounded-full">
                Saved successfully!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Rebate L0 Self (% of BV)</label>
              <input type="number" value={rbL0} onChange={(e) => setRbL0(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Rebate L1 Sponsor (% of BV)</label>
              <input type="number" value={rbL1} onChange={(e) => setRbL1(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Rebate L2 Upline (% of BV)</label>
              <input type="number" value={rbL2} onChange={(e) => setRbL2(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">Leadership S1 Rate (%)</label>
              <input type="number" value={lrbS1} onChange={(e) => setLrbS1(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Leadership S2 Rate (%)</label>
              <input type="number" value={lrbS2} onChange={(e) => setLrbS2(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Leadership S3 Rate (%)</label>
              <input type="number" value={lrbS3} onChange={(e) => setLrbS3(Number(e.target.value))} className="input" />
            </div>

            <div>
              <label className="label">One Star Min Spending Downlines</label>
              <input type="number" value={minDownlines} onChange={(e) => setMinDownlines(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">One Star Min Combined Spend (RM)</label>
              <input type="number" value={minSpend} onChange={(e) => setMinSpend(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Two Star Min S1 Legs</label>
              <input type="number" value={minS1Legs} onChange={(e) => setMinS1Legs(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Three Star Min S2 Legs</label>
              <input type="number" value={minS2Legs} onChange={(e) => setMinS2Legs(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Min Withdrawal (Points)</label>
              <input type="number" value={minPayout} onChange={(e) => setMinPayout(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">Withdrawal Fee Rate (%)</label>
              <input type="number" step="0.1" value={feeRate} onChange={(e) => setFeeRate(Number(e.target.value))} className="input" />
            </div>
          </div>

          <button onClick={() => saveSettingsMut.mutate()} disabled={saveSettingsMut.isPending} className="btn-primary !px-8">
            {saveSettingsMut.isPending ? 'Saving...' : 'Save Bonus Configuration'}
          </button>
        </div>
      )}

      {/* ── TAB 3: BONUS LEDGER ───────────────────────────────────────────── */}
      {tab === 'commissions' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-3">Date</th>
                <th className="py-3 pr-3">Order No.</th>
                <th className="py-3 pr-3">Earner</th>
                <th className="py-3 pr-3">Type</th>
                <th className="py-3 pr-3">Level</th>
                <th className="py-3 pr-3 text-right">Order BV</th>
                <th className="py-3 pr-3 text-right">Rate</th>
                <th className="py-3 pr-3 text-right">Bonus</th>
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
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${c.bonusType === 'LRB' ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {c.bonusType || 'RB'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-bold text-slate-600">L{c.level}</td>
                  <td className="py-3 pr-3 text-right font-semibold">{(c.orderBv || c.saleAmount).toFixed(2)}</td>
                  <td className="py-3 pr-3 text-right font-bold">{c.commissionRate}%</td>
                  <td className="py-3 pr-3 text-right font-black text-[#00A37B]">+{c.commissionAmt.toFixed(2)} pts</td>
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
              <MLMNetworkTree root={adminTree} />
            ) : (
              <p className="text-sm text-slate-400 text-center py-12">Select a member on the left to inspect their sponsor tree.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
