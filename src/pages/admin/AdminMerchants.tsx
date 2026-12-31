import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Store, CheckCircle2, Banknote, Crown, Plus, Ban } from 'lucide-react'
import { roadmapApi } from '../../api/roadmap'

export default function AdminMerchants() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'merchants' | 'settlements'>('merchants')
  const [settleMerchantId, setSettleMerchantId] = useState('')
  const [periodLabel, setPeriodLabel] = useState('Current Week Settlement')
  const [grossSales, setGrossSales] = useState('3500')
  const [orderCount] = useState('22')
  const [toast, setToast] = useState('')

  const { data: merchantsData } = useQuery({
    queryKey: ['admin-merchants'],
    queryFn: roadmapApi.listAdminMerchants,
  })
  const { data: settlementsData } = useQuery({
    queryKey: ['admin-merchant-settlements'],
    queryFn: roadmapApi.listSettlements,
    enabled: tab === 'settlements',
  })

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const approveMut = useMutation({
    mutationFn: (id: string) => roadmapApi.approveMerchant(id),
    onSuccess: (m) => {
      qc.invalidateQueries({ queryKey: ['admin-merchants'] })
      notify(`Approved ${m.brandName} & granted Complimentary Brand Ambassador (BA) status!`)
    },
  })

  const suspendMut = useMutation({
    mutationFn: (id: string) => roadmapApi.suspendMerchant(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-merchants'] })
      notify('Merchant suspended')
    },
  })

  const createSettleMut = useMutation({
    mutationFn: () =>
      roadmapApi.createSettlement(settleMerchantId, {
        periodLabel,
        grossSales: Number(grossSales),
        orderCount: Number(orderCount),
      }),
    onSuccess: (st) => {
      qc.invalidateQueries({ queryKey: ['admin-merchant-settlements'] })
      notify(`Created settlement ${st.settlementNo} (Net RM ${st.netPayout.toFixed(2)})`)
    },
  })

  const paySettleMut = useMutation({
    mutationFn: (id: string) => roadmapApi.markSettlementPaid(id),
    onSuccess: (st) => {
      qc.invalidateQueries({ queryKey: ['admin-merchant-settlements'] })
      notify(`Marked ${st.settlementNo} as PAID!`)
    },
  })

  const merchants = merchantsData?.items || []
  const approvedMerchants = merchants.filter((m) => m.status === 'approved')

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Q3 Mall Expansion</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Multi-Merchant Mall &amp; Fast Settlements</h1>
        <p className="text-xs text-slate-500 mt-1">
          Approve Founding Merchants with Category Exclusivity &amp; Complimentary BA Accounts, and manage weekly payouts.
        </p>
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-extrabold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border-2 border-orange-100 w-fit shadow-soft">
        <button
          onClick={() => setTab('merchants')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold ${
            tab === 'merchants' ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white' : 'text-slate-600 hover:bg-orange-50'
          }`}
        >
          <Store className="w-4 h-4" /> Merchants ({merchants.length})
        </button>
        <button
          onClick={() => setTab('settlements')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold ${
            tab === 'settlements' ? 'bg-gradient-to-r from-[#00C896] to-[#06B6D4] text-white' : 'text-slate-600 hover:bg-emerald-50'
          }`}
        >
          <Banknote className="w-4 h-4" /> Fast Settlements
        </button>
      </div>

      {tab === 'merchants' && (
        <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-3 pr-3">Brand / Business</th>
                <th className="py-3 pr-3">Exclusive Category</th>
                <th className="py-3 pr-3">Contact</th>
                <th className="py-3 pr-3">Fee</th>
                <th className="py-3 pr-3">Free BA</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {merchants.map((m) => (
                <tr key={m.id} className="hover:bg-orange-50/40">
                  <td className="py-3.5 pr-3">
                    <p className="font-extrabold text-slate-900">{m.brandName}</p>
                    <p className="text-[11px] text-slate-400">{m.businessName}</p>
                  </td>
                  <td className="py-3.5 pr-3">
                    <span className="px-2.5 py-1 rounded-full bg-orange-50 text-[#FF5A36] font-extrabold text-[11px]">
                      {m.exclusiveCategory}
                    </span>
                  </td>
                  <td className="py-3.5 pr-3">
                    <p className="font-bold text-slate-700">{m.contactName}</p>
                    <p className="text-[11px] text-slate-400">{m.contactEmail}</p>
                  </td>
                  <td className="py-3.5 pr-3 font-bold text-slate-700">{m.commissionRate}%</td>
                  <td className="py-3.5 pr-3">
                    {m.complimentaryBaGranted ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                        <Crown className="w-3 h-3" /> Granted
                      </span>
                    ) : (
                      <span className="text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        m.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : m.status === 'suspended'
                          ? 'bg-rose-100 text-rose-600'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right space-x-2">
                    {m.status !== 'approved' ? (
                      <button
                        onClick={() => approveMut.mutate(m.id)}
                        className="btn-mint !py-1.5 !px-3 !text-[11px]"
                      >
                        Approve + Free BA
                      </button>
                    ) : (
                      <button
                        onClick={() => suspendMut.mutate(m.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-extrabold text-[11px]"
                      >
                        <Ban className="w-3 h-3" /> Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'settlements' && (
        <div className="space-y-5">
          {/* Quick Settlement Generator */}
          <div className="bg-white rounded-3xl border-2 border-emerald-100 p-6 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00A37B]" /> Generate Merchant Settlement
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="label">Merchant</label>
                <select
                  className="input !py-2 !text-xs"
                  value={settleMerchantId}
                  onChange={(e) => setSettleMerchantId(e.target.value)}
                >
                  <option value="">Select Approved Merchant</option>
                  {approvedMerchants.map((m) => (
                    <option key={m.id} value={m.id}>{m.brandName} ({m.commissionRate}% fee)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Period</label>
                <input className="input !py-2 !text-xs" value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} />
              </div>
              <div>
                <label className="label">Gross Sales (RM)</label>
                <input type="number" className="input !py-2 !text-xs" value={grossSales} onChange={(e) => setGrossSales(e.target.value)} />
              </div>
              <button
                onClick={() => createSettleMut.mutate()}
                disabled={!settleMerchantId || createSettleMut.isPending}
                className="btn-mint !py-2.5 !text-xs"
              >
                Create Settlement
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                  <th className="py-3 pr-3">Settlement No.</th>
                  <th className="py-3 pr-3">Merchant</th>
                  <th className="py-3 pr-3">Period</th>
                  <th className="py-3 pr-3 text-right">Gross Sales</th>
                  <th className="py-3 pr-3 text-right">Platform Fee</th>
                  <th className="py-3 pr-3 text-right">Net Payout</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {(settlementsData?.items || []).map((st) => (
                  <tr key={st.id} className="hover:bg-orange-50/40">
                    <td className="py-3 pr-3 font-mono font-extrabold text-slate-800">{st.settlementNo}</td>
                    <td className="py-3 pr-3 font-bold text-slate-900">{st.merchantName}</td>
                    <td className="py-3 pr-3 text-slate-600">{st.periodLabel}</td>
                    <td className="py-3 pr-3 text-right font-semibold">RM {st.grossSales.toFixed(2)}</td>
                    <td className="py-3 pr-3 text-right text-rose-600 font-bold">-RM {st.platformFee.toFixed(2)}</td>
                    <td className="py-3 pr-3 text-right font-black text-[#00A37B]">RM {st.netPayout.toFixed(2)}</td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${st.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {st.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {st.status === 'pending' && (
                        <button onClick={() => paySettleMut.mutate(st.id)} className="btn-primary !py-1 !px-3 !text-[11px]">
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
