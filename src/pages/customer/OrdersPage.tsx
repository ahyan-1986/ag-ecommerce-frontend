import { useEffect, useRef, useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ordersApi } from '../../api/orders'
import { Badge, orderStatusVariant } from '../../components/ui/Badge'
import { OrderTrackingBanner } from '../../components/ui/OrderTrackingBanner'
import type { Order } from '../../types'
import type { AxiosError } from 'axios'
import {
  Package, CheckCircle, AlertCircle, ReceiptText, Loader2,
  ChevronDown, ChevronUp, Copy, Check, Search, Truck,
  ExternalLink, RefreshCw, ShoppingBag, ClipboardList,
  ChevronLeft, ChevronRight,
} from 'lucide-react'

type StatusFilter = 'all' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all',        label: 'All Orders' },
  { key: 'pending',    label: 'Pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped',    label: 'Shipped' },
  { key: 'delivered',  label: 'Delivered' },
  { key: 'cancelled',  label: 'Cancelled' },
]

function getCourierUrl(courier?: string, trackingNo?: string): string | null {
  if (!trackingNo) return null
  const c = (courier ?? '').toLowerCase()
  if (c.includes('jnt') || c.includes('j&t'))     return `https://www.jtexpress.my/track?billCode=${trackingNo}`
  if (c.includes('pos') || c.includes('poslaju')) return `https://www.pos.com.my/track-trace/postal?barcode=${trackingNo}`
  if (c.includes('dhl'))                          return `https://www.dhl.com/my-en/home/tracking.html?tracking-id=${trackingNo}`
  if (c.includes('gdex'))                         return `https://www.gdexpress.com/track?trackingno=${trackingNo}`
  if (c.includes('ninja'))                        return `https://www.ninjavan.co/en-my/tracking?id=${trackingNo}`
  return null
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  async function doCopy(e: React.MouseEvent) {
    e.stopPropagation()
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button
      onClick={doCopy}
      title="Copy order number"
      className="ml-1 p-1 rounded text-slate-400 hover:text-[#FF5A36] transition-colors"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#00A37B]" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

function OrderDetail({ order }: { order: Order }) {
  const courierUrl = getCourierUrl(order.courier, order.trackingNumber)

  return (
    <div className="mt-4 pt-4 border-t border-orange-100 space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold mb-2">Order Status</p>
        <OrderTrackingBanner orderStatus={order.status} shippingStatus={order.shippingStatus} compact />
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold mb-2">Order Items</p>
        <div className="space-y-2">
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-2xl p-3 bg-orange-50/50 border border-orange-100">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-10 w-10 rounded-xl object-cover bg-white border border-orange-100 shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-white border border-orange-100 flex items-center justify-center shrink-0">
                  <Package className="h-4 w-4 text-orange-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">{item.productName}</p>
                {item.variantName && item.variantName !== item.productName && (
                  <p className="text-[11px] text-slate-500">{item.variantName}</p>
                )}
                <p className="text-[10px] font-mono text-slate-400">SKU: {item.sku}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-slate-500">× {item.quantity}</p>
                <p className="text-xs font-black text-slate-900">RM {(item.totalPrice ?? 0).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {order.trackingNumber && (
        <div className="flex items-center justify-between rounded-2xl px-4 py-3 bg-emerald-50 border border-emerald-200">
          <div className="flex items-center gap-2.5">
            <Truck className="h-4 w-4 text-[#00A37B]" />
            <div>
              <p className="text-[11px] text-slate-500">{order.courier || 'Courier'}</p>
              <p className="text-xs font-mono font-extrabold text-slate-900">{order.trackingNumber}</p>
            </div>
          </div>
          {courierUrl && (
            <a
              href={courierUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-mint !py-1.5 !px-3 !text-xs"
            >
              Track <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}

function OrderCard({
  order,
  defaultExpanded = false,
  navigate,
}: {
  order: Order
  defaultExpanded?: boolean
  navigate: (path: string) => void
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const canViewReceipt = ['paid', 'processing', 'shipped', 'delivered'].includes(order.status)

  const firstImages = (order.items ?? [])
    .filter((i) => i.imageUrl)
    .slice(0, 3)
    .map((i) => i.imageUrl)

  return (
    <div className="bg-white rounded-3xl border-2 border-orange-100 shadow-soft overflow-hidden transition-all">
      <div
        className="p-5 cursor-pointer hover:bg-orange-50/30 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            {firstImages.length > 0 ? (
              firstImages.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt=""
                  className="h-12 w-12 rounded-xl object-cover bg-orange-50 border border-orange-100"
                  style={{ marginLeft: idx > 0 ? -12 : 0, zIndex: firstImages.length - idx }}
                />
              ))
            ) : (
              <div className="h-12 w-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-orange-300" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="font-black font-mono text-slate-900 text-sm">{order.orderNo}</span>
              <CopyBtn text={order.orderNo} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {new Date(order.createdAt).toLocaleString('en-MY', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <Badge variant={orderStatusVariant(order.status)}>{order.status}</Badge>
              {order.shippingStatus && (
                <span className="text-[11px] font-bold text-slate-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-100">
                  {order.shippingStatus}
                </span>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-base font-black text-slate-900">
              RM {(order.totalAmount ?? 0).toFixed(2)}
            </p>
            <div className="mt-2 flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
              {canViewReceipt && (
                <button
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold border border-orange-200 text-[#FF5A36] hover:bg-orange-50 inline-flex items-center gap-1 transition-colors"
                  onClick={() => navigate(`/orders/${order.id}/receipt`)}
                >
                  <ReceiptText className="h-3.5 w-3.5" />
                  <span>Receipt</span>
                </button>
              )}
              <button
                className="text-slate-400 hover:text-slate-600 p-1"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {expanded && <OrderDetail order={order} />}
      </div>
    </div>
  )
}

function CaptureBanner({
  status,
  message,
  onRetry,
}: {
  status: 'idle' | 'verifying' | 'pending' | 'success' | 'error'
  message: string
  onRetry: () => void
}) {
  if (status === 'idle') return null
  if (status === 'verifying' || status === 'pending') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 mb-4 text-amber-800">
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
        <p className="text-sm font-bold">{message}</p>
      </div>
    )
  }
  if (status === 'success') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 mb-4 text-emerald-800">
        <CheckCircle className="h-5 w-5 shrink-0 text-[#00A37B]" />
        <p className="text-sm font-bold">{message} Redirecting to your receipt…</p>
      </div>
    )
  }
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 mb-4 text-rose-700">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-500" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-extrabold">Payment verification error</p>
          <p className="text-xs mt-0.5">{message}</p>
        </div>
      </div>
      <button
        className="mt-3 w-full rounded-xl border border-rose-300 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition-colors"
        onClick={onRetry}
      >
        Retry Verification
      </button>
    </div>
  )
}

export default function OrdersPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const paid = searchParams.get('paid') === '1'
  const paidOrderNumber = searchParams.get('order') ?? ''
  const stripeSessionId = searchParams.get('session_id') ?? ''

  const [polling, setPolling] = useState(paid)
  const [captureStatus, setCaptureStatus] = useState<'idle' | 'verifying' | 'pending' | 'success' | 'error'>('idle')
  const [captureMsg, setCaptureMsg] = useState('')
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const captureAttempts = useRef(0)

  const [activeTab, setActiveTab] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const highlightedOrderNo = paidOrderNumber || ''

  useEffect(() => {
    if (!paid) return
    const t = window.setTimeout(() => setPolling(false), 30_000)
    return () => window.clearTimeout(t)
  }, [paid])

  const capture = useMutation({
    mutationFn: ({ orderNo, sessionId }: { orderNo: string; sessionId: string }) =>
      ordersApi.capturePayment(orderNo, sessionId),
    onSuccess: async (res) => {
      captureAttempts.current = 0
      setCaptureStatus('success')
      setCaptureMsg(res.message || 'Payment verified!')
      setPolling(false)
      await qc.invalidateQueries({ queryKey: ['my-orders'] })
      if (res.order?.id) {
        setTimeout(() => navigate(`/orders/${res.order.id}/receipt`), 1200)
      }
    },
    onError: (err: AxiosError<{ error?: string; pending?: boolean }>) => {
      const serverMsg = err.response?.data?.error ?? ''
      const isPending = err.response?.data?.pending === true || serverMsg.startsWith('payment_pending')

      if (isPending && captureAttempts.current < 6) {
        captureAttempts.current += 1
        const delay = Math.min(3000 * captureAttempts.current, 15_000)
        setCaptureStatus('pending')
        setCaptureMsg(`Verifying payment… attempt ${captureAttempts.current}/6`)
        retryTimerRef.current = setTimeout(() => {
          capture.mutate({ orderNo: paidOrderNumber, sessionId: stripeSessionId })
        }, delay)
      } else {
        setPolling(false)
        setCaptureStatus('error')
        const friendly = serverMsg
          ? serverMsg.replace(/^stripe_error:\s*/i, '').replace(/^payment_pending:\s*/i, '')
          : 'Could not verify payment. Please contact support if your order does not update.'
        setCaptureMsg(friendly)
      }
    },
  })

  useEffect(() => {
    if (!paidOrderNumber) return
    setCaptureStatus('verifying')
    setCaptureMsg('Verifying payment with Stripe…')
    capture.mutate({ orderNo: paidOrderNumber, sessionId: stripeSessionId })
    return () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidOrderNumber])

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders', page],
    queryFn: () => ordersApi.myOrders(page),
    refetchInterval: polling ? 3000 : false,
  })

  const allOrders: Order[] = data?.items ?? []

  const filtered = useMemo(() => {
    let list = allOrders
    if (activeTab !== 'all') {
      list = list.filter((o) => o.status === activeTab)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        (o) =>
          o.orderNo.toLowerCase().includes(q) ||
          o.items?.some((i) => i.productName?.toLowerCase().includes(q))
      )
    }
    return list
  }, [allOrders, activeTab, search])

  const totalPages = data?.totalPages ?? 1

  return (
    <div className="space-y-5">
      <CaptureBanner
        status={captureStatus}
        message={captureMsg}
        onRetry={() => {
          captureAttempts.current = 0
          setCaptureStatus('verifying')
          setCaptureMsg('Retrying verification…')
          capture.mutate({ orderNo: paidOrderNumber, sessionId: stripeSessionId })
        }}
      />

      {paid && captureStatus !== 'success' && captureStatus !== 'verifying' && captureStatus !== 'pending' && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle className="h-5 w-5 shrink-0 text-[#00A37B]" />
          <p className="text-sm font-bold">
            Payment received{paidOrderNumber ? ` for order ${paidOrderNumber}` : ''}. Your order is being processed.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-6 w-6 text-[#FF5A36]" />
          <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
          {data?.total != null && (
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-orange-50 text-[#FF5A36] border border-orange-100">
              {data.total} total
            </span>
          )}
        </div>
        <button
          onClick={() => qc.invalidateQueries({ queryKey: ['my-orders'] })}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#FF5A36] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order number or product name…"
          className="input !pl-10"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.key === 'all' ? allOrders.length : allOrders.filter((o) => o.status === tab.key).length
          const active = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key)
                setPage(1)
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all shrink-0 ${
                active
                  ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm'
                  : 'bg-white text-slate-600 border border-orange-100 hover:border-[#FF5A36]'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    active ? 'bg-white/25 text-white' : 'bg-orange-50 text-[#FF5A36]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-orange-50/60 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-orange-200 space-y-3">
          <Package className="h-12 w-12 mx-auto text-orange-300" />
          <p className="text-slate-600 font-bold text-sm">
            {search
              ? `No orders matching "${search}"`
              : activeTab !== 'all'
              ? `No ${activeTab} orders yet`
              : 'No orders yet'}
          </p>
          {activeTab === 'all' && !search && (
            <button onClick={() => navigate('/shop')} className="btn-primary !py-2.5 !px-6 !text-xs mt-2">
              <ShoppingBag className="h-4 w-4" />
              Start Shopping
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              navigate={navigate}
              defaultExpanded={order.orderNo === highlightedOrderNo}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="btn-outline !py-1.5 !px-3 !text-xs disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <span className="text-xs text-slate-500">
            Page <span className="text-slate-900 font-extrabold">{page}</span> of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="btn-outline !py-1.5 !px-3 !text-xs disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
