import { FiMapPin, FiCalendar, FiTag, FiUser, FiMonitor, FiShoppingBag, FiBookOpen, FiCreditCard, FiKey, FiPackage } from 'react-icons/fi'
import { MdSportsHandball } from 'react-icons/md'

const categoryIcons = {
  'Electronics': FiMonitor,
  'Clothing':    FiShoppingBag,
  'Accessories': FiShoppingBag,
  'Books':       FiBookOpen,
  'ID/Cards':    FiCreditCard,
  'Keys':        FiKey,
  'Sports':      MdSportsHandball,
  'Other':       FiPackage,
}

export default function ItemCard({ item, onClick }) {
  const isLost = item.type === 'lost'
  const date = new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="item-card" onClick={() => onClick && onClick(item)}>
      <div className="d-flex align-items-start justify-content-between mb-2">
        <span className={`item-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
          {isLost ? 'Lost' : 'Found'}
        </span>
        <span className={`item-badge ${item.status === 'claimed' ? 'badge-claimed' : item.status === 'active' ? 'badge-found' : 'badge-pending'}`}>
          {item.status}
        </span>
      </div>

      <div className="item-img-placeholder">
        {item.image_url
          ? <img src={item.image_url} alt={item.title} className="item-img" style={{ margin: 0, height: '100%', width: '100%' }} />
          : (() => { const Icon = categoryIcons[item.category] || FiPackage; return <Icon size={36} style={{ color: 'var(--primary-light)' }} /> })()
        }
      </div>

      <h6 style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
        {item.title}
      </h6>

      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {item.description}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {item.location && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <FiMapPin size={11} /> {item.location}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <FiCalendar size={11} /> {date}
        </div>
        {item.category && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <FiTag size={11} /> {item.category}
          </div>
        )}
        {item.profiles && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <FiUser size={11} /> {item.profiles.full_name || item.profiles.email}
          </div>
        )}
      </div>
    </div>
  )
}
