// localStorage keys
const STORAGE_KEYS = {
  ARTICLES: 'inkwell_articles',
  BOOKMARKS: 'inkwell_bookmarks',
  USER: 'inkwell_user',
  DRAFTS: 'inkwell_drafts',
}

// Generate unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Calculate read time (200 words per minute)
export function calculateReadTime(content) {
  const words = content.trim().split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return minutes
}

// Get all articles
export function getArticles() {
  if (typeof window === 'undefined') return []
  try {
    const articles = localStorage.getItem(STORAGE_KEYS.ARTICLES)
    return articles ? JSON.parse(articles) : []
  } catch (error) {
    console.error('Error reading articles:', error)
    return []
  }
}

// Get single article by ID
export function getArticle(id) {
  const articles = getArticles()
  return articles.find(article => article.id === id)
}

// Save article (create or update)
export function saveArticle(article) {
  try {
    const articles = getArticles()
    const existingIndex = articles.findIndex(a => a.id === article.id)
    
    if (existingIndex >= 0) {
      articles[existingIndex] = { ...article, updatedAt: new Date().toISOString() }
    } else {
      articles.unshift({
        ...article,
        id: article.id || generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }
    
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(articles))
    return true
  } catch (error) {
    console.error('Error saving article:', error)
    return false
  }
}

// Delete article
export function deleteArticle(id) {
  try {
    const articles = getArticles()
    const filtered = articles.filter(article => article.id !== id)
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(filtered))
    
    // Also remove from bookmarks
    const bookmarks = getBookmarks()
    const filteredBookmarks = bookmarks.filter(b => b !== id)
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(filteredBookmarks))
    
    return true
  } catch (error) {
    console.error('Error deleting article:', error)
    return false
  }
}

// Get bookmarks
export function getBookmarks() {
  if (typeof window === 'undefined') return []
  try {
    const bookmarks = localStorage.getItem(STORAGE_KEYS.BOOKMARKS)
    return bookmarks ? JSON.parse(bookmarks) : []
  } catch (error) {
    console.error('Error reading bookmarks:', error)
    return []
  }
}

// Toggle bookmark
export function toggleBookmark(articleId) {
  try {
    const bookmarks = getBookmarks()
    const index = bookmarks.indexOf(articleId)
    
    if (index >= 0) {
      bookmarks.splice(index, 1)
    } else {
      bookmarks.push(articleId)
    }
    
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks))
    return bookmarks
  } catch (error) {
    console.error('Error toggling bookmark:', error)
    return []
  }
}

// Check if article is bookmarked
export function isBookmarked(articleId) {
  const bookmarks = getBookmarks()
  return bookmarks.includes(articleId)
}

// Get user name
export function getUserName() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem(STORAGE_KEYS.USER) || ''
}

// Save user name
export function saveUserName(name) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER, name)
    return true
  } catch (error) {
    console.error('Error saving user name:', error)
    return false
  }
}

// Get draft
export function getDraft(id) {
  if (typeof window === 'undefined') return null
  try {
    const drafts = localStorage.getItem(STORAGE_KEYS.DRAFTS)
    const allDrafts = drafts ? JSON.parse(drafts) : {}
    return allDrafts[id] || null
  } catch (error) {
    console.error('Error reading draft:', error)
    return null
  }
}

// Save draft
export function saveDraft(id, draft) {
  try {
    const drafts = localStorage.getItem(STORAGE_KEYS.DRAFTS)
    const allDrafts = drafts ? JSON.parse(drafts) : {}
    allDrafts[id] = { ...draft, savedAt: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(allDrafts))
    return true
  } catch (error) {
    console.error('Error saving draft:', error)
    return false
  }
}

// Delete draft
export function deleteDraft(id) {
  try {
    const drafts = localStorage.getItem(STORAGE_KEYS.DRAFTS)
    const allDrafts = drafts ? JSON.parse(drafts) : {}
    delete allDrafts[id]
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(allDrafts))
    return true
  } catch (error) {
    console.error('Error deleting draft:', error)
    return false
  }
}

// Get comments for an article
export function getComments(articleId) {
  const article = getArticle(articleId)
  return article?.comments || []
}

// Add comment to article
export function addComment(articleId, comment) {
  try {
    const articles = getArticles()
    const articleIndex = articles.findIndex(a => a.id === articleId)
    
    if (articleIndex >= 0) {
      const newComment = {
        id: generateId(),
        ...comment,
        createdAt: new Date().toISOString(),
        replies: [],
      }
      
      if (!articles[articleIndex].comments) {
        articles[articleIndex].comments = []
      }
      
      articles[articleIndex].comments.push(newComment)
      localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(articles))
      return newComment
    }
    return null
  } catch (error) {
    console.error('Error adding comment:', error)
    return null
  }
}

// Add reply to comment
export function addReply(articleId, commentId, reply) {
  try {
    const articles = getArticles()
    const articleIndex = articles.findIndex(a => a.id === articleId)
    
    if (articleIndex >= 0 && articles[articleIndex].comments) {
      const commentIndex = articles[articleIndex].comments.findIndex(c => c.id === commentId)
      
      if (commentIndex >= 0) {
        const newReply = {
          id: generateId(),
          ...reply,
          createdAt: new Date().toISOString(),
        }
        
        if (!articles[articleIndex].comments[commentIndex].replies) {
          articles[articleIndex].comments[commentIndex].replies = []
        }
        
        articles[articleIndex].comments[commentIndex].replies.push(newReply)
        localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(articles))
        return newReply
      }
    }
    return null
  } catch (error) {
    console.error('Error adding reply:', error)
    return null
  }
}

// Categories
export const CATEGORIES = [
  { id: 'technology', name: 'Technology', color: '#60A5FA' },
  { id: 'lifestyle', name: 'Lifestyle', color: '#F472B6' },
  { id: 'travel', name: 'Travel', color: '#34D399' },
  { id: 'food', name: 'Food', color: '#FBBF24' },
  { id: 'art', name: 'Art', color: '#A78BFA' },
  { id: 'other', name: 'Other', color: '#9CA3AF' },
]

export function getCategoryById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[5]
}

// Seed initial data if empty
export function seedInitialData() {
  if (typeof window === 'undefined') return
  
  const articles = getArticles()
  if (articles.length === 0) {
    const sampleArticles = [
      {
        id: generateId(),
        title: 'The Future of Web Development in 2024',
        content: `# The Future of Web Development

As we step into 2024, the landscape of web development continues to evolve at a breathtaking pace. From the rise of AI-powered tools to the maturation of edge computing, developers are witnessing a transformative era.

## Key Trends to Watch

### 1. AI-Assisted Development
Artificial intelligence is no longer just a buzzword. Tools like GitHub Copilot and ChatGPT are becoming integral parts of the development workflow, helping developers write cleaner, more efficient code.

### 2. Edge Computing Goes Mainstream
With providers like Cloudflare and Vercel pushing edge capabilities, we're seeing a shift from centralized to distributed architectures.

### 3. The Renaissance of JavaScript Frameworks
New frameworks are emerging while established ones continue to evolve. The competition is driving innovation at an unprecedented rate.

> "The best way to predict the future is to create it." - Peter Drucker

## Conclusion
Stay curious, keep learning, and embrace the change. The future belongs to those who adapt.`,
        excerpt: 'Exploring the latest trends shaping web development in 2024, from AI assistance to edge computing.',
        category: 'technology',
        image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop',
        author: 'Alex Chen',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        comments: [
          {
            id: generateId(),
            name: 'Sarah Miller',
            text: 'Great insights! I especially agree with the AI-assisted development trend.',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            replies: [
              {
                id: generateId(),
                name: 'Alex Chen',
                text: 'Thanks Sarah! AI tools have completely changed how I write code.',
                createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
              }
            ]
          }
        ]
      },
      {
        id: generateId(),
        title: 'A Weekend in Tokyo: An Unforgettable Journey',
        content: `# A Weekend in Tokyo

Tokyo is a city where ancient traditions meet cutting-edge technology. In just one weekend, I discovered a metropolis that never sleeps and always surprises.

## Day 1: Exploring the Old and New

### Morning: Senso-ji Temple
Start your journey at Tokyo's oldest temple in Asakusa. The atmosphere is electric, with street vendors selling traditional snacks and souvenirs.

### Afternoon: Shibuya Crossing
Experience the iconic scramble crossing. Watching thousands of people navigate the intersection is mesmerizing.

## Day 2: Food and Culture

### Tsukiji Outer Market
Wake up early for the freshest sushi you've ever tasted. The vendors take pride in their craft, and it shows in every bite.

### Evening in Shinjuku
The neon lights of Kabukicho district are a sight to behold. Perfect for ending your Tokyo adventure.

## Tips for Travelers

- Get a **Suica card** for easy transit
- Learn basic Japanese phrases
- Book accommodations in advance
- Don't forget to try **ramen** at Ichiran

> "Tokyo taught me that you can honor the past while embracing the future."

Until next time, Tokyo!`,
        excerpt: 'My unforgettable 48-hour adventure through the vibrant streets of Tokyo, Japan.',
        category: 'travel',
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=450&fit=crop',
        author: 'Emma Wilson',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        comments: []
      },
      {
        id: generateId(),
        title: 'The Art of Mindful Living',
        content: `# The Art of Mindful Living

In our fast-paced world, the practice of mindfulness has become more important than ever. It's not just a buzzword—it's a way of life that can transform your daily experience.

## What is Mindfulness?

Mindfulness is the practice of being fully present in the moment. It means paying attention to your thoughts, feelings, and surroundings without judgment.

## Simple Practices for Daily Life

### 1. Morning Meditation
Start your day with just 5 minutes of silence. Sit comfortably, close your eyes, and focus on your breath.

### 2. Mindful Eating
Instead of scrolling through your phone during meals, truly taste your food. Notice the textures, flavors, and sensations.

### 3. Walking Meditation
Turn your daily walk into a mindfulness practice. Feel your feet touching the ground, notice the sounds around you.

## The Benefits

Research shows that regular mindfulness practice can:
- Reduce stress and anxiety
- Improve focus and concentration
- Enhance emotional regulation
- Promote better sleep

> "Almost everything will work again if you unplug it for a few minutes, including you." - Anne Lamott

## Getting Started

You don't need special equipment or expensive retreats. Start small, be patient with yourself, and watch as mindfulness transforms your life one moment at a time.`,
        excerpt: 'Discover how mindfulness can transform your daily life with simple practices anyone can follow.',
        category: 'lifestyle',
        image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=450&fit=crop',
        author: 'David Park',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        comments: [
          {
            id: generateId(),
            name: 'Lisa Thompson',
            text: 'This really resonated with me. Starting my day with meditation has made such a difference.',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            replies: []
          }
        ]
      },
      {
        id: generateId(),
        title: 'The Secret to Perfect Pasta',
        content: `# The Secret to Perfect Pasta

After years of experimenting in the kitchen, I've finally cracked the code to making restaurant-quality pasta at home. It's all about the details.

## The Basics

### Choose the Right Pasta
Not all pasta is created equal. Look for bronze-died pasta for the best texture. It has a rougher surface that holds sauce better.

### Salt Your Water
Your pasta water should taste like the sea. This is the only chance you have to season the pasta itself.

## The Secret Technique

### 1. Save That Starchy Water
Before draining, scoop out 1 cup of pasta water. The starch helps create a silky sauce.

### 2. Finish Cooking in the Sauce
Instead of draining completely, finish cooking your pasta directly in the sauce. This allows the pasta to absorb flavor.

### 3. The Mantecatura
Add a pat of cold butter at the end and toss vigorously. This creates an emulsified, glossy sauce.

## My Favorite Simple Recipe

\`\`\`
Ingredients:
- 400g spaghetti
- 6 anchovy fillets
- 4 cloves garlic
- Fresh chili flakes
- Parsley
- Extra virgin olive oil
\`\`\`

> "Simple is the ultimate sophistication." - Leonardo da Vinci

Remember, great pasta doesn't need complicated ingredients. Sometimes the simplest dishes are the most satisfying.`,
        excerpt: 'Learn the professional techniques that will elevate your pasta game to restaurant quality.',
        category: 'food',
        image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&h=450&fit=crop',
        author: 'Marco Rossi',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        comments: []
      },
      {
        id: generateId(),
        title: 'Digital Art: The New Creative Frontier',
        content: `# Digital Art: The New Creative Frontier

The world of art is undergoing a revolution. Digital tools have democratized creativity, allowing anyone with vision to bring their ideas to life.

## Why Go Digital?

### Endless Possibilities
Unlike traditional media, digital art offers unlimited undo, layers, and color palettes. Mistakes become opportunities rather than failures.

### Accessibility
You don't need an expensive studio or toxic chemicals. A tablet and software are all you need to start creating.

### Distribution
Share your work globally in seconds. The internet has created new opportunities for artists to find their audience.

## Essential Tools

1. **iPad Pro + Apple Pencil** - The industry standard for digital illustration
2. **Procreate** - Intuitive app perfect for beginners
3. **Photoshop** - The powerhouse for photo editing and digital painting
4. **Clip Studio Paint** - Excellent for comic artists

## Tips for Beginners

- Start with **basic shapes** and build up
- Study **traditional art principles**
- Don't compare yourself to others
- Practice consistently, even if just 15 minutes daily

> "Every artist was first an amateur." - Ralph Waldo Emerson

The best time to start was yesterday. The second best time is today.`,
        excerpt: 'Explore how digital tools are transforming the art world and how you can get started.',
        category: 'art',
        image: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=450&fit=crop',
        author: 'Nina Petrova',
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        comments: []
      },
    ]
    
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(sampleArticles))
  }
}
