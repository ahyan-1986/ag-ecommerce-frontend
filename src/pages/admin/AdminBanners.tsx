import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, Trash2, Image as ImageIcon, Check, X, Sparkles, ExternalLink, Link2 } from 'lucide-react'
import { bannerApi, Banner } from '../../api/banner'

const URL_PRESETS = [
  { label: 'All Products (/shop)', url: '/shop' },
  { label: 'AG Compensation Plan (/membership)', url: '/membership' },
  { label: 'Mall Partners (/merchants)', url: '/merchants' },
  { label: 'Register RM10 Promo (/register)', url: '/register' },
  { label: 'AI Wellness Advisor (/ai-chat)', url: '/ai-chat' },
]

export default function AdminBanners() {
  const qc = useQueryClient()
  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: bannerApi.getAdminBanners,
  })

  const [isEditing, setIsEditing] = useState(false)
  const [currentBanner, setCurrentBanner] = useState<Partial<Banner>>({})
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const saveBanner = useMutation({
    mutationFn: async () => {
      let bannerId = currentBanner.id
      if (!bannerId) {
        const res = await bannerApi.createBanner({ ...currentBanner })
        bannerId = res.id
      } else {
        await bannerApi.updateBanner(bannerId, currentBanner)
      }
      if (imageFile && bannerId) {
        await bannerApi.uploadImage(bannerId, imageFile)
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] })
      setIsEditing(false)
      setCurrentBanner({})
      setImageFile(null)
      setImagePreview(null)
    },
  })

  const toggleActive = useMutation({
    mutationFn: (banner: Banner) => bannerApi.updateBanner(banner.id, { ...banner, isActive: !banner.isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  })

  const deleteBanner = useMutation({
    mutationFn: bannerApi.deleteBanner,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const openEditor = (banner?: Banner) => {
    if (banner) {
      setCurrentBanner(banner)
      setImagePreview(banner.imageUrl)
    } else {
      setCurrentBanner({ isActive: true, sortOrder: banners.length + 1 })
      setImagePreview(null)
    }
    setImageFile(null)
    setIsEditing(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#FFB800]" />
            <h1 className="text-2xl font-extrabold text-slate-900">Promo Banners &amp; Hero Sliders</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage homepage &amp; mall promotional banners for Ascend Group and Founding Merchants.
          </p>
        </div>
        <button onClick={() => openEditor()} className="btn-primary !py-2.5 !px-5 !text-xs">
          <Plus className="h-4 w-4" /> Add New Banner
        </button>
      </div>

      {isEditing && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-orange-100 shadow-soft space-y-6">
          <div className="flex items-center justify-between border-b border-orange-100 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              {currentBanner.id ? 'Edit Banner' : 'Create New Banner'}
            </h2>
            <span className="text-xs text-slate-400 font-semibold">Recommended: 1920 × 800px (Widescreen)</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <label className="label">Banner Image</label>
              <div className="relative aspect-video bg-orange-50/50 border-2 border-dashed border-orange-200 rounded-2xl overflow-hidden flex flex-col items-center justify-center hover:bg-orange-50 transition group cursor-pointer">
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                      Click to replace image
                    </div>
                  </>
                ) : (
                  <div className="text-center text-slate-500 p-4">
                    <ImageIcon className="h-10 w-10 mx-auto mb-2 text-[#FF5A36] opacity-60" />
                    <span className="text-xs font-bold block text-slate-800">Upload Banner Image</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">JPG, PNG or WebP (Max 5MB)</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>

              <div>
                <label className="label">Or Enter Image URL</label>
                <input
                  type="text"
                  value={currentBanner.imageUrl || ''}
                  onChange={(e) => {
                    setCurrentBanner({ ...currentBanner, imageUrl: e.target.value })
                    setImagePreview(e.target.value)
                  }}
                  className="input !text-xs"
                  placeholder="e.g. /images/products/ascend-bundle.jpg"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="label">Headline Title</label>
                <input
                  type="text"
                  value={currentBanner.title || ''}
                  onChange={(e) => setCurrentBanner({ ...currentBanner, title: e.target.value })}
                  className="input font-bold"
                  placeholder="e.g. SHARE, REGISTER & GET RM10 Welcome Voucher"
                />
              </div>

              <div>
                <label className="label">Subtitle</label>
                <input
                  type="text"
                  value={currentBanner.subtitle || ''}
                  onChange={(e) => setCurrentBanner({ ...currentBanner, subtitle: e.target.value })}
                  className="input"
                  placeholder="e.g. Discover Seabuck Elixir, Tribiotics & Brand Partner Packages"
                />
              </div>

              <div>
                <label className="label">Target Link URL</label>
                <div className="relative">
                  <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={currentBanner.linkUrl || ''}
                    onChange={(e) => setCurrentBanner({ ...currentBanner, linkUrl: e.target.value })}
                    className="input !pl-10"
                    placeholder="/shop"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] text-slate-500 font-bold self-center">Quick Presets:</span>
                  {URL_PRESETS.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setCurrentBanner({ ...currentBanner, linkUrl: preset.url })}
                      className="text-[10px] font-bold text-[#FF5A36] bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2 py-0.5 rounded-md transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="label">Sort Order</label>
                  <input
                    type="number"
                    value={currentBanner.sortOrder || 0}
                    onChange={(e) => setCurrentBanner({ ...currentBanner, sortOrder: parseInt(e.target.value) || 0 })}
                    className="input"
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={currentBanner.isActive ?? true}
                      onChange={(e) => setCurrentBanner({ ...currentBanner, isActive: e.target.checked })}
                      className="w-4 h-4 text-[#FF5A36] rounded border-orange-300"
                    />
                    <span className="text-xs font-bold text-slate-800">Active on Storefront</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-orange-100">
            <button type="button" onClick={() => setIsEditing(false)} className="btn-outline !py-2.5 !px-5 !text-xs">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => saveBanner.mutate()}
              disabled={saveBanner.isPending || (!imageFile && !currentBanner.imageUrl)}
              className="btn-primary !py-2.5 !px-6 !text-xs disabled:opacity-50"
            >
              {saveBanner.isPending ? 'Saving...' : 'Save & Publish Banner'}
            </button>
          </div>
        </div>
      )}

      {!isEditing && (
        <div className="bg-white border-2 border-orange-100 rounded-3xl shadow-soft overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-orange-50/70 border-b border-orange-100">
              <tr>
                <th className="px-6 py-3.5 text-[11px] font-extrabold text-slate-500 uppercase w-16">Order</th>
                <th className="px-6 py-3.5 text-[11px] font-extrabold text-slate-500 uppercase">Preview</th>
                <th className="px-6 py-3.5 text-[11px] font-extrabold text-slate-500 uppercase">Title &amp; Link</th>
                <th className="px-6 py-3.5 text-[11px] font-extrabold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3.5 text-right text-[11px] font-extrabold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50 text-xs">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">Loading banners...</td></tr>
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <ImageIcon className="h-10 w-10 mx-auto mb-2 opacity-40 text-[#FF5A36]" />
                    No promotional banners yet. Click <strong>Add New Banner</strong> above.
                  </td>
                </tr>
              ) : (
                banners.map((banner) => (
                  <tr key={banner.id} className="hover:bg-orange-50/30 transition">
                    <td className="px-6 py-4 font-black text-[#FF5A36] text-sm">#{banner.sortOrder}</td>
                    <td className="px-6 py-4">
                      <div className="h-16 w-32 rounded-xl bg-orange-50 overflow-hidden border border-orange-100">
                        {banner.imageUrl ? (
                          <img src={banner.imageUrl} className="w-full h-full object-cover" alt="Banner" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <ImageIcon className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-1">
                      <p className="font-extrabold text-slate-900 text-sm">{banner.title || 'Ascend Group Promo Banner'}</p>
                      {banner.subtitle && <p className="text-[11px] text-slate-500 line-clamp-1">{banner.subtitle}</p>}
                      {banner.linkUrl && (
                        <p className="text-[11px] text-[#FF5A36] font-bold flex items-center gap-1">
                          <ExternalLink className="h-3 w-3" /> {banner.linkUrl}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleActive.mutate(banner)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold ${
                          banner.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {banner.isActive ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        {banner.isActive ? 'Visible' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => openEditor(banner)} className="p-2 text-slate-500 hover:text-[#FF5A36] hover:bg-orange-50 rounded-xl" title="Edit">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => { if (confirm('Delete this banner?')) deleteBanner.mutate(banner.id) }}
                          className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
