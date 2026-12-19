import { motion } from 'framer-motion'
import { Github, ExternalLink, Code2, Server, Database, ShieldCheck, Sparkles, Layers } from 'lucide-react'
import { Page, card } from '../components/ui'

const LINKS = {
  github: 'https://github.com/TECH-SUGATA',
  repo: 'https://github.com/TECH-SUGATA/live-stock-market-dashboard',
  demo: 'https://live-stock-market-dashboard-app.vercel.app/',
}

const STACK = [
  { icon: Code2, title: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts'] },
  { icon: Server, title: 'Backend', items: ['Python', 'Flask REST API', 'JWT auth (httpOnly cookie)', 'bcrypt'] },
  { icon: Database, title: 'Data', items: ['SQLAlchemy ORM', 'SQLite', 'Finnhub & CoinGecko ready'] },
  { icon: Layers, title: 'Deploy', items: ['Vercel (frontend)', 'Render (API)'] },
]

const HIGHLIGHTS = [
  { icon: ShieldCheck, t: 'Secure by design', d: 'Cookie-based JWT with CSRF protection and hashed passwords — no tokens in localStorage.' },
  { icon: Sparkles, t: 'Insight tools', d: 'Search, side-by-side comparison, screener, heatmap and price alerts in one terminal.' },
  { icon: Layers, t: 'Decoupled architecture', d: 'Independently deployable React SPA and Flask API over a clean REST contract.' },
]

export default function Developer() {
  return (
    <Page title="Developer" subtitle="The person and the stack behind StockVision.">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        style={{ ...card, position: 'relative', overflow: 'hidden', padding: 32, borderColor: 'rgba(99,102,241,0.35)', background: 'linear-gradient(135deg, rgba(99,102,241,0.16), rgba(6,182,212,0.07) 60%, rgba(15,20,40,0.85))' }}>
        <div style={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.35), transparent 70%)' }} />
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap', position: 'relative' }}>
          <div style={{ width: 88, height: 88, borderRadius: 24, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontSize: 32, fontWeight: 700, color: '#fff', boxShadow: '0 12px 40px rgba(99,102,241,0.45)' }}>SN</div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 28, fontWeight: 700, color: '#f1f5f9' }}>Sugata Nayak</div>
            <div style={{ color: '#a5b4fc', fontSize: 14, marginTop: 2 }}>Full-Stack Software Engineer · FinTech &amp; AI Systems</div>
            <p style={{ color: '#94a3b8', fontSize: 13.5, marginTop: 10, maxWidth: 560, lineHeight: 1.6 }}>
              Builds data-intensive web products at the intersection of finance and modern web technology — from API design and authentication to polished, responsive interfaces.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={LINKS.github} target="_blank" rel="noreferrer" style={btn(true)}><Github size={16} /> GitHub</a>
            <a href={LINKS.repo} target="_blank" rel="noreferrer" style={btn(false)}><ExternalLink size={16} /> Source code</a>
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {STACK.map(({ icon: Icon, title, items }) => (
          <div key={title} style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={17} color="#818cf8" /></span>
              <b style={{ color: '#f1f5f9' }}>{title}</b>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {items.map((i) => <span key={i} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 999, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#cbd5e1' }}>{i}</span>)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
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
      <p style={{ textAlign: 'center', fontSize: 11, color: '#475569' }}>StockVision v2.0 · MIT License · Market data shown in this build is simulated for demonstration.</p>
    </Page>
  )
}

function btn(primary) {
  return {
    display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 10, textDecoration: 'none',
    fontFamily: 'DM Sans', fontWeight: 600, fontSize: 13, color: '#fff',
    background: primary ? 'linear-gradient(135deg,#6366f1,#06b6d4)' : 'rgba(99,102,241,0.12)',
    border: primary ? 'none' : '1px solid rgba(99,102,241,0.3)',
  }
}
