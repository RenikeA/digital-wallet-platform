import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyWallets, logout } from '../api.js'

function money(amount, currency) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(amount)
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Home() {
  const [wallets, setWallets] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const name = localStorage.getItem('displayName') || ''

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      navigate('/')
      return
    }
    getMyWallets()
      .then(setWallets)
      .catch((err) => {
        if (err.message === 'SESSION_EXPIRED') {
          logout()
          navigate('/')
        } else {
          setError(err.message)
        }
      })
      .finally(() => setLoading(false))
  }, [navigate])

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="screen top">
      <div className="phone">
        <header className="header">
          <div>
            <p className="muted small">{greeting()}</p>
            <h1 className="name">{name}</h1>
          </div>
          <button className="link" onClick={handleLogout}>Log out</button>
        </header>

        <h2 className="section">Your wallets</h2>

        {loading && <p className="muted">Loading...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && wallets.length === 0 && (
          <p className="muted">You have no wallets yet.</p>
        )}

        {wallets.map((w) => (
          <div className="wallet" key={w.id}>
            <p className="small light">{w.currency} wallet</p>
            <p className="balance">{money(w.balance, w.currency)}</p>
            <p className="small light">{w.id.slice(0, 8)}... · {w.status}</p>
            <div className="actions">
              <button className="chip" disabled>Add money</button>
              <button className="chip" disabled>Send</button>
              <button className="chip" disabled>Withdraw</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}