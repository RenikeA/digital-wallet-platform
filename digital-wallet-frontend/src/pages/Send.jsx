import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { transfer, logout } from '../api.js'
import TopBar from '../components/TopBar.jsx'

export default function Send() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [destination, setDestination] = useState('')
  const [amount, setAmount] = useState('')
  const [key, setKey] = useState(() => crypto.randomUUID())
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleDestinationChange(e) {
    setDestination(e.target.value)
    setKey(crypto.randomUUID())
  }

  function handleAmountChange(e) {
    setAmount(e.target.value)
    setKey(crypto.randomUUID())
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const to = destination.trim()
    const value = Number(amount)
    if (!to) {
      setError('Enter the receiving wallet ID')
      return
    }
    if (!value || value <= 0) {
      setError('Enter an amount greater than zero')
      return
    }

    setLoading(true)
    try {
      await transfer(id, to, value, key)
      navigate('/home')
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
    <div className="screen">
      <div className="card">
        <Link to="/home" className="back">← Back</Link>
        <h1 className="brand">Send money</h1>
        <p className="muted">Demo only. No real money moves.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="destination">Receiving wallet ID</label>
          <input
            id="destination"
            type="text"
            value={destination}
            onChange={handleDestinationChange}
            placeholder="Paste the wallet ID"
            required
          />

          <label htmlFor="amount">Amount (NGN)</label>
          <input
            id="amount"
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={handleAmountChange}
            placeholder="0.00"
            required
          />

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
     </>
  )
}