"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

const categories = ['All', 'MMORPG', 'Shooter', 'MOBA', 'Mobile', 'Survival', 'RPG', 'Subscriptions', 'AI Tools', 'Software', 'Gaming Subs'];

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products?limit=2000')
      .then(res => res.json())
      .then(data => {
        if (data && data.products) {
          // Map DB products to match frontend UI format
          const mapped = data.products.map(p => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            price: `৳${p.price}`,
            category: p.category?.name || 'Digital',
            image: p.image || 'https://via.placeholder.com/150',
            bg: 'linear-gradient(135deg, #1e293b, #0f172a)'
          }));
          setProducts(mapped);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={styles.container}>
      <div className={styles.bgCircle1}></div>
      <div className={styles.bgCircle2}></div>

      <div className={styles.glassContainer}>
        <header className={styles.header}>
          <h1 className={styles.title}>Discover Products</h1>
          <p className={styles.subtitle}>Find the best premium tools for your workflow</p>
        </header>

        <div className={styles.controls}>
          <div className={styles.searchWrapper}>
            <input 
              type="text" 
              placeholder="Search products..." 
              className={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className={styles.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          
          <div className={styles.categories}>
            {categories.map(category => (
              <button 
                key={category}
                className={`${styles.categoryBtn} ${activeCategory === category ? styles.activeCategory : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px', color: 'white' }}>Loading products...</div>
        ) : (
          <div className={styles.productGrid}>
            {filteredProducts.map(product => (
              <Link key={product.id} href={`/product/${product.slug}`} className={styles.productCard}>
                <div className={styles.imageWrapper}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className={styles.productImage} 
                  />
                  <div className={styles.overlay}>
                    <button className={styles.addToCartBtn} onClick={(e) => { e.preventDefault(); /* Add cart logic */ }}>Add to Cart</button>
                  </div>
                </div>
                <div className={styles.productInfo}>
                  <span className={styles.productCategory}>{product.category}</span>
                  <h3 className={styles.productName}>{product.name}</h3>
                  <span className={styles.productPrice}>{product.price}</span>
                </div>
              </Link>
            ))}
            {filteredProducts.length === 0 && (
              <div className={styles.noResults}>
                <p>No products found matching your criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
