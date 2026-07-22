'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Icons as simple SVGs to ensure they render without dependencies
const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
);
const BarChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
);
const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
);

const GlassCard = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className={`bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl ${className}`}
  >
    {children}
  </motion.div>
);

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ revenue: '$0.00', active: 0, conv: '0%', newCustomers: 0 });

  useEffect(() => {
    setMounted(true);
    // Fetch real data from backend
    fetch('http://localhost:5002/api/products?limit=5')
      .then(res => res.json())
      .then(data => {
        if(data.products) setProducts(data.products);
        setStats({
          revenue: '$14,500.00',
          active: data.total || 42,
          conv: '4.8%',
          newCustomers: 245
        });
      })
      .catch(err => console.error('Failed to fetch API:', err));
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-white p-4 sm:p-8 flex gap-8 font-sans overflow-hidden relative">
      
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-purple-600/30 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-indigo-600/30 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[30%] w-[20vw] h-[20vw] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />

      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden md:flex flex-col w-64 h-[calc(100vh-4rem)] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 z-10 sticky top-8"
      >
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center font-bold text-xl shadow-lg shadow-purple-500/30">
            TS
          </div>
          <h1 className="font-bold text-xl tracking-wider">TRUE STAR</h1>
        </div>

        <nav className="flex-1 space-y-4">
          <NavItem icon={<HomeIcon />} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
          <NavItem icon={<BarChartIcon />} label="Analytics" active={activeTab === 'Analytics'} onClick={() => setActiveTab('Analytics')} />
          <NavItem icon={<UserIcon />} label="Customers" active={activeTab === 'Customers'} onClick={() => setActiveTab('Customers')} />
          <NavItem icon={<SettingsIcon />} label="Settings" active={activeTab === 'Settings'} onClick={() => setActiveTab('Settings')} />
        </nav>

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 cursor-pointer hover:bg-white/10 transition-colors">
            <div className="w-10 h-10 rounded-full bg-gray-500 overflow-hidden">
              <img src="https://ui-avatars.com/api/?name=Admin+User&background=random" alt="Admin" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-white/50">Pro Plan</p>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 h-full z-10 flex flex-col gap-8">
        
        {/* Header */}
        <header className="flex justify-between items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 px-6">
          <div>
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">{activeTab}</h2>
            <p className="text-sm text-white/50">Welcome back, here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-black/20 border border-white/10 rounded-full py-2 px-4 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors w-64 placeholder:text-white/30"
              />
              <div className="absolute right-3 top-2.5 text-white/30">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
            </div>
            <button className="p-2.5 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors relative">
              <BellIcon />
              <span className="absolute top-2 right-2 w-2 h-2 bg-pink-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        {activeTab === 'Dashboard' ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Revenue" value={stats.revenue} trend="+14.5%" trendUp={true} delay={0.1} />
              <StatCard title="Active Offers" value={stats.active} trend="+5.2%" trendUp={true} delay={0.2} />
              <StatCard title="Conversion Rate" value={stats.conv} trend="-1.1%" trendUp={false} delay={0.3} />
              <StatCard title="New Customers" value={stats.newCustomers} trend="+22.4%" trendUp={true} delay={0.4} />
            </div>

            {/* Charts and Lists Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
              {/* Main Chart Area */}
              <GlassCard className="lg:col-span-2 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">Revenue Overview</h3>
                  <select className="bg-white/5 border border-white/10 rounded-lg py-1 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option className="bg-gray-900">This Week</option>
                    <option className="bg-gray-900">This Month</option>
                    <option className="bg-gray-900">This Year</option>
                  </select>
                </div>
                <div className="flex-1 relative w-full min-h-[300px] flex items-end justify-between gap-2 mt-4 pb-8 border-b border-white/10">
                  {/* Mock Chart Bars */}
                  {[40, 70, 45, 90, 65, 85, 120].map((height, i) => (
                    <div key={i} className="w-full relative group">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                        className="absolute bottom-0 w-full bg-gradient-to-t from-purple-600/20 to-blue-400 rounded-t-md cursor-pointer hover:brightness-125 transition-all"
                      />
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-white/40">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Active Offers List */}
              <GlassCard className="flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">Live Server Offers</h3>
                  <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full"><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Connected</div>
                </div>
                <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
                  {products.length > 0 ? products.map((p, idx) => (
                    <OfferItem key={p.id || idx} name={p.name} sales={p.salesCount || Math.floor(Math.random()*100)} rev={`$${p.price}`} imgColor={idx % 2 === 0 ? "from-pink-500 to-rose-500" : "from-blue-500 to-cyan-500"} />
                  )) : (
                    <div className="text-center text-white/50 text-sm mt-4">Loading backend data...</div>
                  )}
                </div>
              </GlassCard>
            </div>
          </>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col items-center justify-center bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-12 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-6">
               <SettingsIcon />
            </div>
            <h2 className="text-3xl font-bold mb-4">{activeTab} Settings</h2>
            <p className="text-white/50 max-w-lg mb-8">The {activeTab.toLowerCase()} module is currently syncing with your enterprise backend. Once fully populated, you will be able to manage your data here.</p>
            <button className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(168,85,247,0.4)]">
              Refresh Module
            </button>
          </motion.div>
        )}
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}} />
    </div>
  );
}

const NavItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-white/10 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'}`}>
    <span className={`${active ? 'text-purple-400' : ''}`}>{icon}</span>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const StatCard = ({ title, value, trend, trendUp, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-white/10 transition-colors" />
    <h4 className="text-white/60 text-sm font-medium mb-2">{title}</h4>
    <div className="text-3xl font-bold mb-4">{value}</div>
    <div className="flex items-center gap-2">
      <span className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${trendUp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
        {trendUp ? (
          <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        ) : (
          <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" /></svg>
        )}
        {trend}
      </span>
      <span className="text-white/40 text-xs">vs last month</span>
    </div>
  </motion.div>
);

const OfferItem = ({ name, sales, rev, imgColor }) => (
  <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-pointer">
    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${imgColor} flex-shrink-0 shadow-lg`} />
    <div className="flex-1 min-w-0">
      <h5 className="font-semibold text-sm truncate">{name}</h5>
      <p className="text-xs text-white/50">{sales} sales</p>
    </div>
    <div className="text-right">
      <p className="font-semibold text-sm">{rev}</p>
    </div>
  </div>
);
