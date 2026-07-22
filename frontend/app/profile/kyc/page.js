'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useApp } from '../../../components/AppContext'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import { Shield, ChevronRight, CheckCircle, Upload, AlertTriangle, User, Camera, FileText, Globe2, MapPin, Building2, CreditCard } from 'lucide-react'

export default function KYCVerification() {
  const { user } = useApp()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [docType, setDocType] = useState('nid')
  const [saving, setSaving] = useState(false)
  
  const [form, setForm] = useState({
    nationality: 'Bangladesh',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    dob: '',
    address: '',
    city: '',
    postalCode: '',
    idNumber: ''
  })
  const [files, setFiles] = useState({
    idFront: null,
    idBack: null,
    selfie: null,
    utilityBill: null
  })

  const handleNext = () => setStep(s => s + 1)
  const handlePrev = () => setStep(s => s - 1)

  const handleSubmit = async () => {
    setSaving(true)
    // In a real app, you would upload files to S3/Cloudinary first, then send URLs to API
    try {
      await new Promise(r => setTimeout(r, 1500)) // Simulate network
      alert('KYC Documents submitted successfully! Your application is under review.')
      router.push('/profile')
    } catch (e) {
      alert('Failed to submit KYC')
    }
    setSaving(false)
  }

  const steps = [
    { id: 1, title: 'Personal Info', icon: User },
    { id: 2, title: 'Identity Document', icon: CreditCard },
    { id: 3, title: 'Facial Verification', icon: Camera },
    { id: 4, title: 'Proof of Address', icon: MapPin },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a]">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/profile" className="text-sm text-primary-600 hover:underline mb-2 inline-block">← Back to Profile</Link>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Shield className="w-8 h-8 text-emerald-500" /> Identity Verification (KYC)
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">To comply with global financial regulations and ensure platform safety, we require you to verify your identity.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Progress Sidebar */}
          <div className="w-full lg:w-64 shrink-0">
            <div className="card p-5">
              <div className="space-y-6">
                {steps.map((s, i) => (
                  <div key={s.id} className="relative">
                    {i !== steps.length - 1 && <div className={`absolute top-8 bottom-[-24px] left-5 w-0.5 ${step > s.id ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-gray-700'}`}></div>}
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-colors ${step > s.id ? 'bg-emerald-500 text-white' : step === s.id ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 ring-4 ring-primary-500/20' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                        {step > s.id ? <CheckCircle className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className={`text-sm font-bold ${step === s.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'}`}>{s.title}</h4>
                        <p className="text-[10px] text-gray-400">{step > s.id ? 'Completed' : step === s.id ? 'In Progress' : 'Pending'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-4 card p-4 bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-blue-800 dark:text-blue-300 mb-1">Data Privacy</h4>
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 leading-relaxed">Your data is heavily encrypted using AES-256 and stored securely. We do not share your documents with third parties.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="flex-1">
            <div className="card p-6 lg:p-8 min-h-[500px] flex flex-col">
              
              {/* STEP 1: Personal Info */}
              {step === 1 && (
                <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold mb-6">Personal Information</h2>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 flex items-center gap-2"><Globe2 className="w-4 h-4 text-gray-400" /> Nationality</label>
                      <select value={form.nationality} onChange={e => setForm(p => ({...p, nationality: e.target.value}))} className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500">
                        <option>Bangladesh</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>India</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">Legal First Name</label>
                        <input value={form.firstName} onChange={e => setForm(p => ({...p, firstName: e.target.value}))} className="input-field py-3" placeholder="John" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">Legal Last Name</label>
                        <input value={form.lastName} onChange={e => setForm(p => ({...p, lastName: e.target.value}))} className="input-field py-3" placeholder="Doe" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Date of Birth</label>
                      <input type="date" value={form.dob} onChange={e => setForm(p => ({...p, dob: e.target.value}))} className="input-field py-3" />
                      <p className="text-xs text-gray-500 mt-1">You must be at least 18 years old.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Identity Document */}
              {step === 2 && (
                <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold mb-6">Identity Document</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium mb-3">Select Document Type</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: 'nid', name: 'National ID' },
                          { id: 'passport', name: 'Passport' },
                          { id: 'driving', name: 'Driver License' },
                        ].map(d => (
                          <div key={d.id} onClick={() => setDocType(d.id)} className={`cursor-pointer p-4 rounded-xl border text-center transition-all ${docType === d.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 shadow-md' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                            <CreditCard className={`w-6 h-6 mx-auto mb-2 ${docType === d.id ? 'text-primary-600' : 'text-gray-400'}`} />
                            <span className="text-sm font-medium block">{d.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Document Number</label>
                      <input value={form.idNumber} onChange={e => setForm(p => ({...p, idNumber: e.target.value}))} className="input-field py-3 font-mono" placeholder="e.g. 1234567890" />
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Upload Front</label>
                        <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors h-32">
                          <Upload className="w-6 h-6 text-primary-500 mb-2" />
                          <span className="text-sm font-medium">Click to upload</span>
                          <span className="text-[10px] text-gray-400 mt-1">JPG, PNG (Max 5MB)</span>
                        </div>
                      </div>
                      {docType !== 'passport' && (
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Upload Back</label>
                          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors h-32">
                            <Upload className="w-6 h-6 text-primary-500 mb-2" />
                            <span className="text-sm font-medium">Click to upload</span>
                            <span className="text-[10px] text-gray-400 mt-1">JPG, PNG (Max 5MB)</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Facial Verification */}
              {step === 3 && (
                <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold mb-4">Facial Verification</h2>
                  <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-6 flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800 dark:text-yellow-200">
                      <strong>Required:</strong> Please upload a clear selfie of yourself holding the ID document selected in the previous step, along with a handwritten note that says <strong>"TRUE STAR BD"</strong> and today's date.
                    </div>
                  </div>

                  <div className="border-2 border-dashed border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors mb-6">
                    <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center mb-4">
                      <Camera className="w-8 h-8 text-primary-600" />
                    </div>
                    <span className="text-base font-bold text-primary-700 dark:text-primary-400 mb-1">Take a Selfie or Upload Photo</span>
                    <span className="text-xs text-gray-500">Ensure your face, ID, and note are clearly visible</span>
                  </div>
                </div>
              )}

              {/* STEP 4: Proof of Address */}
              {step === 4 && (
                <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold mb-6">Proof of Address</h2>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" /> Residential Address</label>
                      <input value={form.address} onChange={e => setForm(p => ({...p, address: e.target.value}))} className="input-field py-3" placeholder="House 123, Road 4, Block A" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">City</label>
                        <input value={form.city} onChange={e => setForm(p => ({...p, city: e.target.value}))} className="input-field py-3" placeholder="Dhaka" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">Postal / Zip Code</label>
                        <input value={form.postalCode} onChange={e => setForm(p => ({...p, postalCode: e.target.value}))} className="input-field py-3" placeholder="1212" />
                      </div>
                    </div>
                    <div className="mt-6">
                      <label className="block text-sm font-medium mb-2">Upload Utility Bill or Bank Statement (Optional)</label>
                      <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <FileText className="w-6 h-6 text-primary-500 mb-2" />
                        <span className="text-sm font-medium">Upload Document (Not older than 3 months)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Controls */}
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                {step > 1 ? (
                  <button onClick={handlePrev} className="px-6 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors">Back</button>
                ) : <div />}
                
                {step < 4 ? (
                  <button onClick={handleNext} className="btn-primary px-8 flex items-center gap-2">Continue <ChevronRight className="w-4 h-4" /></button>
                ) : (
                  <button onClick={handleSubmit} disabled={saving} className="btn-primary px-8 flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 shadow-[0_8px_16px_rgba(16,185,129,0.2)]">
                    {saving ? 'Submitting...' : 'Submit Verification'} <CheckCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
