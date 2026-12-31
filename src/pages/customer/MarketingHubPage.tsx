import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Copy, CheckCircle2, Sparkles, BookOpen, Video, Image as ImageIcon, MessageSquareQuote, Bot, Link2 } from 'lucide-react'
import { roadmapApi } from '../../api/roadmap'
import { useAuth } from '../../contexts/AuthContext'

const CATS = [
  { key: 'all', label: 'All Resources' },
  { key: 'poster', label: 'Posters' },
  { key: 'script', label: 'Sales Scripts' },
  { key: 'testimonial', label: 'Testimonials' },
  { key: 'video', label: 'Promo Videos' },
  { key: 'ai_class', label: 'AI Class Training' },
  { key: 'training', label: 'Step-by-Step Training' },
]

export default function MarketingHubPage() {
  const { user } = useAuth()
  const [cat, setCat] = useState('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['member-marketing-hub', cat],
    queryFn: () => roadmapApi.listMemberAssets(cat),
  })

  const storeUrl = user?.referralCode ? `${window.location.origin}/shop?ref=${user.referralCode}` : ''

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const iconFor = (c: string) => {
    if (c === 'poster') return ImageIcon
    if (c === 'video') return Video
    if (c === 'testimonial') return MessageSquareQuote
    if (c === 'ai_class') return Bot
    return BookOpen
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Brand Partner &amp; Ambassador Toolkit</p>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Marketing Content &amp; AI Training Hub</h1>
        <p className="text-sm text-slate-500 mt-1">
          Weekly ready-to-use posters, copy-paste TikTok/XHS scripts, customer testimonials, AI Class guides &amp; personal replicated store link.
        </p>
      </div>

      {/* Personal Replicated Storefront Link (Page 6 #7) */}
      {storeUrl && (
        <div className="rounded-3xl bg-gradient-to-r from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] border-2 border-orange-200 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#FF5A36] flex items-center gap-1.5">
              <Link2 className="w-4 h-4" /> Your Personal Replicated Storefront URL
            </p>
            <p className="text-xs text-slate-600">
              Prospects who browse your store link are automatically locked into your team when they register!
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-2xl border border-orange-200 shrink-0">
            <span className="font-mono text-xs font-bold text-slate-700 truncate max-w-[220px]">{storeUrl}</span>
            <button
              onClick={() => copyText('store-url', storeUrl)}
              className="px-3 py-1.5 rounded-xl bg-[#FF5A36] text-white text-xs font-extrabold hover:bg-[#E84420]"
            >
              {copiedId === 'store-url' ? 'Copied ✓' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c.key}
            onClick={() => setCat(c.key)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
              cat === c.key
                ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shadow-coral-sm'
                : 'bg-white border border-orange-100 text-slate-600 hover:border-[#FF5A36]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-400 text-center py-10">Loading marketing assets...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(data?.items || []).map((item) => {
            const Icon = iconFor(item.category)
            return (
              <div key={item.id} className="bg-white rounded-3xl border-2 border-orange-100 overflow-hidden shadow-soft flex flex-col">
                {item.mediaUrl && (
                  <div className="h-44 bg-orange-50 relative overflow-hidden">
                    <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] font-extrabold text-[#FF5A36] flex items-center gap-1 shadow-sm">
                      <Icon className="w-3.5 h-3.5" /> {item.tag || item.category}
                    </span>
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-base">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.description}</p>
                    {item.content && (
                      <pre className="whitespace-pre-wrap font-sans text-xs bg-orange-50/60 border border-orange-100 rounded-2xl p-3.5 text-slate-700 leading-relaxed">
                        {item.content}
                      </pre>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-orange-50">
                    <button
                      onClick={() => copyText(item.id, `${item.content}\n\nShop via my link: ${storeUrl}`)}
                      className="btn-primary !py-2 !px-4 !text-xs flex-1"
                    >
                      {copiedId === item.id ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === item.id ? 'Copied with Your Link!' : 'Copy Script + My Link'}
                    </button>
                    {item.mediaUrl && (
                      <a
                        href={item.mediaUrl}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline !py-2 !px-4 !text-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Save Media
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
