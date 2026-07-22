'use client';
import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { motion } from 'framer-motion';
import { 
  FaCcVisa, FaCcMastercard, FaCcAmex, FaCcDiscover, FaCcJcb, FaCcPaypal, 
  FaAlipay, FaBitcoin, FaEthereum, FaMoneyCheckAlt, FaWallet, FaMoneyBillWave 
} from 'react-icons/fa';
import { 
  SiWechat, SiTether, SiBinance, SiLitecoin
} from 'react-icons/si';
export default function PaymentMethodsPage() {
  const paymentMethods = [
    {
      category: 'Mobile Banking (Bangladesh)',
      description: 'Instant verification and zero extra fees for local transactions.',
      methods: [
        { name: 'bKash', icon: '/payments_full/bkash.png', color: 'from-pink-500/20 to-pink-600/20', border: 'border-pink-500/50' },
        { name: 'Nagad', icon: '/payments_full/nagad.png', color: 'from-orange-500/20 to-orange-600/20', border: 'border-orange-500/50' },
        { name: 'Rocket', icon: '/gateways/rocket.svg', color: 'from-purple-500/20 to-purple-600/20', border: 'border-purple-500/50' },
        { name: 'Upay', icon: '/payments/upay.png', color: 'from-blue-500/20 to-yellow-500/20', border: 'border-blue-500/50' }
      ]
    },
    {
      category: 'International Cards',
      description: 'Secure SSL-encrypted gateway powered by Stripe.',
      methods: [
        { name: 'Visa', icon: '/payments_colored/visa.png', color: 'from-blue-500/20 to-blue-600/20', border: 'border-blue-500/50' },
        { name: 'Mastercard', icon: '/payments_colored/mastercard.png', color: 'from-orange-400/20 to-red-500/20', border: 'border-orange-500/50' },
        { name: 'Amex', icon: '/payments_colored/amex.png', color: 'from-blue-400/20 to-cyan-500/20', border: 'border-blue-400/50' },
        { name: 'Discover', icon: <FaCcDiscover className="text-orange-400 text-5xl" />, color: 'from-orange-500/20 to-orange-600/20', border: 'border-orange-500/50' },
        { name: 'JCB', icon: <FaCcJcb className="text-green-600 text-5xl" />, color: 'from-green-500/20 to-blue-600/20', border: 'border-green-500/50' },
        { name: 'UnionPay', icon: '/payments/unionpay.png', color: 'from-red-500/20 to-red-600/20', border: 'border-red-500/50' }
      ]
    },
    {
      category: 'Global E-Wallets',
      description: 'Fast, secure, and popular digital wallets worldwide.',
      methods: [
        { name: 'Google Pay', icon: '/gateways/google_pay.svg', color: 'from-blue-400/20 to-red-400/20', border: 'border-slate-500/50' },
        { name: 'Apple Pay', icon: '/gateways/apple_pay.svg', color: 'from-slate-400/20 to-slate-500/20', border: 'border-slate-500/50' },
        { name: 'PayPal', icon: '/gateways/paypal.svg', color: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/50' },
        { name: 'Skrill', icon: '/gateways/skrill.svg', color: 'from-purple-500/20 to-fuchsia-500/20', border: 'border-purple-500/50' },
        { name: 'Neteller', icon: '/gateways/neteller.svg', color: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/50' },
        { name: 'WebMoney', icon: '/payments/webmoney.png', color: 'from-blue-600/20 to-indigo-600/20', border: 'border-blue-600/50' },
        { name: 'Perfect Money', icon: '/gateways/perfect_money.svg', color: 'from-red-500/20 to-red-600/20', border: 'border-red-500/50' },
        { name: 'Alipay', icon: '/payments_colored/alipay.png', color: 'from-blue-500/20 to-blue-600/20', border: 'border-blue-500/50' },
        { name: 'WeChat Pay', icon: '/payments_colored/wechat.png', color: 'from-green-500/20 to-green-600/20', border: 'border-green-500/50' }
      ]
    },
    {
      category: 'Bank Transfers & Online Banking',
      description: 'Dual Endorsed bank transfers using trusted global and regional networks.',
      methods: [
        { name: 'Dual Currency Bank Transfer', icon: '/gateways/bank_transfer.svg', color: 'from-slate-400/20 to-slate-500/20', border: 'border-slate-400/50' },
        { name: 'Trustly', icon: '/payments/trustly.png', color: 'from-emerald-400/20 to-emerald-500/20', border: 'border-emerald-400/50' },
        { name: 'iDEAL', icon: '/payments/ideal.png', color: 'from-pink-500/20 to-pink-600/20', border: 'border-pink-500/50' },
        { name: 'SOFORT', icon: '/payments/sofort.png', color: 'from-red-500/20 to-red-600/20', border: 'border-red-500/50' },
        { name: 'Giropay', icon: '/payments/giropay.png', color: 'from-blue-500/20 to-red-500/20', border: 'border-blue-500/50' }
      ]
    },
    {
      category: 'Cryptocurrency & Web3',
      description: 'Fast, borderless payments via Binance Pay, Bybit, or on-chain transfers.',
      methods: [
        { name: 'USDT (Tether)', icon: '/gateways/usdt.svg', color: 'from-emerald-500/20 to-emerald-600/20', border: 'border-emerald-500/50' },
        { name: 'Binance Pay', icon: '/gateways/binance.svg', color: 'from-yellow-500/20 to-yellow-600/20', border: 'border-yellow-500/50' },
        { name: 'Bybit', icon: '/gateways/bybit.svg', color: 'from-yellow-400/20 to-yellow-500/20', border: 'border-yellow-400/50' },
        { name: 'Bitcoin', icon: '/payments_colored/bitcoin.png', color: 'from-orange-500/20 to-orange-600/20', border: 'border-orange-500/50' },
        { name: 'Ethereum', icon: '/payments_colored/ethereum.png', color: 'from-purple-500/20 to-purple-600/20', border: 'border-purple-500/50' },
        { name: 'Litecoin', icon: <SiLitecoin className="text-slate-500 text-4xl" />, color: 'from-slate-400/20 to-slate-500/20', border: 'border-slate-400/50' },
        { name: 'TRON (TRX)', icon: '/payments/tron.png', color: 'from-red-500/20 to-red-600/20', border: 'border-red-500/50' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 py-16 relative">
        {/* Background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0" />

        <div className="text-center mb-16 relative z-10">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-semibold mb-6">
            Secure Payments
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-6">Accepted Payment Methods</h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            True Star BD uses industry-leading encryption to protect your payment details. All purchases are backed by our TitanProtect Escrow system.
          </p>
        </div>

        <div className="space-y-12 relative z-10">
          {paymentMethods.map((group, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={group.category} 
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
            >
              <div className="mb-8 text-center md:text-left">
                <h2 className="text-2xl font-bold text-white mb-2">{group.category}</h2>
                <p className="text-slate-400">{group.description}</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {group.methods.map((method) => (
                  <div 
                    key={method.name}
                    className={`bg-gradient-to-br ${method.color} border ${method.border} rounded-2xl p-6 flex flex-col items-center justify-center gap-4 hover:-translate-y-1 transition-transform cursor-pointer`}
                  >
                    <div className="w-[120px] h-[70px] md:w-[160px] md:h-[85px] bg-white rounded-xl shadow-lg flex items-center justify-center p-2 md:p-3">
                      {typeof method.icon === 'string' ? (
                        <img 
                          src={method.icon} 
                          alt={method.name} 
                          className="max-h-[100%] max-w-[100%] object-contain" 
                        />
                      ) : (
                        method.icon
                      )}
                    </div>
                    <span className="font-bold text-white text-sm">{method.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center relative z-10">
          <div className="inline-flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-6 py-3 rounded-xl font-bold">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            100% Secure Checkout Guarantee
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
