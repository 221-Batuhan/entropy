import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { generateRandomPassword } from './utils/passwordGenerator'
import { passphraseEntropy, randomPasswordEntropy } from './utils/entropy'
import { estimateSeconds, formatDuration } from './utils/crackTime'
import { generatePassphrase, WORDLIST } from './utils/wordlist'

gsap.registerPlugin(ScrollTrigger)

const SET_OPTIONS = [
  { id: 'uppercase', label: 'Uppercase', detail: 'A–Z' },
  { id: 'lowercase', label: 'Lowercase', detail: 'a–z' },
  { id: 'numbers', label: 'Numbers', detail: '0–9' },
  { id: 'symbols', label: 'Symbols', detail: '!@#$' },
]

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  )
}

function Toggle({ checked, onChange, label, detail }) {
  return (
    <label className="toggle-row">
      <span>
        <strong>{label}</strong>
        {detail && <small>{detail}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="switch" aria-hidden="true"><span /></span>
    </label>
  )
}

function strengthFor(entropy) {
  if (entropy < 50) return { label: 'Vulnerable', level: 1 }
  if (entropy < 80) return { label: 'Moderate', level: 2 }
  if (entropy < 128) return { label: 'Strong', level: 3 }
  return { label: 'Very Strong', level: 4 }
}

function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('entropy-theme')
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [mode, setMode] = useState('password')
  const [length, setLength] = useState(20)
  const [wordCount, setWordCount] = useState(5)
  const [separator, setSeparator] = useState('-')
  const [capitalize, setCapitalize] = useState(true)
  const [includeNumber, setIncludeNumber] = useState(false)
  const [selectedSets, setSelectedSets] = useState(['uppercase', 'lowercase', 'numbers', 'symbols'])
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false)
  const [guarantee, setGuarantee] = useState(true)
  const [generated, setGenerated] = useState('')
  const [history, setHistory] = useState([])
  const [historyOpen, setHistoryOpen] = useState(true)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const generatorRef = useRef(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('entropy-theme', theme)
  }, [theme])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    const context = gsap.context(() => {
      gsap.from('.hero-kicker, .hero h1, .hero-description', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
      })
      gsap.from('.generator-card', {
        y: 32,
        opacity: 0,
        duration: 0.9,
        delay: 0.25,
        ease: 'power3.out',
      })
      gsap.utils.toArray('.reveal').forEach((element) => {
        gsap.from(element, {
          y: 30,
          opacity: 0,
          duration: 0.75,
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        })
      })
    })

    return () => {
      context.revert()
      lenis.destroy()
      gsap.ticker.remove((time) => lenis.raf(time * 1000))
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
    }
  }, [])

  const regenerate = () => {
    try {
      let next
      if (mode === 'password') {
        next = generateRandomPassword({
          length,
          selectedSets,
          excludeAmbiguous,
          guarantee,
        })
      } else {
        next = generatePassphrase({ wordCount, separator, capitalize, includeNumber })
      }
      setGenerated(next)
      setHistory((items) => [{ value: next, timestamp: new Date() }, ...items].slice(0, 10))
      setCopyError('')
    } catch (error) {
      setCopyError(error.message)
    }
  }

  useEffect(() => {
    regenerate()
    // Regenerate only when generation settings change.
  }, [mode, length, wordCount, separator, capitalize, includeNumber, selectedSets, excludeAmbiguous, guarantee])

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable ||
        target.closest('button, a')
      ) return
      if (event.code === 'Space' || event.key.toLowerCase() === 'r') {
        event.preventDefault()
        regenerate()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mode, length, wordCount, separator, capitalize, includeNumber, selectedSets, excludeAmbiguous, guarantee])

  const entropy = useMemo(() => {
    if (mode === 'password') {
      return randomPasswordEntropy({
        length,
        selectedSets,
        excludeAmbiguous,
        guarantee,
      })
    }
    return passphraseEntropy(wordCount, WORDLIST.length, includeNumber)
  }, [mode, length, selectedSets, excludeAmbiguous, guarantee, wordCount, includeNumber])

  const strength = strengthFor(entropy)
  const offlineSeconds = estimateSeconds(entropy, 1e10)
  const onlineSeconds = estimateSeconds(entropy, 1e4)

  const toggleSet = (id) => {
    setSelectedSets((current) => {
      if (current.includes(id)) {
        if (current.length === 1) return current
        return current.filter((item) => item !== id)
      }
      return [...current, id]
    })
  }

  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setCopyError('')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopyError('Clipboard access was blocked. Select the value and copy it manually.')
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    regenerate()
    window.setTimeout(() => setRefreshing(false), 450)
  }

  return (
    <div className="app-shell">
      <header className="header">
        <a className="wordmark" href="#top" aria-label="ENTRØPY home">
          <BrandMark />
          <span>ENTRØPY.</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#security">Security Brief</a>
          <span className="trust"><i /> 100% CLIENT-SIDE</span>
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
          >
            <span className={theme === 'dark' ? 'is-active' : ''}><Moon size={14} /></span>
            <span className={theme === 'light' ? 'is-active' : ''}><Sun size={14} /></span>
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="hero-kicker">PERSONAL SECURITY SUITE</p>
            <h1>Security begins<br />with randomness.</h1>
            <p className="hero-description">
              Generate cryptographically secure passwords and memorable passphrases.
              No accounts. No tracking. No servers.
            </p>
          </div>

          <div className="generator-card" ref={generatorRef}>
            <div className="mode-switch" role="tablist" aria-label="Generation mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'password'}
                className={mode === 'password' ? 'active' : ''}
                onClick={() => setMode('password')}
              >
                Random Password
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'passphrase'}
                className={mode === 'passphrase' ? 'active' : ''}
                onClick={() => setMode('passphrase')}
              >
                Passphrase
              </button>
            </div>

            <div className="output-panel">
              <div className="output-topline">
                <span>{mode === 'password' ? 'GENERATED PASSWORD' : 'GENERATED PASSPHRASE'}</span>
                <span className="local-status"><i /> LOCAL</span>
              </div>
              <div className="password-output" aria-live="polite">{generated || 'Preparing secure value…'}</div>
              {copyError && <p className="copy-error" role="alert">{copyError}</p>}
              <div className="output-actions">
                <button className="copy-button" type="button" onClick={() => copyText(generated)} disabled={!generated}>
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button className="refresh-button" type="button" aria-label="Generate again" onClick={handleRefresh}>
                  <RefreshCw className={refreshing ? 'rotating' : ''} size={18} />
                </button>
              </div>
            </div>

            <div className="controls-grid">
              {mode === 'password' ? (
                <div className="controls-column">
                  <div className="control-heading">
                    <label htmlFor="password-length">Password length</label>
                    <input
                      id="password-length-number"
                      className="length-number"
                      type="number"
                      min="8"
                      max="64"
                      value={length}
                      onChange={(event) => setLength(Math.min(64, Math.max(8, Number(event.target.value))))}
                      aria-label="Password length"
                    />
                  </div>
                  <input
                    id="password-length"
                    className="range"
                    type="range"
                    min="8"
                    max="64"
                    value={length}
                    onChange={(event) => setLength(Number(event.target.value))}
                  />
                  <div className="range-limits"><span>8</span><span>64</span></div>

                  <div className="character-controls">
                    {SET_OPTIONS.map((option) => (
                      <Toggle
                        key={option.id}
                        label={option.label}
                        detail={option.detail}
                        checked={selectedSets.includes(option.id)}
                        onChange={() => toggleSet(option.id)}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="controls-column">
                  <div className="control-heading">
                    <label htmlFor="word-count">Word count</label>
                    <span className="length-number static">{wordCount}</span>
                  </div>
                  <input
                    id="word-count"
                    className="range"
                    type="range"
                    min="3"
                    max="10"
                    value={wordCount}
                    onChange={(event) => setWordCount(Number(event.target.value))}
                  />
                  <div className="range-limits"><span>3</span><span>10</span></div>

                  <fieldset className="separator-control">
                    <legend>Separator</legend>
                    <div className="separator-options">
                      {[['-', 'Hyphen'], ['.', 'Period'], ['_', 'Underscore'], [' ', 'Space']].map(([value, label]) => (
                        <button
                          type="button"
                          key={label}
                          className={separator === value ? 'active' : ''}
                          onClick={() => setSeparator(value)}
                        >
                          {value === ' ' ? 'Space' : value}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              <div className="options-column">
                <p className="option-label">OPTIONS</p>
                {mode === 'password' ? (
                  <>
                    <Toggle
                      label="Exclude ambiguous"
                      detail="l, 1, I, o, 0, O"
                      checked={excludeAmbiguous}
                      onChange={(event) => setExcludeAmbiguous(event.target.checked)}
                    />
                    <Toggle
                      label="Guarantee character sets"
                      checked={guarantee}
                      onChange={(event) => setGuarantee(event.target.checked)}
                    />
                  </>
                ) : (
                  <>
                    <Toggle label="Capitalize words" checked={capitalize} onChange={(event) => setCapitalize(event.target.checked)} />
                    <Toggle label="Include random number" checked={includeNumber} onChange={(event) => setIncludeNumber(event.target.checked)} />
                  </>
                )}
              </div>
            </div>

            <div className="strength-panel">
              <div className="strength-summary">
                <span>STRENGTH</span>
                <strong className={`strength-${strength.level}`}>{strength.label}</strong>
              </div>
              <div className="strength-track" aria-label={`${strength.label}, ${Math.round(entropy)} bits of entropy`}>
                {[1, 2, 3, 4].map((segment) => (
                  <i key={segment} className={segment <= strength.level ? `filled level-${strength.level}` : ''} />
                ))}
              </div>
              <div className="entropy-data">
                <span><strong>{Math.round(entropy)}</strong> bits entropy</span>
                <span>Offline ≈ {formatDuration(offlineSeconds)}</span>
                <span>Online ≈ {formatDuration(onlineSeconds)}</span>
              </div>
            </div>
          </div>

          <aside className="history-panel" aria-label="Recent session history">
            <button className="history-heading" type="button" onClick={() => setHistoryOpen((open) => !open)} aria-expanded={historyOpen}>
              <span><i /> Recent Session History</span>
              <ChevronDown className={historyOpen ? 'open' : ''} size={16} />
            </button>
            {historyOpen && (
              <div className="history-list">
                {history.length === 0 ? (
                  <p className="history-empty">Generated values appear here for this tab only.</p>
                ) : (
                  <>
                    {history.map((item, index) => (
                      <div className="history-item" key={`${item.timestamp.getTime()}-${index}`}>
                        <code>{item.value}</code>
                        <time>{item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                        <button type="button" aria-label="Copy history value" onClick={() => copyText(item.value)}><Copy size={14} /></button>
                      </div>
                    ))}
                    <button className="clear-vault" type="button" onClick={() => setHistory([])}>
                      <Trash2 size={14} /> Clear Vault
                    </button>
                  </>
                )}
              </div>
            )}
          </aside>
        </section>

        <section className="security-section" id="security">
          <div className="section-heading reveal">
            <p>THE EXPERTISE BEHIND THE INTERFACE</p>
            <h2>Why strength matters.</h2>
            <span>Digital security is only as strong as the credentials protecting it.</span>
          </div>

          <div className="threat-grid">
            {[
              ['01', 'Credential stuffing', 'Attackers reuse leaked credentials across other websites. A unique password limits the damage of one breach.'],
              ['02', 'Brute-force attacks', 'Attackers test combinations at enormous speeds. Length and unbiased randomness increase the cost dramatically.'],
              ['03', 'Password reuse', 'Reusing one password connects otherwise separate accounts, turning a single compromise into a chain reaction.'],
            ].map(([number, title, text]) => (
              <article className="threat-card reveal" key={number}>
                <span className="threat-number">{number}</span>
                <div className="threat-line" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <div className="comparison reveal">
            <div className="comparison-heading">
              <div>
                <p>ILLUSTRATIVE COMPARISON</p>
                <h3>Strength is exponential.</h3>
              </div>
              <ShieldCheck size={28} />
            </div>
            <div className="comparison-table" role="table" aria-label="Password strength comparison">
              <div className="table-row table-head" role="row">
                <span>STYLE</span><span>ASSUMPTION</span><span>OFFLINE ESTIMATE*</span><span>OBSERVATION</span>
              </div>
              {[
                ['Word + year', 'Human-created; real entropy is variable', 'Not reliably measurable', 'Dictionary patterns and reuse are likely'],
                ['12-character mixed', 'Pool of 94 symbols, illustrative only', '≈ 19 years', 'Short for modern high-speed offline attacks'],
                ['20-character random', 'Random generation, 94-symbol pool', '≈ 4 × 10²⁸ years', 'Strong under the stated assumptions'],
                ['5-word passphrase', '7776-word Diceware list', '≈ 37 million years', 'Memorable and strong when words are random'],
              ].map((row) => (
                <div className="table-row" role="row" key={row[0]}>
                  {row.map((cell) => <span key={cell}>{cell}</span>)}
                </div>
              ))}
            </div>
            <p className="table-note">*Illustrative estimates assume 10¹⁰ guesses/second and average half-space search. Human-created entropy is often much lower than character-pool formulas suggest.</p>
          </div>

          <div className="practices reveal">
            <div>
              <p>THE PRIVATE STANDARD</p>
              <h3>Security beyond passwords.</h3>
            </div>
            <ul>
              {[
                'Use a dedicated password manager.',
                'Never reuse passwords across important accounts.',
                'Enable app-based or hardware security key 2FA.',
                'Prefer phishing-resistant authentication where supported.',
                'Avoid relying exclusively on SMS-based authentication.',
                'Check exposed credentials through trusted breach services.',
                'Keep devices and browsers updated.',
              ].map((item) => (
                <li key={item}><Check size={15} /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          <a className="wordmark" href="#top"><BrandMark /><span>ENTRØPY.</span></a>
          <p>Your security. Your control.</p>
        </div>
        <p className="privacy">
          Zero tracking. Zero password storage. Generated locally in your browser using the Web Crypto API.
        </p>
        <div className="footer-meta">
          <div><span>CRYPTOGRAPHICALLY SECURE</span><span>CLIENT-SIDE ONLY</span><span>PRIVACY FIRST</span></div>
          <small>© {new Date().getFullYear()} ENTRØPY.</small>
        </div>
      </footer>

      {copied && <div className="toast" role="status"><Check size={15} /> Copied to clipboard</div>}
    </div>
  )
}

export default App
