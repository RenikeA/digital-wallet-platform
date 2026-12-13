import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Home from './pages/Home.jsx'
import AddMoney from './pages/AddMoney.jsx'
import Withdraw from './pages/Withdraw.jsx'
import Send from './pages/Send.jsx'
import Activity from'./pages/Activity.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/home" element={<Home />} />
      <Route path="/wallets/:id/add-money" element={<AddMoney />} />
      <Route path="/wallets/:id/withdraw" element={<Withdraw />} />
      <Route path="/wallets/:id/send" element={<Send />} />
      <Route path="/wallets/:id/activity" element={<Activity />} />
    </Routes>
  )
}