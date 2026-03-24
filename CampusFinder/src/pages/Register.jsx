import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { FiMail, FiLock, FiUser, FiMapPin, FiCheckCircle, FiRefreshCw, FiArrowLeft } from 'react-icons/fi'

export default function Register() {
  const [form, setForm]         = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [loading, setLoading]   = useState(false)
  const [resending, setResending] = useState(false)
  const [verified, setVerified] = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  const { signUp, resendConfirmation } = useAuth()
  const { addToast } = useToast()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm)  return addToast('Passwords do not match', 'error')
    if (form.password.length < 6)        return addToast('Password must be at least 6 characters', 'error')

    setLoading(true)
    const { data, error } = await signUp(form.email, form.password, form.fullName)
    setLoading(false)

    if (error) {
      addToast(error.message, 'error')
    } else {
      setSentEmail(form.email)
      setVerified(true)
    }
  }

  const handleResend = async () => {
    setResending(true)
    const { error } = await resendConfirmation(sentEmail)
    setResending(false)
    if (error) addToast(error.message, 'error')
    else addToast('Verification email resent!', 'success')
  }

  // ── Email sent screen ────────────────────────────────────────────────────
  if (verified) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card" style={{ textAlign: 'center' }}>

          {/* Back button on verify screen too */}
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

          <div style={{
            width: 72, height: 72,
            background: 'linear-gradient(135deg, #e8f4ec, #d4ede0)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
          }}>
            <FiMail size={32} style={{ color: 'var(--success)' }} />
          </div>

          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Check your email</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            We sent a verification link to<br />
            <strong style={{ color: 'var(--text-primary)' }}>{sentEmail}</strong>
          </p>

          <div style={{ background: 'var(--bg-main)', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', textAlign: 'left' }}>
            {['Open your email inbox', 'Click the verification link', 'Come back here and sign in'].map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: i < 2 ? '0.6rem' : 0 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
                }}>{i + 1}</div>
                <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{step}</span>
              </div>
            ))}
          </div>

          <Link
            to="/login"
            className="btn-primary-custom w-100 justify-content-center"
            style={{ textDecoration: 'none', marginBottom: '0.75rem', display: 'flex' }}
          >
            <FiCheckCircle size={15} /> Go to Sign In
          </Link>

          <button
            onClick={handleResend}
            disabled={resending}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--primary)', fontWeight: 600, fontSize: '0.825rem',
              display: 'flex', alignItems: 'center', gap: '5px', margin: '0 auto',
              fontFamily: 'DM Sans',
            }}
          >
            <FiRefreshCw size={13} style={{ animation: resending ? 'spin 0.7s linear infinite' : 'none' }} />
            {resending ? 'Sending...' : 'Resend verification email'}
          </button>
        </div>
      </div>
    )
  }

  // ── Register form ────────────────────────────────────────────────────────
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

        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Create account</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
          Join your campus lost &amp; found community
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label-custom">Full name</label>
            <div style={{ position: 'relative' }}>
              <FiUser style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input name="fullName" type="text" className="form-control-custom" style={{ paddingLeft: '2.5rem' }}
                placeholder="John Smith" value={form.fullName} onChange={handleChange} required />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label-custom">Campus email</label>
            <div style={{ position: 'relative' }}>
              <FiMail style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input name="email" type="email" className="form-control-custom" style={{ paddingLeft: '2.5rem' }}
                placeholder="you@campus.edu" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label-custom">Password</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input name="password" type="password" className="form-control-custom" style={{ paddingLeft: '2.5rem' }}
                placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label-custom">Confirm password</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input name="confirm" type="password" className="form-control-custom" style={{ paddingLeft: '2.5rem' }}
                placeholder="Repeat password" value={form.confirm} onChange={handleChange} required />
            </div>
          </div>

          <button type="submit" className="btn-primary-custom w-100 justify-content-center" disabled={loading}>
            {loading
              ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, margin: 0 }} />
              : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
