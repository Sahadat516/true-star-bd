'use client'

import { useState } from 'react'

const FALLBACK_BY_ID = {
  stripe: { bg: '#635BFF', text: 'stripe' },
  paypal: { bg: '#003087', text: 'PayPal' },
  bkash: { bg: '#E2136E', text: 'bKash' },
  nagad: { bg: '#F5842D', text: 'Nagad' },
  rocket: { bg: '#8C1515', text: 'Rocket' },
  sslcommerz: { bg: '#28A745', text: 'SSL' },
  bybit: { bg: '#1E3A5F', text: 'Bybit' },
  binance: { bg: '#F0B90B', text: 'Binance', dark: true },
  aamarpay: { bg: '#E74C3C', text: 'Aamarpay' },
  portwallet: { bg: '#2E86C1', text: 'Port' },
  bank_transfer: { bg: '#555', text: 'Bank' },
  usdt: { bg: '#26A17B', text: 'USDT' },
  google_pay: { bg: '#4285F4', text: 'GPay' },
  apple_pay: { bg: '#000', text: 'Apple' },
  upi: { bg: '#097C4E', text: 'UPI' },
  visa: { bg: '#1A1F71', text: 'Visa' },
  mastercard: { bg: '#EB001B', text: 'MC' },
}

const getSources = (id) => [
  `/gateways/${id}.png`,
  `/gateways/${id}.jpg`,
  `/gateways/${id}.svg`,
]

const LOGO_SOURCES = {
  stripe: [...getSources('stripe'), 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg'],
  paypal: [...getSources('paypal'), 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg'],
  bkash: [...getSources('bkash'), 'https://scripts.pay.bka.sh/logo/bkash_logo.svg', 'https://logos-download.com/wp-content/uploads/2022/01/BKash_Logo.png', 'https://freelogopng.com/images/all_img/1656227518bkash-logo-png.png'],
  nagad: [...getSources('nagad'), 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png', 'https://freelogopng.com/images/all_img/1679248787Nagad-Logo.png'],
  rocket: [...getSources('rocket'), 'https://upload.wikimedia.org/wikipedia/commons/4/45/Rocket_mobile_banking_logo.svg', 'https://seeklogo.com/images/D/dutch-bangla-rocket-logo-B4D104E752-seeklogo.com.png'],
  sslcommerz: [...getSources('sslcommerz'), 'https://securepay.sslcommerz.com/public/image/sslcommerz.png'],
  aamarpay: [...getSources('aamarpay'), 'https://secure.aamarpay.com/images/logo/aamarpay_logo.png'],
  portwallet: [...getSources('portwallet'), 'https://www.portwallet.com/assets/img/portwallet-logo.png'],
  perfect_money: [...getSources('perfect_money'), 'https://logo.clearbit.com/perfectmoney.is', 'https://logo.clearbit.com/perfectmoney.com', 'https://perfectmoney.com/img/pm_logo.png'],
  skrill: [...getSources('skrill'), 'https://logo.clearbit.com/skrill.com', 'https://upload.wikimedia.org/wikipedia/commons/3/30/Skrill_logo.svg'],
  neteller: [...getSources('neteller'), 'https://logo.clearbit.com/neteller.com', 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Neteller_logo.svg'],
  bank_transfer: [...getSources('bank_transfer'), 'https://cdn-icons-png.flaticon.com/512/2830/2830284.png'],
  upi: [...getSources('upi'), 'https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg'],
  bybit: [...getSources('bybit'), 'https://upload.wikimedia.org/wikipedia/commons/1/1b/Bybit_Logo.svg'],
  binance: [...getSources('binance'), 'https://upload.wikimedia.org/wikipedia/commons/1/15/Binance_logo.svg'],
  usdt: [...getSources('usdt'), 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Tether_Logo.svg'],
  google_pay: [...getSources('google_pay'), 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg'],
  apple_pay: [...getSources('apple_pay'), 'https://upload.wikimedia.org/wikipedia/commons/b/b0/Apple_Pay_logo.svg'],
  visa: [...getSources('visa'), 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg'],
  mastercard: [...getSources('mastercard'), 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Mastercard_2019_logo.svg'],
}

function SvgFallback({ id }) {
  const s = FALLBACK_BY_ID[id] || { bg: '#999', text: '?' }
  return (
    <svg viewBox="0 0 40 28" className="w-full h-full shrink-0">
      <rect width="40" height="28" rx="4" fill={s.bg} />
      <text x="20" y="18" textAnchor="middle" fill={s.dark ? '#1E1E1E' : '#fff'} fontFamily="Arial" fontWeight="bold" fontSize={10}>{s.text}</text>
    </svg>
  )
}

export function GatewayImage({ id, name, className = '' }) {
  const [failedCount, setFailedCount] = useState(0)
  const sources = LOGO_SOURCES[id?.toLowerCase()] || []

  if (failedCount >= sources.length || sources.length === 0) {
    return <SvgFallback id={id?.toLowerCase()} />
  }

  return (
    <img
      src={sources[failedCount]}
      alt={name}
      className={`w-full h-full object-contain ${className}`}
      onError={() => setFailedCount(c => c + 1)}
    />
  )
}

export default function GatewayIcon({ id, name, iconOnly = false }) {
  if (iconOnly) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <GatewayImage id={id} name={name} />
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3">
      <div className="w-12 h-8 shrink-0 flex items-center justify-center bg-white rounded shadow-sm border border-gray-100 dark:border-gray-700 p-1">
        <GatewayImage id={id} name={name} />
      </div>
      <span className="text-sm font-semibold whitespace-nowrap">{name}</span>
    </div>
  )
}
