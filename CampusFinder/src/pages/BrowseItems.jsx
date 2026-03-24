import { useState } from 'react'
import { useItems } from '../hooks/useItems'
import ItemCard from '../components/ItemCard'
import ItemDetailModal from '../components/ItemDetailModal'
import { FiSearch } from 'react-icons/fi'

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Books', 'ID/Cards', 'Keys', 'Sports', 'Other']

export default function BrowseItems() {
  const [typeFilter, setTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  const { items, loading } = useItems({
    type:     typeFilter     || undefined,
    category: categoryFilter || undefined,
    search:   search         || undefined,
  })

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Browse Items</h1>
        <p className="page-subtitle">Search through all reported lost and found items on campus</p>
      </div>

      {/* Filters */}
      <div className="card-custom p-3 mb-4">
        <div className="row g-3 align-items-end browse-filters">
          <div className="col-12 col-md-5">
            <label className="form-label-custom">Search</label>
            <div className="search-bar">
              <FiSearch className="search-icon" />
              <input type="text" className="form-control-custom" placeholder="Search by item name..."
                value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label-custom">Type</label>
            <select className="form-control-custom" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="">All Types</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label-custom">Category</label>
            <select className="form-control-custom" value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value === 'All' ? '' : e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c === 'All' ? '' : c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Results bar */}
      <div className="d-flex align-items-center justify-content-between mb-3 gap-2" style={{ flexWrap: 'wrap' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>
          {loading ? 'Loading…' : `${items.length} item${items.length !== 1 ? 's' : ''} found`}
        </p>
        <div className="d-flex gap-2 chips-scroll">
          {['', 'lost', 'found'].map(t => (
            <button key={t} className={`filter-chip ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
              {t === '' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center py-5"><div className="spinner" /></div>
      ) : items.length === 0 ? (
        <div className="empty-state card-custom">
          <FiSearch className="empty-state-icon" />
          <h6>No items match your search</h6>
          <p style={{ fontSize: '0.875rem' }}>Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <div className="row g-3">
          {items.map(item => (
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
