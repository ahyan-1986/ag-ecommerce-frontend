import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Tag, X, CheckCircle2 } from 'lucide-react'
import { vouchersApi } from '../../api/vouchers'

export default function AdminVouchers() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<'CASH' | 'PERCENT'>('CASH')
  const [value, setValue] = useState(20)
  const [minSpend, setMinSpend] = useState(100)
  const [maxDiscount, setMaxDiscount] = useState(0)
  const [isClaimable, setIsClaimable] = useState(true)
  const [firstPurchaseOnly, setFirstPurchaseOnly] = useState(false)
  const [validDaysFromClaim, setValidDaysFromClaim] = useState(30)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-vouchers'],
    queryFn: () => vouchersApi.list({ page: 1, pageSize: 50 }),
  })

  const createMut = useMutation({
    mutationFn: () =>
      vouchersApi.create({
        code: code.trim().toUpperCase(),
        name,
        description,
        type,
        value,
        minSpend,
        maxDiscount,
        isClaimable,
        firstPurchaseOnly,
        validDaysFromClaim,
        active: true,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] })
      setShowCreate(false)
      setCode(''); setName(''); setDescription('')
    },
  })

  const delMut = useMutation({
    mutationFn: (id: string) => vouchersApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-vouchers'] }),
  })

  const toggleMut = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => vouchersApi.toggleActive(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-vouchers'] }),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Promotions &amp; My Vouchers</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Voucher Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure claimable wallet vouchers, first-purchase-only rules, and checkout discount codes.
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary !py-2.5 !px-5 !text-xs">
          <Plus className="w-4 h-4" /> Create Voucher
        </button>
      </div>

      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading vouchers...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-3 pr-3">Code / Name</th>
                <th className="py-3 pr-3">Discount</th>
                <th className="py-3 pr-3">Rules</th>
                <th className="py-3 pr-3 text-right">Used</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {(data?.items || []).map((v: any) => (
                <tr key={v.id} className="hover:bg-orange-50/40">
                  <td className="py-3.5 pr-3">
                    <p className="font-mono font-black text-slate-900">{v.code}</p>
                    <p className="text-slate-600 font-semibold">{v.name}</p>
                  </td>
                  <td className="py-3.5 pr-3 font-black text-[#FF5A36]">
                    {v.type === 'PERCENT' ? `${v.value}% OFF` : `RM ${v.value} OFF`}
                  </td>
                  <td className="py-3.5 pr-3 space-x-1">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                      Min RM {v.minSpend}
                    </span>
                    {v.isClaimable && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#00A37B] font-bold">Claimable</span>
                    )}
                    {v.firstPurchaseOnly && (
                      <span className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 font-bold">1st Order</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-3 text-right font-bold">{v.usedQty} / {v.maxQty || '∞'}</td>
                  <td className="py-3.5 pr-3">
                    <button
                      onClick={() => toggleMut.mutate({ id: v.id, active: !v.active })}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        v.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {v.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => { if (confirm(`Delete ${v.code}?`)) delMut.mutate(v.id) }}
                      className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); createMut.mutate() }}
            className="bg-white rounded-3xl border-2 border-orange-100 max-w-lg w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-orange-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#FF5A36]" /> Create Voucher
              </h3>
              <button type="button" onClick={() => setShowCreate(false)} className="p-1.5 rounded-full hover:bg-orange-50 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Code *</label>
                <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ASCEND20" className="input font-mono" required />
              </div>
              <div>
                <label className="label">Type</label>
                <select value={type} onChange={(e) => setType(e.target.value as any)} className="input">
                  <option value="CASH">Cash (RM)</option>
                  <option value="PERCENT">Percent (%)</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">Name *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Welcome RM20 Off" className="input" required />
              </div>
              <div>
                <label className="label">Value ({type === 'PERCENT' ? '%' : 'RM'})</label>
                <input type="number" step="0.01" value={value} onChange={(e) => setValue(Number(e.target.value))} className="input" required />
              </div>
              <div>
                <label className="label">Min Spend (RM)</label>
                <input type="number" step="0.01" value={minSpend} onChange={(e) => setMinSpend(Number(e.target.value))} className="input" />
              </div>
              <div>
                <label className="label">Max Discount (RM, 0=none)</label>
                <input type="number" step="0.01" value={maxDiscount} onChange={(e) => setMaxDiscount(Number(e.target.value))} className="input" />
              </div>
              <div>
                <label className="label">Valid Days From Claim</label>
                <input type="number" value={validDaysFromClaim} onChange={(e) => setValidDaysFromClaim(Number(e.target.value))} className="input" />
              </div>
              <div className="col-span-2">
                <label className="label">Description</label>
                <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input type="checkbox" checked={isClaimable} onChange={(e) => setIsClaimable(e.target.checked)} />
                Show in Member &ldquo;Available to Claim&rdquo;
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input type="checkbox" checked={firstPurchaseOnly} onChange={(e) => setFirstPurchaseOnly(e.target.checked)} />
                First Purchase Only
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-outline !py-2 !px-4 !text-xs">Cancel</button>
              <button type="submit" disabled={createMut.isPending} className="btn-primary !py-2 !px-5 !text-xs">
                <CheckCircle2 className="w-4 h-4" /> Save Voucher
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
