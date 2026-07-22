'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-slate-950/80 backdrop-blur-md p-6 flex flex-col h-screen sticky top-0">
        <Link href="/" className="text-2xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-fuchsia-400 bg-clip-text text-transparent flex items-center gap-2 mb-10">
          TRUE STAR ADMIN
        </Link>
        <nav className="flex-1 space-y-2">
          {['overview', 'users', 'vendors', 'products', 'transactions', 'fraud', 'settings'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all capitalize font-medium text-sm ${activeTab === tab ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <div className="w-5 h-5 rounded bg-white/10" />
              {tab}
            </button>
          ))}
        </nav>
        <div className="pt-6 border-t border-white/5 mt-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-rose-500 flex items-center justify-center font-bold">A</div>
          <div>
            <p className="text-sm font-semibold">Super Admin</p>
            <p className="text-xs text-green-400">● Online</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold capitalize">{activeTab} Dashboard</h1>
            <p className="text-slate-400">Enterprise control center and analytics.</p>
          </div>
          <div className="flex gap-4">
            <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              System Normal
            </button>
            <button className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              Generate Report
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { title: 'Total Volume (30d)', value: '$2.4M', up: true },
                { title: 'Active Vendors', value: '1,240', up: true },
                { title: 'New Users (24h)', value: '854', up: true },
                { title: 'Fraud Alerts', value: '3', up: false }
              ].map((stat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden"
                >
                  <div className="text-slate-400 text-sm mb-2">{stat.title}</div>
                  <div className="text-3xl font-bold mb-4">{stat.value}</div>
                  <div className={`text-xs font-semibold ${stat.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {stat.up ? '↑ +12.5% from last week' : '⚠️ Action Required'}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6">
                 <h3 className="text-lg font-semibold mb-6">Revenue Growth (Live)</h3>
                 <div className="h-64 w-full flex items-end gap-2">
                   {[30, 45, 25, 60, 50, 80, 70, 90, 85, 100].map((h, i) => (
                     <motion.div 
                       key={i}
                       initial={{ height: 0 }}
                       animate={{ height: `${h}%` }}
                       transition={{ duration: 1, delay: i * 0.05 }}
                       className="flex-1 bg-gradient-to-t from-blue-600/20 to-blue-500 rounded-t-sm"
                     />
                   ))}
                 </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                 <h3 className="text-lg font-semibold mb-6">Recent Transactions</h3>
                 <div className="space-y-4">
                   {[1,2,3,4,5].map(i => (
                     <div key={i} className="flex justify-between items-center pb-4 border-b border-white/5 last:border-0 last:pb-0">
                       <div>
                         <div className="text-sm font-semibold">ChatGPT Plus - {i} yr</div>
                         <div className="text-xs text-slate-400">trx_983{i}2...</div>
                       </div>
                       <div className="text-right">
                         <div className="text-sm font-bold text-green-400">+$49.99</div>
                         <div className="text-xs text-slate-500">2m ago</div>
                       </div>
                     </div>
                   ))}
                 </div>
              </div>
            </div>
          </>
        )}

        {/* Dynamic Content for other tabs */}
        {activeTab !== 'overview' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]"
          >
            <div className="w-20 h-20 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <h2 className="text-2xl font-bold mb-2 capitalize">{activeTab} Management Module</h2>
            <p className="text-slate-400 max-w-md">This enterprise module is currently syncing with the backend database. You will be able to manage all {activeTab} records here.</p>
            <button className="mt-8 px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold transition-colors">Force Sync Database</button>
          </motion.div>
        )}
      </main>
    </div>
  );
}
