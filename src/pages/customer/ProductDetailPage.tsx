import { useState } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi } from '../../api/products'
import { ordersApi } from '../../api/orders'
import {
  ShoppingCart,
  ArrowLeft,
  Minus,
  Plus,
  LogIn,
  ShieldCheck,
  CheckCircle2,
  Check,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const qc = useQueryClient()
  const { user } = useAuth()
  const { isZh } = useLanguage()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'rewards' | 'shipping'>('info')

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.get(slug!),
    enabled: !!slug,
  })

  const addToCart = useMutation({
    mutationFn: () => {
      const v = product?.variants?.[0]
      if (!v) throw new Error('No variant selected')
      return ordersApi.addToCart(v.id, qty)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] })
      setAdded(true)
      setTimeout(() => setAdded(false), 2500)
    },
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse pt-4">
        <div className="aspect-square rounded-3xl bg-orange-100/60" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 rounded-xl bg-orange-100/60" />
          <div className="h-4 w-full rounded-xl bg-orange-100/60" />
          <div className="h-4 w-2/3 rounded-xl bg-orange-100/60" />
        </div>
      </div>
    )
  }

  const v = product?.variants?.[0]
  const displayTitle = (isZh && (product as any)?.nameZh) || product?.name || 'Ascend Group Wellness Package'
  const displayCategory = product?.category || 'Wellness & Supplements'
  const displayImage = product?.imageUrl || product?.images?.[0] || '/images/products/ascend-citrus.jpg'
  const displayRetail = v?.priceRM ?? 250
  const displayPV = v?.pv ?? v?.bv ?? displayRetail
  const displayBV = v?.bv ?? displayPV
  const orderPV = displayPV * qty

  const highlights = user
    ? isZh
      ? [
          '100% 精选植物营养配方，严选高品质原料',
          `单件累积 ${displayPV.toLocaleString()} PV 与等额积分`,
          '支持会员积分抵扣与日常回馈福利',
        ]
      : [
          '100% quality-tested botanical wellness & beauty formulation',
          `Earns ${displayPV.toLocaleString()} PV & Loyalty Points per pack`,
          'Eligible for Member Loyalty Points & Voucher redemptions',
        ]
    : isZh
    ? [
        '100% 精选植物营养配方，严选高品质原料',
        '零添加蔗糖，适合日常活力补给',
        '马来西亚全境快速配送，正品保障',
      ]
    : [
        '100% quality-tested botanical wellness & beauty formulation',
        'Crafted for clean daily energy and radiant vitality',
        'Authentic guarantee with fast delivery across Malaysia',
      ]

  return (
    <div className="space-y-6 pt-2 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-extrabold text-[#FF5A36]">
        <Link to="/shop" className="flex items-center gap-1 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> {isZh ? '返回商城' : 'Back to Shop'}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-500 truncate max-w-xs">{displayTitle}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
        {/* Product Image */}
        <div className="md:col-span-5">
          <div className="sticky top-28 space-y-4">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-emerald-50 border-2 border-orange-100 shadow-soft p-5">
              <img src={displayImage} alt={displayTitle} className="w-full h-full object-cover rounded-2xl" />
              {user && (
                <span className="absolute top-6 left-6 px-3 py-1 rounded-full bg-white/95 text-xs font-extrabold text-[#00A37B] shadow-sm flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" /> {displayPV.toLocaleString()} PV
                </span>
              )}
              <span className="absolute bottom-6 right-6 bg-white/95 text-[#FF5A36] text-[11px] font-extrabold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-orange-100">
                <ShieldCheck className="h-3.5 w-3.5 text-[#00C896]" /> Ascend Authentic
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-slate-700 bg-white p-3.5 rounded-2xl border-2 border-orange-100 shadow-soft">
              <div>Plant-Powered</div>
              <div className="border-x border-orange-100">PV Qualified</div>
              <div>Fast Delivery</div>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="md:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF5A36] bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
              {displayCategory}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3 leading-snug">
              {displayTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-2">
              <span>Brand: <strong className="text-slate-800">{product?.brand || 'Ascend Group'}</strong></span>
              <span>•</span>
              <span className="text-[#00A37B] font-extrabold">{isZh ? '现货供应' : 'In Stock'}</span>
            </p>
          </div>

          {product?.description && (
            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
          )}

          {/* Pricing & PV Box */}
          <div className="bg-gradient-to-r from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] p-5 rounded-3xl border-2 border-orange-100 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-500 block">
                  {isZh ? '官方售价' : 'Official Price'}
                </span>
                <span className="text-3xl font-black text-slate-900">
                  RM {displayRetail.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                </span>
              </div>
              {v?.name && (
                <span className="px-3 py-1 rounded-full bg-white border border-orange-200 text-xs font-extrabold text-slate-700">
                  {v.name}
                </span>
              )}
            </div>

            {user && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-orange-200/60 text-xs">
                <span className="px-3 py-1 rounded-full font-extrabold bg-[#FF5A36] text-white">
                  PV {displayPV.toLocaleString()}
                </span>
                <span className="px-3 py-1 rounded-full font-extrabold bg-[#00C896] text-white">
                  BV {displayBV.toLocaleString()}
                </span>
                {orderPV >= 10000 ? (
                  <span className="px-3 py-1 rounded-full font-extrabold bg-amber-100 text-amber-800">
                    Qualifies for Brand Ambassador (BA)
                  </span>
                ) : orderPV >= 2500 ? (
                  <span className="px-3 py-1 rounded-full font-extrabold bg-orange-100 text-[#E84420]">
                    Qualifies for Brand Partner (BP)
                  </span>
                ) : null}
              </div>
            )}
          </div>

          {/* Highlights */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              {isZh ? '核心亮点' : 'Key Highlights'}
            </p>
            <div className="space-y-2">
              {highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-[#00C896] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="bg-white p-5 rounded-3xl border-2 border-orange-100 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">{isZh ? '购买数量' : 'Quantity'}</span>
              <div className="flex items-center rounded-xl border border-orange-200 overflow-hidden bg-orange-50/40">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-orange-100 transition"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-extrabold text-slate-900 text-sm bg-white py-2">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-orange-100 transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 border-t border-orange-100 pt-3">
              <span>{isZh ? '订单总额' : 'Total Amount'}{user ? ` (${orderPV.toLocaleString()} PV)` : ''}</span>
              <strong className="text-lg font-black text-slate-900">
                RM {(displayRetail * qty).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
              </strong>
            </div>

            <button
              onClick={() => {
                if (!user) {
                  navigate('/login', { state: { returnTo: location.pathname } })
                  return
                }
                if (product?.variants?.[0]?.id) {
                  addToCart.mutate()
                }
              }}
              className="btn-primary w-full !py-3.5 !text-sm"
            >
              {!user ? (
                <><LogIn className="h-4 w-4" /> {isZh ? '登录后购买' : 'Sign In to Purchase'}</>
              ) : added ? (
                <><Check className="h-4 w-4" /> {isZh ? '已加入购物车!' : 'Added to Cart!'}</>
              ) : (
                <><ShoppingCart className="h-4 w-4" /> {isZh ? '加入购物车' : 'Add to Cart'}</>
              )}
            </button>
          </div>

          {/* Info Tabs */}
          <div className="bg-white rounded-3xl border-2 border-orange-100 overflow-hidden shadow-soft">
            <div className="flex border-b border-orange-100 text-xs font-extrabold">
              {[
                { key: 'info' as const, label: isZh ? '产品说明' : 'Product Info' },
                ...(user ? [{ key: 'rewards' as const, label: isZh ? '会员积分说明' : 'Member Points' }] : []),
                { key: 'shipping' as const, label: isZh ? '配送说明' : 'Shipping' },
              ].map((tb) => (
                <button
                  key={tb.key}
                  onClick={() => setActiveTab(tb.key)}
                  className={`flex-1 py-3 text-center border-b-2 transition ${
                    activeTab === tb.key
                      ? 'border-[#FF5A36] text-[#FF5A36] bg-orange-50/50'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>
            <div className="p-5 text-xs text-slate-600 leading-relaxed space-y-2">
              {activeTab === 'info' && (
                <p>{product?.description || 'Crafted by Ascend Group for vibrant daily vitality, clean gut support, and glowing wellness.'}</p>
              )}
              {activeTab === 'rewards' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Initial purchase rewards your sponsor with 5%–10% Introducer Incentive (+7 days).</li>
                  <li>Repeat purchases earn 5%–10% Personal Rebate (+7 days) based on your rank (M 5% / BP 8% / BA 10%).</li>
                  <li>Single order ≥ 2,500 PV upgrades to Brand Partner (BP); ≥ 10,000 PV upgrades to Brand Ambassador (BA).</li>
                </ul>
              )}
              {activeTab === 'shipping' && (
                <p>Orders are dispatched within 1–2 working days across West &amp; East Malaysia with live courier tracking.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
