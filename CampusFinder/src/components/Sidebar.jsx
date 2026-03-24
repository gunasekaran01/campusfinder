import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiHome, FiSearch, FiPlusCircle, FiList,
  FiGrid, FiUsers, FiLogOut, FiMapPin, FiLink, FiMenu, FiX
} from 'react-icons/fi'

export default function Sidebar() {
  const { user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleSignOut = async () => { await signOut(); navigate('/login') }
  const close = () => setOpen(false)

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase()

  return (
    <>
      {/* ── Mobile topbar ── */}
      <div className="mobile-topbar">
        <button className="mobile-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
          <FiMenu size={22} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="sidebar-logo-icon" style={{ width: 28, height: 28 }}>
            <FiMapPin size={14} />
          </div>
          <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
            CampusFinder
          </span>
        </div>
        {/* spacer so title stays centered */}
        <div style={{ width: 40 }} />
      </div>

      {/* ── Backdrop ── */}
      {open && <div className="sidebar-backdrop" onClick={close} />}

      {/* ── Sidebar ── */}
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><FiMapPin /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h5>CampusFinder</h5>
            <small>Lost &amp; Found</small>
          </div>
          {/* Close btn — visible only on mobile via CSS */}
          <button
            className="sidebar-close-btn"
            onClick={close}
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.55)', cursor: 'pointer', padding: '4px', marginLeft: 'auto' }}
            aria-label="Close menu"
          >
            <FiX size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {!isAdmin ? (
            <>
              <div className="sidebar-section-label">Student</div>
              <NavLink to="/dashboard"  onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiHome className="link-icon" /> Dashboard</NavLink>
              <NavLink to="/browse"     onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiSearch className="link-icon" /> Browse Items</NavLink>
              <NavLink to="/report"     onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiPlusCircle className="link-icon" /> Report Item</NavLink>
              <NavLink to="/my-reports" onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiList className="link-icon" /> My Reports</NavLink>
            </>
          ) : (
            <>
              <div className="sidebar-section-label">Admin</div>
              <NavLink to="/admin"         end onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiGrid className="link-icon" /> Overview</NavLink>
              <NavLink to="/admin/items"   onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiList className="link-icon" /> All Items</NavLink>
              <NavLink to="/admin/matches" onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiLink className="link-icon" /> Matches</NavLink>
              <NavLink to="/admin/users"   onClick={close} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><FiUsers className="link-icon" /> Users</NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.user_metadata?.full_name || user?.email?.split('@')[0]}</div>
              <div className="sidebar-user-role">{isAdmin ? 'Administrator' : 'Student'}</div>
            </div>
            <button onClick={handleSignOut} title="Sign out"
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '6px', flexShrink: 0 }}>
              <FiLogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
