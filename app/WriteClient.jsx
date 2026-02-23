'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { getArticle, saveArticle, CATEGORIES, saveDraft, getDraft, deleteDraft, calculateReadTime } from '../lib/storage'
import styles from './write/page.module.css'

function WritePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const articleId = searchParams.get('id')
  
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [category, setCategory] = useState('technology')
  const [image, setImage] = useState('')
  const [author, setAuthor] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showImageHelper, setShowImageHelper] = useState(false)
  
  const draftTimeoutRef = useRef(null)
  const autoSaveRef = useRef(null)

  // Load existing article if editing
  useEffect(() => {
    if (articleId) {
      const article = getArticle(articleId)
      if (article) {
        setTitle(article.title)
        setContent(article.content)
        setExcerpt(article.excerpt)
        setCategory(article.category)
        setImage(article.image)
        setAuthor(article.author)
      }
    }
    
    // Check for draft
    const draftId = articleId || 'new'
    const draft = getDraft(draftId)
    if (draft && !articleId) {
      setTitle(draft.title || '')
      setContent(draft.content || '')
      setExcerpt(draft.excerpt || '')
      setCategory(draft.category || 'technology')
      setImage(draft.image || '')
      setAuthor(draft.author || '')
    }
  }, [articleId])

  // Auto-save draft every 30 seconds
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      if (title || content) {
        const draftId = articleId || 'new'
        saveDraft(draftId, { title, content, excerpt, category, image, author })
      }
    }, 30000)
    
    return () => {
      if (autoSaveRef.current) {
        clearInterval(autoSaveRef.current)
      }
    }
  }, [title, content, excerpt, category, image, author, articleId])

  const handleSaveDraft = () => {
    const draftId = articleId || 'new'
    saveDraft(draftId, { title, content, excerpt, category, image, author })
    
    if (draftTimeoutRef.current) {
      clearTimeout(draftTimeoutRef.current)
    }
    
    draftTimeoutRef.current = setTimeout(() => {
      setIsSaving(false)
    }, 500)
  }

  const handlePublish = (e) => {
    e.preventDefault()
    
    if (!title.trim() || !content.trim() || !author.trim()) {
      alert('Please fill in title, content, and author.')
      return
    }
    
    const article = {
      id: articleId || undefined,
      title: title.trim(),
      content: content.trim(),
      excerpt: excerpt.trim() || content.substring(0, 150) + '...',
      category,
      image: image.trim() || '',
      author: author.trim(),
    }
    
    const success = saveArticle(article)
    
    if (success) {
      // Delete draft after publishing
      const draftId = articleId || 'new'
      deleteDraft(draftId)
      
      // Clear auto-save
      if (autoSaveRef.current) {
        clearInterval(autoSaveRef.current)
      }
      
      // Redirect to home or article
      router.push('/')
    } else {
      alert('Failed to save article. Please try again.')
    }
  }

  const readTime = calculateReadTime(content)

  // Sample image URLs for helper
  const sampleImages = [
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop',
    'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=450&fit=crop',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=450&fit=crop',
    'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&h=450&fit=crop',
    'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=450&fit=crop',
  ]

  return (
    <div className={styles.page}>
      <Header />
      
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>{articleId ? 'Edit Article' : 'Write an Article'}</h1>
            <div className={styles.actions}>
              <button 
                type="button"
                className={styles.previewBtn}
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? 'Edit' : 'Preview'}
              </button>
              <button 
                type="button"
                className={styles.draftBtn}
                onClick={() => {
                  setIsSaving(true)
                  handleSaveDraft()
                }}
              >
                {isSaving ? 'Saving...' : 'Save Draft'}
              </button>
              <button 
                type="submit"
                form="article-form"
                className={styles.publishBtn}
              >
                Publish
              </button>
            </div>
          </div>

          {showPreview ? (
            <div className={styles.preview}>
              <div className={styles.previewHero}>
                {image && <img src={image} alt={title} className={styles.previewImage} />}
              </div>
              <span 
                className={styles.previewCategory}
                style={{ color: CATEGORIES.find(c => c.id === category)?.color }}
              >
                {CATEGORIES.find(c => c.id === category)?.name}
              </span>
              <h1 className={styles.previewTitle}>{title || 'Untitled'}</h1>
              <div className={styles.previewMeta}>
                <span>{author || 'Anonymous'}</span>
                <span>·</span>
                <span>{readTime} min read</span>
              </div>
              <div className={`markdown-content ${styles.previewContent}`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content || '*No content yet...*'}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <form id="article-form" onSubmit={handlePublish} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter article title..."
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={styles.select}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Author Name</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Your name..."
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Featured Image URL
                  <button 
                    type="button"
                    className={styles.helperToggle}
                    onClick={() => setShowImageHelper(!showImageHelper)}
                  >
                    Need inspiration?
                  </button>
                </label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className={styles.input}
                />
                
                {showImageHelper && (
                  <div className={styles.imageHelper}>
                    <p className={styles.helperText}>Click to use these sample images:</p>
                    <div className={styles.sampleImages}>
                      {sampleImages.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          className={styles.sampleImage}
                          onClick={() => {
                            setImage(img)
                            setShowImageHelper(false)
                          }}
                        >
                          <img src={img} alt={`Sample ${i + 1}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                {image && (
                  <div className={styles.imagePreview}>
                    <img src={image} alt="Preview" />
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Excerpt (optional)</label>
                <input
                  type="text"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A brief summary of your article..."
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Content (Markdown supported)
                  <span className={styles.readTime}>
                    ~{readTime} min read
                  </span>
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your article content here... You can use Markdown formatting!"
                  className={styles.textarea}
                  rows={20}
                  required
                />
                <div className={styles.markdownHelp}>
                  <span>**bold**</span>
                  <span>*italic*</span>
                  <span># Heading</span>
                  <span>- List item</span>
                  <span>{'>'} Quote</span>
                  <span>`code`</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function WriteClient() {
  return (
    <Suspense fallback={
      <div className={styles.page}>
        <div className={styles.main} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <div className={styles.spinner} />
        </div>
      </div>
    }>
      <WritePageContent />
    </Suspense>
  )
}
