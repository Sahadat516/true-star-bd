'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CheckoutPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setSuccess(true);
    }, 2500);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 max-w-md w-full text-center shadow-[0_0_50px_rgba(34,197,94,0.2)]"
        >
          <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-3xl font-bold mb-4">Payment Successful!</h2>
          <p className="text-slate-400 mb-8">Your digital asset is ready. We've sent the license key and instructions to your email.</p>
          <Link href="/dashboard" className="block w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition font-medium">
            Go to Dashboard
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col">
      <nav className="p-6 border-b border-white/5 flex items-center justify-between bg-slate-950/50 backdrop-blur-md">
        <Link href="/products" className="flex items-center gap-2 text-slate-400 hover:text-white transition">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Catalog
        </Link>
        <div className="text-xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
          TRUE STAR SECURE CHECKOUT
        </div>
      </nav>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start pt-12">
        {/* Order Summary */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8"
        >
          <h2 className="text-2xl font-semibold mb-6">Order Summary</h2>
          <div className="flex gap-4 mb-6">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">ChatGPT Plus 1-Year Shared</h3>
              <p className="text-sm text-slate-400">Instant Delivery via Email</p>
              <div className="mt-2 font-bold text-lg">$49.99</div>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-4 space-y-3">
            <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>$49.99</span></div>
            <div className="flex justify-between text-slate-400"><span>Platform Fee</span><span>$1.00</span></div>
            <div className="flex justify-between text-slate-400"><span>Taxes</span><span>$0.00</span></div>
            <div className="border-t border-white/10 pt-3 flex justify-between font-bold text-xl">
              <span>Total</span>
              <span>$50.99</span>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex gap-3 text-sm text-blue-200">
            <svg className="w-5 h-5 flex-shrink-0 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p>You are purchasing a digital asset. The credentials will be delivered instantly after payment confirmation.</p>
          </div>
        </motion.div>

        {/* Payment Form */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-fuchsia-600/10 blur-3xl rounded-full" />
          <h2 className="text-2xl font-semibold mb-6">Payment Details</h2>
          
          <div className="flex gap-2 mb-6">
            <div className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium border border-blue-500 flex-1 text-center cursor-pointer">Credit Card</div>
            <div className="px-4 py-2 bg-white/5 hover:bg-white/10 transition border border-white/10 rounded-lg text-sm font-medium flex-1 text-center cursor-pointer">Crypto (USDT)</div>
          </div>

          <form onSubmit={handlePayment} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Email Address (For Delivery)</label>
              <input type="email" required className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition" placeholder="you@example.com" />
            </div>
            
            <div>
              <label className="block text-sm text-slate-400 mb-1">Card Information</label>
              <div className="bg-black/30 border border-white/10 rounded-xl p-1">
                <input type="text" required className="w-full bg-transparent px-3 py-2 text-white focus:outline-none placeholder:text-slate-600" placeholder="Card number" />
                <div className="flex border-t border-white/10">
                  <input type="text" required className="w-1/2 bg-transparent px-3 py-2 text-white border-r border-white/10 focus:outline-none placeholder:text-slate-600" placeholder="MM / YY" />
                  <input type="text" required className="w-1/2 bg-transparent px-3 py-2 text-white focus:outline-none placeholder:text-slate-600" placeholder="CVC" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Name on Card</label>
              <input type="text" required className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition" placeholder="John Doe" />
            </div>

            <button 
              type="submit" 
              disabled={isProcessing}
              className="w-full py-4 mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition text-white font-bold text-lg shadow-[0_0_20px_rgba(79,70,229,0.4)] disabled:opacity-70 disabled:cursor-wait relative flex justify-center items-center h-[56px]"
            >
              {isProcessing ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                `Pay $50.99`
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 text-slate-500 text-xs">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            Secured by 256-bit SSL Encryption
          </div>
        </motion.div>
      </main>
    </div>
  );
}
