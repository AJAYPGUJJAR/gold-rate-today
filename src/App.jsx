import React, { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'https://karatwise.in/api/city-gold-rate/bangalore'
const money = (value) => `₹${new Intl.NumberFormat('en-IN').format(value)}`
const compactMoney = (value) => `₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`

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

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRates = async () => {
    setLoading(true); setError('')
    try { const response = await fetch(API_URL); if (!response.ok) throw new Error(); setData(await response.json()) }
    catch { setError('Rates could not be refreshed right now.') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadRates() }, [])
  if (loading && !data) return <main className="app-shell loading-screen"><div className="loader" /><p>Fetching today&apos;s rates</p></main>
  if (error && !data) return <main className="app-shell status-screen"><span className="eyebrow">Gold Rate Today</span><h1>Something went quiet.</h1><p>{error}</p><button className="refresh-button" onClick={loadRates}>Try again</button></main>

  const { changePercent, history, monthlySummary } = data
  const lastUpdated = new Date(data.scraped_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  return <main className="app-shell">
    <nav className="top-nav"><a className="brand" href="/">Gold<span>.</span></a><div className="nav-meta"><span className="live-dot" /> Live from {data.source}</div><button className="refresh-button" onClick={loadRates} disabled={loading}>{loading ? 'Updating...' : 'Refresh rates ↻'}</button></nav>
    <section className="hero-section"><div><p className="eyebrow">Bangalore · {data.updated}</p><h3>Hi Shamanthakamani J S</h3><h1>Know your gold.<br /><em>Make your move.</em></h1><p className="hero-copy">A clear view of the market, updated for the way you buy, save, and plan.</p></div><div className="hero-orb" aria-hidden="true"><span>₹</span></div></section>
    {error && <div className="inline-alert">{error} Showing the last successful update.</div>}
    <section className="rate-grid" aria-label="Today&apos;s rates"><RateCard title="22 Karat" label="Everyday gold" rate={data.gold22k} accent="gold" /><RateCard title="24 Karat" label="Purest gold" rate={data.gold24k} accent="sun" /><RateCard title="18 Karat" label="Fine jewellery" rate={data.gold18k} accent="rose" /><RateCard title="Silver" label="1 kilogram" rate={data.silver1kg} accent="silver" unit="per kg" /></section>
    <section className="insights-grid"><article className="trend-panel"><div className="section-heading"><div><p className="eyebrow">Market pulse</p><h2>Small moves.<br /><strong>Useful signals.</strong></h2></div><span className="trend-badge">{changePercent.days30 > 0 ? '↗' : '↘'} 30 days</span></div><div className="metric-row"><div><span>Yesterday</span><strong className={changePercent.yesterday < 0 ? 'down' : 'up'}>{changePercent.yesterday > 0 ? '+' : ''}{changePercent.yesterday}%</strong></div><div><span>7 days</span><strong className="up">+{changePercent.days7}%</strong></div><div><span>30 days</span><strong className="up">+{changePercent.days30}%</strong></div></div><HistoryChart history={history} /><div className="chart-caption"><span>22K gold · last 10 days</span><strong>{compactMoney(history[history.length - 1].gold22k)}</strong></div></article>
      <article className="monthly-panel"><div className="section-heading"><div><p className="eyebrow">A longer look</p><h2>Monthly<br /><strong>perspective.</strong></h2></div><span className="sparkle">✦</span></div><div className="month-list">{monthlySummary.slice().reverse().map((month) => <div className="month-row" key={month.month}><div><strong>{month.month}</strong><span>High {money(month.highest.gold22k)} · Low {money(month.lowest.gold22k)}</span></div><b className="up">+{month.changePercent}%</b></div>)}</div></article></section>
    <footer><span>Prices in Indian Rupees</span><span>Updated {lastUpdated} · Source: {data.source}</span></footer>
  </main>
}

