import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Store, ShieldCheck, Crown, Sparkles, CheckCircle2, AlertCircle, Banknote, Megaphone } from 'lucide-react'
import { PublicStoreLayout } from '../layouts/PublicStoreLayout'
import { roadmapApi } from '../api/roadmap'

const MERCHANT_PERKS = [
  { icon: Banknote, title: 'RM 0 Upfront Costs', desc: 'Zero registration, listing, or monthly subscription fees — start selling with zero risk.' },
  { icon: ShieldCheck, title: 'Category Exclusivity', desc: 'Strict non-competing product policies per category to protect your margins.' },
  { icon: Crown, title: 'Free Brand Ambassador Account', desc: 'Complimentary BA account upon approval to unlock affiliate reach & group rewards.' },
  { icon: Megaphone, title: 'Fast Settlement & Live Promo', desc: 'Prime website banners, live-stream features, push alerts & fast transparent payouts.' },
]

export default function MerchantsPage() {
  const { data } = useQuery({
    queryKey: ['public-merchants'],
    queryFn: roadmapApi.listPublicMerchants,
  })

  const [form, setForm] = useState({
    businessName: '',
    brandName: '',
    exclusiveCategory: 'Personal Care',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    bankName: '',
    bankAccountNo: '',
    description: '',
  })
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const applyMut = useMutation({
    mutationFn: () => roadmapApi.applyMerchant(form),
    onSuccess: (m) => {
      setFeedback({
        type: 'ok',
        text: `Application submitted for ${m.brandName} (${m.exclusiveCategory})! Our onboarding team will review & grant your complimentary Brand Ambassador account.`,
      })
      setForm({
        businessName: '',
        brandName: '',
        exclusiveCategory: 'Personal Care',
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        bankName: '',
        bankAccountNo: '',
        description: '',
      })
    },
    onError: (e: any) => setFeedback({ type: 'err', text: e?.response?.data?.error || 'Application failed' }),
  })

  return (
    <PublicStoreLayout>
      <div className="space-y-12 pb-12">
        {/* Hero */}
        <section className="rounded-[2.25rem] bg-gradient-to-br from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-2 border-orange-100 p-8 sm:p-12 text-center space-y-4 shadow-soft">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-extrabold text-[#FF5A36]">
            <Store className="w-4 h-4 text-[#FFB800]" /> ASCEND MALL • FOUNDING MERCHANT PROGRAM
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900">
            Sell on Ascend Mall at RM 0 Upfront Cost
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            Enjoy Category Exclusivity, prime homepage exposure, a complimentary Brand Ambassador account, and fast settlement payouts.
          </p>
        </section>

        {/* Perks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MERCHANT_PERKS.map((p) => (
            <div key={p.title} className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FFB800] text-white flex items-center justify-center">
                <p.icon className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-base">{p.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Approved Founding Merchants Showcase */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#FFB800]" /> Our Founding Mall Merchants
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(data?.items || []).map((m) => (
              <div key={m.id} className="bg-white rounded-3xl border-2 border-emerald-100 p-6 shadow-soft flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-orange-50 overflow-hidden shrink-0 border border-orange-100">
                  {m.logoUrl ? (
                    <img src={m.logoUrl} alt={m.brandName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#FF5A36]">
                      <Store className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#00A37B] text-[10px] font-extrabold uppercase">
                      Exclusive: {m.exclusiveCategory}
                    </span>
                    {m.complimentaryBaGranted && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                        Founding BA Partner
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900">{m.brandName}</h3>
                  <p className="text-xs text-slate-500">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RM0 Merchant Application Form */}
        <section className="bg-white rounded-[2rem] border-2 border-orange-100 p-7 sm:p-10 shadow-soft max-w-3xl mx-auto space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Apply as a Founding Merchant (RM 0)</h2>
            <p className="text-xs text-slate-500 mt-1">
              Reserve your Exclusive Category on Ascend Mall and receive a complimentary Brand Ambassador account upon approval.
            </p>
          </div>

          {feedback && (
            <div
              className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-600 border border-rose-200'
              }`}
            >
              {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              {feedback.text}
            </div>
          )}

          <form
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setFeedback(null)
              applyMut.mutate()
            }}
          >
            <div>
              <label className="label">Company / Business Name</label>
              <input className="input" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. PureNature Sdn Bhd" />
            </div>
            <div>
              <label className="label">Brand Name</label>
              <input className="input" required value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} placeholder="e.g. PureNature Care" />
            </div>
            <div>
              <label className="label">Exclusive Category Requested</label>
              <select className="input" value={form.exclusiveCategory} onChange={(e) => setForm({ ...form, exclusiveCategory: e.target.value })}>
                <option value="Personal Care">Personal Care</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Beauty">Beauty</option>
                <option value="Food & Beverage">Food &amp; Beverage</option>
                <option value="Wellness & Supplements">Wellness &amp; Supplements</option>
              </select>
            </div>
            <div>
              <label className="label">Contact Person</label>
              <input className="input" required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Full Name" />
            </div>
            <div>
              <label className="label">Contact Email</label>
              <input type="email" className="input" required value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="brand@company.my" />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input className="input" required value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="0123456789" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Brand &amp; Product Description</label>
              <textarea rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell us about your signature products..." />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={applyMut.isPending} className="btn-primary w-full !py-3.5">
                {applyMut.isPending ? 'Submitting Application...' : 'Submit RM 0 Founding Merchant Application'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </PublicStoreLayout>
  )
}
