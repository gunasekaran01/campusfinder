import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../supabaseClient'
import { FiUpload, FiX } from 'react-icons/fi'

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Books', 'ID/Cards', 'Keys', 'Sports', 'Other']
const LOCATIONS  = ['Library', 'Cafeteria', 'Main Building', 'Science Block', 'Sports Complex', 'Hostel', 'Parking Lot', 'Auditorium', 'Labs', 'Other']

export default function ReportItem() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToast } = useToast()

  const [form, setForm] = useState({
    type: location.state?.defaultType || 'lost',
    title: '', description: '', category: '', location: '',
    color: '', contact_email: user?.email || '', contact_phone: '', date_occurred: '',
  })
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleImageChange = e => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    const toAdd = files.slice(0, 5 - imageFiles.length)
    setImageFiles(prev => [...prev, ...toAdd])
    toAdd.forEach(file => {
      const reader = new FileReader()
      reader.onload = ev => setImagePreviews(prev => [...prev, ev.target.result])
      reader.readAsDataURL(file)
    })
  }

  const removeImage = idx => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx))
    setImagePreviews(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.description || !form.category)
      return addToast('Please fill in all required fields', 'error')
    setLoading(true)

    const uploadedUrls = []
    for (const file of imageFiles) {
      const fileName = `${user.id}/${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage.from('item-images').upload(fileName, file)
      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from('item-images').getPublicUrl(fileName)
        uploadedUrls.push(publicUrl)
      }
    }

    const { error } = await supabase.from('items').insert({
      ...form,
      image_url: uploadedUrls[0] || null,
      image_urls: uploadedUrls,
      user_id: user.id,
      status: 'pending',
    })

    setLoading(false)
    if (error) addToast(error.message, 'error')
    else { addToast('Item reported successfully!', 'success'); navigate('/my-reports') }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Report an Item</h1>
        <p className="page-subtitle">Provide as many details as possible to help with matching</p>
      </div>

      <div className="row g-4">
        {/* ── Form ── */}
        <div className="col-12 col-lg-7">
          <div className="card-custom p-3 p-md-4">
            {/* Type toggle */}
            <div className="mb-4">
              <label className="form-label-custom">Item Type *</label>
              <div className="d-flex gap-2">
                {['lost', 'found'].map(t => (
                  <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                    style={{
                      flex: 1, padding: '0.65rem 0.5rem',
                      border: `2px solid ${form.type === t ? (t === 'lost' ? 'var(--danger)' : 'var(--success)') : 'var(--border)'}`,
                      borderRadius: '8px',
                      background: form.type === t ? (t === 'lost' ? '#fde8e8' : '#e8f4ec') : 'white',
                      color: form.type === t ? (t === 'lost' ? 'var(--danger)' : 'var(--success)') : 'var(--text-muted)',
                      fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
                      transition: 'all 0.15s', fontFamily: 'DM Sans',
                    }}>
                    {t === 'lost' ? ' I Lost Something' : ' I Found Something'}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label-custom">Item Title *</label>
                  <input name="title" type="text" className="form-control-custom"
                    placeholder="e.g. Blue backpack, iPhone 14, Student ID card"
                    value={form.title} onChange={handleChange} required />
                </div>
                <div className="col-6 col-md-6">
                  <label className="form-label-custom">Category *</label>
                  <select name="category" className="form-control-custom" value={form.category} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-6 col-md-6">
                  <label className="form-label-custom">Color</label>
                  <input name="color" type="text" className="form-control-custom"
                    placeholder="e.g. Black, Blue" value={form.color} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <label className="form-label-custom">Description *</label>
                  <textarea name="description" className="form-control-custom" rows={3}
                    placeholder="Describe the item — brand, model, unique features…"
                    value={form.description} onChange={handleChange} required style={{ resize: 'vertical' }} />
                </div>
                <div className="col-6 col-md-6">
                  <label className="form-label-custom">Location {form.type === 'found' ? 'Found' : 'Last Seen'}</label>
                  <select name="location" className="form-control-custom" value={form.location} onChange={handleChange}>
                    <option value="">Select location</option>
                    {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div className="col-6 col-md-6">
                  <label className="form-label-custom">Date {form.type === 'found' ? 'Found' : 'Lost'}</label>
                  <input name="date_occurred" type="date" className="form-control-custom" value={form.date_occurred} onChange={handleChange} />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label-custom">Contact Email</label>
                  <input name="contact_email" type="email" className="form-control-custom" value={form.contact_email} onChange={handleChange} />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label-custom">Contact Phone</label>
                  <input name="contact_phone" type="tel" className="form-control-custom" placeholder="+91 9876543210" value={form.contact_phone} onChange={handleChange} />
                </div>
              </div>

              <div className="d-flex gap-3 mt-4" style={{ flexWrap: 'wrap' }}>
                <button type="submit" className="btn-primary-custom btn-block-mobile" disabled={loading}>
                  {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, margin: 0 }} /> : 'Submit Report'}
                </button>
                <button type="button" className="btn-outline-custom" onClick={() => navigate(-1)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>

        {/* ── Sidebar: upload + tips ── */}
        <div className="col-12 col-lg-5 report-sidebar">
          {/* Image upload */}
          <div className="card-custom p-3 p-md-4 mb-3">
            <label className="form-label-custom mb-2">Item Photos <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(up to 5)</span></label>

            {imagePreviews.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {imagePreviews.map((src, idx) => (
                  <div key={idx} style={{ position: 'relative' }}>
                    <img src={src} alt={`preview-${idx}`}
                      style={{ width: '100%', height: '75px', objectFit: 'cover', borderRadius: '6px', display: 'block' }} />
                    <button type="button" onClick={() => removeImage(idx)}
                      style={{ position: 'absolute', top: 3, right: 3, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                      <FiX size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {imagePreviews.length < 5 && (
              <label htmlFor="image-upload"
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100px', border: '2px dashed var(--border)', borderRadius: '8px', cursor: 'pointer', background: 'var(--bg-main)', gap: '4px' }}>
                <FiUpload size={20} style={{ color: 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Click to add photos</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{imagePreviews.length}/5 · PNG, JPG up to 5MB</span>
                <input id="image-upload" type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageChange} />
              </label>
            )}
          </div>

          {/* Tips */}
          <div className="card-custom p-3 p-md-4" style={{ background: 'linear-gradient(135deg, #f0f7f4, white)' }}>
            <h6 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
              Tips for a good report
            </h6>
            {['Add a clear photo for faster matching', 'Mention unique features like scratches or stickers', 'Be specific about the location', 'Include your preferred contact method'].map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
                <span style={{ background: 'var(--primary)', color: 'white', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>{i + 1}</span>
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
