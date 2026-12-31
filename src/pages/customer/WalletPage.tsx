import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { Activity, FileText, Gift, ArrowRight, Eye } from 'lucide-react'
import { walletApi } from '../../api/wallet'
import { affiliateApi } from '../../api/affiliate'
import { TierBadge } from '../../components/tier/TierBadge'
import { BonusStatementDetailModal } from '../../components/bonus/BonusStatementDetailModal'

export default function WalletPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'statements' ? 'statements' : 'activities'
  const [tab, setTab] = useState<'activities' | 'statements'>(initialTab)
  const [page, setPage] = useState(1)
  const [selectedStmtId, setSelectedStmtId] = useState<string | null>(null)

  useEffect(() => {
    const q = searchParams.get('tab')
    if (q === 'statements') setTab('statements')
    else if (q === 'activities') setTab('activities')
  }, [searchParams])

  const switchTab = (next: 'activities' | 'statements') => {
    setTab(next)
    setSearchParams(next === 'statements' ? { tab: 'statements' } : {})
  }

  const { data: wallet } = useQuery({
    queryKey: ['my-wallet'],
    queryFn: walletApi.getMyWallet,
  })
  const { data: txData, isLoading: txLoading } = useQuery({
    queryKey: ['my-wallet-txs', page],
    queryFn: () => walletApi.getMyTransactions({ page, pageSize: 20 }),
    enabled: tab === 'activities',
  })
  const { data: stmtData, isLoading: stmtLoading } = useQuery({
    queryKey: ['my-bonus-statements'],
    queryFn: () => affiliateApi.myBonusStatements({ page: 1, pageSize: 30 }),
    enabled: tab === 'statements',
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Loyalty &amp; Rewards</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Recent Loyalty Points Activities</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track Introducer, Repurchase, Team Performance, Brand Ambassador (3%), Mentorship (1%), and confirmed statements.
          </p>
        </div>
        <Link to="/withdrawals" className="btn-mint !py-2.5 !px-5 !text-xs self-start">
          <Gift className="w-4 h-4" /> Redeem Rewards <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Balance Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-2 border-orange-100 p-6 flex flex-wrap items-center justify-between gap-4 shadow-soft">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Available Loyalty Points</p>
          <p className="text-4xl font-black text-slate-900 mt-1">
            {(wallet?.pointsBalance ?? 0).toFixed(2)} <span className="text-base font-bold text-slate-400">pts</span>
          </p>
        </div>
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-orange-100">
          <button
            onClick={() => switchTab('activities')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              tab === 'activities' ? 'bg-[#FF5A36] text-white' : 'text-slate-600 hover:bg-orange-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Points Activities
          </button>
          <button
            onClick={() => switchTab('statements')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              tab === 'statements' ? 'bg-[#FF5A36] text-white' : 'text-slate-600 hover:bg-orange-50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Bonus Statements
          </button>
        </div>
      </div>

      {tab === 'activities' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
          {txLoading ? (
            <p className="text-sm text-slate-400 py-8 text-center">Loading activities...</p>
          ) : !txData?.items?.length ? (
            <p className="text-sm text-slate-400 py-8 text-center">No loyalty point activities yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Order / Ref No.</th>
                  <th className="py-3 pr-4">Source</th>
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {txData.items.map((tx) => (
                  <tr key={tx.id} className="hover:bg-orange-50/40">
                    <td className="py-3.5 pr-4 text-slate-500 whitespace-nowrap">
                      {new Date(tx.createdAt).toLocaleString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-slate-800">
                      {tx.orderNo || tx.refId || '—'}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          tx.type === 'leadership_bonus'
                            ? 'bg-violet-100 text-violet-700'
                            : tx.type === 'rebate_bonus' || tx.type === 'guest_rebate'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-orange-100 text-[#E84420]'
                        }`}
                      >
                        {tx.type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-slate-700">{tx.description}</td>
                    <td className={`py-3.5 text-right font-black text-sm whitespace-nowrap ${tx.amount >= 0 ? 'text-[#00A37B]' : 'text-rose-500'}`}>
                      {tx.amount >= 0 ? `+${tx.amount.toFixed(2)}` : tx.amount.toFixed(2)} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {txData && txData.total > 20 && (
            <div className="pt-4 flex justify-end gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-outline !py-1.5 !px-3 !text-xs">Prev</button>
              <button disabled={page * 20 >= txData.total} onClick={() => setPage((p) => p + 1)} className="btn-outline !py-1.5 !px-3 !text-xs">Next</button>
            </div>
          )}
        </div>
      )}

      {tab === 'statements' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
          {stmtLoading ? (
            <p className="text-sm text-slate-400 py-8 text-center">Loading statements...</p>
          ) : !stmtData?.items?.length ? (
            <p className="text-sm text-slate-400 py-8 text-center">No confirmed daily bonus statements yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-3">Period</th>
                  <th className="py-3 pr-3">Type</th>
                  <th className="py-3 pr-3">Rank</th>
                  <th className="py-3 pr-3 text-right">Introducer</th>
                  <th className="py-3 pr-3 text-right">Repurchase</th>
                  <th className="py-3 pr-3 text-right">Team Perf</th>
                  <th className="py-3 pr-3 text-right">BA 3%</th>
                  <th className="py-3 pr-3 text-right">Mentor 1%</th>
                  <th className="py-3 pr-3 text-right">Total</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {stmtData.items.map((st: any) => (
                  <tr key={st.id} className="hover:bg-orange-50/40">
                    <td className="py-3.5 pr-3 font-mono font-extrabold text-slate-900">{st.stmtDate}</td>
                    <td className="py-3.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${st.runType === 'monthly' ? 'bg-violet-100 text-violet-700' : 'bg-orange-100 text-[#E84420]'}`}>
                        {st.runType || 'daily'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3"><TierBadge rank={st.highestRank} size="xs" /></td>
                    <td className="py-3.5 pr-3 text-right font-bold text-[#00A37B]">{(st.introducerBonus ?? 0).toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-cyan-600">{(st.repurchaseBonus ?? 0).toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-amber-600">{(st.teamPerfBonus ?? 0).toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-rose-600">{(st.baIncentiveBonus ?? 0).toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-violet-600">{(st.baMentorshipBonus ?? 0).toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-black text-slate-900">{(st.totalBonus ?? 0).toFixed(2)} pts</td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStmtId(st.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold text-[11px]"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {selectedStmtId && (
        <BonusStatementDetailModal
          statementId={selectedStmtId}
          mode="member"
          onClose={() => setSelectedStmtId(null)}
        />
      )}
    </div>
  )
}
