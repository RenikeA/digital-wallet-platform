import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getTransactions, logout } from '../api.js'
import TopBar from '../components/TopBar.jsx'

function money(amount) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount)
}

function when(iso) {
  return new Date(iso).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function Activity() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [entries, setEntries] = useState([])
  const [page, setPage] = useState(0)
  const [last, setLast] = useState(true)
  const [type, setType] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    getTransactions(id, { type, from, to, page: 0 })
      .then((data) => {
        if (cancelled) return
        setEntries(data.content)
        setPage(0)
        setLast(data.last)
      })
      .catch((err) => {
        if (cancelled) return
        if (err.message === 'SESSION_EXPIRED') {
          logout()
          navigate('/')
        } else {
          setError(err.message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, type, from, to, navigate])

  async function loadMore() {
    setLoading(true)
    try {
      const data = await getTransactions(id, { type, from, to, page: page + 1 })
      setEntries((current) => [...current, ...data.content])
      setPage(page + 1)
      setLast(data.last)
    } catch (err) {
      if (err.message === 'SESSION_EXPIRED') {
        logout()
        navigate('/')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

    return (
    <>
      <TopBar />
    <div className="screen top">
      <div className="phone">
        <Link to="/home" className="back">← Back</Link>
        <h1 className="name">Activity</h1>

        <div className="filters">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All activity</option>
            <option value="CREDIT">Money in</option>
            <option value="DEBIT">Money out</option>
          </select>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
        </div>

        {error && <p className="error">{error}</p>}
        {!loading && !error && entries.length === 0 && (
          <p className="muted">No activity yet.</p>
        )}

        <ul className="activity">
          {entries.map((e) => (
            <li key={e.id} className="row">
              <div>
                <p className="row-title">{e.entryType === 'CREDIT' ? 'Money in' : 'Money out'}</p>
                <p className="small muted">{when(e.createdAt)}</p>
              </div>
              <div className="row-amount">
                <p className={e.entryType === 'CREDIT' ? 'in' : 'out'}>
                  {e.entryType === 'CREDIT' ? '+' : '-'}{money(e.amount)}
                </p>
                <p className="small muted">Balance {money(e.balanceAfter)}</p>
              </div>
            </li>
          ))}
        </ul>

        {loading && <p className="muted">Loading...</p>}
        {!loading && !last && (
          <button className="outline" onClick={loadMore}>Load more</button>
        )}
      </div>
    </div>
    </>
  )
}