import { useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, GitPullRequest, GraduationCap, BadgeCheck, Award } from 'lucide-react'
import { Page, card } from '../components/ui'

const PHOTO = 'https://avatars.githubusercontent.com/u/223021104?v=4&s=460' // GitHub profile photo; falls back to initials

const HIGHLIGHTS = [
  { icon: GitPullRequest, text: 'GSSoC 2026 Contributor, AI/Agents Track' },
  { icon: GraduationCap, text: 'Google Student Ambassador 2026' },
  { icon: BadgeCheck, text: 'Microsoft Certified: Azure AI Apps and Agents Developer' },
  { icon: Award, text: 'Oracle Certified Foundations Associate' },
]

const SKILLS = ['Python', 'LLM Apps', 'Machine Learning', 'React', 'Node.js', 'FastAPI']

// Keep in step with package.json and backend/requirements.txt.
const BUILT_WITH = [
  'JavaScript', 'React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'React Router', 'Axios',
  'Python', 'Flask', 'SQLAlchemy', 'Turso (libSQL)', 'SQLite', 'JWT', 'bcrypt', 'Gunicorn',
  'Firebase Authentication', 'Firebase Cloud Messaging', 'Finnhub API', 'CoinGecko API', 'Vercel', 'Render',
]

const rise = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
})

const panel = { ...card, padding: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }
const hover = 'transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(var(--a),0.18)]'
const button = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:brightness-110'
const outline = { border: '1px solid rgba(var(--a),0.45)', background: 'rgba(var(--a),0.08)', color: '#e2e8f0' }

function Section({ title, delay, children }) {
  return (
    <motion.section {...rise(delay)}>
      <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">{title}</h2>
      {children}
    </motion.section>
  )
}

function Chips({ items }) {
  return (
    <ul className="flex flex-wrap gap-2.5 list-none">
      {items.map((item) => (
        <li key={item} className="rounded-full px-4 py-2 text-[13px] text-slate-200 transition duration-200 hover:-translate-y-0.5"
          style={{ background: 'rgba(var(--a),0.1)', border: '1px solid rgba(var(--a),0.25)' }}>
          {item}
        </li>
      ))}
    </ul>
  )
}

function Avatar() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="shrink-0 rounded-full p-1 h-44 w-44 md:h-48 md:w-48"
      style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))', boxShadow: '0 16px 44px rgba(var(--a),0.35)' }}>
      {failed ? (
        <div role="img" aria-label="Sugata Nayak" className="h-full w-full rounded-full flex items-center justify-center font-display text-5xl font-bold text-white"
          style={{ background: 'rgb(var(--surface))' }}>SN</div>
      ) : (
        <img src={PHOTO} alt="Sugata Nayak" onError={() => setFailed(true)} referrerPolicy="no-referrer"
          className="h-full w-full rounded-full object-cover" style={{ border: '3px solid rgb(var(--surface))' }} />
      )}
    </div>
  )
}

export default function Developer() {
  return (
    <Page title="Developer" subtitle="The person behind StockVision.">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-7">
        <motion.div {...rise(0)} style={panel} className="flex flex-col md:flex-row items-center gap-7 text-center md:text-left">
          <Avatar />
          <div className="min-w-0">
            <h2 className="font-display text-3xl font-bold text-slate-100">Sugata Nayak</h2>
            <p className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--accent-soft)' }}>AI/ML Engineer · Full Stack Developer</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              I build intelligent, user-friendly apps that solve real problems. I'm a B.Tech CSE (AI) student at the
              Institute of Engineering &amp; Management, Kolkata, working with LLMs, machine learning and full-stack development.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3 justify-center md:justify-start">
              <a href="https://github.com/TECH-SUGATA" target="_blank" rel="noopener noreferrer" className={button}
                style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))', color: '#fff' }}>
                <Github size={17} aria-hidden="true" /> GitHub
              </a>
              <a href="https://linkedin.com/in/sugata-nayak-343099322" target="_blank" rel="noopener noreferrer" className={button} style={outline}>
                <Linkedin size={17} aria-hidden="true" /> LinkedIn
              </a>
              <a href="mailto:sugatanayak65@gmail.com" className={button} style={outline}>
                <Mail size={17} aria-hidden="true" /> Email
              </a>
            </div>
          </div>
        </motion.div>

        <Section title="Highlights" delay={0.1}>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <div key={text} style={panel} className={`flex items-center gap-4 ${hover}`}>
                <span className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center" style={{ background: 'rgba(var(--a),0.14)' }}>
                  <Icon size={21} color="var(--accent-soft)" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-slate-200">{text}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Core skills" delay={0.18}>
          <Chips items={SKILLS} />
        </Section>

        <Section title="About this app" delay={0.26}>
          <div style={panel} className="text-sm leading-relaxed text-slate-300">
            Creator of StockVision, an app that tracks and compares stocks and crypto, with watchlists and price alerts.
          </div>
        </Section>

        <Section title="Used to build this app" delay={0.34}>
          <Chips items={BUILT_WITH} />
        </Section>

        <p className="text-center text-xs text-slate-500 pt-2">Designed and developed by Sugata Nayak</p>
      </div>
    </Page>
  )
}
