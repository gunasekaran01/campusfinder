import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useItems } from '../hooks/useItems'
import { useToast } from '../context/ToastContext'
import { supabase } from '../supabaseClient'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { FiPlusCircle, FiTrash2, FiList } from 'react-icons/fi'

export default function MyReports() {
  const { user, loading: authLoading } = useAuth()
  const { items, loading, refetch } = useItems({ user_id: user?.id })
  const [selectedItem, setSelectedItem] = useState(null)
  const [tab, setTab] = useState('all')
  const { addToast } = useToast()

  const filtered = tab === 'all' ? items : items.filter(i => i.type === tab)

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this report?')) return
    const { error } = await supabase.from('items').delete().eq('id', id)
    if (error) addToast(error.message, 'error')
    else { addToast('Report deleted', 'success'); refetch() }
  }

  const handleMarkClaimed = async (id, e) => {
    e.stopPropagation()
    const { error } = await supabase.from('items').update({ status: 'claimed' }).eq('id', id)
    if (error) addToast(error.message, 'error')
    else { addToast('Marked as claimed!', 'success'); refetch() }
  }

  return (
    <div>
      <div className="page-header page-header-flex d-flex justify-content-between align-items-start">
        <div>
          <h1 className="page-title">My Reports</h1>
          <p className="page-subtitle">Manage all your lost and found reports</p>
        </div>
        <Link to="/report" className="btn-accent-custom" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <FiPlusCircle size={15} /> New Report
        </Link>
      </div>

      <div className="tab-nav">
        {[['all', 'All Reports'], ['lost', 'Lost'], ['found', 'Found']].map(([val, label]) => (
          <button key={val} className={`tab-btn ${tab === val ? 'active' : ''}`} onClick={() => setTab(val)}>
            {label} ({val === 'all' ? items.length : items.filter(i => i.type === val).length})
          </button>
        ))}
      </div>

      {(loading || authLoading) ? (
        <div className="d-flex justify-content-center py-5"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card-custom">
          <FiList className="empty-state-icon" />
          <h6>No reports yet</h6>
          <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>Start by reporting a lost or found item</p>
          <Link to="/report" className="btn-primary-custom" style={{ textDecoration: 'none' }}>
            <FiPlusCircle size={14} /> Create Report
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {filtered.map(item => (
            <div key={item.id} className="col-6 col-sm-6 col-md-4 col-lg-3 item-col">
              {/* Wrapper: flex column so action bar naturally sits below card content */}
              <div style={{
                background: 'white',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
              }}>
                {/* Card body — clicking opens modal */}
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setSelectedItem(item)}>
                  <ItemCard item={item} />
                </div>

                {/* Action bar — always below all card text, never overlapping */}
                <div style={{
                  display: 'flex',
                  gap: '0.4rem',
                  padding: '0.5rem 0.75rem 0.6rem',
                  borderTop: '1px solid var(--border)',
                  background: 'white',
                }}>
                  {item.status !== 'claimed' && (
                    <button
                      className="btn-primary-custom"
                      style={{ flex: 1, fontSize: '0.68rem', padding: '0.3rem 0.4rem', justifyContent: 'center' }}
                      onClick={(e) => handleMarkClaimed(item.id, e)}
                    >
                      Mark Claimed
                    </button>
                  )}
                  <button
                    style={{
                      background: '#fde8e8', border: 'none', borderRadius: '6px',
                      width: 28, height: 28, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', cursor: 'pointer', color: 'var(--danger)', flexShrink: 0,
                    }}
                    onClick={(e) => handleDelete(item.id, e)}
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedItem && <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  )
}
