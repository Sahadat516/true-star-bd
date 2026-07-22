'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useApp } from '../components/AppContext'
import Header from '../components/Header'
import Footer from '../components/Footer'
import ChatWidget from '../components/ChatWidget'
import BackToTop from '../components/BackToTop'
import G2GProductCard, { G2GProductSkeleton } from '../components/G2GProductCard'
import { Search, Shield, Zap, ChevronRight, User, MessageCircle, ArrowLeft, ArrowRight as ArrowRightIcon } from 'lucide-react'

function HomeContent() {
  const { language, addToCart } = useApp()
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [banners, setBanners] = useState([])
  const [trendingGames, setTrendingGames] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/products?limit=10&sort=popular').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/cms/banners').then(r => r.json()),
      fetch('/api/orders/recent').then(r => r.json())
    ]).then(([popularData, catData, bannerData, ordersData]) => {
      setFeaturedProducts(popularData.products || [])
      setCategories(catData.categories || [])
      setBanners(bannerData.banners || [])
      setRecentOrders(ordersData.recent || [])
      
      const trending = (catData.categories || []).filter(c => c.isTrending)
      setTrendingGames(trending)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  // G2G inspired Banner Slider
  const [currentBanner, setCurrentBanner] = useState(0);
  const dummyBanners = [
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % dummyBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const g2gCategories = [
    { name: 'Video Games', icon: '🎮', slug: 'games' },
    { name: 'Gift Cards', icon: '🎁', slug: 'gift-cards' },
    { name: 'Game Coins', icon: '🪙', slug: 'game-coins' },
    { name: 'In-Game Items', icon: '💎', slug: 'game-items' },
    { name: 'Game Accounts', icon: '👤', slug: 'game-accounts' },
    { name: 'Game Coaching', icon: '🎯', slug: 'game-coaching' },
    { name: 'Game Skins', icon: '🎨', slug: 'game-skins' },
    { name: 'Top Up', icon: '📱', slug: 'top-up' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f5f8] dark:bg-[#0a0a0b] text-gray-900 dark:text-gray-100 font-sans">
      <Header />

      <main className="pb-16 pt-0">
        <div className="max-w-[1200px] mx-auto px-4 w-full">
          
          {/* BANNER CAROUSEL */}
          <div className="relative w-full h-[200px] md:h-[350px] mt-4 rounded-xl overflow-hidden shadow-md group">
            {dummyBanners.map((img, index) => (
              <div 
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentBanner ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              >
                <img src={img} alt="Banner" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
              </div>
            ))}
            
            {/* Banner Overlays */}
            <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-8 z-20">
              <span className="text-white bg-primary-600 px-3 py-1 text-xs font-bold rounded-sm w-max mb-3 uppercase tracking-wide">True Star BD Ltd.</span>
              <h1 className="text-white text-3xl md:text-5xl font-black max-w-lg leading-tight mb-2">
                Premium Digital Marketplace
              </h1>
              <p className="text-gray-200 text-sm md:text-lg max-w-md">
                Buy & Sell In-Game Items, Game Accounts, Game Coaching, Game Skins, and Gift Cards securely with ease.
              </p>
            </div>

            {/* Slider Controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
              {dummyBanners.map((_, index) => (
                <button 
                  key={index} 
                  onClick={() => setCurrentBanner(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${index === currentBanner ? 'w-8 bg-primary-500' : 'w-2 bg-white/50 hover:bg-white'}`}
                />
              ))}
            </div>
          </div>

          {/* HORIZONTAL CATEGORY MENU (G2G Style) */}
          <div className="mt-8">
            <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Explore Categories</h2>
            <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-4">
              {g2gCategories.map(cat => (
                <Link key={cat.slug} href={`/category/${cat.slug}`} className="flex flex-col items-center gap-2 group cursor-pointer min-w-[80px] md:min-w-[100px] flex-shrink-0">
                  <div className="w-[60px] h-[60px] md:w-[72px] md:h-[72px] rounded-full bg-white dark:bg-[#1a1b20] border border-gray-200 dark:border-[#2a2c31] shadow-sm flex items-center justify-center text-2xl md:text-3xl group-hover:border-primary-500 dark:group-hover:border-primary-500 group-hover:shadow-md transition-all duration-300 transform group-hover:-translate-y-1">
                    {cat.icon}
                  </div>
                  <span className="text-[11px] md:text-xs font-bold text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 text-center leading-tight transition-colors">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* GAMERPROTECT BANNER (Sleeker variant) */}
          <div className="mt-6 flex flex-col md:flex-row items-center justify-between bg-white dark:bg-[#18181b] rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-500" />
              </div>
              <div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider"><span className="text-primary-500">True</span>Protect</h3>
                <p className="text-xs text-gray-500 font-medium">100% Secure & Guaranteed Transactions</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-8 text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-yellow-500" /><span className="text-xs font-bold">Fast Delivery</span></div>
              <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-green-500" /><span className="text-xs font-bold">Safe Payment</span></div>
              <div className="flex items-center gap-2"><MessageCircle className="w-4 h-4 text-blue-500" /><span className="text-xs font-bold">24/7 Support</span></div>
            </div>
          </div>

          {/* TRENDING GAMES SECTION */}
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Trending Games</h2>
              <Link href="/products" className="text-gray-500 hover:text-primary-500 text-sm font-bold flex items-center gap-1 transition-colors">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4">
              {trendingGames.slice(0, 8).map((game, i) => (
                <Link key={i} href={`/category/${game.slug}`} className="group block relative rounded-lg overflow-hidden bg-white dark:bg-[#1a1b20]">
                  <div className="relative aspect-[3/4]">
                    <img src={game.coverImage || 'https://via.placeholder.com/800x1200'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" alt={game.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90"></div>
                    <div className="absolute bottom-0 left-0 w-full p-2 text-center">
                      <h3 className="text-white font-bold text-[11px] leading-tight line-clamp-2 drop-shadow-md">{game.name}</h3>
                    </div>
                  </div>
                </Link>
              ))}
              {/* Fill with skeletons if empty */}
              {trendingGames.length === 0 && [...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse"></div>
              ))}
            </div>
          </div>

          {/* RECOMMENDED SERVICES / FEATURED PRODUCTS */}
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recommended For You
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {loading ? [...Array(10)].map((_, i) => (
                <G2GProductSkeleton key={i} />
              )) : featuredProducts.map(product => (
                <G2GProductCard key={product.id} product={product} language={language} addToCart={addToCart} />
              ))}
            </div>
          </div>

        </div>
      </main>

      <Footer />
      <ChatWidget />
      <BackToTop />
    </div>
  )
}

export default function HomePage() {
  return <HomeContent />
}
