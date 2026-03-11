import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Navbar from '../components/Navbar'
import api from '../api/axios'

export default function Dashboard() {
  const [summary, setSummary] = useState({ total: 0, count: 0 })
  const [transactions, setTransactions] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  )

  useEffect(() => {
    fetchData()
  }, [selectedMonth])

  const fetchData = async () => {
    try {
      const [summaryRes, txRes] = await Promise.all([
        api.get(`/summary/?date=${selectedMonth}`),
        api.get(`/transactions/?date=${selectedMonth}`),
      ])
      setSummary(summaryRes.data)
      setTransactions(txRes.data)
    } catch (err) {
      console.error(err)
    }
  }

  // แปลงข้อมูลสำหรับกราฟ
  const chartData = transactions.reduce((acc, tx) => {
    const date = tx.created_at?.slice(0, 10)
    const existing = acc.find(d => d.date === date)
    if (existing) {
      existing.amount += parseFloat(tx.amount || 0)
    } else {
      acc.push({ date, amount: parseFloat(tx.amount || 0) })
    }
    return acc
  }, [])

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6 space-y-6">

        {/* Filter เดือน */}
        <div className="flex items-center gap-4">
          <h1 className="text-white text-2xl font-bold">Dashboard</h1>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-gray-700 text-white px-3 py-1 rounded-lg text-sm"
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-800 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">ยอดรวมทั้งหมด</p>
            <p className="text-3xl font-bold text-white mt-1">
              ฿{parseFloat(summary.total || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-gray-800 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">จำนวนรายการ</p>
            <p className="text-3xl font-bold text-white mt-1">{summary.count} รายการ</p>
          </div>
        </div>

        {/* กราฟ */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">ยอดรายจ่ายรายวัน</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#F9FAFB' }}
              />
              <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* รายการล่าสุด */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">รายการล่าสุด</h2>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-700">
                <div>
                  <p className="text-white text-sm">{tx.sender || 'ไม่ระบุ'}</p>
                  <p className="text-gray-400 text-xs">{tx.created_at?.slice(0, 10)}</p>
                </div>
                <p className="text-red-400 font-semibold">
                  -฿{parseFloat(tx.amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">ยังไม่มีรายการในเดือนนี้</p>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}