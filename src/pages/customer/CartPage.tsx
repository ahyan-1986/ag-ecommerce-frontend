import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../../api/orders'
import { Trash2, ShoppingBag, Minus, Plus, ArrowRight, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../contexts/LanguageContext'

export default function CartPage() {
  const qc = useQueryClient()
  const { isZh } = useLanguage()

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: ordersApi.getCart,
  })

  const updateItem = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      ordersApi.updateCartItem(id, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })

  const removeItem = useMutation({
    mutationFn: (id: string) => ordersApi.removeCartItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.variant?.retailPrice ?? 0) * item.quantity,
    0
  )
  const totalPV = cartItems.reduce(
    (sum, item) =>
      sum + ((item.variant as any)?.pv ?? (item.variant as any)?.bv ?? item.variant?.retailPrice ?? 0) * item.quantity,
    0
  )

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse max-w-4xl mx-auto py-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 rounded-3xl bg-white border-2 border-orange-100" />
        ))}
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border-2 border-orange-100 shadow-soft max-w-2xl mx-auto my-8 px-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="h-8 w-8 text-[#FF5A36]" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">
          {isZh ? '您的购物车还是空的' : 'Your Shopping Cart is Empty'}
        </h2>
        <p className="text-slate-500 text-xs mb-6 max-w-xs mx-auto">
          {isZh
            ? '浏览 Ascend Group 官方活力套装与营养保健品，每笔订单皆可累积 PV！'
            : 'Explore Ascend Group wellness packages and beauty essentials — every order earns PV & Loyalty Points!'}
        </p>
        <Link to="/shop" className="btn-primary !py-2.5 !px-6 !text-xs inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> {isZh ? '前往商城选购' : 'Browse Ascend Shop'}
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isZh ? '我的购物车' : 'Shopping Cart'}
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            {isZh ? `共 ${cartItems.length} 件商品` : `${cartItems.length} item(s) in your bag`}
          </p>
        </div>
        <Link to="/shop" className="text-xs font-extrabold text-[#FF5A36] hover:underline flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> {isZh ? '继续购物' : 'Continue Shopping'}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart items list */}
        <div className="lg:col-span-2 space-y-3">
          {cartItems.map((item) => {
            const price = item.variant?.retailPrice ?? 0
            const total = price * item.quantity
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-4 border-2 border-orange-100 shadow-soft flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.variant?.product?.imageUrl ? (
                    <img
                      src={item.variant.product.imageUrl}
                      alt={item.variant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ShoppingBag className="h-6 w-6 text-orange-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-extrabold text-sm text-slate-900 truncate">
                    {item.variant?.product?.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">{item.variant?.name}</p>
                  <p className="text-xs font-black text-[#FF5A36] mt-1">RM {price.toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2 border border-orange-200 rounded-xl p-1 bg-orange-50/50">
                  <button
                    onClick={() => updateItem.mutate({ id: item.id, quantity: Math.max(1, item.quantity - 1) })}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white text-xs font-bold"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-xs font-extrabold text-slate-900 px-1">{item.quantity}</span>
                  <button
                    onClick={() => updateItem.mutate({ id: item.id, quantity: item.quantity + 1 })}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white text-xs font-bold"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="text-right min-w-[78px]">
                  <span className="font-black text-sm text-slate-900">RM {total.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => removeItem.mutate(item.id)}
                  className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition"
                  title={isZh ? '移除商品' : 'Remove item'}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-3xl p-6 border-2 border-orange-100 shadow-soft space-y-4 h-fit">
          <h3 className="font-extrabold text-slate-900 text-base border-b border-orange-100 pb-3">
            {isZh ? '订单摘要' : 'Order Summary'}
          </h3>
          <div className="space-y-2.5 text-xs font-semibold">
            <div className="flex justify-between text-slate-600">
              <span>{isZh ? '商品小计' : 'Subtotal'}</span>
              <span className="font-extrabold text-slate-900">RM {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{isZh ? '预计获得 PV' : 'Estimated PV'}</span>
              <span className="font-extrabold text-[#00A37B]">{totalPV.toLocaleString()} PV</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{isZh ? '运费' : 'Shipping'}</span>
              <span className="text-slate-400">{isZh ? '结算时计算' : 'Calculated at checkout'}</span>
            </div>
          </div>

          <div className="border-t border-orange-100 pt-3 flex justify-between font-black text-base text-slate-900">
            <span>{isZh ? '预计总额' : 'Estimated Total'}</span>
            <span className="text-[#FF5A36]">RM {subtotal.toFixed(2)}</span>
          </div>

          <Link to="/checkout" className="btn-primary w-full !py-3 !text-xs">
            <span>{isZh ? '前往结算' : 'Proceed to Checkout'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
