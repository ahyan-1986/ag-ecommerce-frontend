import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Eye, X, Truck, CheckCircle2 } from 'lucide-react'
import { ordersApi } from '../../api/orders'
import type { Order, OrderStatus } from '../../types'

const STATUS_OPTIONS: (OrderStatus | '')[] = ['', 'pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [selected, setSelected] = useState<Order | null>(null)
  const [shipStatus, setShipStatus] = useState('shipped')
  const [trackingNo, setTrackingNo] = useState('')
  const [courier, setCourier] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', search, status],
    queryFn: () => ordersApi.list({ search: search || undefined, status: status || undefined, pageSize: 50 }),
  })

  const fulfillMut = useMutation({
    mutationFn: () =>
      ordersApi.updateFulfillment(selected!.id, {
        shippingStatus: shipStatus,
        trackingNumber: trackingNo,
        courier,
      } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] })
      setSelected(null)
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Orders &amp; Fulfillment</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Order Management</h1>
        <p className="text-xs text-slate-500 mt-1">
          Inspect member &amp; guest orders, BV totals, Loyalty Points applied, and update shipping tracking.
        </p>
      </div>

      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order No. or customer name..."
              className="input !pl-10 !py-2.5 !text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st || 'all'}
                onClick={() => setStatus(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold capitalize ${
                  status === st ? 'bg-[#FF5A36] text-white' : 'bg-orange-50 text-slate-600'
                }`}
              >
                {st || 'All'}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-400 text-center py-8">Loading orders...</p>
        ) : !data?.items?.length ? (
          <p className="text-sm text-slate-400 text-center py-8">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-orange-100 text-[10px] font-extrabold uppercase text-slate-400">
                  <th className="py-3 pr-3">Order No.</th>
                  <th className="py-3 pr-3">Customer / Type</th>
                  <th className="py-3 pr-3 text-right">Total (RM)</th>
                  <th className="py-3 pr-3 text-right">Order BV</th>
                  <th className="py-3 pr-3">Bonus Status</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {data.items.map((o: any) => (
                  <tr key={o.id} className="hover:bg-orange-50/40">
                    <td className="py-3.5 pr-3">
                      <p className="font-mono font-extrabold text-slate-900">{o.orderNo}</p>
                      <p className="text-[10px] text-slate-400">{new Date(o.createdAt).toLocaleDateString('en-MY')}</p>
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-slate-900">{o.shippingName || o.guestName}</p>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${o.buyerType === 'G' ? 'bg-amber-100 text-amber-700' : 'bg-cyan-50 text-cyan-700'}`}>
                        {o.buyerType === 'G' ? 'Guest' : 'Member'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-right font-black text-slate-900">RM {o.totalAmount.toFixed(2)}</td>
                    <td className="py-3.5 pr-3 text-right font-bold text-[#00A37B]">{(o.totalBv || o.subTotal || 0).toFixed(0)} BV</td>
                    <td className="py-3.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${o.affiliateEarned ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-[#E84420]'}`}>
                        {o.affiliateEarned ? 'Bonused' : 'Pending Run'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => {
                          setSelected(o)
                          setShipStatus(o.shippingStatus || 'shipped')
                          setTrackingNo(o.trackingNumber || '')
                          setCourier(o.courier || '')
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 font-extrabold"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect / Ship
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-orange-100 max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-orange-100 pb-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase text-[#FF5A36]">Order Detail</p>
                <h3 className="text-lg font-extrabold text-slate-900 font-mono">{selected.orderNo}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full hover:bg-orange-50 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-extrabold text-slate-700">Shipping Address</p>
              <p className="text-slate-600">
                {selected.shippingName} ({selected.shippingPhone})<br />
                {selected.shippingLine1} {selected.shippingLine2}, {selected.shippingPostcode} {selected.shippingCity}, {selected.shippingState}
              </p>
            </div>

            <div className="rounded-2xl bg-orange-50/50 border border-orange-100 p-4 space-y-3">
              <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#FF5A36]" /> Update Fulfillment
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={shipStatus} onChange={(e) => setShipStatus(e.target.value)} className="input !py-2 !text-xs">
                  <option value="picking">Picking</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Courier (J&T / PosLaju)" className="input !py-2 !text-xs" />
                <input value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="Tracking No." className="input !py-2 !text-xs font-mono" />
              </div>
              <button onClick={() => fulfillMut.mutate()} disabled={fulfillMut.isPending} className="btn-primary !py-2 !px-5 !text-xs">
                <CheckCircle2 className="w-4 h-4" /> Save Fulfillment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
