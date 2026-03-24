import { useState } from 'react'
import { useItems } from '../hooks/useItems'
import { useToast } from '../context/ToastContext'
import { supabase } from '../supabaseClient'
import ItemDetailModal from '../components/ItemDetailModal'
import { FiSearch, FiEdit2, FiTrash2, FiMapPin, FiCalendar } from 'react-icons/fi'

const STATUS_OPTIONS = ['active', 'pending', 'claimed', 'closed']

export default function AdminItems() {
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const { items, loading, refetch } = useItems({
    type:   typeFilter  || undefined,
    status: statusFilter || undefined,
    search: search      || undefined,
  })
  const { addToast } = useToast()

  const handleStatusChange = async (id, status) => {
    const { error } = await supabase.from('items').update({ status }).eq('id', id)
    if (error) addToast(error.message, 'error')
    else { addToast('Status updated', 'success'); refetch() }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this item permanently?')) return
    const { error } = await supabase.from('items').delete().eq('id', id)
    if (error) addToast(error.message, 'error')
    else { addToast('Item deleted', 'success'); refetch() }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Items</h1>
        <p className="page-subtitle">Review and manage all reported items</p>
      </div>

      {/* Filters */}
      <div className="card-custom p-3 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <div className="search-bar">
              <FiSearch className="search-icon" />
              <input type="text" className="form-control-custom" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
            </div>
          </div>
          <div className="col-12 col-md-5">
            <div className="d-flex gap-2 chips-scroll" style={{ flexWrap: 'wrap' }}>
              {['', 'lost', 'found'].map(t => (
                <button key={t} className={`filter-chip ${typeFilter === t && !statusFilter ? 'active' : ''}`} onClick={() => { setTypeFilter(t); setStatusFilter('') }}>
                  {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
              <button
                className={`filter-chip ${statusFilter === 'pending' ? 'active' : ''}`}
                onClick={() => { setStatusFilter(s => s === 'pending' ? '' : 'pending'); setTypeFilter('') }}
                style={statusFilter === 'pending' ? {} : { borderColor: 'var(--danger)', color: 'var(--danger)' }}
              >
                Pending Review
              </button>
            </div>
          </div>
          <div className="col-12 col-md-2 text-md-end">
            <span style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>{items.length} item{items.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      <div className="card-custom">
        {loading ? (
          <div className="d-flex justify-content-center py-5"><div className="spinner" /></div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="table-custom">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Reporter</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No items found</td></tr>
                ) : items.map(item => (
                  <tr key={item.id} style={item.status === 'pending' ? { background: '#fff8f8' } : {}}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.description}
                      </div>
                    </td>
                    <td>
                      <span className={`item-badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{item.category}</td>
                    <td>
                      {item.location && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <FiMapPin size={11} /> {item.location}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.825rem' }}>
                      {item.profiles?.full_name || item.profiles?.email || '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <FiCalendar size={11} />
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <select
                        value={item.status}
                        onChange={e => handleStatusChange(item.id, e.target.value)}
                        style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '0.78rem', fontFamily: 'DM Sans', cursor: 'pointer', background: 'white' }}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => setSelectedItem(item)} style={{ background: '#e8eef4', border: 'none', borderRadius: '6px', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--info)' }}>
                          <FiEdit2 size={13} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} style={{ background: '#fde8e8', border: 'none', borderRadius: '6px', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--danger)' }}>
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedItem && <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  )
}
