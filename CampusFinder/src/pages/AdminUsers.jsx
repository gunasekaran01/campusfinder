import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { FiSearch, FiMail, FiUser } from 'react-icons/fi'

export default function AdminUsers() {
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function fetchUsers() {
      const { data } = await supabase
        .from('profiles')
        .select('*, items!items_user_id_fkey_profiles(count)')
        .order('created_at', { ascending: false })
      setUsers(data || [])
      setLoading(false)
    }
    fetchUsers()
  }, [])

  const filtered = users.filter(u =>
    (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email     || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">All registered students on the platform</p>
      </div>

      <div className="card-custom p-3 mb-4">
        <div className="search-bar" style={{ maxWidth: '400px' }}>
          <FiSearch className="search-icon" />
          <input type="text" className="form-control-custom" placeholder="Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
        </div>
      </div>

      <div className="card-custom">
        {loading ? (
          <div className="d-flex justify-content-center py-5"><div className="spinner" /></div>
        ) : (
          <>
            {/* ── Desktop / Tablet table ── */}
            <div className="table-responsive-wrapper d-none d-sm-block">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Reports</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No users found</td></tr>
                  ) : filtered.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
                            {(u.full_name || u.email || 'U').slice(0, 2).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.full_name || 'No name'}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                          <FiMail size={12} /> {u.email}
                        </div>
                      </td>
                      <td>
                        <span style={{ background: 'var(--bg-main)', borderRadius: '20px', padding: '2px 10px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {u.items?.[0]?.count || 0} reports
                        </span>
                      </td>
                      <td style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                        {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Mobile card list ── */}
            <div className="d-block d-sm-none">
              {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No users found</div>
              ) : filtered.map(u => (
                <div key={u.id} style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.875rem', fontWeight: 700, flexShrink: 0 }}>
                    {(u.full_name || u.email || 'U').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '2px' }}>{u.full_name || 'No name'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ background: 'var(--bg-main)', borderRadius: '20px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {u.items?.[0]?.count || 0} reports
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                      {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
