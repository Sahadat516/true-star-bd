'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import GatewayIcon from '../../../components/GatewayLogos'
import { Check, ArrowLeft, Shield, Zap, AlertTriangle } from 'lucide-react'

export default function PaymentGatewayPage({ params }) {
  const { id } = params
  const router = useRouter()
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [trxId, setTrxId] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchPayment()
  }, [])

  const fetchPayment = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/payments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setPayment(data.payment)
      } else {
        setError(data.error || 'Payment not found')
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async () => {
    if (!trxId) {
      setError('Please enter the Transaction ID')
      return
    }
    setConfirming(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/payments/confirm/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'completed', transactionId: trxId })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSuccess(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setConfirming(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>

  if (error && !payment) return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h1 className="text-xl font-bold mb-2">Error Loading Payment</h1>
      <p className="text-gray-500 mb-6">{error}</p>
      <Link href="/" className="btn-primary">Return Home</Link>
    </div>
  )

  if (success) return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0b] flex items-center justify-center px-4 py-12">
      <div className="bg-white dark:bg-[#131316] rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-8 max-w-lg w-full text-center animate-fade-in">
        <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
            <Check className="w-7 h-7 text-white" />
          </div>
        </div>
        <h1 className="text-2xl font-extrabold mb-1">Payment Successful!</h1>
        <p className="text-gray-500 mb-6">Your payment has been securely processed and confirmed.</p>
        <Link href="/orders" className="btn-primary w-full py-3 flex items-center justify-center">View My Orders</Link>
      </div>
    </div>
  )

  const gatewayName = payment?.gateway?.toLowerCase() || 'bank'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0b]">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-[#131316] rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 p-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-gray-800 gap-4">
            <div>
              <h1 className="text-2xl font-extrabold mb-1">Secure Checkout</h1>
              <p className="text-sm text-gray-500 font-medium">Order #{payment.order?.orderNumber}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm text-gray-500 font-medium mb-1">Total Amount</p>
              <p className="text-3xl font-black text-primary-600">৳{payment.amount?.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-primary-50 dark:bg-primary-900/10 rounded-2xl p-6 md:p-8 mb-8 text-center border-2 border-primary-100 dark:border-primary-900/30 shadow-sm">
            <div className="w-28 h-16 mx-auto mb-5 bg-white rounded-xl p-2 shadow-md flex items-center justify-center overflow-hidden">
               <GatewayIcon id={gatewayName} name={payment.gateway} iconOnly={true} />
            </div>
            <h2 className="text-xl font-bold mb-3">Pay with {payment.gateway}</h2>
            <p className="text-sm md:text-base text-gray-700 dark:text-gray-300">
              Please send exactly <strong className="text-lg md:text-xl text-primary-600 font-black bg-primary-100 dark:bg-primary-900/40 px-2 py-0.5 rounded">৳{payment.amount?.toLocaleString()}</strong> to our official {payment.gateway} Merchant Number:
            </p>
            
            <div className="bg-white dark:bg-[#1a1a1f] text-2xl md:text-3xl font-mono font-black py-4 px-8 rounded-2xl mt-5 mb-3 inline-flex items-center gap-3 border-2 border-dashed border-primary-400 shadow-inner">
              01711-000000
            </div>
            
            <p className="text-sm font-medium text-gray-500 bg-white/50 dark:bg-black/20 inline-block px-4 py-1.5 rounded-full mt-2">
              ⚠️ Use <strong className="text-gray-800 dark:text-white">"Payment"</strong> or <strong className="text-gray-800 dark:text-white">"Send Money"</strong> option
            </p>
          </div>

          <div className="space-y-4 mb-8 bg-gray-50 dark:bg-gray-800/30 p-6 rounded-2xl">
            <label className="block text-sm font-bold text-gray-800 dark:text-gray-200">
              Enter Transaction ID (TrxID) <span className="text-red-500">*</span>
            </label>
            <input 
              type="text" 
              value={trxId}
              onChange={e => setTrxId(e.target.value)}
              placeholder="e.g. 8G9A2B3C4D" 
              className="w-full bg-white dark:bg-[#131316] border-2 border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 font-mono uppercase tracking-wider text-lg font-bold focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 transition-all outline-none"
              maxLength={20}
            />
            {error && (
              <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5 font-medium bg-red-50 dark:bg-red-900/20 p-2.5 rounded-lg">
                <AlertTriangle className="w-4 h-4" /> {error}
              </p>
            )}
          </div>

          <button 
            onClick={handleConfirm} 
            disabled={confirming}
            className="btn-primary w-full py-4 text-lg font-bold rounded-xl shadow-xl shadow-primary-500/30 flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform"
          >
            {confirming ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" /> : <Shield className="w-6 h-6" />}
            {confirming ? 'Verifying Payment...' : 'Verify Payment & Complete Order'}
          </button>

          <div className="flex items-center justify-center gap-6 mt-8 text-sm font-medium text-gray-500">
            <div className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-500" /> 100% Secure</div>
            <div className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> Instant Verify</div>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  )
}
