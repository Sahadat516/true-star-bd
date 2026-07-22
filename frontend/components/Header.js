'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, User, ShieldCheck, ChevronDown, MonitorPlay, KeyRound, Gamepad2, Gift } from 'lucide-react';

export default function Header() {
  const [activeMenu, setActiveMenu] = useState(null);
  
  const megaMenu = {
    'Games & Accounts': {
      icon: <Gamepad2 className="w-5 h-5 text-cyan-400" />,
      items: ['Valorant Accounts', 'League of Legends Smurfs', 'World of Warcraft Gold', 'CS2 Prime', 'Genshin Impact Rerolls']
    },
    'Subscriptions': {
      icon: <MonitorPlay className="w-5 h-5 text-purple-400" />,
      items: ['Netflix Premium', 'Spotify Premium', 'YouTube Premium', 'Discord Nitro', 'Xbox Game Pass']
    },
    'Software & AI': {
      icon: <KeyRound className="w-5 h-5 text-blue-400" />,
      items: ['ChatGPT Plus', 'Midjourney Pro', 'Canva Pro', 'Microsoft 365', 'Adobe Creative Cloud']
    },
    'Gift Cards': {
      icon: <Gift className="w-5 h-5 text-emerald-400" />,
      items: ['Steam Wallet', 'Google Play', 'Apple iTunes', 'PlayStation Store', 'Amazon Gift Cards']
    },
  };

  return (
    <>
      {/* Top Utility Bar */}
      <div className="relative z-50 bg-[#03050c]/90 backdrop-blur-xl border-b border-white/5 py-1.5 px-4 md:px-8 flex justify-between items-center text-xs font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5" /> 
            100% ESCROW PROTECTED
          </span>
          <span className="hidden md:inline-block border-l border-white/10 pl-4 text-slate-400">Trustpilot: Excellent 4.9/5</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/support" className="text-slate-400 hover:text-white transition-colors">24/7 Support</Link>
          <Link href="/dashboard" className="text-blue-400 hover:text-blue-300 transition-colors font-bold">Seller Dashboard</Link>
        </div>
      </div>

      {/* Main Header */}
      <header className="relative z-50 bg-[#03050c]/70 backdrop-blur-2xl border-b border-white/10 sticky top-0 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-8">
          
          <Link href="/" className="text-2xl font-black text-white flex items-center gap-3 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <span className="text-white text-xl font-bold tracking-tighter">TS</span>
            </div>
            <span className="tracking-tight hidden sm:block">TRUE STAR</span>
          </Link>
          
          <div className="flex-1 max-w-xl hidden md:flex relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
            </div>
            <input 
              type="text" 
              placeholder="Search for Valorant, Netflix, ChatGPT..." 
              className="w-full bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 rounded-full pl-12 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-3 md:gap-5 flex-shrink-0">
             <Link href="/auth" className="hidden lg:flex items-center gap-2 text-slate-300 hover:text-white font-medium px-2 transition-colors">
               <User className="w-4 h-4" /> Sign In
             </Link>
             <Link href="/auth" className="hidden lg:inline-flex items-center justify-center px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-full font-bold transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transform hover:-translate-y-0.5">
               Register
             </Link>
             <Link href="/checkout" className="relative p-2.5 text-slate-300 hover:text-white bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center group">
                <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-lg shadow-emerald-500/40">0</span>
             </Link>
          </div>
        </div>

        {/* Mega Menu Navigation */}
        <nav className="max-w-[1400px] mx-auto px-4 md:px-8 flex items-center gap-8 relative">
          {Object.keys(megaMenu).map(category => (
            <div 
              key={category}
              className="py-4 text-sm font-bold text-slate-400 hover:text-white cursor-pointer border-b-2 border-transparent hover:border-blue-500 transition-colors flex items-center gap-1"
              onMouseEnter={() => setActiveMenu(category)}
              onMouseLeave={() => setActiveMenu(null)}
            >
              {category}
              <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${activeMenu === category ? 'rotate-180 text-blue-400' : ''}`} />
              
              {/* Dropdown Container */}
              {activeMenu === category && (
                <div className="absolute top-full left-0 w-full bg-[#0a0f1d]/95 backdrop-blur-3xl border-b border-x border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-50 p-8 grid grid-cols-4 gap-8 rounded-b-3xl">
                   <div className="col-span-1">
                     <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                       <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                         {megaMenu[category].icon}
                       </div>
                       <h3 className="text-white font-bold uppercase tracking-wider">Top in {category}</h3>
                     </div>
                     <ul className="space-y-3">
                       {megaMenu[category].items.map(item => (
                         <li key={item}>
                           <Link href="/products" className="text-slate-400 hover:text-blue-400 hover:translate-x-1 inline-block transition-all font-medium">
                             {item}
                           </Link>
                         </li>
                       ))}
                     </ul>
                   </div>
                   <div className="col-span-3 bg-gradient-to-br from-blue-900/40 via-purple-900/20 to-transparent rounded-2xl p-8 border border-white/10 flex items-center relative overflow-hidden group">
                      <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl" />
                      <div className="relative z-10 max-w-lg">
                        <div className="inline-flex items-center gap-1 text-xs text-blue-400 font-bold mb-3 uppercase tracking-widest bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                          Live Market
                        </div>
                        <h4 className="text-white font-black text-3xl mb-3 tracking-tight">The ultimate {category} deals</h4>
                        <p className="text-slate-400 mb-6 text-sm leading-relaxed">Instantly delivered to your email. Protected by True Star Escrow for 100% peace of mind. Ranked top seller globally.</p>
                        <Link href="/products" className="inline-flex bg-white text-slate-900 hover:bg-blue-50 px-8 py-3 rounded-xl text-sm font-black transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transform duration-200">
                          Explore Collection
                        </Link>
                      </div>
                   </div>
                </div>
              )}
            </div>
          ))}
          <Link href="/products" className="py-4 text-sm font-bold text-blue-400 hover:text-blue-300 ml-auto flex items-center gap-1 transition-colors">
            All Products <ChevronDown className="w-3 h-3 -rotate-90" />
          </Link>
        </nav>
      </header>
    </>
  );
}
