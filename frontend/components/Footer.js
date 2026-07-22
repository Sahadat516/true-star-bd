'use client';
import React from 'react';
import Link from 'next/link';
import { Shield, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#020308] border-t border-white/5 pt-20 pb-8 px-4 md:px-8 relative z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#05081a]/50 pointer-events-none" />
      
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16 text-sm relative z-10">
        <div className="col-span-1 lg:col-span-2 pr-8">
          <Link href="/" className="text-2xl font-black text-white flex items-center gap-3 mb-6 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <span className="text-white text-xl font-bold tracking-tighter">TS</span>
            </div>
            <span className="tracking-tight">TRUE STAR BD</span>
          </Link>
          <p className="text-slate-400 mb-8 max-w-sm leading-relaxed text-sm">
            The most secure global platform for premium game accounts, software licenses, and digital subscriptions. Engineered for trust and speed.
          </p>
          
          <div className="space-y-3 text-slate-400 text-xs font-medium mb-8">
            <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-blue-400" /> 73, Lion Shopping Complex, Tejgaon, Dhaka, BD</div>
            <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-blue-400" /> +880-1812-054785</div>
            <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-blue-400" /> truestarbdltd.2018@gmail.com</div>
          </div>

          <div className="flex gap-4">
             <div className="bg-white/5 hover:bg-white/10 transition-colors p-2.5 rounded-xl border border-white/10 flex items-center justify-center"><img src="/gateways/visa.svg" className="h-5 w-auto object-contain opacity-80" alt="Visa" /></div>
             <div className="bg-white/5 hover:bg-white/10 transition-colors p-2.5 rounded-xl border border-white/10 flex items-center justify-center"><img src="/gateways/mastercard.svg" className="h-5 w-auto object-contain opacity-80" alt="Mastercard" /></div>
             <div className="bg-white/5 hover:bg-white/10 transition-colors p-2.5 rounded-xl border border-white/10 flex items-center justify-center"><img src="/gateways/usdt.svg" className="h-5 w-auto object-contain opacity-80" alt="USDT" /></div>
          </div>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest opacity-80">Marketplace</h4>
          <ul className="space-y-4 text-slate-400 font-medium text-sm">
            <li><Link href="/products" className="hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span>Game Accounts</Link></li>
            <li><Link href="/products" className="hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span>Subscriptions</Link></li>
            <li><Link href="/products" className="hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span>Software Licenses</Link></li>
            <li><Link href="/products" className="hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span>Gift Cards</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest opacity-80">Company & Legal</h4>
          <ul className="space-y-4 text-slate-400 font-medium text-sm">
            <li><Link href="/about" className="hover:text-blue-400 transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-blue-400 transition-colors">Contact Support</Link></li>
            <li><Link href="/terms" className="hover:text-blue-400 transition-colors">Terms of Service</Link></li>
            <li><Link href="/refund" className="hover:text-blue-400 transition-colors">Refund Policy</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest opacity-80">Business Hub</h4>
          <ul className="space-y-4 text-slate-400 font-medium text-sm">
            <li><Link href="/vendor" className="hover:text-blue-400 transition-colors">Sell on True Star</Link></li>
            <li><Link href="/affiliate" className="hover:text-blue-400 transition-colors">Affiliate Partner</Link></li>
            <li><Link href="/api-docs" className="hover:text-blue-400 transition-colors">Developer API</Link></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-[1400px] mx-auto border-t border-white/5 pt-8 flex flex-col items-center gap-6 text-xs font-medium text-slate-500 text-center relative z-10">
        
        <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-full text-blue-400 mb-2">
          <Shield className="w-4 h-4" />
          <span>Secured by TitanProtect™ Escrow Network</span>
        </div>

        <div className="flex flex-wrap justify-center gap-4 text-[11px] text-slate-400/80">
           <span>Reg No: <strong className="text-white/60 font-mono">C-145542/2018</strong></span> |
           <span>Trade License: <strong className="text-white/60 font-mono">TRAD/DNCC/090575/2022</strong></span> |
           <span>BIN: <strong className="text-white/60 font-mono">001402868-0402</strong></span>
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-between w-full gap-4 pt-4 border-t border-white/5 text-slate-500">
          <p>© {new Date().getFullYear()} TRUE STAR BD LIMITED. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-slate-300 transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="/sitemap" className="hover:text-slate-300 transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
