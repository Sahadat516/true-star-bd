'use client'

import { useState, useEffect } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { useApp } from '../../components/AppContext'
import { Users, Copy, Check, TrendingUp, Gift, ArrowRight, Share2, Wallet } from 'lucide-react'

export default function AffiliatePage() {
  const { user } = useApp()
  const [copied, setCopied] = useState(false)
  
  const affiliateLink = `https://truestarbd.com/register?ref=${user?.affiliateCode || 'TSBD-' + (user?.id?.substring(0,6) || 'USER')}`

  const copyLink = () => {
    navigator.clipboard.writeText(affiliateLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 to-black text-white py-16 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-orange-500/20 to-transparent"></div>
        <div className="max-w-5xl mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-orange-400 mb-4 border border-orange-500/30">
              <Gift className="w-3.5 h-3.5" /> Earn up to 5% commission
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Invite Friends & <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-500">Start Earning!</span></h1>
            <p className="text-gray-400 max-w-md">Share your unique referral link. When your friends buy or sell on True Star BD, you earn real Store Credit automatically!</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 w-full md:w-96">
            <p className="text-sm text-gray-300 font-medium mb-2">Your Unique Referral Link</p>
            <div className="flex items-center bg-black/50 p-1.5 rounded-xl border border-white/10">
              <input type="text" readOnly value={affiliateLink} className="bg-transparent border-none text-sm text-white px-3 w-full outline-none" />
              <button onClick={copyLink} className="bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-lg transition-colors shrink-0 flex items-center gap-1.5 font-bold text-sm">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">Total Referrals</p>
            <h3 className="text-3xl font-bold">0</h3>
          </div>
          <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-2xl flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">Conversion Rate</p>
            <h3 className="text-3xl font-bold">0.0%</h3>
          </div>
          <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl p-6 text-white shadow-lg shadow-orange-500/20">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <Wallet className="w-6 h-6" />
            </div>
            <p className="text-sm text-white/80 font-medium mb-1">Total Earnings (৳)</p>
            <h3 className="text-3xl font-bold">{user?.totalEarningsAffiliate?.toFixed(2) || '0.00'}</h3>
          </div>
        </div>

        {/* How it works */}
        <h3 className="text-2xl font-bold mb-6 text-center">How It Works</h3>
        <div className="grid md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-1/2 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-orange-200 to-orange-500 dark:from-orange-900/50 dark:to-orange-500/50 -z-10 -translate-y-1/2"></div>
          
          <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-800 relative">
            <div className="w-16 h-16 mx-auto bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center text-xl font-bold text-gray-400 border-4 border-white dark:border-[#1a1a1e] mb-4 shadow-sm">1</div>
            <h4 className="font-bold text-lg mb-2">Share Link</h4>
            <p className="text-gray-500 text-sm">Send your referral link to your gamer friends via social media.</p>
          </div>
          <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-800 relative">
            <div className="w-16 h-16 mx-auto bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center text-xl font-bold text-gray-400 border-4 border-white dark:border-[#1a1a1e] mb-4 shadow-sm">2</div>
            <h4 className="font-bold text-lg mb-2">Friend Registers</h4>
            <p className="text-gray-500 text-sm">Your friend clicks the link and creates an account on True Star BD.</p>
          </div>
          <div className="bg-white dark:bg-[#1a1a1e] rounded-3xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-800 relative border-b-4 border-b-orange-500">
            <div className="w-16 h-16 mx-auto bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-xl font-bold text-orange-500 border-4 border-white dark:border-[#1a1a1e] mb-4 shadow-sm shadow-orange-500/20">3</div>
            <h4 className="font-bold text-lg mb-2">You Earn Credit</h4>
            <p className="text-gray-500 text-sm">When they buy/sell, you earn a percentage of the fee directly to your wallet!</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
