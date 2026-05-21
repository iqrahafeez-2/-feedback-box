import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function FeedbackForm() {
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('General')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim()) return alert('Please enter a message')
    const { error } = await supabase.from('feedback').insert({ message, category })
    if (error) return alert('Error: ' + error.message)
    setSubmitted(true)
    setMessage('')
  }

  return (
    <div style={{maxWidth:'500px', margin:'2rem auto', padding:'2rem', fontFamily:'sans-serif'}}>
      <h2>📬 Anonymous Feedback</h2>
      {submitted && <p style={{color:'green'}}>✅ Feedback submitted! Thank you.</p>}
      <textarea
        placeholder="Your feedback..."
        value={message}
        onChange={e => setMessage(e.target.value)}
        rows={4}
        style={{width:'100%', padding:'0.5rem', marginBottom:'1rem'}}
      />
      <select value={category} onChange={e => setCategory(e.target.value)} style={{width:'100%', padding:'0.5rem', marginBottom:'1rem'}}>
        <option>General</option>
        <option>Bug Report</option>
        <option>Suggestion</option>
        <option>Complaint</option>
        <option>Praise</option>
      </select>
      <button onClick={handleSubmit} style={{padding:'0.5rem 1.5rem'}}>Submit Feedback</button>
    </div>
  )
}