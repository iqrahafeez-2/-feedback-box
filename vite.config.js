import { useState } from 'react'
import { supabase } from '../supabaseClient'

const CATEGORIES = ['General', 'Bug Report', 'Suggestion', 'Complaint', 'Praise']

export default function FeedbackPage({ onBack }) {
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('General')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim()) return
    setLoading(true)
    const { error } = await supabase.from('feedback').insert({ message: message.trim(), category })
    setLoading(false)
    if (error) { alert('Error: ' + error.message); return }
    setSubmitted(true)
  }

  return (
    <div className="feedback-screen">
      <div className="feedback-card">
        <div className="card-accent-bar" />

        <button className="back-btn" onClick={onBack}>
          <span className="back-arrow">←</span> Back
        </button>

        {submitted ? (
          <div className="success-state">
            <span className="success-icon">✦</span>
            <h2 className="success-title">Received.</h2>
            <p className="success-text">
              Your feedback has been captured anonymously.<br />
              Thank you for taking the time to speak up.
            </p>
            <button className="again-btn" onClick={() => { setSubmitted(false); setMessage('') }}>
              Submit another
            </button>
          </div>
        ) : (
          <>
            <div className="card-eyebrow">
              <span className="eyebrow-dot" />
              Anonymous Feedback
            </div>
            <h1 className="card-title">What's on<br />your mind?</h1>
            <p className="card-subtitle">No name. No account. Just your honest thoughts.</p>

            <div className="form-group">
              <label className="form-label">Category</label>
              <div className="chip-group">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    className={`chip ${category === c ? 'active' : ''}`}
                    onClick={() => setCategory(c)}
                  >{c}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Your Message</label>
              <textarea
                className="form-textarea"
                placeholder="Write freely — this is completely anonymous..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>

            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={loading || !message.trim()}
            >
              {loading ? 'Sending...' : 'Send Anonymously →'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}