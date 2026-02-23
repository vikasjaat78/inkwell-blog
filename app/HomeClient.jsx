'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Header from '../components/Header'
import ArticleCard from '../components/ArticleCard'
import Footer from '../components/Footer'
import { getArticles, seedInitialData, CATEGORIES, getCategoryById } from '../lib/storage'
import styles from './page.module.css'

function HomeContent() {
  const searchParams = useSearchParams()
  const categoryFilter = searchParams.get('category')
  
  const [articles, setArticles] = useState([])
  const [filteredArticles, setFilteredArticles] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    seedInitialData()
    const loadedArticles = getArticles()
    setArticles(loadedArticles)
    setLoading(false)
  }, [])

  useEffect(() => {
    let filtered = [...articles]
    
    // Filter by category
    if (categoryFilter) {
      filtered = filtered.filter(article => article.category === categoryFilter)
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(article => 
        article.title.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query)
      )
    }
    
    setFilteredArticles(filtered)
  }, [articles, categoryFilter, searchQuery])

  const handleSearch = (query) => {
    setSearchQuery(query)
  }

  const featuredArticle = filteredArticles.length > 0 ? filteredArticles[0] : null
  const recentArticles = filteredArticles.slice(1)

  const currentCategory = categoryFilter ? getCategoryById(categoryFilter) : null

  return (
    <div className={styles.page}>
      <Header onSearch={handleSearch} />
      
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Where Ideas Take Flight</h1>
            <p className={styles.heroSubtitle}>
              Discover stories, thinking, and expertise from writers on any topic.
            </p>
          </div>
          <div className={styles.heroDecoration}>
            <div className={styles.heroCircle} />
            <div className={styles.heroCircle2} />
          </div>
        </section>

        {/* Category Filter Display */}
        {currentCategory && (
          <div className={styles.categoryHeader}>
            <span 
              className={styles.categoryLabel}
              style={{ '--cat-color': currentCategory.color }}
            >
              {currentCategory.name}
            </span>
            <span className={styles.articleCount}>
              {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
            </span>
          </div>
        )}

        {/* Search Results Display */}
        {searchQuery && !categoryFilter && (
          <div className={styles.searchResults}>
            <span>Searching for "{searchQuery}"</span>
            <span className={styles.resultCount}>
              {filteredArticles.length} {filteredArticles.length === 1 ? 'result' : 'results'} found
            </span>
          </div>
        )}

        {/* Featured Article */}
        {featuredArticle && !searchQuery && !categoryFilter && (
          <section className={styles.featured}>
            <a href={`/article/${featuredArticle.id}`} className={styles.featuredCard}>
              <div className={styles.featuredImageWrapper}>
                {featuredArticle.image ? (
                  <img 
                    src={featuredArticle.image} 
                    alt={featuredArticle.title}
                    className={styles.featuredImage}
                  />
                ) : (
                  <div className={styles.featuredPlaceholder} />
                )}
              </div>
              <div className={styles.featuredContent}>
                <span 
                  className={styles.featuredCategory}
                  style={{ '--cat-color': getCategoryById(featuredArticle.category).color }}
                >
                  {getCategoryById(featuredArticle.category).name}
                </span>
                <h2 className={styles.featuredTitle}>{featuredArticle.title}</h2>
                <p className={styles.featuredExcerpt}>{featuredArticle.excerpt}</p>
                <div className={styles.featuredMeta}>
                  <span className={styles.featuredAuthor}>{featuredArticle.author}</span>
                </div>
              </div>
            </a>
          </section>
        )}

        {/* Articles Grid */}
        <section className={styles.articles}>
          {loading ? (
            <div className={styles.grid}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className={styles.skeleton}>
                  <div className={styles.skeletonImage} />
                  <div className={styles.skeletonContent}>
                    <div className={styles.skeletonTitle} />
                    <div className={styles.skeletonText} />
                    <div className={styles.skeletonMeta} />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className={styles.emptyTitle}>No articles found</h3>
              <p className={styles.emptyText}>
                {searchQuery 
                  ? `No articles match "${searchQuery}". Try a different search term.`
                  : categoryFilter
                    ? 'No articles in this category yet.'
                    : 'Be the first to write an article!'
                }
              </p>
              <a href="/write" className={styles.emptyBtn}>
                Write an Article
              </a>
            </div>
          ) : (
            <div className={styles.grid}>
              {(searchQuery || categoryFilter ? filteredArticles : recentArticles).map((article, index) => (
                <ArticleCard 
                  key={article.id} 
                  article={article} 
                  index={index}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default function HomeClient() {
  return (
    <Suspense fallback={
      <div className={styles.page}>
        <div className={styles.main} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <div className={styles.spinner} />
        </div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  )
}
