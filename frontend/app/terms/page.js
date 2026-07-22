'use client'

import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { Shield, FileText, CheckCircle, AlertTriangle, ScrollText } from 'lucide-react'

export default function TermsAndConditions() {
  const lastUpdated = 'July 7, 2026'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-2xl mb-4">
            <ScrollText className="w-8 h-8" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-4">
            Terms & Conditions
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Last Updated: {lastUpdated}
          </p>
        </div>

        <div className="card p-8 lg:p-12 prose prose-gray dark:prose-invert max-w-none">
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl p-5 mb-8 flex gap-4">
            <Shield className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <strong className="block mb-1 text-base">Agreement to Terms</strong>
              By accessing and using TRUE STAR BD (the "Platform"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you are prohibited from using or accessing this site.
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-500" /> 1. Overview and Scope
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
            TRUE STAR BD operates as a digital marketplace facilitating transactions between independent sellers ("Vendors") and buyers. We provide the infrastructure for these transactions, including our proprietary Escrow (GamerProtect) system, but we are not directly involved in the creation or direct supply of the digital items sold by third-party Vendors unless explicitly stated as "Sold by TRUE STAR BD".
          </p>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-primary-500" /> 2. User Accounts and KYC
          </h2>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300 mb-6">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Users must be at least 18 years of age to register for an account.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>To comply with international AML/CTF regulations, we require Identity Verification (KYC) for specific transactions and for all Vendor accounts.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>You are responsible for maintaining the confidentiality of your account credentials.</span>
            </li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary-500" /> 3. GamerProtect & Escrow System
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
            All payments made on the Platform are held in our secure Escrow system (GamerProtect). Funds are only released to the Vendor after the Buyer confirms successful delivery of the digital goods, or after a predefined auto-completion period (usually 3 to 7 days) if no dispute is raised.
          </p>
          <div className="bg-gray-50 dark:bg-[#131316] border border-gray-200 dark:border-gray-800 rounded-lg p-4 mt-2 mb-6">
            <h4 className="font-bold text-sm mb-2">Dispute Resolution</h4>
            <p className="text-sm text-gray-500">If an item is not delivered, or differs significantly from its description, the Buyer must raise a Dispute before the order auto-completes. Our support team will mediate the dispute based on chat logs and provided evidence.</p>
          </div>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary-500" /> 4. Prohibited Items and Actions
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
            Users may not list, buy, or sell any of the following:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300 mb-6">
            <li>Stolen or hacked accounts, or illegally obtained digital goods (e.g., credit card fraud).</li>
            <li>Software intended to harm or disrupt (malware, unauthorized bots, DDoS tools).</li>
            <li>Any physical goods (TRUE STAR BD is strictly a digital marketplace).</li>
            <li>Any transaction conducted outside of the TRUE STAR BD platform to bypass fees. Attempting to bypass the escrow system will result in immediate permanent account suspension.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4">5. Fees and Payouts</h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
            Registration and buying on the Platform are generally free, subject to payment gateway processing fees. Vendors are subject to a platform commission fee on successful sales. Payouts to Vendors are processed upon request and are subject to security clearance and anti-fraud checks.
          </p>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-4">6. Limitation of Liability</h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
            TRUE STAR BD shall not be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Platform.
          </p>

          <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-sm text-gray-500 mb-2">Have questions about our Terms & Conditions?</p>
            <a href="/contact" className="text-primary-600 font-semibold hover:underline">Contact our Legal Team</a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function UserIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
