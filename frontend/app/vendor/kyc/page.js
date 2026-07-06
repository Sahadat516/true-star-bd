'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import { useApp } from '../../../components/AppContext'
import { Shield, Upload, CheckCircle, XCircle, Clock, AlertTriangle, FileText, Camera, Loader2, ArrowLeft } from 'lucide-react'

const KYC_STEPS = [
  { key: 'NOT_SUBMITTED', label: 'Not Submitted', icon: Clock, color: 'text-gray-400' },
  { key: 'SUBMITTED', label: 'Under Review', icon: Clock, color: 'text-yellow-400' },
  { key: 'UNDER_REVIEW', label: 'Under Review', icon: Clock, color: 'text-yellow-400' },
  { key: 'VERIFIED', label: 'Verified', icon: CheckCircle, color: 'text-green-400' },
  { key: 'REJECTED', label: 'Rejected', icon: XCircle, color: 'text-red-400' },
  { key: 'INFO_REQUESTED', label: 'Info Needed', icon: AlertTriangle, color: 'text-orange-400' },
]

export default function VendorKycPage() {
  const router = useRouter()
  const { user, vendor, loading: authLoading } = useApp()
  const [kyc, setKyc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [idCardImage, setIdCardImage] = useState('')
  const [selfieImage, setSelfieImage] = useState('')
  const [nidNumber, setNidNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploadField, setUploadField] = useState(null)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!mounted) return
    const token = localStorage.getItem('token')
    if (!token) { router.replace('/signin?role=vendor'); return }
    if (authLoading) return
    if (!user || user.role !== 'VENDOR') { router.replace('/signin?role=vendor'); return }

    fetch('/api/vendors/kyc/status', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setKyc(d.kyc || { kycStatus: 'NOT_SUBMITTED' })
        if (d.kyc) {
          setIdCardImage(d.kyc.idCardImage || '')
          setNidNumber(d.kyc.nidNumber || '')
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [mounted, user, authLoading])

  useEffect(() => {
    if (user?.phone) setPhone(user.phone)
  }, [user])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/upload/kyc', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: formData,
      })
      const d = await res.json()
      if (d.url) {
        if (uploadField === 'idCard') setIdCardImage(d.url)
        else if (uploadField === 'selfie') setSelfieImage(d.url)
      }
    } catch (e) { alert('Upload failed') }
    setUploading(false)
    setUploadField(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!idCardImage || !nidNumber) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/vendors/kyc/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ idCardImage, selfieImage: selfieImage || undefined, nidNumber, phone: phone || undefined }),
      })
      const d = await res.json()
      if (res.ok) {
        setKyc(prev => ({ ...prev, kycStatus: 'SUBMITTED', kycSubmittedAt: new Date().toISOString() }))
      } else {
        alert(d.error || 'Submission failed')
      }
    } catch (e) { alert('Network error') }
    setSubmitting(false)
  }

  const statusInfo = KYC_STEPS.find(s => s.key === kyc?.kycStatus) || KYC_STEPS[0]
  const StatusIcon = statusInfo.icon

  if (loading || authLoading) return <div className="min-h-screen bg-gray-900 flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <button onClick={() => router.push('/vendor/dashboard')} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-primary-500/20 rounded-2xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">KYC Verification</h1>
            <p className="text-sm text-gray-400 mt-1">Verify your identity to start selling on TRUE STAR BD</p>
          </div>
        </div>

        {/* Status Banner */}
        <div className={`rounded-2xl p-5 mb-8 border ${kyc?.kycStatus === 'VERIFIED' ? 'bg-green-500/10 border-green-500/30' : kyc?.kycStatus === 'REJECTED' ? 'bg-red-500/10 border-red-500/30' : kyc?.kycStatus === 'SUBMITTED' || kyc?.kycStatus === 'UNDER_REVIEW' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-gray-800/50 border-gray-700'}`}>
          <div className="flex items-center gap-4">
            <StatusIcon className={`w-10 h-10 ${statusInfo.color}`} />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{statusInfo.label}</h3>
              <p className="text-sm text-gray-400 mt-1">
                {kyc?.kycStatus === 'VERIFIED' ? 'Your identity has been verified. You can now list products and start selling.' :
                 kyc?.kycStatus === 'REJECTED' ? `Your KYC was rejected: ${kyc.rejectionReason}. Please resubmit with correct documents.` :
                 kyc?.kycStatus === 'INFO_REQUESTED' ? `Additional information needed: ${kyc.adminNotes || 'Please contact support.'}` :
                 kyc?.kycStatus === 'SUBMITTED' || kyc?.kycStatus === 'UNDER_REVIEW' ? 'Your documents are being reviewed by our team. This usually takes 24-48 hours.' :
                 'Please submit your identity documents to begin selling on TRUE STAR BD.'}
              </p>
              {kyc?.kycSubmittedAt && (
                <p className="text-xs text-gray-500 mt-2">Submitted: {new Date(kyc.kycSubmittedAt).toLocaleDateString()} {new Date(kyc.kycSubmittedAt).toLocaleTimeString()}</p>
              )}
            </div>
          </div>
        </div>

        {/* KYC Form - only show if not verified */}
        {kyc?.kycStatus !== 'VERIFIED' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-gray-800/50 rounded-2xl border border-gray-700 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Camera className="w-5 h-5 text-primary-400" /> Identity Documents</h2>

              {/* NID Number */}
              <div className="mb-5">
                <label className="block text-sm text-gray-400 mb-1.5">NID / Passport Number *</label>
                <input type="text" value={nidNumber} onChange={e => setNidNumber(e.target.value)}
                  placeholder="Enter your NID or passport number"
                  className="w-full px-4 py-2.5 bg-gray-900 border border-gray-600 rounded-xl text-white focus:border-primary-500 outline-none" required />
              </div>

              {/* ID Card Image */}
              <div className="mb-5">
                <label className="block text-sm text-gray-400 mb-1.5">ID Card Image (Front) *</label>
                <div className="flex items-center gap-4">
                  {idCardImage ? (
                    <div className="relative">
                      <img src={idCardImage} alt="ID Card" className="h-32 w-48 object-cover rounded-xl border border-gray-600" />
                      <button type="button" onClick={() => setIdCardImage('')} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs">✕</button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-32 w-48 rounded-xl border-2 border-dashed border-gray-600 hover:border-primary-500 cursor-pointer transition-colors bg-gray-900/50">
                      {uploading && uploadField === 'idCard' ? (
                        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                      ) : (
                        <><Upload className="w-8 h-8 text-gray-500 mb-1" /><span className="text-xs text-gray-500">Upload ID Card</span></>
                      )}
                      <input type="file" accept="image/*,.pdf" className="hidden" onChange={handleUpload} onClick={() => setUploadField('idCard')} />
                    </label>
                  )}
                </div>
              </div>

              {/* Selfie Image (optional) */}
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Selfie with ID (Optional)</label>
                <div className="flex items-center gap-4">
                  {selfieImage ? (
                    <div className="relative">
                      <img src={selfieImage} alt="Selfie" className="h-32 w-32 object-cover rounded-xl border border-gray-600" />
                      <button type="button" onClick={() => setSelfieImage('')} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs">✕</button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-32 w-32 rounded-xl border-2 border-dashed border-gray-600 hover:border-primary-500 cursor-pointer transition-colors bg-gray-900/50">
                      {uploading && uploadField === 'selfie' ? (
                        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
                      ) : (
                        <><Camera className="w-8 h-8 text-gray-500 mb-1" /><span className="text-xs text-gray-500">Upload Selfie</span></>
                      )}
                      <input type="file" accept="image/*" className="hidden" onChange={handleUpload} onClick={() => setUploadField('selfie')} />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-2xl border border-gray-700 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-primary-400" /> Contact Information</h2>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Phone Number *</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="Enter your phone number (e.g., 017XXXXXXXX)"
                  className="w-full px-4 py-2.5 bg-gray-900 border border-gray-600 rounded-xl text-white focus:border-primary-500 outline-none" required />
              </div>
            </div>

            <button type="submit" disabled={submitting || !idCardImage || !nidNumber || !phone}
              className="w-full py-3 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
              {submitting ? 'Submitting...' : 'Submit KYC Documents'}
            </button>
          </form>
        )}

        <div className="mt-8 p-4 bg-gray-800/30 rounded-xl border border-gray-700">
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><Shield className="w-4 h-4 text-primary-400" /> Why KYC?</h3>
          <ul className="text-xs text-gray-400 space-y-1 ml-5 list-disc">
            <li>Verify your identity to build trust with buyers</li>
            <li>Required before listing products on the marketplace</li>
            <li>Your documents are stored securely and never shared</li>
            <li>KYC helps prevent fraud and protects both buyers and sellers</li>
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  )
}