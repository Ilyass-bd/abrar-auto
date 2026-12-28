import { useEffect, useState } from 'react'
import config from '../site.config.json'
import { matching, whatsappUrl } from '../shared/rules.js'
import { money, strings } from './i18n.js'
import Booking from './Booking.jsx'
import Owner from './Owner.jsx'
import MadeBy from './MadeBy.jsx'

const languages = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] }
const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private browsing */ } }
const firstLang = () => [read('auto-lang'), ...navigator.languages].map((c) => c?.slice(0, 2)).find((c) => strings[c]) ?? 'fr'
const firstDark = () => read('auto-theme') !== 'light'
const jump = (id) => document.getElementById(id).scrollIntoView()

export default function App() {
  const [lang, setLang] = useState(firstLang)
  const [dark, setDark] = useState(firstDark)
  const [hash, setHash] = useState(location.hash)
  const [choice, setChoice] = useState({ body: '', fuel: '' })
  const [shownId, setShownId] = useState(config.cars[0].id)
  const [car, setCar] = useState('')
  const t = strings[lang]
  const list = matching(config.cars, choice)
  const current = config.cars.find((c) => c.id === shownId)
  const km = (n) => new Intl.NumberFormat('fr-FR').format(n)

  useEffect(() => {
    const follow = () => setHash(location.hash)
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = `${config.name}, ${config.tagline[lang]}`
  }, [lang])
  useEffect(() => {
    const colors = dark ? config.darkColors : config.colors
    for (const [key, value] of Object.entries(colors)) document.documentElement.style.setProperty(`--${key}`, value)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = colors.bg
  }, [dark])

  const tools = (
    <div className="tools">
      <div role="group" aria-label={t.language} className="languages">
        {Object.entries(languages).map(([code, [label, full]]) => <button key={code} lang={code} aria-label={full} aria-pressed={lang === code} onClick={() => { setLang(code); write('auto-lang', code) }}>{label}</button>)}
      </div>
      <button className="theme" aria-label={t.darkMode} aria-pressed={dark} onClick={() => { setDark(!dark); write('auto-theme', dark ? 'light' : 'dark') }}>{dark ? '☀' : '☾'}</button>
    </div>
  )

  if (hash === '#/owner') return <Owner t={t} lang={lang} tools={tools} />

  const [first, ...rest] = config.name.split(' ')
  const show = (id) => { setShownId(id); jump('showroom') }

  return (
    <>
      <a className="skip" href="#stock" onClick={(e) => { e.preventDefault(); jump('stock'); document.getElementById('stock').focus() }}>{t.skip}</a>
      <header className="top wrap">
        <span className="brand"><img src="/logo.svg" alt="" width="32" height="32" /><bdi><b>{first}</b> {rest.join(' ')}</bdi></span>
        {tools}
      </header>

      <main>
        <section className="wrap" id="showroom">
          <h1>{t.title} <strong>{t.titleBold}</strong></h1>
          <div className="showroom">
            <div className="stage">
              <img src={current.photo} alt={current.name[lang]} width="1000" height="667" fetchPriority="high" />
              <span className={`badge ${current.badge}`}>{t.badges[current.badge]}</span>
            </div>
            <div className="details" aria-live="polite">
              <h2><bdi>{current.name[lang]}</bdi></h2>
              <dl className="specs">
                {[[t.metaYear, current.year], [t.km, km(current.km)], [t.fuel, config.fuels[current.fuel][lang]], [t.gear, config.gearboxes[current.gearbox][lang]]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}
              </dl>
              <p className="price"><bdi>{money(current.price, lang)}</bdi>{current.was && <s><bdi>{money(current.was, lang)}</bdi></s>}</p>
              <div className="actions">
                <button className="button" onClick={() => { setCar(current.id); jump('book'); document.querySelector('#book input[name="name"]')?.focus({ preventScroll: true }) }}>{t.book}</button>
                <a className="button line" href={whatsappUrl(config.whatsappNumber, t.askText.replace('{s}', config.name).replace('{b}', current.name[lang]).replace('{y}', current.year).replace('{p}', money(current.price, lang)))} target="_blank" rel="noreferrer">{t.ask}</a>
              </div>
            </div>
          </div>
          <div className="thumbs" role="group" aria-label={t.thumbs}>
            {config.cars.map((c) => <button key={c.id} aria-pressed={c.id === shownId} aria-label={c.name[lang]} onClick={() => setShownId(c.id)}><img src={c.photo.replace('/photos/', '/photos/small/')} alt="" width="92" height="69" /></button>)}
          </div>
        </section>

        <section className="wrap" id="stock" tabIndex={-1} aria-labelledby="stock-title">
          <h2 id="stock-title">{t.stock}</h2>
          {[['body', config.bodies, t.allBodies], ['fuel', config.fuels, t.allFuels]].map(([key, options, every]) => (
            <div key={key} className="chips" role="group" aria-label={key === 'fuel' ? t.fuel : t.car}>
              {['', ...Object.keys(options)].map((v) => <button key={v} aria-pressed={choice[key] === v} onClick={() => setChoice({ ...choice, [key]: v })}>{v ? options[v][lang] : every}</button>)}
            </div>
          ))}
          <p className="count" role="status">{t.found.replace('{n}', list.length)}</p>
          {!list.length && <p>{t.none} <button className="link" onClick={() => setChoice({ body: '', fuel: '' })}>{t.reset}</button></p>}
          <ul className="grid">
            {list.map((c) => (
              <li key={c.id} className="card">
                <button className="pick" onClick={() => show(c.id)}>
                  <span className="photo"><img src={c.photo} alt="" width="900" height="600" loading="lazy" /><span className={`badge ${c.badge}`}>{t.badges[c.badge]}</span></span>
                  <span className="body">
                    <h3><bdi>{c.name[lang]}</bdi></h3>
                    <p><bdi>{c.year}</bdi>, <bdi>{km(c.km)} {t.km}</bdi>, {config.fuels[c.fuel][lang]}</p>
                    <strong><bdi>{money(c.price, lang)}</bdi></strong>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <Booking t={t} lang={lang} car={car} setCar={setCar} />

        <section className="wrap find">
          <h2>{t.find}</h2>
          <p>{config.address[lang]}</p>
          <p>{t.open.replace('{a}', config.hours.open).replace('{b}', config.hours.close)}</p>
          <div className="actions">
            <a className="button" href={`tel:${config.phone.replaceAll(' ', '')}`}>{t.call} <bdi dir="ltr">{config.phone}</bdi></a>
            <a className="button line" href={whatsappUrl(config.whatsappNumber, t.hello.replace('{s}', config.name))} target="_blank" rel="noreferrer">{t.ask}</a>
          </div>
        </section>
      </main>
      <footer className="wrap"><p>{t.sample}</p><a href="#/owner">{t.owner}</a><MadeBy lang={lang} /></footer>

    </>
  )
}
