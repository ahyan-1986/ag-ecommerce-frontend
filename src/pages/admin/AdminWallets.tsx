import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Wallet, Banknote, CheckCircle2, XCircle, RefreshCw } from 'lucide-react'
import { walletApi } from '../../api/wallet'

export default function AdminWallets() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'withdrawals' | 'wallets'>('withdrawals')
  const [wdStatus, setWdStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [adjustingUser, setAdjustingUser] = useState<any>(null)
  const [adjustAmt, setAdjustAmt] = useState('')
  const [adjustDesc, setAdjustDesc] = useState('')

  const { data: wdData, isLoading: wdLoading } = useQuery({
    queryKey: ['admin-withdrawals', wdStatus],
    queryFn: () => walletApi.adminListWithdrawals({ status: wdStatus, pageSize: 50 }),
    enabled: tab === 'withdrawals',
  })

  const { data: walletsData, isLoading: walletsLoading } = useQuery({
    queryKey: ['admin-wallets', search],
    queryFn: () => walletApi.listWallets({ page: 1, pageSize: 30, search }),
    enabled: tab === 'wallets',
  })

  const approveMut = useMutation({
    mutationFn: (id: string) => walletApi.adminApproveWithdrawal(id, 'Approved & transferred by Admin'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-withdrawals'] }),
  })

  const rejectMut = useMutation({
    mutationFn: ({ id, remark }: { id: string; remark: string }) => walletApi.adminRejectWithdrawal(id, remark),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-withdrawals'] })
      qc.invalidateQueries({ queryKey: ['admin-wallets'] })
    },
  })

  const adjustMut = useMutation({
    mutationFn: () =>
      walletApi.adminAdjustBalance(adjustingUser.userId, {
        amount: parseFloat(adjustAmt),
        balanceType: 'POINTS',
        description: adjustDesc || 'Admin adjustment',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-wallets'] })
      setAdjustingUser(null)
      setAdjustAmt('')
      setAdjustDesc('')
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Loyalty Wallets &amp; Payouts</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Wallets &amp; Redeem Rewards</h1>
        <p className="text-xs text-slate-500 mt-1">
          Approve or reject member reward redemption requests (auto-refunds on reject) and manage Loyalty Points wallets.
        </p>
      </div>

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border-2 border-orange-100 w-fit shadow-soft">
        <button
          onClick={() => setTab('withdrawals')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'withdrawals' ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm' : 'text-slate-600 hover:bg-orange-50'
          }`}
        >
          <Banknote className="w-4 h-4" /> Redemption Approvals
        </button>
        <button
          onClick={() => setTab('wallets')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'wallets' ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm' : 'text-slate-600 hover:bg-orange-50'
          }`}
        >
          <Wallet className="w-4 h-4" /> Member Wallets
        </button>
      </div>

      {tab === 'withdrawals' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
          <div className="flex gap-1.5">
            {['all', 'pending', 'approved', 'rejected'].map((st) => (
              <button
                key={st}
                onClick={() => setWdStatus(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold capitalize ${
                  wdStatus === st ? 'bg-[#FF5A36] text-white' : 'bg-orange-50 text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {wdLoading ? (
            <div className="py-10 flex justify-center"><RefreshCw className="w-5 h-5 animate-spin text-[#FF5A36]" /></div>
          ) : !wdData?.items?.length ? (
            <p className="text-sm text-slate-400 text-center py-8">No redemption requests found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                    <th className="py-3 pr-3">Receipt</th>
                    <th className="py-3 pr-3">Member / Payee</th>
                    <th className="py-3 pr-3">Bank Details</th>
                    <th className="py-3 pr-3 text-right">Net Payout</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {wdData.items.map((w) => (
                    <tr key={w.id} className="hover:bg-orange-50/40">
                      <td className="py-3.5 pr-3 font-mono font-extrabold text-slate-900">{w.receiptNo}</td>
                      <td className="py-3.5 pr-3">
                        <p className="font-extrabold text-slate-900">{w.payeeName}</p>
                        <p className="text-[11px] text-slate-400">{w.user?.email}</p>
                      </td>
                      <td className="py-3.5 pr-3 font-semibold text-slate-700">
                        {w.bankName} • <span className="font-mono">{w.bankAccountNo}</span>
                      </td>
                      <td className="py-3.5 pr-3 text-right font-black text-slate-900">RM {w.netAmount.toFixed(2)}</td>
                      <td className="py-3.5 pr-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            w.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : w.status === 'rejected'
                              ? 'bg-rose-100 text-rose-600'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap space-x-1.5">
                        {w.status === 'pending' && (
                          <>
                            <button
                              onClick={() => approveMut.mutate(w.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-extrabold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => {
                                const remark = prompt('Reason for rejection (points will be refunded):') || 'Rejected by Admin'
                                rejectMut.mutate({ id: w.id, remark })
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-extrabold"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'wallets' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member name or email..."
              className="input !pl-10 !py-2.5 !text-xs"
            />
          </div>

          {walletsLoading ? (
            <p className="text-xs text-slate-400 py-8 text-center">Loading wallets...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                    <th className="py-3 pr-3">Member</th>
                    <th className="py-3 pr-3 text-right">Loyalty Points Balance</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {(walletsData?.items || []).map((w: any) => (
                    <tr key={w.userId} className="hover:bg-orange-50/40">
                      <td className="py-3.5 pr-3">
                        <p className="font-extrabold text-slate-900">{w.user?.firstName} {w.user?.lastName}</p>
                        <p className="text-[11px] text-slate-400">{w.user?.email}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-right font-black text-[#00A37B] text-sm">
                        {w.pointsBalance.toFixed(2)} pts
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => setAdjustingUser(w)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold"
                        >
                          Adjust Points
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Adjust Points Modal */}
      {adjustingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-orange-100 max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Adjust Loyalty Points — {adjustingUser.user?.firstName}
            </h3>
            <div>
              <label className="label">Points Delta (positive to credit, negative to debit)</label>
              <input type="number" step="0.01" value={adjustAmt} onChange={(e) => setAdjustAmt(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Reason / Description</label>
              <input value={adjustDesc} onChange={(e) => setAdjustDesc(e.target.value)} placeholder="Bonus adjustment" className="input" />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setAdjustingUser(null)} className="btn-outline !py-2 !px-4 !text-xs">Cancel</button>
              <button onClick={() => adjustMut.mutate()} disabled={adjustMut.isPending} className="btn-primary !py-2 !px-5 !text-xs">
                Confirm Adjustment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
