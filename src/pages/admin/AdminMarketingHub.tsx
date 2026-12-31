import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, BookOpen, CheckCircle2 } from 'lucide-react'
import { roadmapApi } from '../../api/roadmap'

export default function AdminMarketingHub() {
  const qc = useQueryClient()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('script')
  const [tag, setTag] = useState('Weekly Kit')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('')
  const [mediaUrl, setMediaUrl] = useState('/images/products/ascend-citrus.jpg')
  const [toast, setToast] = useState('')

  const { data } = useQuery({
    queryKey: ['admin-marketing-assets'],
    queryFn: () => roadmapApi.listAdminAssets('all'),
  })

  const createMut = useMutation({
    mutationFn: () =>
      roadmapApi.createAsset({ title, category, tag, description, content, mediaUrl, isActive: true }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-marketing-assets'] })
      setTitle(''); setDescription(''); setContent('')
      setToast('Published new marketing/training resource!')
      setTimeout(() => setToast(''), 2500)
    },
  })

  const delMut = useMutation({
    mutationFn: (id: string) => roadmapApi.deleteAsset(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-marketing-assets'] }),
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">Brand Partner Enablement</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">Marketing &amp; AI Training Hub</h1>
        <p className="text-xs text-slate-500 mt-1">
          Publish weekly posters, copy-paste scripts, testimonials, AI Class prompts &amp; social selling lessons for distributors.
        </p>
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-extrabold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <form
        className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft grid grid-cols-1 sm:grid-cols-3 gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          createMut.mutate()
        }}
      >
        <div className="sm:col-span-2">
          <label className="label">Resource Title</label>
          <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Hari Raya TikTok Hook Script" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="poster">Poster</option>
            <option value="script">Sales Script</option>
            <option value="testimonial">Testimonial</option>
            <option value="video">Promo Video</option>
            <option value="ai_class">AI Class Training</option>
            <option value="training">Step-by-Step Training</option>
          </select>
        </div>
        <div>
          <label className="label">Badge Tag</label>
          <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Image / Media URL</label>
          <input className="input" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} />
        </div>
        <div className="sm:col-span-3">
          <label className="label">Short Description</label>
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief context for distributors..." />
        </div>
        <div className="sm:col-span-3">
          <label className="label">Copy-Paste Script / Training Steps</label>
          <textarea rows={3} className="input" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Paste the full caption, AI prompt, or lesson..." />
        </div>
        <div className="sm:col-span-3">
          <button type="submit" disabled={createMut.isPending} className="btn-primary !px-6 !py-2.5 !text-xs">
            <Plus className="w-4 h-4" /> Publish Resource
          </button>
        </div>
      </form>

      <div className="bg-white rounded-3xl border-2 border-orange-100 p-6 shadow-soft space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#FF5A36]" /> Published Resources ({data?.items?.length || 0})
        </h2>
        <div className="divide-y divide-orange-50">
          {(data?.items || []).map((a) => (
            <div key={a.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-extrabold text-xs text-slate-900">{a.title}</p>
                <p className="text-[11px] text-slate-500">
                  <span className="uppercase font-bold text-[#FF5A36]">{a.category}</span> · {a.description}
                </p>
              </div>
              <button onClick={() => delMut.mutate(a.id)} className="p-2 rounded-xl text-rose-500 hover:bg-rose-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
