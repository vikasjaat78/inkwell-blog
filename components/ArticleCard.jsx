'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { getCategoryById, calculateReadTime } from '../lib/storage'
import styles from './ArticleCard.module.css'

export default function ArticleCard({ article, index = 0 }) {
  const category = getCategoryById(article.category)
  const readTime = calculateReadTime(article.content)
  const date = new Date(article.createdAt)

  return (
    <Link 
      href={`/article/${article.id}`} 
      className={styles.card}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className={styles.imageWrapper}>
        {article.image ? (
          <img 
            src={article.image} 
            alt={article.title}
            className={styles.image}
          />
        ) : (
          <div 
            className={styles.placeholder}
            style={{ background: `linear-gradient(135deg, ${category.color}33, ${category.color}11)` }}
          />
        )}
        <span 
          className={styles.categoryBadge}
          style={{ '--cat-color': category.color }}
        >
          {category.name}
        </span>
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{article.title}</h3>
        <p className={styles.excerpt}>{article.excerpt}</p>
        
        <div className={styles.meta}>
          <span className={styles.author}>{article.author}</span>
          <span className={styles.dot}>·</span>
          <span className={styles.date}>{format(date, 'MMM d, yyyy')}</span>
          <span className={styles.dot}>·</span>
          <span className={styles.readTime}>{readTime} min read</span>
        </div>
      </div>
    </Link>
  )
}
