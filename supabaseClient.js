import { supabase } from '../supabaseClient'

export default function FeedbackItem({ item, onRefresh }) {
  const toggleReviewed = async () => {
    await supabase.from('feedback').update({ is_reviewed: !item.is_reviewed }).eq('id', item.id)
    onRefresh()
  }

  const deleteItem = async () => {
    if (!confirm('Delete this feedback?')) return
    await supabase.from('feedback').delete().eq('id', item.id)
    onRefresh()
  }

  return (
    <div style={{border:'1px solid #ddd', padding:'1rem', marginBottom:'1rem', borderRadius:'6px', background: item.is_reviewed ? '#f0fff0' : '#fff'}}>
      <p><strong>{item.category}</strong> — {new Date(item.created_at).toLocaleString()}</p>
      <p>{item.message}</p>
      <p>Status: <em>{item.is_reviewed ? '✅ Reviewed' : '⏳ Pending'}</em></p>
      <button onClick={toggleReviewed} style={{marginRight:'0.5rem'}}>
        {item.is_reviewed ? 'Mark Pending' : 'Mark Reviewed'}
      </button>
      <button onClick={deleteItem} style={{color:'red'}}>Delete</button>
    </div>
  )
}