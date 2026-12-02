import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Home from './pages/Home.jsx'
import AddMoney from './pages/AddMoney.jsx'
import Withdraw from './pages/Withdraw.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/wallets/:id/add-money" element={<AddMoney />} />
      <Route path="/wallets/:id/withdraw" element={<Withdraw />} />
    </Routes>
  )
}