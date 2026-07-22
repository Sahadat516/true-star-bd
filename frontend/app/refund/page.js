'use client'

import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { ShieldAlert, RefreshCcw, CheckCircle, XCircle, Clock } from 'lucide-react'

export default function RefundPolicy() {
  const lastUpdated = 'July 7, 2026'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-2xl mb-4">
            <RefreshCcw className="w-8 h-8" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-4">
            Refund & Cancellation Policy
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Last Updated: {lastUpdated}
          </p>
        </div>

        <div className="card p-8 lg:p-12 prose prose-gray dark:prose-invert max-w-none">
          <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-xl p-5 mb-8 flex gap-4">
            <ShieldAlert className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-sm text-emerald-800 dark:text-emerald-200">
              <strong className="block mb-1 text-base">GamerProtect Guarantee</strong>
              As a digital marketplace, TRUE STAR BD holds your payment securely in escrow until the order is successfully delivered. If the vendor fails to deliver your digital product, you are guaranteed a 100% refund.
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" /> 1. When are refunds allowed?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
            You are eligible for a full refund under the following circumstances:
          </p>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300 mb-6 list-disc pl-5">
            <li><strong>Non-Delivery:</strong> The vendor does not deliver the item within the guaranteed delivery time frame.</li>
            <li><strong>Defective or Invalid Goods:</strong> The digital code, account, or item provided by the vendor is invalid, banned, or does not match the product description at the time of delivery.</li>
            <li><strong>Order Cancellation (Pre-Delivery):</strong> You request a cancellation before the vendor has shipped the order or started the boosting service. If the vendor accepts the cancellation, you will be refunded.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" /> 2. When are refunds NOT allowed?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
            Because digital goods cannot be physically returned, refunds are generally <strong>NOT</strong> provided in the following cases:
          </p>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300 mb-6 list-disc pl-5">
            <li><strong>Change of Mind:</strong> You simply changed your mind or purchased the wrong item (e.g., wrong region code, wrong platform) after the working product has been delivered.</li>
            <li><strong>Successful Delivery:</strong> The working product or account details were successfully delivered and verified to be functional.</li>
            <li><strong>Post-Delivery Issues:</strong> The account or item was banned or lost due to your own actions (e.g., using cheats, violating game terms of service) after a successful handover.</li>
            <li><strong>Order Auto-Completion:</strong> The system automatically completed the order (usually after 3-7 days of delivery) because no dispute was raised by the buyer.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4">
            3. Dispute & Resolution Process
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
            If you receive a defective item, you must NOT confirm the delivery. Instead, you must open a <strong>Dispute</strong> through your order dashboard immediately.
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300 mb-6">
            <li><strong>Open Dispute:</strong> Go to 'My Orders', select the order, and click 'Open Dispute'.</li>
            <li><strong>Provide Evidence:</strong> You must upload clear, unedited screenshots or video recording proving the invalidity of the code or account login failure.</li>
            <li><strong>Vendor Response:</strong> The vendor will have 48 hours to either provide a replacement, issue a refund, or counter the dispute with their own proof of delivery.</li>
            <li><strong>Admin Mediation:</strong> If an agreement cannot be reached, TRUE STAR BD's Dispute Team will step in, review the chat logs and evidence from both sides, and make a final binding decision.</li>
          </ol>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" /> 4. Refund Processing Time
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
            Once a refund is approved by the vendor or the admin team, it will be processed immediately. However, depending on your original payment method, the funds may take <strong>3 to 7 business days</strong> to reflect in your bank account, bKash, or card balance. If you choose to receive the refund in your TRUE STAR BD Store Wallet, the funds will be credited instantly for your next purchase.
          </p>

          <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-sm text-gray-500 mb-2">Need to request a refund for an order?</p>
            <a href="/orders" className="btn-primary inline-flex mt-2 px-6 py-2.5 rounded-lg text-sm">Go to My Orders</a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
