import { useStats } from '../hooks/useItems'
import { FiTrendingUp, FiAlertTriangle, FiCheckCircle, FiClock, FiUsers, FiZap, FiActivity } from 'react-icons/fi'
import { GoThumbsup } from 'react-icons/go'
import { Link } from 'react-router-dom'

export default function AdminDashboard() {
  const { stats, loading } = useStats()

  const statCards = [
    { label: 'Total Items',    value: stats.total,       icon: FiTrendingUp,    cls: 'blue'  },
    { label: 'Lost Items',     value: stats.lost,        icon: FiAlertTriangle, cls: 'red'   },
    { label: 'Found Items',    value: stats.found,       icon: FiCheckCircle,   cls: 'green' },
    { label: 'Claimed',        value: stats.claimed,     icon: GoThumbsup,      cls: 'amber' },
    { label: 'Pending Review', value: stats.pending,     icon: FiClock,         cls: 'red',  highlight: stats.pending > 0 },
    { label: 'Reported Today', value: stats.recentToday, icon: FiActivity,      cls: 'blue'  },
  ]

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Overview</h1>
        <p className="page-subtitle">Campus Lost &amp; Found management dashboard</p>
      </div>

      {/* Stat grid — 2 cols on mobile, 3 on tablet, 6 on desktop */}
      <div className="row g-3 mb-4 admin-stat-grid">
        {statCards.map(({ label, value, icon: Icon, cls, highlight }) => (
          <div key={label} className="col-6 col-md-4 col-xl-2 col-stat">
            <Link to="/admin/items" style={{ textDecoration: 'none' }}>
              <div className="stat-card"
                style={{
                  cursor: 'pointer', transition: 'box-shadow 0.2s',
                  ...(highlight ? { border: '2px solid var(--danger)', boxShadow: '0 0 0 3px rgba(192,84,74,0.12)' } : {})
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = highlight ? '0 0 0 3px rgba(192,84,74,0.12)' : 'var(--shadow-sm)'}
              >
                <div className={`stat-icon ${cls}`}><Icon size={18} /></div>
                <div style={{ minWidth: 0 }}>
                  <div className="stat-value" style={highlight ? { color: 'var(--danger)' } : {}}>
                    {loading ? '—' : value}
                    {highlight && !loading && value > 0 && (
                      <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)', marginLeft: 6, verticalAlign: 'middle', animation: 'pulse 1.5s infinite' }} />
                    )}
                  </div>
                  <div className="stat-label">{label}</div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Quick-link cards */}
      <div className="row g-3 admin-links">
        {[
          { icon: FiZap,         cls: 'blue',  title: 'Smart Matching',  desc: 'Run the matching algorithm to find potential lost-found pairs based on descriptions.', href: '/admin/matches', btn: 'View Matches' },
          { icon: FiCheckCircle, cls: 'green', title: 'Manage Items',    desc: 'Review, update status, and manage all submitted lost and found reports.',                href: '/admin/items',   btn: 'Go to Items'   },
          { icon: FiUsers,       cls: 'amber', title: 'User Directory',  desc: 'View and manage registered students on the platform.',                                   href: '/admin/users',   btn: 'View Users'    },
        ].map(({ icon: Icon, cls, title, desc, href, btn }) => (
          <div key={title} className="col-12 col-md-4">
            <div className="card-custom p-3 p-md-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                <div className={`stat-icon ${cls}`} style={{ width: 36, height: 36 }}><Icon size={16} /></div>
                <h6 style={{ fontFamily: 'DM Sans', fontWeight: 700, margin: 0 }}>{title}</h6>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{desc}</p>
              <Link to={href} className="btn-primary-custom" style={{ fontSize: '0.8rem' }}>{btn}</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
