'use client'

import Link from 'next/link'
import { Star, ShoppingBag, Eye, Heart, Tag, Flame, Clock, Shield } from 'lucide-react'

export default function G2GProductCard({ product, language, addToCart }) {
  const price = product.salePrice || product.price
  const oldPrice = product.salePrice ? product.price : null
  const avgRating = product.avgRating || (product.reviews?.length ? product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length : 0)
  const tags = (() => { try { return JSON.parse(product.tags || '[]') } catch { return [] } })()

  return (
    <div className="g2g-product-card group">
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500" />
          ) : (
            <div className="text-6xl group-hover:scale-110 transition-transform duration-500">📦</div>
          )}
          {product.salePrice && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Tag className="w-2.5 h-2.5" /> -{Math.round((1 - product.salePrice / product.price) * 100)}%
            </div>
          )}
          {tags.includes('hot') && (
            <div className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
              <Flame className="w-2.5 h-2.5 fill-current" /> HOT
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="flex gap-2 -translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              <button onClick={(e) => { e.preventDefault(); addToCart?.(product, null, 1) }}
                className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex items-center justify-center hover:bg-primary-600 hover:text-white transition-all">
                <ShoppingBag className="w-4 h-4" />
              </button>
              <button onClick={(e) => { e.preventDefault() }}
                className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
                <Heart className="w-4 h-4" />
              </button>
              <Link href={`/product/${product.slug}`} onClick={(e) => { e.preventDefault(); window.location.href = `/product/${product.slug}` }}
                className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
                <Eye className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/category/${product.category?.slug || ''}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">{product.category?.name || 'Digital Product'}</span>
        </Link>
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-bold text-sm line-clamp-2 mt-0.5 hover:text-primary-600 transition-colors">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
            Stock: <span className="text-gray-800 dark:text-gray-200">{product.stock > 0 ? product.stock : (product.stock === -1 ? '999+' : 'Out')}</span>
          </div>
          <span className="text-[10px] text-gray-300 dark:text-gray-600">·</span>
          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">{product._count?.orderItems || 0} Successful Sales</span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-primary-600 dark:text-primary-400">৳{price?.toLocaleString()}</span>
          {oldPrice && <span className="text-sm text-gray-400 line-through">৳{oldPrice.toLocaleString()}</span>}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center text-[10px] text-white font-bold">
                {product.vendor?.businessName?.[0] || 'T'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-white dark:border-[#0f172a] rounded-full"></div>
            </div>
            <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 truncate max-w-[80px]">{product.vendor?.businessName || 'TRUE STAR'}</span>
          </div>
          <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-500 px-1.5 py-0.5 rounded text-[9px] font-bold">
            <Star className="w-2.5 h-2.5 fill-current" /> {avgRating.toFixed(1)}
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-[#1e293b] p-2 rounded-lg border border-gray-100 dark:border-gray-800">
          <span className="flex items-center gap-1 font-medium"><Clock className="w-3 h-3 text-primary-500" /> {product.vendor?.responseTime || '< 15 Mins'}</span>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-emerald-500" /> GamerProtect</span>
        </div>
        {addToCart && (
          <button onClick={() => addToCart(product, null, 1)}
            className="mt-3 w-full btn-primary text-xs py-2.5 rounded-xl shadow-lg shadow-primary-500/10">
            <ShoppingBag className="w-3.5 h-3.5" /> {language === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'}
          </button>
        )}
      </div>
    </div>
  )
}

export function G2GProductSkeleton() {
  return (
    <div className="g2g-product-card">
      <div className="aspect-[4/3] bg-gray-100 dark:bg-gray-800 animate-pulse rounded-t-2xl" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/3 animate-pulse" />
        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-full animate-pulse" />
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => <div key={i} className="h-3 w-3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />)}
        </div>
        <div className="h-6 bg-gray-100 dark:bg-gray-800 rounded w-1/2 animate-pulse" />
        <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded-xl w-full animate-pulse" />
      </div>
    </div>
  )
}
