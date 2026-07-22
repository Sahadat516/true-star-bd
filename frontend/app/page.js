'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Zap, Lock, Globe, ChevronRight, Star, Search, Sparkles, TrendingUp, Gamepad2, Layers } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingListings, setTrendingListings] = useState([]);

  useEffect(() => {
    setMounted(true);
    fetch('/api/products?limit=8&sort=popular')
      .then(res => res.json())
      .then(data => {
        if (data && data.products) {
          const mapped = data.products.map(p => ({
            id: p.id,
            slug: p.slug,
            title: p.name,
            category: p.category?.name || 'Digital',
            price: p.price,
            image: p.image || 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=600&h=800&fit=crop&q=80',
            rating: p.avgRating ? `${(p.avgRating * 20).toFixed(1)}%` : '99.8%',
            orders: p.salesCount || '10K+'
          }));
          setTrendingListings(mapped);
        }
      })
      .catch(console.error);
  }, []);

  const features = [
    { icon: <ShieldCheck className="w-8 h-8 text-blue-400" />, title: 'Ironclad Escrow', desc: 'Your funds are secured until the transaction is successfully completed.' },
    { icon: <Zap className="w-8 h-8 text-amber-400" />, title: 'Instant Delivery', desc: 'Automated API dispatch ensures you get your digital assets immediately.' },
    { icon: <Lock className="w-8 h-8 text-purple-400" />, title: 'Enterprise Security', desc: 'Bank-grade encryption protects your personal data and payments.' },
    { icon: <Globe className="w-8 h-8 text-emerald-400" />, title: 'Global Network', desc: 'Access verified premium sellers from across the globe, 24/7.' }
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#03050c] text-slate-300 font-sans selection:bg-blue-600/30 selection:text-blue-200 relative overflow-hidden">
      
      {/* Dynamic Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-blue-600/15 rounded-full blur-[140px] pointer-events-none mix-blend-screen animate-pulse-slow" />
      <div className="absolute top-[20%] right-[-10%] w-[50vw] h-[50vw] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-20%] left-[20%] w-[40vw] h-[40vw] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse-slow" style={{ animationDelay: '2s' }} />

      <Header />

      <main className="relative z-10 max-w-[1400px] mx-auto px-4 md:px-8 pt-20 pb-24">
        
        {/* WORLD-CLASS HERO SECTION */}
        <section className="relative flex flex-col items-center justify-center text-center min-h-[70vh] mb-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center w-full max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-sm font-medium mb-8 backdrop-blur-md shadow-lg shadow-blue-500/5">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>Next-Gen Premium Digital Marketplace</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-outfit font-black text-white leading-[1.05] mb-6 tracking-tight">
              Level Up Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 animate-glow">
                Digital Arsenal.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed">
              The world's most secure escrow platform for premium Game Accounts, Software Licenses, and Subscriptions. Instant delivery, zero friction.
            </p>
            
            {/* Enterprise Search Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="w-full max-w-2xl relative mb-12"
            >
              <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-slate-400" />
              </div>
              <input 
                type="text" 
                placeholder="Search for Valorant, Netflix, ChatGPT..." 
                className="w-full pl-14 pr-6 py-5 bg-white/[0.03] border border-white/10 rounded-2xl text-lg text-white placeholder-slate-500 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all shadow-2xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="absolute inset-y-2 right-2 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg">
                Search
              </button>
            </motion.div>

            <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
              <span className="flex items-center gap-2"><Gamepad2 className="w-4 h-4 text-cyan-400" /> 500+ Games</span>
              <span className="flex items-center gap-2"><Layers className="w-4 h-4 text-purple-400" /> 10k+ Software Subs</span>
              <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Escrow</span>
            </div>

          </motion.div>
        </section>

        {/* TRENDING CAROUSEL SECTION */}
        <section className="mb-24 relative">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-outfit font-bold text-white flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-blue-500" /> Trending Now
              </h2>
            </div>
            <Link href="/products" className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {trendingListings.map((item, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                key={item.id} 
              >
                <Link href={`/product/${item.slug}`} className="group block relative rounded-2xl bg-[#0f1423] border border-white/5 overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgba(59,130,246,0.15)] hover:border-blue-500/30 hover:-translate-y-1 flex flex-col h-full">
                  <div className="relative w-full aspect-[3/4] overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f1423] via-transparent to-transparent opacity-80" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg text-xs font-bold text-white border border-white/10 uppercase tracking-wider">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1 relative z-10 -mt-8 bg-gradient-to-t from-[#0f1423] via-[#0f1423] to-transparent">
                    <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 group-hover:text-blue-400 transition-colors">{item.title}</h3>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex items-center gap-1 text-xs text-amber-400 font-medium">
                        <Star className="w-3 h-3 fill-amber-400" /> {item.rating}
                      </div>
                      <span className="text-slate-600 text-xs">•</span>
                      <span className="text-slate-400 text-xs">{item.orders} sold</span>
                    </div>
                    <div className="mt-auto flex justify-between items-end">
                      <span className="text-xl font-black text-white">${item.price}</span>
                      <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                        <ChevronRight className="w-4 h-4 text-white" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ENTERPRISE FEATURES */}
        <section className="py-20 relative border-t border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-outfit font-bold text-white mb-4">Engineered for Trust</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">We've built the most reliable, high-performance ecosystem for digital asset trading.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="p-8 bg-white/[0.01] border border-white/5 rounded-3xl hover:bg-white/[0.03] transition-colors group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-lg">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
