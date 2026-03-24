import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useToast } from '../context/ToastContext'
import ItemDetailModal from '../components/ItemDetailModal'
import { FiZap, FiArrowRight, FiMail, FiRefreshCw, FiCpu, FiAlertCircle, FiMapPin, FiUser, FiX, FiSearch, FiLink } from 'react-icons/fi'

async function runAIMatching(lostItems, foundItems) {
  if (!lostItems.length || !foundItems.length) return []
  const prompt = `You are a lost-and-found matching assistant. Compare every lost item against every found item.

LOST ITEMS:
${lostItems.map((i, idx) => `[L${idx}] id:${i.id} title:"${i.title}" category:${i.category} color:${i.color || 'unknown'} location:${i.location || 'unknown'} description:"${i.description}"`).join('\n')}

FOUND ITEMS:
${foundItems.map((i, idx) => `[F${idx}] id:${i.id} title:"${i.title}" category:${i.category} color:${i.color || 'unknown'} location:${i.location || 'unknown'} description:"${i.description}"`).join('\n')}

Return JSON only — no markdown:
[{"lost_id":"...","found_id":"...","score":85,"reason":"Same category, matching color and location"}]
If no matches: []`

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] })
  })
  const data = await res.json()
  const text = data.content?.map(c => c.text || '').join('') || '[]'
  const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
  return parsed.map(m => ({
    lost: lostItems.find(i => i.id === m.lost_id),
    found: foundItems.find(i => i.id === m.found_id),
    score: m.score, reason: m.reason,
  })).filter(m => m.lost && m.found).sort((a, b) => b.score - a.score)
}

function ItemMiniCard({ item, selected, onClick, type }) {
  const bg = type === 'lost' ? (selected ? '#f8d7d7' : '#fde8e8') : (selected ? '#c8e6d0' : '#e8f4ec')
  const border = selected ? (type === 'lost' ? 'var(--danger)' : 'var(--success)') : 'transparent'
  return (
    <div onClick={onClick} style={{ background: bg, border: `2px solid ${border}`, borderRadius: '8px', padding: '0.65rem 0.85rem', cursor: 'pointer', transition: 'all 0.15s' }}>
      <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{item.title}</div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>{item.category}{item.color ? ` · ${item.color}` : ''}</div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}><FiMapPin size={10} />{item.location || 'Unknown'}</div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}><FiUser size={10} />{item.profiles?.full_name || item.profiles?.email || 'Unknown'}</div>
    </div>
  )
}

export default function AdminMatches() {
  const [allLost, setAllLost]   = useState([])
  const [allFound, setAllFound] = useState([])
  const [matches, setMatches]   = useState([])
  const [dismissed, setDismissed] = useState(new Set())
  const [loading, setLoading]   = useState(true)
  const [aiMode, setAiMode]     = useState(true)
  const [selectedItem, setSelectedItem] = useState(null)
  const [manualCat, setManualCat]       = useState('')
  const [manualSearch, setManualSearch] = useState('')
  const [manualLost, setManualLost]     = useState(null)
  const [manualFound, setManualFound]   = useState(null)
  const [manualMatches, setManualMatches] = useState([])
  const { addToast } = useToast()
  const initialLoadDone = useRef(false)
  const aiModeRef = useRef(true)

  const loadItems = async () => {
    const [{ data: lostData }, { data: foundData }] = await Promise.all([
      supabase.from('items').select('*, profiles!items_user_id_fkey_profiles(full_name, email)').eq('type', 'lost').in('status', ['active', 'pending']),
      supabase.from('items').select('*, profiles!items_user_id_fkey_profiles(full_name, email)').eq('type', 'found').in('status', ['active', 'pending']),
    ])
    const lost = lostData || []
    const found = foundData || []
    setAllLost(lost)
    setAllFound(found)
    return { lost, found }
  }

  const runMatching = async (lost, found, useAI, showToast = false) => {
    setMatches([])
    let usedFallback = false
    let results = []
    try {
      if (useAI) {
        try {
          results = await runAIMatching(lost, found)
        } catch (aiErr) {
          results = runLocalMatching(lost, found)
          usedFallback = true
        }
      } else {
        results = runLocalMatching(lost, found)
      }
      setMatches(results)
      if (showToast) {
        if (usedFallback) {
          addToast('AI unavailable, showing keyword matches instead', 'info')
        } else if (results.length > 0) {
          addToast(`Found ${results.length} match${results.length > 1 ? 'es' : ''}!`, 'success')
        } else {
          addToast('No matches found', 'info')
        }
      }
    } catch (err) {
      setMatches([])
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      const { lost, found } = await loadItems()
      if (!cancelled) {
        await runMatching(lost, found, aiModeRef.current, false)
        setLoading(false)
        initialLoadDone.current = true
      }
    })()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    aiModeRef.current = aiMode
    if (!initialLoadDone.current) return
    runMatching(allLost, allFound, aiMode, false)
  }, [aiMode])

  const handleRerun = async () => {
    setLoading(true)
    const { lost, found } = await loadItems()
    await runMatching(lost, found, aiModeRef.current, true)
    setLoading(false)
  }

  const sendNotification = (match) => {
    const subject = encodeURIComponent(`Potential match found for your lost item: ${match.lost.title}`)
    const body = encodeURIComponent(`Hi ${match.lost.profiles?.full_name || ''},\n\nWe found a potential match for your lost item "${match.lost.title}".\n\nA "${match.found.title}" was found at ${match.found.location || 'campus'} on ${new Date(match.found.created_at).toLocaleDateString()}.\n\nMatch reason: ${match.reason || 'Similar item details'}\n\nPlease visit the campus Lost & Found office to verify.\n\nCampusFinder Team`)
    window.open(`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(match.lost.profiles?.email || '')}&su=${subject}&body=${body}`, '_blank')
  }

  const dismissMatch = (i) => setDismissed(prev => new Set([...prev, i]))

  const [aiFilterItem, setAiFilterItem] = useState(null)
  const [aiFilterSide, setAiFilterSide] = useState('lost')

  const aiFilteredMatches = aiFilterItem
    ? matches.filter(m =>
        (aiFilterSide === 'lost'  && m.lost.id  === aiFilterItem.id) ||
        (aiFilterSide === 'found' && m.found.id === aiFilterItem.id)
      )
    : matches
  const visibleAiMatches = aiFilteredMatches.filter((m) => !dismissed.has(matches.indexOf(m)))

  const scoreColor = (score) => {
    if (score >= 75) return { bg: '#e8f4ec', color: 'var(--success)' }
    if (score >= 50) return { bg: '#fff8e1', color: '#b45309' }
    return { bg: '#f0ede8', color: 'var(--text-secondary)' }
  }

  const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Books', 'ID/Cards', 'Keys', 'Sports', 'Other']
  const filteredLost = allLost.filter(i =>
    (!manualCat || i.category === manualCat) &&
    (!manualSearch || i.title.toLowerCase().includes(manualSearch.toLowerCase()) || i.description.toLowerCase().includes(manualSearch.toLowerCase()))
  )
  const filteredFound = allFound.filter(i =>
    (!manualCat || i.category === manualCat) &&
    (!manualSearch || i.title.toLowerCase().includes(manualSearch.toLowerCase()) || i.description.toLowerCase().includes(manualSearch.toLowerCase()))
  )
  const confirmManualMatch = () => {
    if (!manualLost || !manualFound) return
    const already = manualMatches.find(m => m.lost.id === manualLost.id && m.found.id === manualFound.id)
    if (already) { addToast('This pair is already matched', 'info'); return }
    setManualMatches(prev => [...prev, { lost: manualLost, found: manualFound, score: 100, reason: 'Manually matched by admin', manual: true }])
    setManualLost(null)
    setManualFound(null)
    addToast('Manual match confirmed!', 'success')
  }

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-start">
        <div>
          <h1 className="page-title">Smart Matches</h1>
          <p className="page-subtitle">AI-powered matching between lost and found items</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            onClick={() => setAiMode(m => !m)}
            style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 600, border: '1.5px solid var(--border)', background: aiMode ? '#e8f4ec' : 'white', color: aiMode ? 'var(--success)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <FiCpu size={13} /> {aiMode ? 'AI Mode ON' : 'AI Mode OFF'}
          </button>
          <button className="btn-primary-custom" onClick={handleRerun} disabled={loading}>
            <FiRefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Re-run
          </button>
        </div>
      </div>

      <div className="card-custom p-3 mb-4" style={{ background: 'linear-gradient(135deg, #f0f7f4, white)', border: '1px solid #dde8e4' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiCpu size={16} style={{ color: 'var(--primary)' }} />
            <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{aiMode ? 'AI Matching' : 'Manual Search Matching'}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>— {allLost.length} lost · {allFound.length} found</span>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem' }}>
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{allLost.length} lost</span>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>{allFound.length} found</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{visibleAiMatches.length + manualMatches.length} matches</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{aiMode ? 'AI is analyzing items...' : 'Running keyword matching...'}</p>
        </div>
      ) : (
        <>
          {aiMode && (
            <div className="d-flex flex-column gap-3 mb-4">
              {matches.length > 0 && (
                <div className="card-custom p-3" style={{ background: '#f8fbf9', border: '1px solid #dde8e4' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.65rem' }}>
                    <FiSearch size={14} style={{ color: 'var(--primary)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>Filter by item</span>
                    <div style={{ display: 'flex', gap: '4px', marginLeft: '0.5rem' }}>
                      {['lost', 'found'].map(side => (
                        <button key={side} onClick={() => { setAiFilterSide(side); setAiFilterItem(null) }}
                          style={{ padding: '2px 10px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', border: 'none',
                            background: aiFilterSide === side ? (side === 'lost' ? '#fde8e8' : '#e8f4ec') : '#e9eeec',
                            color: aiFilterSide === side ? (side === 'lost' ? 'var(--danger)' : 'var(--success)') : 'var(--text-muted)'
                          }}
                        >{side.charAt(0).toUpperCase() + side.slice(1)}</button>
                      ))}
                    </div>
                    {aiFilterItem && (
                      <button onClick={() => setAiFilterItem(null)}
                        style={{ marginLeft: 'auto', background: 'none', border: 'none', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      ><FiX size={12} /> Clear filter</button>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {(aiFilterSide === 'lost' ? allLost : allFound).map(item => {
                      const isSelected = aiFilterItem?.id === item.id
                      const hasMatch = matches.some(m => aiFilterSide === 'lost' ? m.lost.id === item.id : m.found.id === item.id)
                      return (
                        <button key={item.id} onClick={() => setAiFilterItem(isSelected ? null : item)}
                          style={{ padding: '4px 12px', borderRadius: '14px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                            border: `1.5px solid ${isSelected ? (aiFilterSide === 'lost' ? 'var(--danger)' : 'var(--success)') : 'var(--border)'}`,
                            background: isSelected ? (aiFilterSide === 'lost' ? '#fde8e8' : '#e8f4ec') : 'white',
                            color: isSelected ? (aiFilterSide === 'lost' ? 'var(--danger)' : 'var(--success)') : hasMatch ? 'var(--text-primary)' : 'var(--text-muted)',
                            opacity: hasMatch ? 1 : 0.5
                          }}
                        >
                          {item.title}
                          {hasMatch && <span style={{ marginLeft: '5px', background: isSelected ? (aiFilterSide==='lost' ? 'var(--danger)' : 'var(--success)') : 'var(--primary)', color: 'white', borderRadius: '8px', padding: '0 5px', fontSize: '0.65rem' }}>
                            {matches.filter(m => aiFilterSide === 'lost' ? m.lost.id === item.id : m.found.id === item.id).length}
                          </span>}
                        </button>
                      )
                    })}
                  </div>
                  {aiFilterItem && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Showing {visibleAiMatches.length} match{visibleAiMatches.length !== 1 ? 'es' : ''} for <strong>{aiFilterItem.title}</strong>
                    </div>
                  )}
                </div>
              )}

              {visibleAiMatches.length === 0 && manualMatches.length === 0 && (
                <div className="empty-state card-custom">
                  <FiZap className="empty-state-icon" />
                  <h6>No matches found</h6>
                  <p style={{ fontSize: '0.875rem' }}>No strong matches right now. Try Re-run or switch to Manual mode.</p>
                  {(allLost.length === 0 || allFound.length === 0) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      <FiAlertCircle size={13} /> Need at least 1 lost AND 1 found item.
                    </div>
                  )}
                </div>
              )}
              {visibleAiMatches.map((match, i) => {
                const sc = scoreColor(match.score)
                return (
                  <div key={i} className="card-custom p-4">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiZap size={15} style={{ color: 'var(--accent)' }} />
                        <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>Match #{i + 1}</span>
                        <span style={{ fontSize: '0.7rem', background: '#e8f4ec', color: 'var(--success)', padding: '1px 7px', borderRadius: '10px', fontWeight: 600 }}>AI</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ background: sc.bg, color: sc.color, fontWeight: 700, fontSize: '0.8rem', padding: '3px 12px', borderRadius: '20px' }}>{match.score}% match</span>
                        <button
                          onClick={() => dismissMatch(matches.indexOf(match))}
                          title="Dismiss this match"
                          style={{ background: '#fde8e8', border: 'none', borderRadius: '6px', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--danger)' }}
                        >
                          <FiX size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="row g-3 align-items-stretch">
                      <div className="col-5">
                        <div style={{ background: '#fde8e8', borderRadius: '10px', padding: '0.9rem', cursor: 'pointer', height: '100%' }} onClick={() => setSelectedItem(match.lost)}>
                          <span className="item-badge badge-lost" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>Lost</span>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '3px' }}>{match.lost.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '3px' }}>{match.lost.category}{match.lost.color ? ` · ${match.lost.color}` : ''}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><FiMapPin size={11} />{match.lost.location || 'Unknown'}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(0,0,0,0.07)', paddingTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><FiUser size={11} />{match.lost.profiles?.full_name || match.lost.profiles?.email || 'Unknown'}</div>
                        </div>
                      </div>
                      <div className="col-2 d-flex align-items-center justify-content-center">
                        <FiArrowRight size={22} style={{ color: 'var(--primary)' }} />
                      </div>
                      <div className="col-5">
                        <div style={{ background: '#e8f4ec', borderRadius: '10px', padding: '0.9rem', cursor: 'pointer', height: '100%' }} onClick={() => setSelectedItem(match.found)}>
                          <span className="item-badge badge-found" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>Found</span>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '3px' }}>{match.found.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '3px' }}>{match.found.category}{match.found.color ? ` · ${match.found.color}` : ''}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><FiMapPin size={11} />{match.found.location || 'Unknown'}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(0,0,0,0.07)', paddingTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}><FiUser size={11} />{match.found.profiles?.full_name || match.found.profiles?.email || 'Unknown'}</div>
                        </div>
                      </div>
                    </div>

                    {match.reason && (
                      <div style={{ marginTop: '0.75rem', background: 'var(--bg-main)', borderRadius: '8px', padding: '0.6rem 0.9rem', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                        <FiCpu size={13} style={{ color: 'var(--primary)', marginTop: '2px', flexShrink: 0 }} />
                        <span><strong>AI reason:</strong> {match.reason}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                      <button className="btn-accent-custom" style={{ fontSize: '0.8rem', padding: '0.45rem 1rem' }} onClick={() => sendNotification(match)} disabled={!match.lost.profiles?.email}>
                        <FiMail size={13} /> Notify via Gmail
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!aiMode && (
            <div className="card-custom p-4 mb-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                <FiSearch size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Manual Match — Search & Pair Items</span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <select value={manualCat} onChange={e => setManualCat(e.target.value)} className="form-control-custom" style={{ maxWidth: '200px' }}>
                  <option value="">All Categories</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
                  <FiSearch size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="form-control-custom" style={{ paddingLeft: '2rem' }} placeholder="Search by title or description..."
                    value={manualSearch} onChange={e => setManualSearch(e.target.value)} />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-5">
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--danger)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Select Lost Item</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '280px', overflowY: 'auto' }}>
                    {filteredLost.length === 0
                      ? <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No lost items found.</p>
                      : filteredLost.map(item => (
                          <ItemMiniCard key={item.id} item={item} type="lost" selected={manualLost?.id === item.id} onClick={() => setManualLost(manualLost?.id === item.id ? null : item)} />
                        ))
                    }
                  </div>
                </div>
                <div className="col-md-2 d-flex align-items-center justify-content-center">
                  <FiLink size={20} style={{ color: manualLost && manualFound ? 'var(--primary)' : 'var(--border)' }} />
                </div>
                <div className="col-md-5">
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Select Found Item</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '280px', overflowY: 'auto' }}>
                    {filteredFound.length === 0
                      ? <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No found items found.</p>
                      : filteredFound.map(item => (
                          <ItemMiniCard key={item.id} item={item} type="found" selected={manualFound?.id === item.id} onClick={() => setManualFound(manualFound?.id === item.id ? null : item)} />
                        ))
                    }
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-primary-custom" onClick={confirmManualMatch} disabled={!manualLost || !manualFound}>
                  <FiLink size={14} /> Confirm Match
                </button>
              </div>
            </div>
          )}

          {manualMatches.length > 0 && (
            <div className="d-flex flex-column gap-3">
              <h6 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confirmed Matches</h6>
              {manualMatches.map((match, i) => (
                <div key={i} className="card-custom p-4" style={{ border: '2px solid var(--primary)' }}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FiLink size={15} style={{ color: 'var(--primary)' }} />
                      <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>Manual Match #{i + 1}</span>
                      <span style={{ fontSize: '0.7rem', background: '#e8eef4', color: 'var(--info)', padding: '1px 7px', borderRadius: '10px', fontWeight: 600 }}>Manual</span>
                    </div>
                    <button onClick={() => setManualMatches(prev => prev.filter((_, j) => j !== i))} style={{ background: '#fde8e8', border: 'none', borderRadius: '6px', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--danger)' }}>
                      <FiX size={13} />
                    </button>
                  </div>
                  <div className="row g-3 align-items-stretch">
                    <div className="col-5">
                      <div style={{ background: '#fde8e8', borderRadius: '10px', padding: '0.9rem', cursor: 'pointer' }} onClick={() => setSelectedItem(match.lost)}>
                        <span className="item-badge badge-lost" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>Lost</span>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{match.lost.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{match.lost.category}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}><FiUser size={10} />{match.lost.profiles?.full_name || match.lost.profiles?.email}</div>
                      </div>
                    </div>
                    <div className="col-2 d-flex align-items-center justify-content-center"><FiArrowRight size={22} style={{ color: 'var(--primary)' }} /></div>
                    <div className="col-5">
                      <div style={{ background: '#e8f4ec', borderRadius: '10px', padding: '0.9rem', cursor: 'pointer' }} onClick={() => setSelectedItem(match.found)}>
                        <span className="item-badge badge-found" style={{ display: 'inline-block', marginBottom: '0.5rem' }}>Found</span>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{match.found.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{match.found.category}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}><FiUser size={10} />{match.found.profiles?.full_name || match.found.profiles?.email}</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                    <button className="btn-accent-custom" style={{ fontSize: '0.8rem', padding: '0.45rem 1rem' }} onClick={() => sendNotification(match)} disabled={!match.lost.profiles?.email}>
                      <FiMail size={13} /> Notify via Gmail
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {selectedItem && <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  )
}

function runLocalMatching(lostItems, foundItems) {
  const matches = []
  lostItems.forEach(lost => {
    foundItems.forEach(found => {
      let score = 0
      if (lost.category === found.category) score += 30
      const lWords = (lost.title + ' ' + lost.description).toLowerCase().split(/\W+/)
      const fWords = (found.title + ' ' + found.description).toLowerCase().split(/\W+/)
      const common = lWords.filter(w => w.length > 3 && fWords.includes(w))
      score += Math.min(common.length * 10, 50)
      if (lost.location && found.location) {
        if (lost.location.toLowerCase() === found.location.toLowerCase()) score += 20
        else if (lost.location.toLowerCase().includes(found.location.toLowerCase())) score += 10
      }
      if (lost.color && found.color && lost.color.toLowerCase() === found.color.toLowerCase()) score += 15
      if (score >= 40) matches.push({ lost, found, score, reason: `Category: ${lost.category}, shared keywords: ${common.slice(0, 3).join(', ')}` })
    })
  })
  return matches.sort((a, b) => b.score - a.score)
}
