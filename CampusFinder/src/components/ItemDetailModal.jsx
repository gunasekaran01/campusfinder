import { useState } from 'react'
import { FiX, FiMapPin, FiCalendar, FiTag, FiUser, FiPhone, FiMail, FiZoomIn, FiZoomOut, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

export default function ItemDetailModal({ item, onClose }) {
  const [zoomImg, setZoomImg]     = useState(null)
  const [zoomScale, setZoomScale] = useState(1)
  const [imgIndex, setImgIndex]   = useState(0)

  if (!item) return null

  const date   = new Date(item.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const images = item.image_urls?.length ? item.image_urls : item.image_url ? [item.image_url] : []

  const openZoom  = url => { setZoomImg(url); setZoomScale(1) }
  const closeZoom = ()  => { setZoomImg(null); setZoomScale(1) }

  return (
    <>
      {/* ── Zoom overlay ── */}
      {zoomImg && (
        <div onClick={closeZoom}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', maxWidth: '100%' }}>
            <img src={zoomImg} alt="zoom"
              style={{ maxWidth: '90vw', maxHeight: '75vh', objectFit: 'contain', transform: `scale(${zoomScale})`, transition: 'transform 0.2s', borderRadius: '8px' }} />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {[
                { label: 'Zoom Out', icon: <FiZoomOut size={15} />, action: () => setZoomScale(s => Math.max(0.5, s - 0.25)) },
                { label: 'Zoom In',  icon: <FiZoomIn  size={15} />, action: () => setZoomScale(s => Math.min(3, s + 0.25)) },
                { label: 'Close',    icon: <FiX       size={15} />, action: closeZoom },
              ].map(({ label, icon, action }) => (
                <button key={label} onClick={action}
                  style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '8px', padding: '8px 14px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}>
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal ── */}
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box" onClick={e => e.stopPropagation()}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'white', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className={`item-badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
              </span>
              <span className={`item-badge ${item.status === 'claimed' ? 'badge-claimed' : item.status === 'active' ? 'badge-found' : 'badge-pending'}`}>
                {item.status}
              </span>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', flexShrink: 0 }}>
              <FiX size={18} />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: '1.1rem' }}>

            {/* Image gallery */}
            {images.length > 0 && (
              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <img src={images[imgIndex]} alt={item.title} onClick={() => openZoom(images[imgIndex])}
                  style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', cursor: 'zoom-in', display: 'block' }} />
                <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.45)', borderRadius: '6px', padding: '3px 8px', color: 'white', fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '4px', pointerEvents: 'none' }}>
                  <FiZoomIn size={10} /> Tap to zoom
                </div>
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImgIndex(i => (i - 1 + images.length) % images.length)}
                      style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.45)', border: 'none', borderRadius: '50%', width: 30, height: 30, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiChevronLeft size={16} />
                    </button>
                    <button onClick={() => setImgIndex(i => (i + 1) % images.length)}
                      style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.45)', border: 'none', borderRadius: '50%', width: 30, height: 30, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiChevronRight size={16} />
                    </button>
                    <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 5 }}>
                      {images.map((_, idx) => (
                        <div key={idx} onClick={() => setImgIndex(idx)}
                          style={{ width: 7, height: 7, borderRadius: '50%', background: idx === imgIndex ? 'white' : 'rgba(255,255,255,0.45)', cursor: 'pointer' }} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Title & Description */}
            <h4 style={{ fontSize: '1.05rem', marginBottom: '0.4rem', wordBreak: 'break-word' }}>{item.title}</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.6, wordBreak: 'break-word' }}>
              {item.description}
            </p>

            {/* Detail grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
              {[
                { icon: FiTag,      label: 'Category', value: item.category },
                { icon: FiMapPin,   label: 'Location',  value: item.location },
                { icon: FiCalendar, label: 'Date',       value: date },
                { icon: FiTag,      label: 'Color',      value: item.color },
              ].filter(f => f.value).map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ background: 'var(--bg-main)', borderRadius: '8px', padding: '0.55rem 0.7rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                    <Icon size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 500, wordBreak: 'break-word' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Contact */}
            <div style={{ background: 'linear-gradient(135deg, #e8f4ec, #f0ede8)', borderRadius: '10px', padding: '0.85rem', marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Reported by</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.3rem' }}>
                <FiUser size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, wordBreak: 'break-word' }}>{item.profiles?.full_name || 'Anonymous'}</span>
              </div>
              {item.contact_email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.3rem' }}>
                  <FiMail size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <a href={`mailto:${item.contact_email}`} style={{ fontSize: '0.82rem', color: 'var(--primary)', wordBreak: 'break-all' }}>{item.contact_email}</a>
                </div>
              )}
              {item.contact_phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiPhone size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.82rem' }}>{item.contact_phone}</span>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button className="btn-outline-custom" onClick={onClose}>Close</button>
              {item.contact_email && (
                <a href={`mailto:${item.contact_email}?subject=Regarding your ${item.type} item: ${item.title}`}
                  className="btn-primary-custom">
                  <FiMail size={14} /> Contact Reporter
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
