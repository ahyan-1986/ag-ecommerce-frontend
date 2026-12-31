import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Award, X, Users, History, CheckCircle2 } from 'lucide-react'
import { usersApi } from '../../api/users'
import { affiliateApi } from '../../api/affiliate'
import { TierBadge } from '../../components/tier/TierBadge'
import type { User, MemberRank } from '../../types'

export default function AdminCustomers() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [traceUser, setTraceUser] = useState<User | null>(null)
  const [newRank, setNewRank] = useState<MemberRank>('M')
  const [toast, setToast] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: () => usersApi.list({ search, pageSize: 50 }),
  })

  const { data: rankTrace, isLoading: traceLoading } = useQuery({
    queryKey: ['admin-rank-trace', traceUser?.id],
    queryFn: () => affiliateApi.adminRankTrace(traceUser!.id),
    enabled: !!traceUser,
  })

  const setRankMut = useMutation({
    mutationFn: () => affiliateApi.adminSetRank(traceUser!.id, newRank),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-customers'] })
      qc.invalidateQueries({ queryKey: ['admin-rank-trace', traceUser?.id] })
      setToast(`Updated ${traceUser?.firstName}'s rank to ${newRank}`)
      setTimeout(() => setToast(''), 2500)
    },
  })

  const toggleActiveMut = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => usersApi.setActive(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-customers'] }),
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Members &amp; Rank Trace</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Members / CRM</h1>
        <p className="text-xs text-slate-500 mt-1">
          Inspect every member&apos;s tier, referral code, direct downline purchases, and Rank Trace audit log.
        </p>
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-extrabold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member name, email, or referral code..."
            className="input !pl-10 !py-2.5 !text-xs"
          />
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading members...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                  <th className="py-3 pr-3">Member</th>
                  <th className="py-3 pr-3">Member ID / Ref</th>
                  <th className="py-3 pr-3">Tier Rank</th>
                  <th className="py-3 pr-3">Sponsor</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {(data?.items || []).map((u) => (
                  <tr key={u.id} className="hover:bg-orange-50/40">
                    <td className="py-3.5 pr-3">
                      <p className="font-extrabold text-slate-900">{u.firstName} {u.lastName}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3.5 pr-3 font-mono text-[11px]">
                      <p className="font-bold text-slate-700">{u.memberCode || '—'}</p>
                      <p className="text-[#FF5A36] font-extrabold">{u.referralCode}</p>
                    </td>
                    <td className="py-3.5 pr-3">
                      <TierBadge rank={u.memberRank || u.highestRank} size="xs" />
                    </td>
                    <td className="py-3.5 pr-3 font-mono text-[11px] text-slate-500">
                      {u.referredByCode || 'Direct'}
                    </td>
                    <td className="py-3.5 pr-3">
                      <button
                        onClick={() => toggleActiveMut.mutate({ id: u.id, active: !u.isActive })}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => {
                          setTraceUser(u)
                          setNewRank((u.memberRank || u.highestRank || 'M') as MemberRank)
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold"
                      >
                        <Award className="w-3.5 h-3.5" /> Rank Trace
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Aameba MemberRankTrace Modal */}
      {traceUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-orange-100 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-orange-100 pb-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A36]">Member Rank Trace</p>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {traceUser.firstName} {traceUser.lastName}{' '}
                  <span className="font-mono text-sm text-slate-400">({traceUser.memberCode})</span>
                </h2>
              </div>
              <button onClick={() => setTraceUser(null)} className="p-2 rounded-full hover:bg-orange-50 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {traceLoading ? (
              <p className="text-sm text-slate-400 py-8 text-center">Loading rank trace...</p>
            ) : rankTrace ? (
              <div className="space-y-6">
                {/* Manual Rank Override */}
                <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-700">Current Rank:</span>
                    <TierBadge rank={rankTrace.currentRank} size="sm" />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={newRank}
                      onChange={(e) => setNewRank(e.target.value as MemberRank)}
                      className="input !py-1.5 !px-3 !text-xs !w-auto"
                    >
                      <option value="M">Member (M)</option>
                      <option value="BP">Brand Partner (BP)</option>
                      <option value="BA">Brand Ambassador (BA)</option>
                    </select>
                    <button
                      onClick={() => setRankMut.mutate()}
                      disabled={setRankMut.isPending}
                      className="btn-primary !py-1.5 !px-4 !text-xs"
                    >
                      Update Rank
                    </button>
                  </div>
                </div>

                {/* Official AG Single-Order PV Qualification Snapshot */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                    <p className="text-[10px] font-extrabold uppercase text-slate-500">Highest Single-Order PV</p>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      {(rankTrace.highestSinglePv ?? 0).toLocaleString('en-MY')} PV
                    </p>
                    <p className="text-[10px] font-bold text-slate-500 mt-0.5">BP ≥ 2,500 PV · BA ≥ 10,000 PV</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                    <p className="text-[10px] font-extrabold uppercase text-slate-500">Direct Downline Spend</p>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      RM {(rankTrace.combinedSpend ?? 0).toFixed(2)}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500 mt-0.5">{rankTrace.qualifiedCount ?? 0} active buyers</p>
                  </div>
                </div>

                {/* Rank Changes History */}
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-[#FF5A36]" /> Rank Change Audit Log
                  </h3>
                  {!rankTrace.rankChanges?.length ? (
                    <p className="text-xs text-slate-400">No rank changes recorded yet.</p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                          <th className="py-2">Achieved At</th>
                          <th className="py-2">From</th>
                          <th className="py-2">To</th>
                          <th className="py-2">Source</th>
                          <th className="py-2">Done By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-orange-50">
                        {rankTrace.rankChanges.map((ch: any) => (
                          <tr key={ch.id}>
                            <td className="py-2 text-slate-500">{new Date(ch.achievedAt).toLocaleString('en-MY')}</td>
                            <td className="py-2"><TierBadge rank={ch.fromRank} size="xs" /></td>
                            <td className="py-2"><TierBadge rank={ch.toRank} size="xs" /></td>
                            <td className="py-2 font-mono text-[10px] font-bold">{ch.source}</td>
                            <td className="py-2 text-slate-600">{ch.doneBy || 'SYSTEM'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Direct Downline Purchases */}
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#00A37B]" /> Direct Downline Purchases ({rankTrace.directDownlines?.length || 0})
                  </h3>
                  {!rankTrace.directDownlines?.length ? (
                    <p className="text-xs text-slate-400">No direct downlines yet.</p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                          <th className="py-2">Downline</th>
                          <th className="py-2">Rank</th>
                          <th className="py-2 text-right">Orders</th>
                          <th className="py-2 text-right">Total Spend</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-orange-50">
                        {rankTrace.directDownlines.map((d: any) => (
                          <tr key={d.userId}>
                            <td className="py-2 font-bold text-slate-800">{d.name} <span className="font-mono text-[10px] text-slate-400">{d.memberCode}</span></td>
                            <td className="py-2"><TierBadge rank={d.memberRank} size="xs" /></td>
                            <td className="py-2 text-right font-semibold">{d.orderCount}</td>
                            <td className="py-2 text-right font-black text-slate-900">RM {d.totalSpend.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
