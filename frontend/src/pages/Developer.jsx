import { useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Code2, Server, Database, ShieldCheck, Sparkles, Layers, Bell, KeyRound, Wrench, Star, Linkedin, Globe, Mail, ArrowUpRight } from 'lucide-react'
import { Page, card } from '../components/ui'

const AVATAR = 'https://avatars.githubusercontent.com/u/223021104?v=4&s=240' // GitHub profile photo; falls back to initials

const LINKS = {
  github: 'https://github.com/TECH-SUGATA',
  linkedin: 'https://www.linkedin.com/in/sugata-nayak-343099322',
  portfolio: 'https://tech-sugata.github.io/PORTFOLIO/',
  email: 'mailto:sugatanayak65@gmail.com',
  repo: 'https://github.com/TECH-SUGATA/live-stock-market-dashboard',
  demo: 'https://live-stock-market-dashboard-app.vercel.app/',
}

const CONTACT = [
  { icon: Linkedin, label: 'LinkedIn', value: 'sugata-nayak', href: LINKS.linkedin, color: '#38bdf8' },
  { icon: Globe, label: 'Portfolio', value: 'tech-sugata.github.io/PORTFOLIO', href: LINKS.portfolio, color: '#a78bfa' },
  { icon: Github, label: 'GitHub', value: 'TECH-SUGATA', href: LINKS.github, color: '#e2e8f0' },
  { icon: Mail, label: 'Email', value: 'sugatanayak65@gmail.com', href: LINKS.email, color: '#34d399' },
]

const STATS = [
  { v: '11', l: 'App pages' },
  { v: '26', l: 'API endpoints' },
  { v: '25', l: 'Backend tests' },
  { v: '3', l: 'Live integrations' },
]

const STACK = [
  { icon: Code2, title: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'React Router'] },
  { icon: Server, title: 'Backend', items: ['Python', 'Flask REST API', 'JWT in httpOnly cookies', 'CSRF protection', 'bcrypt', 'Rate limiting'] },
  { icon: Database, title: 'Data', items: ['SQLAlchemy ORM', 'Turso (libSQL)', 'Finnhub', 'CoinGecko', 'Server-side caching'] },
  { icon: KeyRound, title: 'Identity & push', items: ['Firebase Auth (Google)', 'Cloud Messaging web push', 'Service worker'] },
  { icon: Layers, title: 'Deploy', items: ['Vercel (frontend)', 'Render (API)', 'cron-job.org (alerts)'] },
]

const HIGHLIGHTS = [
  { icon: ShieldCheck, t: 'Secure by design', d: 'Cookie-based JWT with CSRF protection, bcrypt-hashed passwords and server-verified Google sign-in. No tokens in localStorage.' },
  { icon: Sparkles, t: 'Insight tools', d: 'Command palette, side-by-side comparison, screener, sector heatmap and crypto markets in one terminal.' },
  { icon: Bell, t: 'Alerts that reach you', d: 'Price alerts are checked on the server and delivered as browser push notifications, even when the tab is closed.' },
  { icon: Layers, t: 'Decoupled architecture', d: 'Independently deployable React SPA and Flask API over a clean REST contract, with data that survives every deploy.' },
  { icon: Wrench, t: 'Debugged in production', d: 'The official Turso driver crashed on Render, so I replaced it with a small pure-Python HTTPS driver and tested it against a fake Turso server.' },
  { icon: Database, t: 'Honest data', d: 'Every screen labels data as Live or Demo. Simulated numbers are never presented as real market data.' },
]

export default function Developer() {
  return (
    <Page title="Developer" subtitle="The person and the stack behind StockVision.">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        style={{ ...card, position: 'relative', overflow: 'hidden', padding: 32, borderColor: 'rgba(var(--a),0.35)', background: 'linear-gradient(135deg, rgba(var(--a),0.16), rgba(6,182,212,0.07) 60%, rgba(var(--surface),0.85))' }}>
        <div style={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.35), transparent 70%)' }} />
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap', position: 'relative' }}>
          <Avatar />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 28, fontWeight: 700, color: '#f1f5f9' }}>Sugata Nayak</div>
            <div style={{ color: 'var(--accent-soft)', fontSize: 14, marginTop: 2 }}>Full-Stack Software Engineer · FinTech &amp; AI Systems</div>
            <p style={{ color: '#94a3b8', fontSize: 13.5, marginTop: 10, maxWidth: 560, lineHeight: 1.6 }}>
              Builds data-intensive web products at the intersection of finance and modern web technology, from API design, authentication and databases to alerts, push notifications and polished, responsive interfaces. StockVision is built and shipped end to end by one developer.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" style={btn(true)}><Linkedin size={16} /> Connect</a>
            <a href={LINKS.portfolio} target="_blank" rel="noreferrer" style={btn(false)}><Globe size={16} /> Portfolio</a>
            <a href={LINKS.repo} target="_blank" rel="noreferrer" style={btn(false)}><Star size={16} /> Star the repo</a>
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 16 }}>
        {CONTACT.map(({ icon: Icon, label, value, href, color }) => (
          <motion.a key={label} href={href} target={href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer"
            whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            style={{ ...card, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
            <span style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0, background: 'rgba(var(--a),0.12)', border: '1px solid rgba(var(--a),0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={19} color={color} />
            </span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span style={{ display: 'block', color: '#64748b', fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase' }}>{label}</span>
              <span style={{ display: 'block', color: '#e2e8f0', fontSize: 13.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
            </span>
            <ArrowUpRight size={16} color="#64748b" />
          </motion.a>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
        {STATS.map(({ v, l }) => (
          <div key={l} style={{ ...card, textAlign: 'center' }}>
            <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 30, fontWeight: 700, background: 'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{v}</div>
            <div style={{ color: '#94a3b8', fontSize: 12.5, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
        {STACK.map(({ icon: Icon, title, items }) => (
          <div key={title} style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(var(--a),0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={17} color="var(--accent-soft)" /></span>
              <b style={{ color: '#f1f5f9' }}>{title}</b>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {items.map((i) => <span key={i} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(var(--a),0.1)', border: '1px solid rgba(var(--a),0.2)', color: '#cbd5e1' }}>{i}</span>)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16 }}>
        {HIGHLIGHTS.map(({ icon: Icon, t, d }) => (
          <div key={t} style={card}>
            <Icon size={20} color="#06b6d4" />
            <div style={{ color: '#f1f5f9', fontWeight: 600, margin: '10px 0 4px' }}>{t}</div>
            <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.55 }}>{d}</p>
          </div>
        ))}
      </div>

      <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Found a bug or have an idea?</div>
          <div style={{ color: '#64748b', fontSize: 13 }}>Open an issue or pull request on GitHub — contributions are welcome.</div>
        </div>
        <a href={`${LINKS.repo}/issues`} target="_blank" rel="noreferrer" style={btn(true)}>Open an issue</a>
      </div>
      <p style={{ textAlign: 'center', fontSize: 11, color: '#475569' }}>StockVision · MIT License · Quotes are live when the data provider is available and always labelled; price history is simulated. Educational project, not financial advice.</p>
    </Page>
  )
}

function Avatar() {
  const [failed, setFailed] = useState(false)
  return (
    <div style={{ position: 'relative', width: 96, height: 96, flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: 'conic-gradient(from 140deg, #6366f1, #06b6d4, #8b5cf6, #6366f1)', filter: 'blur(0.3px)', boxShadow: '0 12px 40px rgba(var(--a),0.45)' }} />
      <div style={{ position: 'absolute', inset: -1, borderRadius: '50%', background: '#0b1020' }} />
      {failed ? (
        <div style={{ position: 'absolute', inset: 2, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent-2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontSize: 32, fontWeight: 700, color: '#fff' }}>SN</div>
      ) : (
        <img src={AVATAR} alt="Sugata Nayak" width={96} height={96} onError={() => setFailed(true)} referrerPolicy="no-referrer"
          style={{ position: 'absolute', inset: 2, width: 92, height: 92, borderRadius: '50%', objectFit: 'cover' }} />
      )}
    </div>
  )
}

function btn(primary) {
  return {
    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 10, textDecoration: 'none',
    fontFamily: 'DM Sans', fontWeight: 600, fontSize: 13, color: '#fff',
    background: primary ? 'linear-gradient(135deg,var(--accent),var(--accent-2))' : 'rgba(var(--a),0.12)',
    border: primary ? 'none' : '1px solid rgba(var(--a),0.3)',
  }
}
