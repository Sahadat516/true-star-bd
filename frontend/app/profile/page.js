'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useApp } from '../../components/AppContext'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { User, Mail, Phone, MapPin, Calendar, Shield, Save, Camera, Star } from 'lucide-react'

function ProfileContent() {
  const { user, logout } = useApp()
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', country: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) setForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '', country: user.country || '' })
  }, [user])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(form),
      })
      if (res.ok) alert('Profile updated!')
    } catch (e) {}
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">My Account</h1>
        <div className="card p-6 lg:p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-3 relative">
              <span className="text-white font-bold text-2xl">{user?.firstName?.[0]?.toUpperCase() || 'U'}</span>
              <button className="absolute bottom-0 right-0 w-7 h-7 bg-gray-800 rounded-full flex items-center justify-center"><Camera className="w-3.5 h-3.5 text-white" /></button>
            </div>
            <h2 className="text-xl font-semibold">{user?.firstName} {user?.lastName}</h2>
            <p className="text-sm text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>

            {/* LEVEL UP SYSTEM UI */}
            <div className="mt-6 max-w-sm mx-auto bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 p-4 rounded-xl border border-primary-100 dark:border-primary-800/30">
              <div className="flex justify-between items-end mb-2">
                <div className="text-left">
                  <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold uppercase tracking-wider">Account Level</p>
                  <p className="text-2xl font-bold flex items-center gap-2">
                    <span className="bg-gradient-to-r from-orange-400 to-yellow-500 text-transparent bg-clip-text">Level {user?.level || 1}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 font-medium">{user?.xp || 0} / {((user?.level || 1) * 1000)} XP</p>
                </div>
              </div>
              
              <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-gradient-to-r from-orange-400 to-yellow-500 rounded-full relative" style={{ width: `${Math.min(100, ((user?.xp || 0) / ((user?.level || 1) * 1000)) * 100)}%` }}>
                  <div className="absolute top-0 right-0 bottom-0 left-0 overflow-hidden rounded-full">
                    <div className="w-full h-full animate-[marquee_2s_linear_infinite] opacity-30 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_25%,rgba(255,255,255,0.5)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.5)_75%,rgba(255,255,255,0.5)_100%)] bg-[length:1rem_1rem]"></div>
                  </div>
                </div>
              </div>
              
              <p className="text-[11px] text-gray-500 flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5 text-yellow-500" /> Buy or sell products to earn XP and level up!
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div><label className="block text-sm font-medium mb-1">First Name</label><input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} className="input-field" /></div>
            <div><label className="block text-sm font-medium mb-1">Last Name</label><input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} className="input-field" /></div>
            <div><label className="block text-sm font-medium mb-1">Email</label><input value={user?.email || ''} disabled className="input-field opacity-60" /></div>
            <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="input-field" /></div>
            <div><label className="block text-sm font-medium mb-1">Country</label><input value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} className="input-field" /></div>
          </div>

          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <hr className="my-6 border-gray-200 dark:border-gray-700" />
          <div className="space-y-3 text-sm">
            <h3 className="font-semibold">Account Info</h3>
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800"><span className="text-gray-500">Member Since</span><span className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800"><span className="text-gray-500">Email Verified</span><span className={`font-semibold ${user?.emailVerified ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-500'}`}>{user?.emailVerified ? 'Yes' : 'No'}</span></div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800">
              <span className="text-gray-500">Identity Verification (KYC)</span>
              {user?.status === 'ACTIVE' ? (
                <span className="flex items-center gap-1 text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-md"><Shield className="w-3.5 h-3.5" /> Verified</span>
              ) : (
                <Link href="/profile/kyc" className="flex items-center gap-1 text-primary-600 hover:text-primary-700 font-bold bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 rounded-lg transition-colors">
                  Verify Now <Shield className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
            <div className="flex justify-between items-center py-2"><span className="text-gray-500">2FA Security</span><span className="text-gray-400">Not enabled</span></div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function Profile() {
  return <ProfileContent />
}
