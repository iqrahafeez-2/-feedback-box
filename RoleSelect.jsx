import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

const CAT_CLASS = {
  'General': 'cat-general',
  'Bug Report': 'cat-bug',
  'Suggestion': 'cat-suggestion',
  'Complaint': 'cat-complaint',
  'Praise': 'cat-praise',
}

function timeAgo(ts) {
  const diff = (Date.now() - new Date(ts)) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return new Date(ts).toLocaleDateString()
}

export default function AdminDashboard({ onBack }) {
  const [feedback, setFeedback] = useState([])
  const [filterCat, setFilterCat] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  const fetchFeedback = async () => {
    const { data } = await supabase.from('feedback').select('*').order('created_at', { ascending: false })
    setFeedback(data || [])
  }

  useEffect(() => {
    fetchFeedback()
    const channel = supabase.channel('admin-feedback')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'feedback' }, fetchFeedback)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  const toggleReviewed = async (item) => {
    await supabase.from('feedback').update({ is_reviewed: !item.is_reviewed }).eq('id', item.id)
    fetchFeedback()
  }

  const deleteFeedback = async (id) => {
    if (!confirm('Permanently delete this feedback?')) return
    await supabase.from('feedback').delete().eq('id', id)
    fetchFeedback()
  }

  const categories = ['All', ...new Set(feedback.map(f => f.category))]

  const filtered = feedback.filter(item => {
    const catOk = filterCat === 'All' || item.category === filterCat
    const statusOk = filterStatus === 'All'
      || (filterStatus === 'Reviewed' && item.is_reviewed)
      || (filterStatus === 'Pending' && !item.is_reviewed)
    return catOk && statusOk
  })

  const total = feedback.length
  const reviewed = feedback.filter(f => f.is_reviewed).length
  const pending = total - reviewed

  return (
    <div className="dashboard-screen">
      <header className="dashboard-header">
        <div className="dash-logo">
          VoiceBox
          <span className="dash-badge">Admin</span>
        </div>
        <div className="dash-actions">
          <div className="live-badge">
            <span className="live-dot" />
            Live
          </div>
          <button className="signout-btn" onClick={onBack}>Sign Out</button>
        </div>
      </header>

      <div className="dashboard-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Feedback</div>
            <div className="stat-value">{total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Reviewed</div>
            <div className="stat-value">{reviewed}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{pending}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-row">
          <span className="filter-label">Filter:</span>
          {categories.map(c => (
            <button
              key={c}
              className={`filter-chip ${filterCat === c ? 'active' : ''}`}
              onClick={() => setFilterCat(c)}
            >{c}</button>
          ))}
          <span style={{marginLeft: '0.5rem'}} className="filter-label">Status:</span>
          {['All', 'Reviewed', 'Pending'].map(s => (
            <button
              key={s}
              className={`filter-chip ${filterStatus === s ? 'active' : ''}`}
              onClick={() => setFilterStatus(s)}
            >{s}</button>
          ))}
        </div>

        {/* Feedback Grid */}
        <div className="section-title">
          Submissions
          <span className="section-count">{filtered.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◎</div>
            <div className="empty-text">No feedback matches your filters</div>
          </div>
        ) : (
          <div className="feedback-grid">
            {filtered.map(item => (
              <div key={item.id} className={`feedback-card ${item.is_reviewed ? 'reviewed' : ''}`}>
                <div className="fc-top">
                  <span className={`fc-category ${CAT_CLASS[item.category] || 'cat-general'}`}>
                    {item.category}
                  </span>
                  <span className={`fc-status ${item.is_reviewed ? 'reviewed' : ''}`}>
                    <span className="status-dot" />
                    {item.is_reviewed ? 'Reviewed' : 'Pending'}
                  </span>
                </div>
                <p className="fc-message">{item.message}</p>
                <div className="fc-footer">
                  <span className="fc-time">{timeAgo(item.created_at)}</span>
                  <div className="fc-actions">
                    <button
                      className={`action-btn reviewed-btn`}
                      onClick={() => toggleReviewed(item)}
                    >
                      {item.is_reviewed ? 'Unmark' : 'Review'}
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => deleteFeedback(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}