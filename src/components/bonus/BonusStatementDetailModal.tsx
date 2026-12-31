import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { X, Printer, FileText, Layers, ListChecks } from 'lucide-react'
import { affiliateApi } from '../../api/affiliate'
import { TierBadge } from '../tier/TierBadge'

function cleanRemark(raw?: string) {
  if (!raw) return '—'
  return raw.replace(/\s*\[RUN:[^\]]+\]\s*/g, '').trim()
}

function levelBadge(bonusType: string, level: number) {
  if (bonusType === 'TEAM_PERF') return level === 1 ? '1st Gen (5%)' : level === 2 ? '2nd Gen (10%)' : `Gen ${level}`
  if (bonusType === 'BA_INCENTIVE') return 'Breakaway Group'
  if (bonusType === 'BA_MENTORSHIP') return '1st-Gen BA'
  if (level === 0) return 'Self (L0)'
  return `Upline L${level}`
}

function typePill(bonusType: string) {
  switch (bonusType) {
    case 'INTRODUCER':
      return 'bg-emerald-100 text-emerald-800'
    case 'REPURCHASE':
      return 'bg-cyan-100 text-cyan-800'
    case 'TEAM_PERF':
      return 'bg-amber-100 text-amber-800'
    case 'BA_INCENTIVE':
      return 'bg-rose-100 text-rose-800'
    case 'BA_MENTORSHIP':
      return 'bg-violet-100 text-violet-800'
    default:
      return 'bg-orange-100 text-[#E84420]'
  }
}

export function BonusStatementDetailModal({
  statementId,
  mode,
  onClose,
}: {
  statementId: string
  mode: 'member' | 'admin'
  onClose: () => void
}) {
  const [filterType, setFilterType] = useState<string>('ALL')

  const { data, isLoading, error } = useQuery({
    queryKey: ['bonus-statement-detail', mode, statementId],
    queryFn: () =>
      mode === 'admin'
        ? affiliateApi.adminBonusStatementDetail(statementId)
        : affiliateApi.myBonusStatementDetail(statementId),
  })

  const stmt = data?.statement
  const summary: any[] = data?.summary || []
  const allComms: any[] = data?.commissions || []
  const filteredComms =
    filterType === 'ALL' ? allComms : allComms.filter((c) => c.bonusType === filterType)

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-[2rem] border-2 border-orange-100 max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-b border-orange-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF5A36] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Ascend Group Official Bonus Statement
            </p>
            <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
              {stmt ? `${stmt.memberName} (${stmt.memberCode})` : 'Loading Statement...'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-outline !py-2 !px-3.5 !text-xs print:hidden"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/80 text-slate-500 print:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <p className="text-sm text-slate-400 py-16 text-center">Loading detailed bonus breakdown...</p>
          ) : error || !stmt ? (
            <p className="text-sm text-rose-500 py-16 text-center font-bold">Could not load bonus statement details.</p>
          ) : (
            <>
              {/* ── KPI Header Strip ──────────────────────────────────────── */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-3.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-400">Statement Period</p>
                  <p className="font-mono text-sm font-black text-slate-900 mt-1">{stmt.stmtDate}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-white border border-orange-200 text-[#FF5A36]">
                    {stmt.runType || 'daily'} · {stmt.status}
                  </span>
                </div>
                <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-3.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-400">Qualified Rank</p>
                  <div className="mt-2">
                    <TierBadge rank={stmt.highestRank || stmt.memberRank} size="sm" />
                  </div>
                </div>
                <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-3.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-400">Personal PV</p>
                  <p className="text-base font-black text-slate-900 mt-1">
                    {(stmt.personalPv ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="rounded-2xl bg-orange-50/70 border border-orange-100 p-3.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-400">Group / Basis PV</p>
                  <p className="text-base font-black text-slate-900 mt-1">
                    {(stmt.groupPv ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF8A00] text-white p-3.5 col-span-2 sm:col-span-1">
                  <p className="text-[10px] font-extrabold uppercase text-white/80">Total Bonus Payout</p>
                  <p className="text-lg font-black mt-1">
                    RM {(stmt.totalBonus ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              {/* ── Section 1: Main Summary by Incentive Type ─────────────── */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#FF5A36]" /> 1. Statement Summary (5 AG Incentives)
                </h3>
                <div className="rounded-2xl border-2 border-orange-100 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-orange-50/60 border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-500">
                        <th className="py-2.5 px-4">Incentive Category</th>
                        <th className="py-2.5 px-3 text-center">Entries</th>
                        <th className="py-2.5 px-3 text-right">Total Basis PV</th>
                        <th className="py-2.5 px-4 text-right">Subtotal (RM)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {summary.map((row) => (
                        <tr key={row.bonusType} className={row.totalAmt > 0 ? 'bg-white' : 'bg-slate-50/40 text-slate-400'}>
                          <td className="py-2.5 px-4 font-bold text-slate-800">{row.label}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold">{row.count}</td>
                          <td className="py-2.5 px-3 text-right font-semibold">
                            {(row.totalPv ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })} PV
                          </td>
                          <td className={`py-2.5 px-4 text-right font-black ${row.totalAmt > 0 ? 'text-[#00A37B]' : 'text-slate-400'}`}>
                            RM {(row.totalAmt ?? 0).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-orange-50/80 border-t-2 border-orange-200 font-black text-slate-900">
                        <td className="py-3 px-4" colSpan={3}>Grand Total Statement Payout</td>
                        <td className="py-3 px-4 text-right text-sm text-[#FF5A36]">
                          RM {(stmt.totalBonus ?? 0).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* ── Section 2: Detailed Line-by-Line Calculation Breakdown ── */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <ListChecks className="w-4 h-4 text-[#00A37B]" /> 2. Detailed Line-by-Line Breakdown ({filteredComms.length} entries)
                  </h3>
                  <div className="flex flex-wrap gap-1.5 print:hidden">
                    {['ALL', 'INTRODUCER', 'REPURCHASE', 'TEAM_PERF', 'BA_INCENTIVE', 'BA_MENTORSHIP'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFilterType(t)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold transition ${
                          filterType === t
                            ? 'bg-[#FF5A36] text-white'
                            : 'bg-orange-50 text-slate-600 hover:bg-orange-100'
                        }`}
                      >
                        {t === 'ALL' ? 'All' : t.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredComms.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-orange-200 p-6 text-center text-xs text-slate-500">
                    No itemized line records for this filter (historical summary-only statement or RM 0 in this category).
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-orange-100 overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead>
                        <tr className="bg-orange-50/60 border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-500">
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">Order / Ref No.</th>
                          <th className="py-2.5 px-3">From Member</th>
                          <th className="py-2.5 px-3">Incentive</th>
                          <th className="py-2.5 px-3">Gen / Level</th>
                          <th className="py-2.5 px-3 text-right">Basis PV</th>
                          <th className="py-2.5 px-3 text-right">Rate</th>
                          <th className="py-2.5 px-3">Calculation Detail</th>
                          <th className="py-2.5 px-3 text-right">Bonus (RM)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-orange-50">
                        {filteredComms.map((c, idx) => {
                          const basisPV = c.orderBv > 0 ? c.orderBv : c.saleAmount
                          return (
                            <tr key={c.id} className="hover:bg-orange-50/30">
                              <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                                {c.orderNo}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-slate-800">
                                {c.giverName || (c.referee ? `${c.referee.firstName} ${c.referee.lastName}` : '—')}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ${typePill(c.bonusType)}`}>
                                  {c.bonusType}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-slate-600 whitespace-nowrap">
                                {levelBadge(c.bonusType, c.level)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                                {(basisPV ?? 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-[#FF5A36]">
                                {c.commissionRate}%
                              </td>
                              <td className="py-2.5 px-3 text-[11px] text-slate-600">
                                <span className="font-mono text-[10px] text-slate-400 block">
                                  {(basisPV ?? 0).toFixed(2)} × {c.commissionRate}% = RM {(c.commissionAmt ?? 0).toFixed(2)}
                                </span>
                                {cleanRemark(c.remark)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-black text-[#00A37B] whitespace-nowrap">
                                +RM {(c.commissionAmt ?? 0).toFixed(2)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="bg-emerald-50/70 border-t-2 border-emerald-200 font-black text-slate-900">
                          <td className="py-2.5 px-3" colSpan={8}>
                            Filtered Subtotal ({filteredComms.length} line{filteredComms.length === 1 ? '' : 's'})
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#00A37B]">
                            RM {filteredComms.reduce((s, c) => s + (c.commissionAmt ?? 0), 0).toFixed(2)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
