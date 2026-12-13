import { useNavigate } from 'react-router-dom'
import { logout } from '../api.js'

export default function TopBar() {
  const navigate = useNavigate()
  const name = localStorage.getItem('displayName') || ''

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="topbar">
      <span className="logo">Digital Wallet</span>
      <span className="topbar-right">
        <span className="small muted">{name}</span>
        <button className="link" onClick={handleLogout}>Log out</button>
      </span>
    </nav>
  )
}