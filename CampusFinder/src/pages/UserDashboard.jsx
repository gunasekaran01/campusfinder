import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useItems, useStats } from '../hooks/useItems'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { FiPlusCircle, FiSearch, FiTrendingUp, FiAlertTriangle, FiCheckCircle, FiClock } from 'react-icons/fi'

export default function UserDashboard() {
  const { user } = useAuth()
  const { stats } = useStats()
  const { items: recentItems, loading } = useItems({ status: 'active' })
  const [selectedItem, setSelectedItem] = useState(null)

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0]

  const statCards = [
    { label: 'Total Reports', value: stats.total,   icon: FiTrendingUp,    cls: 'blue'  },
    { label: 'Lost Items',    value: stats.lost,    icon: FiAlertTriangle, cls: 'red'   },
    { label: 'Found Items',   value: stats.found,   icon: FiCheckCircle,   cls: 'green' },
    { label: 'Claimed',       value: stats.claimed, icon: FiClock,         cls: 'amber' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="page-header page-header-flex d-flex justify-content-between align-items-start">
        <div>
          <h1 className="page-title">Hello, {firstName} 👋</h1>
          <p className="page-subtitle">Here's what's happening on campus today</p>
        </div>
        <Link to="/report" className="btn-accent-custom" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <FiPlusCircle size={15} /> Report Item
        </Link>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {statCards.map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="col-6 col-md-3">
            <div className="stat-card">
              <div className={`stat-icon ${cls}`}><Icon size={18} /></div>
              <div>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="row g-3 mb-4 quick-actions">
        <div className="col-12 col-md-6">
          <div className="card-custom p-3" style={{ background: 'linear-gradient(135deg, #2e4a42, #3d6357)', color: 'white' }}>
            <h6 style={{ color: 'white', fontFamily: 'DM Sans', fontWeight: 600, marginBottom: '0.35rem' }}>Lost something?</h6>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.825rem', marginBottom: '0.85rem' }}>
              File a lost item report so others can help you find it.
            </p>
            <Link to="/report" state={{ defaultType: 'lost' }} className="btn-accent-custom" style={{ textDecoration: 'none', fontSize: '0.8rem', padding: '0.45rem 1rem' }}>
              <FiPlusCircle size={13} /> Report Lost Item
            </Link>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card-custom p-3" style={{ background: 'linear-gradient(135deg, #4a7c6f, #6a9e90)', color: 'white' }}>
            <h6 style={{ color: 'white', fontFamily: 'DM Sans', fontWeight: 600, marginBottom: '0.35rem' }}>Found something?</h6>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.825rem', marginBottom: '0.85rem' }}>
              Help return it to its owner by reporting what you found.
            </p>
            <Link to="/report" state={{ defaultType: 'found' }} className="btn-outline-custom" style={{ textDecoration: 'none', fontSize: '0.8rem', padding: '0.45rem 1rem', borderColor: 'white', color: 'white' }}>
              <FiPlusCircle size={13} /> Report Found Item
            </Link>
          </div>
        </div>
      </div>

      {/* Recent items */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h5 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '1rem', margin: 0 }}>Recent Active Reports</h5>
        <Link to="/browse" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.825rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          <FiSearch size={13} /> View all
        </Link>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center py-5"><div className="spinner" /></div>
      ) : recentItems.length === 0 ? (
        <div className="empty-state card-custom">
          <FiSearch className="empty-state-icon" />
          <h6>No active reports yet</h6>
          <p style={{ fontSize: '0.875rem' }}>Be the first to report a lost or found item</p>
        </div>
      ) : (
        <div className="row g-3">
          {recentItems.slice(0, 6).map(item => (
            <div key={item.id} className="col-6 col-sm-6 col-md-4 col-lg-3 item-col">
              <ItemCard item={item} onClick={setSelectedItem} />
            </div>
          ))}
        </div>
      )}

      {selectedItem && <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  )
}
