import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiMapPin, FiSearch, FiPlusCircle, FiShield, FiZap, FiUsers, FiArrowRight, FiCheckCircle, FiMenu, FiX } from 'react-icons/fi'

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── Navbar ── */}
      <nav style={{
        background: 'white',
        borderBottom: '1px solid var(--border)',
        padding: '0 1.25rem',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div style={{ width: 34, height: 34, background: 'var(--primary)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
            <FiMapPin size={16} />
          </div>
          <div>
            <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>CampusFinder</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', lineHeight: 1, marginTop: '1px' }}>Lost &amp; Found</span>
          </div>
        </div>

        {/* Desktop nav buttons */}
        <div className="landing-nav-btns" style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
          <Link to="/login" className="btn-outline-custom" style={{ fontSize: '0.82rem', padding: '0.45rem 1rem' }}>Sign In</Link>
          <Link to="/register" className="btn-primary-custom" style={{ fontSize: '0.82rem', padding: '0.45rem 1rem' }}>Get Started</Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="landing-hamburger"
          onClick={() => setMobileMenuOpen(o => !o)}
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', padding: '6px' }}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </nav>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="landing-mobile-menu" style={{
          background: 'white',
          borderBottom: '1px solid var(--border)',
          padding: '1rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
          position: 'sticky',
          top: '60px',
          zIndex: 99,
          boxShadow: 'var(--shadow-md)',
        }}>
          <Link to="/login" className="btn-outline-custom" style={{ justifyContent: 'center', fontSize: '0.9rem' }} onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
          <Link to="/register" className="btn-primary-custom" style={{ justifyContent: 'center', fontSize: '0.9rem' }} onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
        </div>
      )}

      {/* ── Hero ── */}
      <section style={{
        background: 'linear-gradient(135deg, #2e4a42 0%, #4a7c6f 60%, #6a9e90 100%)',
        padding: 'clamp(2.5rem, 8vw, 6rem) 1.25rem',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: 360, height: 360, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: '680px', margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255,255,255,0.15)', borderRadius: '20px',
            padding: '5px 14px', marginBottom: '1.25rem',
            fontSize: '0.75rem', color: 'rgba(255,255,255,0.9)', fontWeight: 600,
          }}>
            <FiZap size={11} /> AI-Powered Matching
          </div>

          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            color: 'white',
            fontSize: 'clamp(1.75rem, 5vw, 3.25rem)',
            lineHeight: 1.2,
            marginBottom: '1rem',
          }}>
            Lost something on campus?<br />
            <span style={{ color: 'var(--accent-light)' }}>We'll help you find it.</span>
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.78)',
            fontSize: 'clamp(0.875rem, 2vw, 1.05rem)',
            marginBottom: '1.75rem',
            lineHeight: 1.7,
            maxWidth: '520px',
            margin: '0 auto 1.75rem',
          }}>
            CampusFinder connects students who've lost items with those who've found them — using AI to match reports automatically.
          </p>

          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-accent-custom" style={{ fontSize: '0.9rem', padding: '0.7rem 1.5rem' }}>
              <FiPlusCircle size={15} /> Report an Item
            </Link>
            <Link to="/login" style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem',
              fontWeight: 600, textDecoration: 'none', padding: '0.7rem 1.1rem',
            }}>
              Browse Lost Items <FiArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '1.25rem 1.25rem' }}>
        <div style={{
          maxWidth: '900px', margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.75rem',
          textAlign: 'center',
        }}>
          {[
            { value: '500+', label: 'Items Reunited' },
            { value: '1,200+', label: 'Students Helped' },
            { value: '95%', label: 'Match Accuracy' },
          ].map(({ value, label }) => (
            <div key={label} style={{ padding: '0.5rem 0' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.25rem, 4vw, 2rem)', fontWeight: 700, color: 'var(--primary)', lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 'clamp(0.68rem, 1.5vw, 0.8rem)', color: 'var(--text-muted)', marginTop: '4px' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: 'clamp(2rem, 6vw, 4.5rem) 1.25rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.35rem, 3vw, 2rem)', marginBottom: '0.4rem' }}>How it works</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Three simple steps to recover your lost item</p>
          </div>

          {/* Responsive grid: 1 col mobile → 3 col desktop */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            {[
              { step: '1', icon: FiPlusCircle, title: 'Report It',    desc: 'File a lost or found report with a photo and description. Takes less than 2 minutes.',   color: 'var(--accent)' },
              { step: '2', icon: FiZap,        title: 'AI Matches',   desc: 'Our AI automatically compares your report against all others to find potential matches.', color: 'var(--primary)' },
              { step: '3', icon: FiCheckCircle,title: 'Get Reunited', desc: 'The admin notifies both parties and coordinates the handoff. Item returned!',            color: 'var(--success)' },
            ].map(({ step, icon: Icon, title, desc, color }) => (
              <div key={step} className="card-custom" style={{ padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.9rem', position: 'relative' }}>
                  <Icon size={22} style={{ color }} />
                  <span style={{ position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: '50%', background: color, color: 'white', fontSize: '0.62rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{step}</span>
                </div>
                <h6 style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.4rem' }}>{title}</h6>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ background: 'white', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: 'clamp(2rem, 6vw, 4rem) 1.25rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.35rem, 3vw, 2rem)', marginBottom: '0.4rem' }}>Everything you need</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Built specifically for campus communities</p>
          </div>

          {/* 1 col on mobile, 2 on tablet, 4 on desktop */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
            {[
              { icon: FiZap,     color: 'var(--accent)',   title: 'AI Smart Matching',   desc: 'Claude AI automatically pairs lost & found reports with high accuracy' },
              { icon: FiSearch,  color: 'var(--info)',     title: 'Instant Search',       desc: 'Browse and filter all items by category, location, date, or keyword' },
              { icon: FiShield,  color: 'var(--success)',  title: 'Admin Verified',       desc: 'Every match is reviewed by campus staff before notification is sent' },
              { icon: FiUsers,   color: 'var(--primary)',  title: 'Community Driven',     desc: 'Students help each other — every found report makes a difference' },
            ].map(({ icon: Icon, color, title, desc }) => (
              <div key={title} style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-main)' }}>
                <div style={{ width: 38, height: 38, borderRadius: '10px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} style={{ color }} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '3px' }}>{title}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: 'clamp(2rem, 6vw, 4rem) 1.25rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '540px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.25rem, 3vw, 1.9rem)', marginBottom: '0.65rem' }}>
            Lost something? Don't give up yet.
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Join hundreds of students already using CampusFinder to recover their belongings.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-primary-custom" style={{ fontSize: '0.9rem', padding: '0.7rem 1.5rem' }}>
              Create Free Account <FiArrowRight size={14} />
            </Link>
            <Link to="/login" className="btn-outline-custom" style={{ fontSize: '0.9rem', padding: '0.7rem 1.35rem' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: 'var(--bg-sidebar)', padding: '1.25rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '0.4rem' }}>
          <div style={{ width: 26, height: 26, background: 'var(--accent)', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <FiMapPin size={13} />
          </div>
          <span style={{ fontFamily: 'Playfair Display, serif', color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>CampusFinder</span>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', margin: '0 0 0.35rem' }}>
          Campus Lost &amp; Found Platform · Helping students reconnect with their belongings
        </p>
        <p className='pd-2' style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem', margin: 0 }}>
          &copy; {new Date().getFullYear()} SparkUp Team &middot; All rights reserved
        </p>
      </footer>

      {/* ── Responsive styles ── */}
      <style>{`
        /* Tablet and below: show hamburger, hide desktop nav */
        @media (max-width: 600px) {
          .landing-nav-btns { display: none !important; }
          .landing-hamburger { display: flex !important; }
        }
        /* Desktop: hide hamburger */
        @media (min-width: 601px) {
          .landing-hamburger { display: none !important; }
          .landing-mobile-menu { display: none !important; }
        }
        /* CTA buttons full width on very small screens */
        @media (max-width: 400px) {
          .landing-cta-btns { flex-direction: column; align-items: stretch; }
          .landing-cta-btns a { justify-content: center; width: 100%; }
        }
      `}</style>
    </div>
  )
}
