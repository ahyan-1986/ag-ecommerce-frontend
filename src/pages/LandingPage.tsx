import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Sparkles, Gift, ShoppingBag, Star, CheckCircle2, Heart, Store, Cake } from 'lucide-react'
import { productsApi } from '../api/products'
import { useLanguage } from '../contexts/LanguageContext'
import { PublicStoreLayout } from '../layouts/PublicStoreLayout'

export default function LandingPage() {
  const { isZh } = useLanguage()
  const { data: featuredRes } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => productsApi.list({ featured: true, pageSize: 8 }),
    retry: false,
  })
  // Show public wellness/beauty/F&B products first on public landing page
  const allFeatured = featuredRes?.items ?? []
  const publicFeatured = allFeatured.filter(
    (p) => !['Brand Partner', 'Brand Ambassador'].includes(p.category || '')
  )
  const featured = (publicFeatured.length > 0 ? publicFeatured : allFeatured).slice(0, 4)

  return (
    <PublicStoreLayout>
      <div className="space-y-16 pb-8">
        {/* ── Dopamine Hero Section (Clean Public Wellness & Shopping) ─────── */}
        <section className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#FFF2ED] via-[#FFFBEB] to-[#E9FDF6] border-2 border-orange-100 p-8 sm:p-12 lg:p-16 shadow-pop">
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#FFB800]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#00C896]/20 blur-3xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-orange-200 shadow-sm text-xs font-extrabold text-[#FF5A36]">
                <Sparkles className="w-4 h-4 text-[#FFB800]" />
                ASCEND GROUP • VIBRANT WELLNESS &amp; BEAUTY MALL
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                {isZh ? (
                  <>
                    点燃你的{' '}
                    <span className="bg-gradient-to-r from-[#FF5A36] via-[#FF8A00] to-[#EC4899] bg-clip-text text-transparent">
                      多巴胺活力。
                    </span>
                    <br />
                    焕发每日{' '}
                    <span className="bg-gradient-to-r from-[#00C896] to-[#06B6D4] bg-clip-text text-transparent">
                      自然好气色。
                    </span>
                  </>
                ) : (
                  <>
                    Fuel Your{' '}
                    <span className="bg-gradient-to-r from-[#FF5A36] via-[#FF8A00] to-[#EC4899] bg-clip-text text-transparent">
                      Vibrant Glow.
                    </span>
                    <br />
                    Live{' '}
                    <span className="bg-gradient-to-r from-[#00C896] to-[#06B6D4] bg-clip-text text-transparent">
                      Brighter Every Day.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-slate-600 text-base sm:text-lg max-w-xl leading-relaxed font-medium">
                {isZh ? (
                  <>
                    探索 Ascend Group 天然植萃营养与美肌系列（Seabuck Elixir、Tribiotics、Lumibiotics）——免费注册即领{' '}
                    <strong className="text-slate-900">RM10 迎新礼券</strong>，天天签到与购物畅享会员积分礼遇！
                  </>
                ) : (
                  <>
                    Discover plant-powered wellness &amp; botanical beauty crafted for unstoppable daily energy — join free today to claim your{' '}
                    <strong className="text-slate-900">RM10 Welcome Voucher</strong>, daily check-in perks, and exclusive member rewards!
                  </>
                )}
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link to="/shop" className="btn-primary !px-8 !py-3.5 !text-base">
                  <ShoppingBag className="w-5 h-5" />
                  {isZh ? '探索商城' : 'Explore Shop'}
                </Link>
                <Link to="/register" className="btn-mint !px-7 !py-3.5 !text-base">
                  <Gift className="w-5 h-5" />
                  {isZh ? '免费注册领 RM10' : 'Join Free · Get RM10'}
                </Link>
                <Link to="/merchants" className="btn-secondary !px-7 !py-3.5 !text-base">
                  <Store className="w-4 h-4" />
                  {isZh ? '品牌商家入驻' : 'Mall Partners'}
                </Link>
              </div>
            </div>

            {/* Right Interactive Highlight Cards (Public Shopper Perks Only) */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-white rounded-3xl p-5 border-2 border-orange-100 shadow-soft hover:-translate-y-1 transition">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF8A00] text-white flex items-center justify-center mb-3 shadow-coral-sm">
                  <Gift className="w-6 h-6" />
                </div>
                <p className="text-2xl font-black text-slate-900">RM 10 Off</p>
                <p className="text-xs font-bold text-slate-500 mt-0.5">Instant Welcome Voucher Upon Registration</p>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-emerald-100 shadow-soft hover:-translate-y-1 transition mt-6">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#00C896] to-[#06B6D4] text-white flex items-center justify-center mb-3 shadow-mint-sm">
                  <Heart className="w-6 h-6" />
                </div>
                <p className="text-2xl font-black text-slate-900">100% Pure</p>
                <p className="text-xs font-bold text-slate-500 mt-0.5">Botanical Wellness, Gut Health &amp; Skincare</p>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-amber-100 shadow-soft hover:-translate-y-1 transition">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFB800] to-[#F59E0B] text-white flex items-center justify-center mb-3 shadow-sun-sm">
                  <Star className="w-6 h-6" />
                </div>
                <p className="text-2xl font-black text-slate-900">Daily Perks</p>
                <p className="text-xs font-bold text-slate-500 mt-0.5">Check-in Streaks, Play &amp; Redeem &amp; Points</p>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-pink-100 shadow-soft hover:-translate-y-1 transition mt-6">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#8B5CF6] text-white flex items-center justify-center mb-3">
                  <Cake className="w-6 h-6" />
                </div>
                <p className="text-2xl font-black text-slate-900">Birthday Gift</p>
                <p className="text-xs font-bold text-slate-500 mt-0.5">Exclusive RM20 Birthday Month Voucher</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Featured Dopamine Products ───────────────────────────────────── */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Fresh &amp; Vibrant</p>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Bestselling Wellness &amp; Beauty</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FF5A36] hover:underline">
              View All Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p, idx) => {
              const v = p.variants?.[0]
              const price = v?.priceRM ?? 0
              const bgAccents = [
                'from-orange-50 to-amber-50 border-orange-100',
                'from-pink-50 to-rose-50 border-pink-100',
                'from-emerald-50 to-cyan-50 border-emerald-100',
                'from-violet-50 to-fuchsia-50 border-violet-100',
              ]
              return (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className={`group rounded-3xl bg-white border-2 ${bgAccents[idx % 4].split(' ')[2]} overflow-hidden shadow-soft card-hover flex flex-col`}
                >
                  <div className={`relative h-52 bg-gradient-to-br ${bgAccents[idx % 4]} p-4 flex items-center justify-center overflow-hidden`}>
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <Sparkles className="w-12 h-12 text-[#FF5A36]/40" />
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-extrabold text-[#00A37B] shadow-sm">
                      {p.category || 'Wellness'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF5A36]">
                        {p.brand || 'Ascend Group'}
                      </p>
                      <h3 className="font-extrabold text-slate-900 text-base mt-1 line-clamp-2 group-hover:text-[#FF5A36] transition">
                        {isZh && (p as any).nameZh ? (p as any).nameZh : p.name}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <p className="text-lg font-black text-slate-900">
                        RM {price.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                      </p>
                      <span className="px-3.5 py-1.5 rounded-full bg-orange-50 text-[#FF5A36] text-xs font-extrabold group-hover:bg-[#FF5A36] group-hover:text-white transition">
                        {isZh ? '选购' : 'Shop'}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ── Public Member Experience Showcase (Zero MLM Plan Details) ───── */}
        <section className="rounded-[2.25rem] bg-gradient-to-r from-[#FFF5F2] via-[#FFFFFF] to-[#F0FDF9] border-2 border-orange-100 p-8 sm:p-12 shadow-soft">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#00A37B]">Ascend Member Experience</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Joyful Wellness, Rewarded Every Day
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Sign up for free to unlock welcome vouchers, daily check-in streaks, community clubs, and curated Founding Merchant brands.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                title: 'Welcome & Referral Vouchers',
                badge: 'Launch Promo',
                perks: ['Instant RM10 Welcome Voucher upon sign-up', 'Invite friends and earn RM10 Cash Vouchers', 'Exclusive RM20 Birthday Month Treat'],
                border: 'border-teal-200 bg-teal-50/30',
              },
              {
                title: 'Daily Check-in & Play',
                badge: 'Member Perks',
                perks: ['7-day check-in streak rewards', 'Daily Play & Redeem Lucky Spin Wheel', 'Share favorite products to collect Loyalty Points'],
                border: 'border-orange-200 bg-orange-50/40',
              },
              {
                title: 'Curated Wellness Mall',
                badge: 'Trusted Brands',
                perks: ['Wellness & Supplements: Seabuck Elixir & Tribiotics', 'Clean Botanical Beauty by PureGlow Botanics', 'Functional Wellness Coffee by Roast & Thrive'],
                border: 'border-rose-200 bg-rose-50/40',
              },
            ].map((card) => (
              <div key={card.title} className={`rounded-3xl border-2 p-6 flex flex-col justify-between gap-4 ${card.border}`}>
                <div className="space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full bg-white text-[11px] font-extrabold text-[#FF5A36] border border-orange-200">
                    {card.badge}
                  </span>
                  <p className="text-lg font-black text-slate-900">{card.title}</p>
                  <ul className="space-y-2 pt-1">
                    {card.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#00C896] shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link to="/register" className="btn-primary !px-8">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </PublicStoreLayout>
  )
}
