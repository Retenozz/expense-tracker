import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  return (
    <nav className="bg-gray-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="text-white font-bold text-lg">💰 Expense Tracker</span>
        <Link to="/" className="text-gray-300 hover:text-white transition">Dashboard</Link>
        <Link to="/transactions" className="text-gray-300 hover:text-white transition">รายการทั้งหมด</Link>
      </div>
      <button
        onClick={handleLogout}
        className="text-gray-400 hover:text-red-400 transition text-sm"
      >
        ออกจากระบบ
      </button>
    </nav>
  )
}