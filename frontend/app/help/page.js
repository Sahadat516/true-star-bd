'use client'

import { useState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { Search, Book, MessageSquare, AlertCircle, Shield, CreditCard, ShoppingBag, Sparkles, ChevronRight, CheckCircle } from 'lucide-react'

export default function HelpCenter() {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [aiResult, setAiResult] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsSearching(true)
    setAiResult(null)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "Help Center Query: " + query })
      });
      const data = await response.json();
      
      setAiResult({
        title: 'AI Answer',
        content: data.reply || "Sorry, I couldn't find an answer.",
        links: ['Contact Live Support']
      });
    } catch (err) {
      setAiResult({
        title: 'Connection Error',
        content: 'Our AI system is currently unavailable. Please check your internet connection or contact support.',
        links: ['Contact Live Support']
      });
    } finally {
      setIsSearching(false)
    }
  }

  const categories = [
    { icon: ShoppingBag, title: 'Buying & Orders', desc: 'How to purchase, track orders, and delivery times' },
    { icon: Shield, title: 'GamerProtect & Safety', desc: 'Escrow system, buyer protection, and avoiding scams' },
    { icon: Book, title: 'Selling & Vendor Guide', desc: 'Store setup, adding products, and withdrawing funds' },
    { icon: CreditCard, title: 'Payments & Billing', desc: 'Supported payment methods, fees, and currency' },
    { icon: AlertCircle, title: 'Disputes & Refunds', desc: 'How to report an issue and get your money back' },
    { icon: MessageSquare, title: 'Account & Security', desc: 'Password reset, 2FA, and KYC verification' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 via-primary-600 to-purple-700 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-6 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" /> Powered by AI
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">How can we help you?</h1>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">Ask any question or describe your issue. Our AI Help Center will instantly find the right solution for you.</p>
          
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-6 h-6 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input 
              type="text" 
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-white text-gray-900 rounded-2xl py-5 pl-14 pr-32 text-lg shadow-xl focus:outline-none focus:ring-4 focus:ring-primary-500/30 transition-all placeholder:text-gray-400"
              placeholder="e.g., How do I get a refund for a faulty account?"
            />
            <div className="absolute inset-y-2 right-2">
              <button type="submit" disabled={isSearching || !query.trim()} className="h-full px-6 bg-gray-900 hover:bg-black text-white font-bold rounded-xl disabled:opacity-50 transition-colors flex items-center gap-2">
                {isSearching ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Search'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* AI Result Card */}
        {aiResult && (
          <div className="mb-12 max-w-3xl mx-auto bg-white dark:bg-[#1a1a1e] rounded-2xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-indigo-100 dark:border-indigo-900/50 relative overflow-hidden animate-slide-up">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                  {aiResult.title}
                  <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">AI Answer</span>
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg">{aiResult.content}</p>
              </div>
            </div>
            
            <div className="bg-gray-50 dark:bg-[#111113] p-4 rounded-xl border border-gray-100 dark:border-gray-800 ml-16">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Related Quick Links</h4>
              <ul className="space-y-2">
                {aiResult.links.map((link, i) => (
                  <li key={i}>
                    <button className="flex items-center gap-2 text-primary-600 dark:text-primary-400 font-medium hover:underline text-sm">
                      <ChevronRight className="w-4 h-4" /> {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">Browse Help Categories</h2>
          <p className="text-gray-500">Explore our detailed guides and policies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, i) => (
            <div key={i} className="card-hover p-6 border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1a1a1e] rounded-2xl cursor-pointer group">
              <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <cat.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-bold mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{cat.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 leading-relaxed">{cat.desc}</p>
              <span className="text-primary-600 font-semibold text-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                View Articles <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          ))}
        </div>

        {/* Contact Support Banner */}
        <div className="mt-16 bg-gray-900 dark:bg-black text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Still need help?</h2>
            <p className="text-gray-400 max-w-md">Our human support team and AI agents are available 24/7 to resolve any disputes or issues you might have.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm"><CheckCircle className="w-5 h-5 text-green-400" /> Less than 5 min response</div>
              <div className="flex items-center gap-2 text-sm"><CheckCircle className="w-5 h-5 text-green-400" /> 100% Dispute Resolution</div>
            </div>
          </div>
          
          <div className="relative z-10 shrink-0">
            <button className="bg-white text-gray-900 hover:bg-gray-100 font-bold py-4 px-8 rounded-xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" /> Open Support Ticket
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
