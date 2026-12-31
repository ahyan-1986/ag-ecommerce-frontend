import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, Pencil, Trash2, X, PackagePlus, Sparkles, CheckCircle2 } from 'lucide-react'
import { productsApi } from '../../api/products'
import type { AdminProduct, AdminProductVariant, ProductStatus } from '../../types'

export default function AdminProducts() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ProductStatus | ''>('')
  const [editing, setEditing] = useState<AdminProduct | null>(null)
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, statusFilter],
    queryFn: () => productsApi.adminList({ search, status: statusFilter || undefined, pageSize: 50 }),
  })

  const delMut = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-products'] }),
  })

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Catalog &amp; BV/PV Pricing</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Product Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure products, variants, Retail/Dealer prices, BV (Bonus Value), PV (Point Value), and stock.
          </p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5 !px-5 !text-xs">
          <Plus className="w-4 h-4" /> New Product
        </button>
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-extrabold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl border-2 border-orange-100 p-5 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name or SKU..."
              className="input !pl-10 !py-2.5 !text-xs"
            />
          </div>
          <div className="flex gap-1.5">
            {(['', 'published', 'draft', 'archived'] as const).map((st) => (
              <button
                key={st || 'all'}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold capitalize transition ${
                  statusFilter === st
                    ? 'bg-[#FF5A36] text-white'
                    : 'bg-orange-50 text-slate-600 hover:bg-orange-100'
                }`}
              >
                {st || 'All'}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <p className="text-sm text-slate-400 py-10 text-center">Loading products...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-3">Product / SKU</th>
                  <th className="py-3 pr-3">Category</th>
                  <th className="py-3 pr-3 text-right">Retail (RM)</th>
                  <th className="py-3 pr-3 text-right">Dealer (RM)</th>
                  <th className="py-3 pr-3 text-right">BV</th>
                  <th className="py-3 pr-3 text-right">PV</th>
                  <th className="py-3 pr-3 text-right">Stock</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {(data?.items || []).map((p) => {
                  const v = p.variants?.[0]
                  const totalStock = p.variants?.reduce((s, x) => s + x.stockOnHand, 0) ?? 0
                  return (
                    <tr key={p.id} className="hover:bg-orange-50/40">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 overflow-hidden shrink-0 flex items-center justify-center">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <Sparkles className="w-4 h-4 text-orange-300" />
                            )}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm">{p.name}</p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {p.sku} • {p.variants?.length || 0} variant(s)
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 font-semibold text-slate-600">{p.category || '—'}</td>
                      <td className="py-3.5 pr-3 text-right font-black text-slate-900">
                        {v ? `RM ${v.retailPrice.toFixed(2)}` : '—'}
                      </td>
                      <td className="py-3.5 pr-3 text-right font-bold text-slate-600">
                        {v ? `RM ${v.dealerPrice.toFixed(2)}` : '—'}
                      </td>
                      <td className="py-3.5 pr-3 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#00A37B] font-extrabold">
                          {v ? v.bv.toFixed(0) : 0} BV
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-extrabold">
                          {v ? v.pv.toFixed(0) : 0} PV
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 text-right font-bold text-slate-700">{totalStock}</td>
                      <td className="py-3.5 pr-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            p.status === 'published'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => setEditing(p)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit / BV &amp; PV
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${p.name}"?`)) delMut.mutate(p.id)
                          }}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal with Full Variant BV & PV Settings */}
      {(creating || editing) && (
        <ProductModal
          product={editing}
          onClose={() => {
            setCreating(false)
            setEditing(null)
          }}
          onSaved={(msg) => {
            qc.invalidateQueries({ queryKey: ['admin-products'] })
            notify(msg)
          }}
        />
      )}
    </div>
  )
}

function ProductModal({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct | null
  onClose: () => void
  onSaved: (msg: string) => void
}) {
  const [name, setName] = useState(product?.name || '')
  const [nameZh, setNameZh] = useState(product?.nameZh || '')
  const [category, setCategory] = useState(product?.category || 'Daily Vitality')
  const [description, setDescription] = useState(product?.description || '')
  const [status, setStatus] = useState<ProductStatus>(product?.status || 'published')
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? true)
  const [variants, setVariants] = useState<AdminProductVariant[]>(product?.variants || [])
  const [saving, setSaving] = useState(false)

  // New variant quick form (with BV & PV!)
  const [vName, setVName] = useState('Standard Box (15 Sachets)')
  const [vSku, setVSku] = useState('')
  const [vRetail, setVRetail] = useState(128)
  const [vDealer, setVDealer] = useState(98)
  const [vBV, setVBV] = useState(100)
  const [vPV, setVPV] = useState(50)
  const [vStock, setVStock] = useState(100)
  const [vWeight, setVWeight] = useState(0.35)

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (product) {
        await productsApi.update(product.id, { name, nameZh, category, description, status, isFeatured })
        onSaved('Product updated!')
        onClose()
      } else {
        const created = await productsApi.create({
          name,
          nameZh,
          category,
          brand: 'Ascend Group',
          description,
          status,
          isFeatured,
        })
        if (vSku.trim()) {
          await productsApi.createVariant(created.id, {
            name: vName,
            sku: vSku.trim().toUpperCase(),
            retailPrice: vRetail,
            dealerPrice: vDealer,
            bv: vBV,
            pv: vPV,
            stockOnHand: vStock,
            lowStockAlert: 20,
            weight: vWeight,
            isActive: true,
          })
        }
        onSaved('Product & BV/PV variant created!')
        onClose()
      }
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateVariant = async (v: AdminProductVariant) => {
    if (!product) return
    await productsApi.updateVariant(product.id, v.id, {
      name: v.name,
      retailPrice: v.retailPrice,
      dealerPrice: v.dealerPrice,
      bv: v.bv,
      pv: v.pv,
      stockOnHand: v.stockOnHand,
      weight: v.weight,
      isActive: v.isActive,
    } as any)
    onSaved(`Updated variant ${v.sku} (Retail RM ${v.retailPrice}, Dealer RM ${v.dealerPrice}, BV: ${v.bv}, PV: ${v.pv}, Stock: ${v.stockOnHand})`)
  }

  const handleAddVariant = async () => {
    if (!product || !vSku.trim()) return
    const created = await productsApi.createVariant(product.id, {
      name: vName,
      sku: vSku.trim().toUpperCase(),
      retailPrice: vRetail,
      dealerPrice: vDealer,
      bv: vBV,
      pv: vPV,
      stockOnHand: vStock,
      lowStockAlert: 20,
      weight: vWeight,
      isActive: true,
    })
    setVariants((prev) => [...prev, created])
    setVSku('')
    onSaved(`Added variant ${created.sku} with ${created.bv} BV / ${created.pv} PV`)
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-2 border-orange-100 max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-orange-100 pb-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            {product ? `Edit Product & BV/PV Settings — ${product.name}` : 'Create New Ascend Product'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-orange-50 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Product Name (English)</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" required />
            </div>
            <div>
              <label className="label">Product Name (中文)</label>
              <input value={nameZh} onChange={(e) => setNameZh(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)} className="input">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
            Featured on Storefront Home
          </label>

          {!product && (
            <div className="rounded-2xl bg-orange-50/60 border border-orange-200 p-4 space-y-3">
              <p className="text-xs font-extrabold text-[#FF5A36] flex items-center gap-1.5">
                <PackagePlus className="w-4 h-4" /> Initial Variant Pricing, BV &amp; PV
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2">
                  <label className="label">Variant Name</label>
                  <input value={vName} onChange={(e) => setVName(e.target.value)} className="input !py-2 !text-xs" />
                </div>
                <div className="col-span-2">
                  <label className="label">Variant SKU *</label>
                  <input value={vSku} onChange={(e) => setVSku(e.target.value)} placeholder="AG-NEW-01" className="input !py-2 !text-xs font-mono" required />
                </div>
                <div>
                  <label className="label">Retail (RM)</label>
                  <input type="number" step="0.01" value={vRetail} onChange={(e) => setVRetail(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label">Dealer (RM)</label>
                  <input type="number" step="0.01" value={vDealer} onChange={(e) => setVDealer(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label text-[#00A37B]">BV (Bonus Value)</label>
                  <input type="number" step="0.01" value={vBV} onChange={(e) => setVBV(Number(e.target.value))} className="input !py-2 !text-xs border-emerald-300" />
                </div>
                <div>
                  <label className="label text-amber-600">PV (Point Value)</label>
                  <input type="number" step="0.01" value={vPV} onChange={(e) => setVPV(Number(e.target.value))} className="input !py-2 !text-xs border-amber-300" />
                </div>
                <div>
                  <label className="label">Initial Stock</label>
                  <input type="number" value={vStock} onChange={(e) => setVStock(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input type="number" step="0.01" value={vWeight} onChange={(e) => setVWeight(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-outline !py-2.5 !px-5 !text-xs">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 !px-6 !text-xs">
              {saving ? 'Saving...' : product ? 'Save Product Info' : 'Create Product'}
            </button>
          </div>
        </form>

        {/* Existing Variants Editor (Direct BV / PV / Price edit) */}
        {product && (
          <div className="border-t-2 border-orange-100 pt-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Variants — Price, BV &amp; PV Settings ({variants.length})
            </h3>
            <div className="space-y-3">
              {variants.map((v, i) => (
                <div key={v.id} className="rounded-2xl bg-slate-50 border border-orange-100 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#FF5A36]">{v.sku}</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateVariant(v)}
                      className="btn-mint !py-1.5 !px-4 !text-xs"
                    >
                      Save Variant
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="col-span-2">
                      <label className="label">Variant Name</label>
                      <input
                        value={v.name}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))}
                        className="input !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label">Retail (RM)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={v.retailPrice}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, retailPrice: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label">Dealer (RM)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={v.dealerPrice}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, dealerPrice: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label text-[#00A37B]">BV (Bonus Value)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={v.bv}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, bv: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs border-emerald-300"
                      />
                    </div>
                    <div>
                      <label className="label text-amber-600">PV (Point Value)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={v.pv}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, pv: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs border-amber-300"
                      />
                    </div>
                    <div>
                      <label className="label">Stock On Hand</label>
                      <input
                        type="number"
                        value={v.stockOnHand}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, stockOnHand: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label className="label">Weight (kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={v.weight}
                        onChange={(e) => setVariants((arr) => arr.map((x, idx) => (idx === i ? { ...x, weight: Number(e.target.value) } : x)))}
                        className="input !py-2 !text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Another Variant */}
            <div className="rounded-2xl bg-orange-50/50 border border-dashed border-orange-200 p-4 space-y-3">
              <p className="text-xs font-extrabold text-[#FF5A36]">+ Add Variant (Price, BV, PV, Stock &amp; Weight)</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
                <div>
                  <label className="label">Variant Name</label>
                  <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Name" className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label">SKU *</label>
                  <input value={vSku} onChange={(e) => setVSku(e.target.value)} placeholder="SKU" className="input !py-2 !text-xs font-mono" />
                </div>
                <div>
                  <label className="label">Retail (RM)</label>
                  <input type="number" step="0.01" value={vRetail} onChange={(e) => setVRetail(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label">Dealer (RM)</label>
                  <input type="number" step="0.01" value={vDealer} onChange={(e) => setVDealer(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label text-[#00A37B]">BV</label>
                  <input type="number" step="0.01" value={vBV} onChange={(e) => setVBV(Number(e.target.value))} className="input !py-2 !text-xs border-emerald-300" />
                </div>
                <div>
                  <label className="label text-amber-600">PV</label>
                  <input type="number" step="0.01" value={vPV} onChange={(e) => setVPV(Number(e.target.value))} className="input !py-2 !text-xs border-amber-300" />
                </div>
                <div>
                  <label className="label">Stock</label>
                  <input type="number" value={vStock} onChange={(e) => setVStock(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input type="number" step="0.01" value={vWeight} onChange={(e) => setVWeight(Number(e.target.value))} className="input !py-2 !text-xs" />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={handleAddVariant} className="btn-primary !py-2 !px-5 !text-xs">
                  + Add Variant
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
