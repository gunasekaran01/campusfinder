import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabaseClient'

export function useItems(filters = {}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('items')
        .select('*, profiles!items_user_id_fkey_profiles(full_name, email)')
        .order('created_at', { ascending: false })

      if (filters.type)     query = query.eq('type', filters.type)
      if (filters.category) query = query.eq('category', filters.category)
      if (filters.status)   query = query.eq('status', filters.status)
      if (filters.user_id)  query = query.eq('user_id', filters.user_id)
      if (filters.search)   query = query.ilike('title', `%${filters.search}%`)

      const { data, error: fetchError } = await query
      if (fetchError) throw fetchError
      setItems(data || [])
      setError(null)
    } catch (err) {
      console.error('useItems fetch error:', err.message)
      setError(err)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [
    filters.type,
    filters.category,
    filters.status,
    filters.user_id,
    filters.search,
  ])

  useEffect(() => {
    if ('user_id' in filters && !filters.user_id) return
    fetchItems()
  }, [fetchItems])

  return { items, loading, error, refetch: fetchItems }
}

export function useStats() {
  const [stats, setStats] = useState({ lost: 0, found: 0, claimed: 0, pending: 0, active: 0, total: 0, recentToday: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const { data } = await supabase.from('items').select('type, status, created_at')
      if (data) {
        const todayStart = new Date()
        todayStart.setHours(0, 0, 0, 0)
        const s = {
          lost:        data.filter(i => i.type === 'lost').length,
          found:       data.filter(i => i.type === 'found').length,
          claimed:     data.filter(i => i.status === 'claimed').length,
          pending:     data.filter(i => i.status === 'pending').length,
          active:      data.filter(i => i.status === 'active').length,
          total:       data.length,
          recentToday: data.filter(i => new Date(i.created_at) >= todayStart).length,
        }
        setStats(s)
      }
      setLoading(false)
    }
    fetchStats()
  }, [])

  return { stats, loading }
}

export function findMatches(lostItems, foundItems) {
  const matches = []
  lostItems.forEach(lost => {
    foundItems.forEach(found => {
      const score = computeMatchScore(lost, found)
      if (score >= 40) {
        matches.push({ lost, found, score })
      }
    })
  })
  return matches.sort((a, b) => b.score - a.score)
}

function computeMatchScore(lost, found) {
  let score = 0
  if (lost.category === found.category) score += 30
  const lostWords = (lost.title + ' ' + lost.description).toLowerCase().split(/\W+/)
  const foundWords = (found.title + ' ' + found.description).toLowerCase().split(/\W+/)
  const common = lostWords.filter(w => w.length > 3 && foundWords.includes(w))
  score += Math.min(common.length * 10, 50)
  if (lost.location && found.location) {
    const lLoc = lost.location.toLowerCase()
    const fLoc = found.location.toLowerCase()
    if (lLoc === fLoc) score += 20
    else if (lLoc.includes(fLoc) || fLoc.includes(lLoc)) score += 10
  }
  if (lost.color && found.color && lost.color.toLowerCase() === found.color.toLowerCase()) score += 15
  return score
}
