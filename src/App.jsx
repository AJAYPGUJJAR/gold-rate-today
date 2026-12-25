import React, { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'https://karatwise.in/api/city-gold-rate/bangalore'
const money = (value) => `₹${new Intl.NumberFormat('en-IN').format(value)}`
const compactMoney = (value) => `₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`
const pages = [
  { id: 'gold', label: 'Gold rates', detail: 'Today’s market prices' },
  { id: 'water', label: 'Water bill', detail: 'Household usage estimate' },
  { id: 'electricity', label: 'Electricity bill', detail: 'Power usage estimate' },
]

function PageIcon({ page, size = 20 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (page === 'water') return <svg {...common}><path d="M12 3.2S5.8 10 5.8 14.6a6.2 6.2 0 0 0 12.4 0C18.2 10 12 3.2 12 3.2Z" /><path d="M9.2 15.2a3 3 0 0 0 2.8 2" /></svg>
  if (page === 'electricity') return <svg {...common}><path d="m13.5 2.8-8 11h6.1l-.9 7.4 7.8-11h-6.1l1.1-7.4Z" /></svg>
  return <svg {...common}><circle cx="12" cy="12" r="8.4" /><path d="M14.8 8.4c-.6-.7-1.5-1-2.7-1-1.5 0-2.5.8-2.5 1.9 0 2.9 5.5 1.1 5.5 4.2 0 1.2-1.2 2.1-2.9 2.1-1.2 0-2.2-.4-3-1.2M12 5.5v13" /></svg>
}

function Change({ value }) {
  const positive = value > 0
  return <span className={`change ${positive ? 'positive' : value < 0 ? 'negative' : ''}`}>{positive ? '+' : ''}{value === 0 ? 'Stable' : money(value)}</span>
}

function RateCard({ title, label, rate, accent, unit = 'per 10g' }) {
  return <article className={`rate-card ${accent}`}>
    <div className="card-topline"><span className="purity-dot" />{label}</div>
    <h2>{title}</h2><div className="rate-value">{money(rate.price)}</div>
    <div className="rate-footer"><span>{unit}</span><Change value={rate.changeVsYesterday} /></div>
  </article>
}

function HistoryChart({ history }) {
  const max = Math.max(...history.map((item) => item.gold22k))
  const min = Math.min(...history.map((item) => item.gold22k))
  const range = max - min || 1
  return <div className="history-chart" aria-label="Gold 22 karat price history">
    <div className="chart-gridlines"><span /><span /><span /><span /></div>
    <div className="bars">{history.map((item) => <div className="bar-column" key={item.date}>
      <div className="bar" style={{ height: `${18 + ((item.gold22k - min) / range) * 72}%` }} title={`${item.date}: ${money(item.gold22k)}`} /><span>{item.date.split(' ')[0]}</span>
    </div>)}</div>
  </div>
}

function GoldDashboard({ data, loading, error, onRefresh }) {
  if (loading && !data) return <section className="app-content loading-screen"><div className="loader" /><p>Fetching today&apos;s rates</p></section>
  if (error && !data) return <section className="app-content status-screen"><span className="eyebrow">Gold Rate Today</span><h1>Something went quiet.</h1><p>{error}</p><button className="refresh-button status-refresh" onClick={onRefresh}>Try again</button></section>

  const { changePercent, history, monthlySummary } = data
  const lastUpdated = new Date(data.scraped_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  return <section className="app-content">
    <section className="hero-section"><div><p className="eyebrow">Bangalore · {data.updated}</p><h3>Hi Shamanthakamani J S</h3><h1>Know your gold.<br /><em>Make your move.</em></h1><p className="hero-copy">A clear view of the market, updated for the way you buy, save, and plan.</p></div><div className="hero-orb" aria-hidden="true"><span>₹</span></div></section>
    {error && <div className="inline-alert">{error} Showing the last successful update.</div>}
    <section className="rate-grid" aria-label="Today&apos;s rates"><RateCard title="22 Karat" label="Everyday gold" rate={data.gold22k} accent="gold" /><RateCard title="24 Karat" label="Purest gold" rate={data.gold24k} accent="sun" /><RateCard title="18 Karat" label="Fine jewellery" rate={data.gold18k} accent="rose" /><RateCard title="Silver" label="1 kilogram" rate={data.silver1kg} accent="silver" unit="per kg" /></section>
    <section className="insights-grid"><article className="trend-panel"><div className="section-heading"><div><p className="eyebrow">Market pulse</p><h2>Small moves.<br /><strong>Useful signals.</strong></h2></div><span className="trend-badge">{changePercent.days30 > 0 ? '↗' : '↘'} 30 days</span></div><div className="metric-row"><div><span>Yesterday</span><strong className={changePercent.yesterday < 0 ? 'down' : 'up'}>{changePercent.yesterday > 0 ? '+' : ''}{changePercent.yesterday}%</strong></div><div><span>7 days</span><strong className="up">+{changePercent.days7}%</strong></div><div><span>30 days</span><strong className="up">+{changePercent.days30}%</strong></div></div><HistoryChart history={history} /><div className="chart-caption"><span>22K gold · last 10 days</span><strong>{compactMoney(history[history.length - 1].gold22k)}</strong></div></article>
      <article className="monthly-panel"><div className="section-heading"><div><p className="eyebrow">A longer look</p><h2>Monthly<br /><strong>perspective.</strong></h2></div><span className="sparkle">✦</span></div><div className="month-list">{monthlySummary.slice().reverse().map((month) => <div className="month-row" key={month.month}><div><strong>{month.month}</strong><span>High {money(month.highest.gold22k)} · Low {money(month.lowest.gold22k)}</span></div><b className="up">+{month.changePercent}%</b></div>)}</div></article></section>
    <footer className="gold-footer"><span>Prices in Indian Rupees</span><span>Updated {lastUpdated} · Source: {data.source}</span></footer>
  </section>
}

function WaterDashboard() {
  const [usage, setUsage] = useState(0)
  const estimate = Math.round(0 + 0)
  const target = 20
  const progress = Math.min((usage / target) * 100, 100)

  return <section className="utility-page water-theme">
    <div className="utility-heading"><div><p className="eyebrow">A more mindful home</p><h1>Every drop,<br /><em>well accounted for.</em></h1><p>Keep an eye on your household water use and get a simple monthly estimate.</p></div><div className="utility-art water-art" aria-hidden="true"><PageIcon page="water" size={62} /><span className="art-ring ring-one" /><span className="art-ring ring-two" /></div></div>
    <div className="utility-grid"><article className="bill-card water-bill-card"><div className="bill-card-top"><span className="utility-icon"><PageIcon page="water" /></span><span className="estimate-pill">MONTHLY ESTIMATE</span></div><p className="bill-label">Estimated water bill</p><div className="bill-amount">{money(estimate)}</div><p className="bill-caption">Based on your current usage estimate</p><div className="bill-divider" /><div className="bill-breakdown"><span>Usage charge <b>{money(usage * 0)}</b></span><span>Service charge <b>₹0</b></span></div></article>
      <article className="usage-card"><div className="card-heading"><div><p className="eyebrow">Your monthly usage</p><h2>Make every litre count.</h2></div><span className="usage-stat water-stat">{usage}<small>kL</small></span></div><label className="usage-label" htmlFor="water-usage">Estimated household use <span>kilolitres / month</span></label><div className="input-row"><input id="water-usage" type="number" min="0" max="999" step="1" value={usage} onChange={(event) => setUsage(Math.max(0, Number(event.target.value) || 0))} /><span>kL / month</span></div><div className="usage-meter" role="progressbar" aria-label="Water use compared to monthly target" aria-valuemin="0" aria-valuemax={target} aria-valuenow={Math.min(usage, target)}><span style={{ width: `${progress}%` }} /></div><div className="meter-caption"><span>0 kL</span><span>Typical target · {target} kL</span></div><div className="tip-card"><span className="tip-spark">✦</span><p><strong>A little goes a long way.</strong><br />Fixing a dripping tap can save water every day.</p></div></article></div>
    <p className="estimate-note">Illustrative estimate only. Rates vary by location and water provider; check your latest bill for exact charges.</p>
  </section>
}

function ElectricityDashboard() {
  const [usage, setUsage] = useState(0)
  const energyCharge = Math.round(Math.min(usage, 100) * 4.5 + Math.max(Math.min(usage - 100, 100), 0) * 6.5 + Math.max(usage - 200, 0) * 8.5)
  const estimate = energyCharge + 0
  const target = 200
  const progress = Math.min((usage / target) * 100, 100)

  return <section className="utility-page power-theme">
    <div className="utility-heading"><div><p className="eyebrow">Power for what matters</p><h1>Bright ideas.<br /><em>Clearer bills.</em></h1><p>Track your home&apos;s electricity use and see an at-a-glance monthly estimate.</p></div><div className="utility-art power-art" aria-hidden="true"><PageIcon page="electricity" size={62} /><span className="art-ring ring-one" /><span className="art-ring ring-two" /></div></div>
    <div className="utility-grid"><article className="bill-card power-bill-card"><div className="bill-card-top"><span className="utility-icon"><PageIcon page="electricity" /></span><span className="estimate-pill">MONTHLY ESTIMATE</span></div><p className="bill-label">Estimated electricity bill</p><div className="bill-amount">{money(estimate)}</div><p className="bill-caption">Based on your current usage estimate</p><div className="bill-divider" /><div className="bill-breakdown"><span>Energy charge <b>{money(energyCharge)}</b></span><span>Fixed charge <b>₹0</b></span></div></article>
      <article className="usage-card"><div className="card-heading"><div><p className="eyebrow">Your monthly usage</p><h2>Use power thoughtfully.</h2></div><span className="usage-stat power-stat">{usage}<small>kWh</small></span></div><label className="usage-label" htmlFor="power-usage">Estimated household use <span>kilowatt-hours / month</span></label><div className="input-row"><input id="power-usage" type="number" min="0" max="9999" step="10" value={usage} onChange={(event) => setUsage(Math.max(0, Number(event.target.value) || 0))} /><span>kWh / month</span></div><div className="usage-meter" role="progressbar" aria-label="Electricity use compared to monthly target" aria-valuemin="0" aria-valuemax={target} aria-valuenow={Math.min(usage, target)}><span style={{ width: `${progress}%` }} /></div><div className="meter-caption"><span>0 kWh</span><span>Typical target · {target} kWh</span></div><div className="tip-card"><span className="tip-spark">✦</span><p><strong>Small changes add up.</strong><br />Switching off idle appliances helps trim daily use.</p></div></article></div>
    <p className="estimate-note">Illustrative estimate using sample tiered rates, not a utility quote. Actual tariffs, taxes, and fees depend on your provider.</p>
  </section>
}

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('gold')
  const [menuOpen, setMenuOpen] = useState(false)

  const loadRates = async () => {
    setLoading(true); setError('')
    try { const response = await fetch(API_URL); if (!response.ok) throw new Error(); setData(await response.json()) }
    catch { setError('Rates could not be refreshed right now.') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadRates() }, [])
  const selectedPage = pages.find((page) => page.id === activePage)
  const navigateToPage = (pageId) => {
    setActivePage(pageId)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  return <main className={`app-shell app-shell-${activePage}`}>
    <header className="top-nav">
      <button className="brand" onClick={() => navigateToPage('gold')} aria-label="Go to gold rates">Daymark<span>.</span></button>
      <div className="nav-current"><span className={`nav-current-dot dot-${activePage}`} /><span>{selectedPage.label}</span></div>
      {activePage === 'gold' && data && <button className="refresh-button nav-refresh" onClick={loadRates} disabled={loading} aria-label="Refresh gold rates">{loading ? 'Updating...' : 'Refresh ↻'}</button>}
      <div className="nav-menu-wrap">
        <button className={`menu-button ${menuOpen ? 'menu-button-open' : ''}`} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="page-menu" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="menu-lines"><i /><i /><i /></span><span className="menu-button-label">Explore</span>
        </button>
        {menuOpen && <>
          <button className="menu-backdrop" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />
          <nav className="page-menu" id="page-menu" aria-label="Choose a page">
            {pages.map((page) => <button key={page.id} className={`page-menu-item ${activePage === page.id ? 'page-menu-item-active' : ''}`} aria-current={activePage === page.id ? 'page' : undefined} onClick={() => navigateToPage(page.id)}>
              <span className={`page-menu-icon icon-${page.id}`}><PageIcon page={page.id} /></span>
              <span className="page-menu-copy"><strong>{page.label}</strong><small>{page.detail}</small></span>
              <span className="page-menu-arrow" aria-hidden="true">↗</span>
            </button>)}
          </nav>
        </>}
      </div>
    </header>
    {activePage === 'gold' && <GoldDashboard data={data} loading={loading} error={error} onRefresh={loadRates} />}
    {activePage === 'water' && <WaterDashboard />}
    {activePage === 'electricity' && <ElectricityDashboard />}
    <div className="app-signoff"><span>One home for your daily numbers.</span><span>DAYMARK · INDIA</span></div>
  </main>
}

