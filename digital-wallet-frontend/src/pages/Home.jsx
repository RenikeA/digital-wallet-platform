import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyWallets, createWallet, logout } from '../api.js'
import TopBar from '../components/TopBar.jsx'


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
    const [creating, setCreating] = useState(false)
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

  // function handleLogout() {
  //   logout()
  //   navigate('/')
  // }

    async function handleCreateWallet() {
    if (creating) return
    setError('')
    setCreating(true)
    try {
      const wallet = await createWallet('NGN')
      setWallets((current) => [...current, wallet])
    } catch (err) {
      if (err.message === 'SESSION_EXPIRED') {
        logout()
        navigate('/')
      } else {
        setError(err.message)
      }
    } finally {
      setCreating(false)
    }
  }

  return (
     <>
          <TopBar />

      <div className="screen top">
        <div className="phone">
          <header className="header">
            <div>
              <p className="muted small">{greeting()}</p>
              <h1 className="name">{name}</h1>
            </div>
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
              {w.status !== 'ACTIVE' && (
                <p className="small status">{w.status}</p>
              )}
              <div className="actions">
                <button className="chip" onClick={() => navigate(`/wallets/${w.id}/add-money`)}>Add money</button>
                <button className="chip" onClick={() => navigate(`/wallets/${w.id}/send`)}>Send</button>
                <button className="chip" onClick={() => navigate(`/wallets/${w.id}/withdraw`)}>Withdraw</button>
                <button className="chip" onClick={() => navigate(`/wallets/${w.id}/activity`)}>Activity</button>
              </div>
            </div>
          ))}

          {!loading && !error && wallets.length === 0 && (
            <button className="outline" onClick={handleCreateWallet}>
               {creating ? 'Creating...' : '+ Create your NGN wallet'}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
