'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useApp } from './AppContext'
import { ShoppingCart, User, Menu, X, ChevronDown, Search, Sun, Moon, Globe, LogOut, LayoutDashboard, Package, Bell, TrendingUp, Grid3X3, Sparkles, MessageCircle, CheckCheck, ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function Header() {
  const router = useRouter()
  const { user, vendor, cart, cartCount, theme, language, toggleTheme, changeLanguage, logout, notifications, unreadCount, markNotificationRead, markAllRead, loadNotifications } = useApp()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [categories, setCategories] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [showSearch, setShowSearch] = useState(false)
  const [siteSettings, setSiteSettings] = useState({})
  const [activeMega, setActiveMega] = useState(null)
  const searchRef = useRef(null)
  const userMenuRef = useRef(null)
  const megaTimeout = useRef(null)

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(d => setCategories((d.categories || []).sort((a,b) => a.name.localeCompare(b.name)))).catch(() => {})
    fetch('/api/cms/settings').then(r => r.json()).then(d => {
      const s = {}; (d.settings || []).forEach(item => { s[item.key] = item.value })
      setSiteSettings(s)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const handleClick = (e) => { if (notifOpen && !e.target.closest('.notif-wrap')) setNotifOpen(false) }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [notifOpen])

  useEffect(() => {
    if (searchQuery.length > 1) {
      fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`).then(r => r.json()).then(d => setSearchResults(d.suggestions?.products || [])).catch(() => {})
    } else setSearchResults([])
  }, [searchQuery])

  const langs = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'ar', name: 'Arabic', native: 'العربية' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'es', name: 'Spanish', native: 'Español' },
  ]

  const t = (key) => {
    const translations = {
      en: { search: 'Search...', cart: 'Cart', signIn: 'Sign In', signUp: 'Sign Up', myAccount: 'My Account', dashboard: 'Dashboard', myOrders: 'My Orders', chat: 'Chat', becomeVendor: 'Sell', support: 'Support', allCat: 'All Categories', trending: 'Trending', topUp: 'Top Up', bestSellers: 'Best Sellers', newArrivals: 'New Arrivals' },
      bn: { search: 'অনুসন্ধান...', cart: 'কার্ট', signIn: 'সাইন ইন', signUp: 'নিবন্ধন', myAccount: 'আমার অ্যাকাউন্ট', dashboard: 'ড্যাশবোর্ড', myOrders: 'আমার অর্ডার', chat: 'চ্যাট', becomeVendor: 'বিক্রি করুন', support: 'সাহায্য', allCat: 'সব ক্যাটাগরি', trending: 'ট্রেন্ডিং', topUp: 'টপ আপ', bestSellers: 'বেস্ট সেলার', newArrivals: 'নতুন' },
    }
    return translations[language]?.[key] || translations.en[key] || key
  }

  const topCats = categories.filter(c => !c.parentId)

  const catIcons = {
    'Gift Cards': '🎁', 'Games': '🎮', 'Game coins': '🪙', 'Items': '💎', 'Accounts': '👤',
    'Skins': '🎨', 'Boosting': '⚡', 'Game Coaching': '🎯', 'GamePal': '🤝',
    'Telco': '📱', 'Top Up': '🔋', 'Software & Apps': '💻', 'Payment Cards': '💳',
    'Digital Products': '📦',
  }

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false)
      if (!e.target.closest('.notif-wrap')) setNotifOpen(false)
      if (!e.target.closest('.user-menu-wrap')) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#111216] border-b border-gray-200 dark:border-gray-800 shadow-sm transition-colors">
      {/* Top Main Header */}
      <div className="max-w-[1400px] mx-auto px-4">
        <div className="flex items-center justify-between h-[64px] md:h-[72px]">
          
          {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0 mr-4 lg:mr-8">
            <img src={siteSettings.company_logo || "/ts_logo_clean.svg"} alt="Logo" className="h-8 md:h-10 w-auto" />
            <div className="hidden sm:block">
              <h1 className="text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase">{siteSettings.company_name || 'TRUE STAR BD'}</h1>
            </div>
          </Link>

          {/* Search bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-[600px] mr-6" ref={searchRef}>
            <div className="relative w-full flex items-center bg-gray-100 dark:bg-[#1a1b20] rounded-full h-11 border-2 border-transparent focus-within:border-primary-500/50 transition-colors shadow-inner">
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && searchQuery.trim()) { router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`); setSearchQuery(''); } }}
                placeholder="Search games, services, or products..."
                className="flex-1 bg-transparent pl-5 pr-12 py-2 text-sm text-gray-900 dark:text-gray-100 outline-none placeholder:text-gray-500 font-medium" />
              <button onClick={() => { if (searchQuery.trim()) { router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`); setSearchQuery(''); } }}
                className="absolute right-1 w-9 h-9 rounded-full bg-primary-600 hover:bg-primary-500 text-white flex items-center justify-center transition-colors shadow-sm">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2 md:gap-4 text-gray-600 dark:text-gray-300">
            {/* Mobile Search Toggle */}
            <button onClick={() => setShowSearch(!showSearch)} className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <Search className="w-5 h-5" />
            </button>

            {/* Sell Button */}
            <Link href="/signup?role=vendor" className="hidden lg:flex items-center font-bold text-sm hover:text-primary-600 transition-colors">
              Sell
            </Link>
            
            <div className="hidden lg:block w-px h-5 bg-gray-300 dark:bg-gray-700 mx-1"></div>

            {/* Language / Region */}
            <button className="hidden sm:flex items-center gap-1 font-bold text-sm hover:text-primary-600 transition-colors">
              EN <span className="text-gray-300 dark:text-gray-600 mx-1">|</span> BDT
            </button>

            {/* Theme Toggle */}
            <button onClick={toggleTheme} className="hidden sm:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>

            {/* Notifications */}
            {user && (
              <div className="relative notif-wrap hidden sm:block">
                <button onClick={() => setNotifOpen(!notifOpen)}
                  className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Cart */}
            <Link href="/cart" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors group flex items-center gap-1.5">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">{cartCount}</span>
              )}
            </Link>

            {/* User / Sign In */}
            {user ? (
              <div className="relative user-menu-wrap">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold shadow-md hover:shadow-lg transition-all border-2 border-white dark:border-gray-800">
                  {user.firstName?.[0]}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-64 bg-white dark:bg-[#1a1b20] rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 py-2 z-50 animate-fade-in text-gray-800 dark:text-gray-200 text-sm">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                      <p className="font-bold truncate">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                        <LayoutDashboard className="w-4 h-4 text-gray-400" /> Dashboard
                      </Link>
                      <Link href="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                        <Package className="w-4 h-4 text-gray-400" /> My Orders
                      </Link>
                      <button onClick={() => { logout(); setUserMenuOpen(false); }} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 text-red-600 w-full font-medium">
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3 ml-2">
                <Link href="/signin" className="text-sm font-bold text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors">Sign In</Link>
                <Link href="/signup" className="text-sm font-bold text-white bg-primary-600 hover:bg-primary-500 px-5 py-2 rounded-full transition-colors shadow-sm">Sign Up</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Second Nav Bar (Categories) */}
      <div className="hidden md:block border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#111216]">
        <div className="max-w-[1400px] mx-auto px-4 flex items-center gap-1 overflow-x-auto hide-scrollbar">
          {topCats.map((cat, i) => (
            <Link key={i} href={`/category/${cat.slug}`} className="flex items-center gap-2 px-4 py-3 text-[13px] font-bold text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-500 transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-primary-500">
              {cat.name}
            </Link>
          ))}
          <Link href="/products" className="ml-auto flex items-center gap-2 px-4 py-3 text-[13px] font-bold text-gray-600 dark:text-gray-400 hover:text-primary-600 transition-colors">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Mobile Search Input */}
      {showSearch && (
        <div className="md:hidden bg-white dark:bg-[#111216] px-4 pb-3 border-b border-gray-100 dark:border-gray-800 animate-fade-in">
          <div className="relative">
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && searchQuery.trim()) { router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`); setSearchQuery(''); setShowSearch(false); } }}
              placeholder="Search..."
              className="w-full pl-4 pr-12 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white outline-none text-sm border border-transparent focus:border-primary-500" />
            <button onClick={() => { if (searchQuery.trim()) { router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`); setSearchQuery(''); setShowSearch(false); } }}
              className="absolute right-1 top-1 w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[64px] left-0 right-0 bg-white dark:bg-[#111216] border-b border-gray-100 dark:border-gray-800 shadow-xl z-50 max-h-[calc(100vh-64px)] overflow-y-auto text-gray-700 dark:text-gray-300">
          <div className="p-4 space-y-4">
            {!user && (
              <div className="flex flex-col gap-2">
                <Link href="/signin" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 text-center rounded-full bg-gray-100 dark:bg-gray-800 font-bold text-gray-900 dark:text-white">Sign In</Link>
                <Link href="/signup" onClick={() => setMobileMenuOpen(false)} className="w-full py-2.5 text-center rounded-full bg-primary-600 font-bold text-white shadow-sm">Sign Up</Link>
              </div>
            )}
            
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-3">Categories</p>
              {topCats.map(cat => (
                <Link key={cat.id} href={`/category/${cat.slug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
                  {cat.name}
                </Link>
              ))}
            </div>

            <hr className="border-gray-100 dark:border-gray-800" />

            <div className="space-y-1">
              <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 font-medium">
                {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-500" />} {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
