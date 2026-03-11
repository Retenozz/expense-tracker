import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import api from '../api/axios'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  )
  const [showModal, setShowModal] = useState(false)
  const [editData, setEditData] = useState(null)
  const [form, setForm] = useState({
    sender: '', amount: '', bank: '',
    transaction_date: '', category: 'transfer', type: 'expense'
  })

  useEffect(() => {
    fetchTransactions()
  }, [selectedMonth])

  const fetchTransactions = async () => {
    const res = await api.get(`/transactions/?date=${selectedMonth}`)
    setTransactions(res.data)
  }

  const openAdd = () => {
    setEditData(null)
    setForm({ sender: '', amount: '', bank: '', transaction_date: '', category: 'transfer', type: 'expense' })
    setShowModal(true)
  }

  const openEdit = (tx) => {
    setEditData(tx)
    setForm({
      sender: tx.sender || '',
      amount: tx.amount || '',
      bank: tx.bank || '',
      transaction_date: tx.transaction_date || '',
      category: tx.category || 'transfer',
      type: tx.type || 'expense',
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบ?')) return
    await api.delete(`/transactions/${id}/`)
    fetchTransactions()
  }

  const handleSubmit = async () => {
    if (editData) {
      await api.put(`/transactions/${editData.id}/`, form)
    } else {
      await api.post('/transactions/', form)
    }
    setShowModal(false)
    fetchTransactions()
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-white text-2xl font-bold">รายการทั้งหมด</h1>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-gray-700 text-white px-3 py-1 rounded-lg text-sm"
            />
          </div>
          <button
            onClick={openAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition"
          >
            + เพิ่มรายการ
          </button>
        </div>

        {/* Table */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left px-6 py-3">ผู้โอน</th>
                <th className="text-left px-6 py-3">ธนาคาร</th>
                <th className="text-left px-6 py-3">วันที่</th>
                <th className="text-left px-6 py-3">หมวดหมู่</th>
                <th className="text-right px-6 py-3">จำนวน</th>
                <th className="text-center px-6 py-3">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-700 hover:bg-gray-750 transition">
                  <td className="px-6 py-4 text-white">{tx.sender || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{tx.bank || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{tx.transaction_date || '-'}</td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full text-xs">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-red-400 font-semibold">
                    ฿{parseFloat(tx.amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => openEdit(tx)} className="text-blue-400 hover:text-blue-300 mr-3">แก้ไข</button>
                    <button onClick={() => handleDelete(tx.id)} className="text-red-400 hover:text-red-300">ลบ</button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 py-8">ไม่มีรายการในเดือนนี้</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-white font-bold text-lg">
              {editData ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
            </h2>

            {[
              { label: 'ผู้โอน', key: 'sender' },
              { label: 'จำนวนเงิน', key: 'amount', type: 'number' },
              { label: 'ธนาคาร', key: 'bank' },
              { label: 'วันที่', key: 'transaction_date' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="text-gray-400 text-sm">{label}</label>
                <input
                  type={type || 'text'}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}