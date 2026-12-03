import { motion } from 'framer-motion'
import { Menu, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', hash: '' },
  { to: '/#how-it-works', label: 'How it works', hash: '#how-it-works' },
  { to: '/#about', label: 'About', hash: '#about' },
]

function Brand() {
  return <Link className="brand" to="/" aria-label="MindGauge AI home">
    <img src={`${import.meta.env.BASE_URL}mindgauge.svg`} width="37" height="37" alt="" />
    <span>MindGauge AI</span>
  </Link>
}

export function Header() {
  const { pathname, hash, key } = useLocation()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const menuOpen = openAt === key
  const navigation = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (menuOpen) navigation.current?.querySelector('a')?.focus()
  }, [menuOpen])

  return <header className="site-header no-print">
    <div className="container nav-inner">
      <Brand />
      <nav ref={navigation} id="site-navigation" className={`site-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpenAt(null)
            menuButton.current?.focus()
          }
        }}>
        {links.map((link) => {
          const current = pathname === '/' && hash === link.hash
          return <Link key={link.to} to={link.to} aria-current={current ? (hash ? 'location' : 'page') : undefined} onClick={() => setOpenAt(null)}>
            {link.label}
            {current && <motion.span layoutId="nav-active" className="nav-underline" transition={{ duration: 0.2 }} />}
          </Link>
        })}
      </nav>
      <div className="nav-actions">
        <Link to="/#assessment" className="button button-accent nav-cta" onClick={() => setOpenAt(null)}>Start assessment</Link>
        <button ref={menuButton} type="button" className="icon-button mobile-menu" aria-controls="site-navigation" aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setOpenAt(menuOpen ? null : key)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </div>
  </header>
}

export function Footer() {
  return <footer className="site-footer no-print">
    <div className="container">
      <div className="footer-top">
        <div><Brand /><p>Understand your patterns. Improve your balance.</p></div>
        <nav aria-label="Footer navigation">
          {links.map((link) => <Link to={link.to} key={link.to}>{link.label}</Link>)}
          <Link to="/#privacy">Privacy</Link>
        </nav>
      </div>
      <div className="footer-bottom" id="privacy" tabIndex={-1}>
        <p><ShieldCheck size={17} aria-hidden="true" /> Files are sent to the assessment service only with your consent. The site keeps files and results in memory for the current visit.</p>
        <p>For wellness awareness and education. Results do not replace professional healthcare advice.</p>
        <small>MindGauge AI · University capstone project</small>
      </div>
    </div>
  </footer>
}
