'use client'

import { useState, useEffect } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { useApp } from '../../components/AppContext'
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, Clock, CreditCard, CheckCircle2, AlertCircle } from 'lucide-react'

export default function WalletPage() {
  const { user } = useApp()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const handleRecharge = async (e) => {
    e.preventDefault()
    if (!amount || isNaN(amount) || amount < 100) {
      setMsg({ type: 'error', text: 'Minimum recharge amount is ৳100' })
      return
    }

    setLoading(true)
    setMsg('')
    
    // Simulate payment gateway redirect and recharge
    setTimeout(() => {
      setMsg({ type: 'success', text: `৳${amount} has been successfully added to your Store Credit! (Simulated)` })
      setAmount('')
      setLoading(false)
      // In a real app, this would hit /api/wallet/recharge
    }, 2000)
  }

  const quickAmounts = [100, 500, 1000, 5000]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">My Wallet & Store Credit</h1>
        
        <div className="grid md:grid-cols-3 gap-6">
          {/* Balance Card */}
          <div className="col-span-1">
            <div className="bg-gradient-to-br from-primary-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-primary-500/20 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
              
              <div className="flex items-center justify-between mb-8 relative z-10">
                <span className="text-primary-100 font-medium">Available Balance</span>
                <Wallet className="w-6 h-6 text-primary-200" />
              </div>
              
              <div className="relative z-10">
                <p className="text-sm text-primary-100 mb-1">BDT (৳)</p>
                <h2 className="text-4xl font-bold tracking-tight">{user?.storeCredit?.toFixed(2) || '0.00'}</h2>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/20 flex justify-between text-sm relative z-10">
                <div>
                  <p className="text-primary-200 mb-0.5">Points</p>
                  <p className="font-bold">{user?.points?.toLocaleString() || 0}</p>
                </div>
                <div className="text-right">
                  <p className="text-primary-200 mb-0.5">Status</p>
                  <p className="font-bold text-green-300 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Active</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recharge Section */}
          <div className="col-span-2">
            <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-800">
              <h3 className="text-lg font-bold mb-2">Recharge Store Credit</h3>
              <p className="text-gray-500 text-sm mb-6">Add funds to your wallet for 1-click instant checkouts.</p>

              {msg && (
                <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 ${msg.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}>
                  {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                  <p className="text-sm font-medium">{msg.text}</p>
                </div>
              )}

              <form onSubmit={handleRecharge}>
                <label className="block text-sm font-medium mb-3">Amount to recharge (৳)</label>
                
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {quickAmounts.map(amt => (
                    <button 
                      key={amt} 
                      type="button"
                      onClick={() => setAmount(amt.toString())}
                      className={`py-2 rounded-xl text-sm font-medium transition-colors border ${amount === amt.toString() ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-primary-300'}`}
                    >
                      ৳{amt}
                    </button>
                  ))}
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-gray-500 font-bold">৳</span>
                  </div>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter custom amount..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#131316] focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium"
                  />
                </div>

                <div className="flex gap-4 items-center">
                  <button type="submit" disabled={loading} className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-black dark:hover:bg-gray-100 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                    {loading ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div> : <><CreditCard className="w-5 h-5" /> Proceed to Payment</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Transaction History (Mock) */}
        <div className="mt-8 bg-white dark:bg-[#1a1a1e] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold mb-6">Recent Transactions</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${i === 1 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {i === 1 ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-semibold">{i === 1 ? 'Purchase (Valorant VP)' : 'Store Credit Top-up'}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {i} days ago</p>
                  </div>
                </div>
                <div className={`font-bold ${i === 1 ? 'text-gray-900 dark:text-white' : 'text-green-600 dark:text-green-400'}`}>
                  {i === 1 ? '-' : '+'}৳{(i * 100 + 500).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
