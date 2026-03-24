import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { FiMail, FiLock, FiMapPin, FiEye, FiEyeOff, FiAlertCircle, FiRefreshCw, FiArrowLeft } from 'react-icons/fi'

export default function Login() {
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [showPw, setShowPw]       = useState(false)
  const [loading, setLoading]     = useState(false)
  const [resending, setResending] = useState(false)
  const [unconfirmedEmail, setUnconfirmedEmail] = useState(null)

  const { signIn, resendConfirmation } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setUnconfirmedEmail(null)
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)

    if (error) {
      if (error.message === 'EMAIL_NOT_CONFIRMED') {
        setUnconfirmedEmail(error.email || email)
      } else {
        addToast(error.message || 'Invalid email or password', 'error')
      }
    } else {
      addToast('Welcome back!', 'success')
      navigate('/dashboard')
    }
  }

  const handleResend = async () => {
    setResending(true)
    const { error } = await resendConfirmation(unconfirmedEmail)
    setResending(false)
    if (error) addToast(error.message, 'error')
    else addToast('Verification email resent! Check your inbox.', 'success')
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        {/* ── Back to home button ── */}
        <Link
          to="/"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500,
            textDecoration: 'none', marginBottom: '1.25rem',
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <FiArrowLeft size={14} /> Back to Home
        </Link>

        {/* ── Logo ── */}
        <div className="auth-logo">
          <div className="auth-logo-icon"><FiMapPin /></div>
          <div>
            <h5 style={{ fontFamily: 'Playfair Display', fontSize: '1.2rem', margin: 0 }}>CampusFinder</h5>
            <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Lost &amp; Found Platform</small>
          </div>
        </div>

        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Sign in</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
          Access your campus lost &amp; found account
        </p>

        {/* ── Email not confirmed banner ── */}
        {unconfirmedEmail && (
          <div style={{
            background: '#fff8e8', border: '1px solid #f0d080',
            borderRadius: '10px', padding: '1rem', marginBottom: '1.25rem',
          }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '0.5rem' }}>
              <FiAlertCircle size={16} style={{ color: '#c8860a', flexShrink: 0, marginTop: '1px' }} />
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#7a5000', margin: 0 }}>
                  Email not verified
                </p>
                <p style={{ fontSize: '0.8rem', color: '#9a6800', margin: '3px 0 0' }}>
                  Please check <strong>{unconfirmedEmail}</strong> and click the verification link before signing in.
                </p>
              </div>
            </div>
            <button
              onClick={handleResend}
              disabled={resending}
              style={{
                background: 'none', border: '1px solid #e0b050',
                borderRadius: '6px', padding: '5px 12px',
                cursor: 'pointer', color: '#7a5000',
                fontWeight: 600, fontSize: '0.775rem',
                display: 'flex', alignItems: 'center', gap: '5px',
                fontFamily: 'DM Sans',
              }}
            >
              <FiRefreshCw size={12} style={{ animation: resending ? 'spin 0.7s linear infinite' : 'none' }} />
              {resending ? 'Sending...' : 'Resend verification email'}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label-custom">Email address</label>
            <div style={{ position: 'relative' }}>
              <FiMail style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="email"
                className="form-control-custom"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="you@campus.edu"
                value={email}
                onChange={e => { setEmail(e.target.value); setUnconfirmedEmail(null) }}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label-custom">Password</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type={showPw ? 'text' : 'password'}
                className="form-control-custom"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                placeholder="Your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary-custom w-100 justify-content-center" disabled={loading}>
            {loading
              ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, margin: 0 }} />
              : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          No account yet?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
