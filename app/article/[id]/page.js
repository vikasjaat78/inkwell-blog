'use client'

import { useState, useEffect, Suspense, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { format } from 'date-fns'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import { 
  getArticle, 
  getArticles, 
  toggleBookmark, 
  isBookmarked,
  getCategoryById, 
  calculateReadTime,
  addComment,
  addReply,
  getUserName,
  saveUserName,
  deleteArticle
} from '../../../lib/storage'
import styles from './page.module.css'

function ArticleContent({ id }) {
  const router = useRouter()
  
  const [article, setArticle] = useState(null)
  const [relatedArticles, setRelatedArticles] = useState([])
  const [bookmarked, setBookmarked] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Comment form state
  const [commentName, setCommentName] = useState('')
  const [commentText, setCommentText] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyName, setReplyName] = useState('')
  const [replyText, setReplyText] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    const loadedArticle = getArticle(id)
    if (loadedArticle) {
      setArticle(loadedArticle)
      setBookmarked(isBookmarked(id))
      
      // Get related articles
      const allArticles = getArticles()
      const related = allArticles
        .filter(a => a.category === loadedArticle.category && a.id !== id)
        .slice(0, 3)
      setRelatedArticles(related)
    }
    setLoading(false)
    
    // Load saved username
    const savedName = getUserName()
    if (savedName) {
      setCommentName(savedName)
      setReplyName(savedName)
    }
  }, [id])

  const handleBookmark = () => {
    toggleBookmark(id)
    setBookmarked(!bookmarked)
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDelete = () => {
    deleteArticle(id)
    router.push('/')
  }

  const handleAddComment = (e) => {
    e.preventDefault()
    if (!commentName.trim() || !commentText.trim()) return
    
    saveUserName(commentName)
    const newComment = addComment(id, { name: commentName, text: commentText })
    
    if (newComment) {
      setArticle(prev => ({
        ...prev,
        comments: [...(prev.comments || []), newComment]
      }))
      setCommentText('')
    }
  }

  const handleAddReply = (e, commentId) => {
    e.preventDefault()
    if (!replyName.trim() || !replyText.trim()) return
    
    saveUserName(replyName)
    const newReply = addReply(id, commentId, { name: replyName, text: replyText })
    
    if (newReply) {
      setArticle(prev => ({
        ...prev,
        comments: prev.comments.map(c => 
          c.id === commentId 
            ? { ...c, replies: [...(c.replies || []), newReply] }
            : c
        )
      }))
      setReplyText('')
      setReplyingTo(null)
    }
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <Header />
        <main className={styles.main}>
          <div className={styles.loading}>
            <div className={styles.spinner} />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!article) {
    return (
      <div className={styles.page}>
        <Header />
        <main className={styles.main}>
          <div className={styles.notFound}>
            <h1>Article Not Found</h1>
            <p>The article you're looking for doesn't exist or has been removed.</p>
            <Link href="/" className={styles.backBtn}>Back to Home</Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const category = getCategoryById(article.category)
  const readTime = calculateReadTime(article.content)
  const date = new Date(article.createdAt)

  return (
    <div className={styles.page}>
      <Header />
      
      <main className={styles.main}>
        {/* Hero Image */}
        <div className={styles.hero}>
          {article.image ? (
            <img src={article.image} alt={article.title} className={styles.heroImage} />
          ) : (
            <div 
              className={styles.heroPlaceholder}
              style={{ background: `linear-gradient(135deg, ${category.color}33, ${category.color}11)` }}
            />
          )}
          <div className={styles.heroOverlay} />
        </div>

        <div className={styles.container}>
          {/* Article Content */}
          <article className={styles.article}>
            {/* Article Header */}
            <header className={styles.header}>
              <div className={styles.metaTop}>
                <Link 
                  href={`/?category=${article.category}`}
                  className={styles.category}
                  style={{ '--cat-color': category.color }}
                >
                  {category.name}
                </Link>
                <span className={styles.readTime}>{readTime} min read</span>
              </div>
              
              <h1 className={styles.title}>{article.title}</h1>
              
              <div className={styles.meta}>
                <div className={styles.authorInfo}>
                  <div className={styles.avatar}>
                    {article.author.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.authorDetails}>
                    <span className={styles.authorName}>{article.author}</span>
                    <span className={styles.date}>{format(date, 'MMMM d, yyyy')}</span>
                  </div>
                </div>
                
                <div className={styles.actions}>
                  <button 
                    className={`${styles.actionBtn} ${bookmarked ? styles.active : ''}`}
                    onClick={handleBookmark}
                    title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
                  >
                    <svg viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                  </button>
                  <button className={styles.actionBtn} onClick={handleShare} title="Share">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                  </button>
                  <Link href={`/write?id=${article.id}`} className={styles.actionBtn} title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </Link>
                  <button 
                    className={`${styles.actionBtn} ${styles.deleteBtn}`}
                    onClick={() => setShowDeleteConfirm(true)}
                    title="Delete"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            </header>

            {/* Article Content */}
            <div className={styles.content}>
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({node, ...props}) => <p {...props} />,
                  h1: ({node, ...props}) => <h1 {...props} />,
                  h2: ({node, ...props}) => <h2 {...props} />,
                  h3: ({node, ...props}) => <h3 {...props} />,
                  ul: ({node, ...props}) => <ul {...props} />,
                  ol: ({node, ...props}) => <ol {...props} />,
                  li: ({node, ...props}) => <li {...props} />,
                  blockquote: ({node, ...props}) => <blockquote {...props} />,
                  code: ({node, inline, className, children, ...props}) => {
                    return inline ? (
                      <code className={className} {...props}>{children}</code>
                    ) : (
                      <pre className={className}><code {...props}>{children}</code></pre>
                    )
                  },
                }}
              >
                {article.content}
              </ReactMarkdown>
            </div>

            {/* Comments Section */}
            <section className={styles.commentsSection}>
              <h2 className={styles.commentsTitle}>
                Comments ({article.comments?.length || 0})
              </h2>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className={styles.commentForm}>
                <h3 className={styles.formTitle}>Leave a comment</h3>
                <input
                  type="text"
                  placeholder="Your name"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className={styles.input}
                  required
                />
                <textarea
                  placeholder="Write your comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className={styles.textarea}
                  rows={4}
                  required
                />
                <button type="submit" className={styles.submitBtn}>
                  Post Comment
                </button>
              </form>

              {/* Comments List */}
              <div className={styles.commentsList}>
                {article.comments?.map((comment) => (
                  <div key={comment.id} className={styles.comment}>
                    <div className={styles.commentAvatar}>
                      {comment.name.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.commentContent}>
                      <div className={styles.commentHeader}>
                        <span className={styles.commentName}>{comment.name}</span>
                        <span className={styles.commentDate}>
                          {format(new Date(comment.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <p className={styles.commentText}>{comment.text}</p>
                      <button 
                        className={styles.replyBtn}
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      >
                        Reply
                      </button>

                      {/* Reply Form */}
                      {replyingTo === comment.id && (
                        <form 
                          onSubmit={(e) => handleAddReply(e, comment.id)}
                          className={styles.replyForm}
                        >
                          <input
                            type="text"
                            placeholder="Your name"
                            value={replyName}
                            onChange={(e) => setReplyName(e.target.value)}
                            className={styles.input}
                            required
                          />
                          <textarea
                            placeholder="Write your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className={styles.textarea}
                            rows={2}
                            required
                          />
                          <div className={styles.replyActions}>
                            <button 
                              type="button" 
                              className={styles.cancelBtn}
                              onClick={() => setReplyingTo(null)}
                            >
                              Cancel
                            </button>
                            <button type="submit" className={styles.submitBtn}>
                              Reply
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Replies */}
                      {comment.replies?.map((reply) => (
                        <div key={reply.id} className={styles.reply}>
                          <div className={styles.commentAvatar}>
                            {reply.name.charAt(0).toUpperCase()}
                          </div>
                          <div className={styles.commentContent}>
                            <div className={styles.commentHeader}>
                              <span className={styles.commentName}>{reply.name}</span>
                              <span className={styles.commentDate}>
                                {format(new Date(reply.createdAt), 'MMM d, yyyy')}
                              </span>
                            </div>
                            <p className={styles.commentText}>{reply.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {(!article.comments || article.comments.length === 0) && (
                  <p className={styles.noComments}>
                    No comments yet. Be the first to share your thoughts!
                  </p>
                )}
              </div>
            </section>
          </article>

          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarSection}>
              <h3 className={styles.sidebarTitle}>Related Articles</h3>
              <div className={styles.relatedList}>
                {relatedArticles.map(related => (
                  <Link 
                    key={related.id} 
                    href={`/article/${related.id}`}
                    className={styles.relatedItem}
                  >
                    {related.image && (
                      <img 
                        src={related.image} 
                        alt={related.title}
                        className={styles.relatedImage}
                      />
                    )}
                    <div className={styles.relatedContent}>
                      <span 
                        className={styles.relatedCategory}
                        style={{ color: getCategoryById(related.category).color }}
                      >
                        {getCategoryById(related.category).name}
                      </span>
                      <h4 className={styles.relatedTitle}>{related.title}</h4>
                    </div>
                  </Link>
                ))}
                {relatedArticles.length === 0 && (
                  <p className={styles.noRelated}>No related articles</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Delete Article</h3>
            <p>Are you sure you want to delete this article? This action cannot be undone.</p>
            <div className={styles.modalActions}>
              <button 
                className={styles.cancelBtn}
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button 
                className={styles.deleteConfirmBtn}
                onClick={handleDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default function ArticlePage({ params }) {
  // In Next.js 14.1.0, params is already resolved - use it directly
  const id = params?.id

  if (!id) {
    return (
      <div className={styles.page}>
        <Header />
        <main className={styles.main}>
          <div className={styles.loading}>
            <div className={styles.spinner} />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return <ArticleContent id={id} />
}
