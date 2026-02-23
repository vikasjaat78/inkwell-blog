# Blog Platform Specification. Project Overview



## 1- **Project Name**: Inkwell - A Minimalist Blog Platform
- **Project Type**: Full-stack Blog/CMS Web Application
- **Core Functionality**: A content management system where users can read, write, and organize articles with categories, search, and comments - all persisted to localStorage
- **Target Users**: Writers, bloggers, and content creators who want a clean, distraction-free publishing platform

## 2. UI/UX Specification

### Layout Structure

**Header (Fixed)**
- Logo: "Inkwell" with quill icon (left)
- Navigation: Home, Categories dropdown, Write (center)
- Search bar with icon (right)
- Height: 64px

**Hero Section (Home Page Only)**
- Featured article highlight with large image
- Tagline: "Where ideas take flight"
- Height: 400px

**Main Content Area**
- Article grid: 3 columns on desktop, 2 on tablet, 1 on mobile
- Card-based layout with hover effects
- Sidebar on article detail page: categories, recent posts

**Article Cards**
- Featured image (16:9 ratio)
- Category badge (top-left overlay)
- Title, excerpt (2 lines max), author, date
- Read time estimate
- Hover: subtle lift effect with shadow

**Article Detail Page**
- Full-width hero image
- Title, metadata (author, date, read time, category)
- Article content (Markdown rendered)
- Comments section at articles sidebar

** bottom
- RelatedFooter**
- Copyright, social links, quick navigation
- Height: 120px

### Responsive Breakpoints
- Desktop: ≥1024px
- Tablet: 768px - 1023px
- Mobile: <768px

### Visual Design

**Color Palette**
- Background: `#0D0D0D` (deep black)
- Surface: `#1A1A1A` (card backgrounds)
- Surface Elevated: `#242424` (modals, dropdowns)
- Primary: `#E8C547` (golden yellow - accent)
- Primary Hover: `#F5D76E`
- Text Primary: `#F5F5F5`
- Text Secondary: `#A3A3A3`
- Text Muted: `#6B6B6B`
- Border: `#2D2D2D`
- Success: `#4ADE80`
- Error: `#F87171`
- Category Colors:
  - Technology: `#60A5FA`
  - Lifestyle: `#F472B6`
  - Travel: `#34D399`
  - Food: `#FBBF24`
  - Art: `#A78BFA`
  - Other: `#9CA3AF`

**Typography**
- Headings: "Playfair Display", serif (from Google Fonts)
- Body: "Source Sans 3", sans-serif (from Google Fonts)
- Code/Mono: "JetBrains Mono", monospace
- Sizes:
  - H1: 3rem (48px), weight 700
  - H2: 2rem (32px), weight 600
  - H3: 1.5rem (24px), weight 600
  - Body: 1rem (16px), weight 400
  - Small: 0.875rem (14px)
  - Caption: 0.75rem (12px)

**Spacing System**
- Base unit: 4px
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px, 3xl: 64px

**Visual Effects**
- Card shadows: `0 4px 20px rgba(0,0,0,0.4)`
- Card hover: translateY(-4px), shadow increase
- Buttons: smooth 0.2s transitions
- Page transitions: fade-in 0.3s
- Staggered article load animation

### Components

**Navigation**
- States: default, hover (primary color), active (underline)
- Mobile: hamburger menu with slide-in drawer

**Article Card**
- States: default, hover (lift + glow)
- Skeleton loading state

**Buttons**
- Primary: golden background, dark text
- Secondary: transparent, border, light text
- Ghost: no background, light text
- States: default, hover, active, disabled

**Form Inputs**
- Dark background (#1A1A1A)
- Border: #2D2D2D, focus: primary color
- Placeholder: muted text

**Comment Component**
- Avatar (generated initials), name, date
- Comment text
- Reply button
- Nested replies (max 2 levels)

**Search**
- Expandable search bar
- Real-time filtering
- Highlight matching text

**Category Badge**
- Pill shape with category color
- Small text

**Modal (for Write/Edit)**
- Centered overlay
- Dark backdrop with blur
- Close button (X)

## 3. Functionality Specification

### Core Features

**Article Management**
- Create new article with: title, content (Markdown), category, featured image (URL), excerpt
- Edit existing articles
- Delete articles (with confirmation)
- Auto-save drafts to localStorage

**Reading Experience**
- Full article view with Markdown rendering
- Estimated read time calculation (200 words/minute)
- Share article (copy link)
- Bookmark articles (stored locally)

**Search**
- Real-time search across titles and content
- Debounced input (300ms)
- Highlight matching terms
- Empty state for no results

**Categories**
- Predefined categories: Technology, Lifestyle, Travel, Food, Art, Other
- Filter articles by category
- Category counts displayed
- Color-coded badges

**Comments**
- Add comment to any article
- Display comments with timestamp
- Reply to comments (1 level deep)
- Comments stored per article
- Name input (stored in localStorage)

**Data Persistence**
- All data stored in localStorage
- Structure:
  - `inkwell_articles`: Array of article objects
  - `inkwell_bookmarks`: Array of article IDs
  - `inkwell_user`: User name preference
  - `inkwell_drafts`: Unsaved article drafts

### User Interactions

**Home Page Flow**
1. User lands on home → sees featured + recent articles
2. Can scroll through article grid
3. Click article → navigate to detail page
4. Use search/categories → filter displayed articles

**Article Creation Flow**
1. Click "Write" → opens editor modal/page
2. Fill in title, select category, add image URL, write content
3. Preview button → see rendered Markdown
4. Publish → saves to localStorage, redirects to article
5. Auto-draft saves every 30 seconds

**Commenting Flow**
1. Scroll to comments section on article
2. Enter name (if not saved)
3. Type comment → submit
4. Comment appears immediately
5. Can reply to existing comments

### Edge Cases
- Empty state: No articles message with CTA to write first
- Long titles: Truncate with ellipsis (3 lines max)
- Missing image: Show placeholder gradient
- localStorage full: Show warning, suggest export
- Invalid Markdown: Render as plain text
- Search no results: Show helpful message

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Dark theme with golden accents renders correctly
- [ ] Playfair Display font loads for headings
- [ ] Source Sans 3 font loads for body text
- [ ] Cards have proper shadows and hover effects
- [ ] Responsive layout works at all breakpoints
- [ ] Category badges show correct colors
- [ ] Animations are smooth (60fps)

### Functional Checkpoints
- [ ] Can create a new article with all fields
- [ ] Article appears in listing after creation
- [ ] Can edit existing article
- [ ] Can delete article (with confirmation)
- [ ] Search filters articles in real-time
- [ ] Category filter shows only matching articles
- [ ] Can add comments to articles
- [ ] Can reply to comments
- [ ] Bookmark toggle works and persists
- [ ] Data persists after page refresh
- [ ] Read time displays correctly
- [ ] Markdown renders properly in articles

### Technical Checkpoints
- [ ] Next.js app runs without errors
- [ ] No console errors on page load
- [ ] localStorage operations work correctly
- [ ] All pages are server-side rendered (SSR)
- [ ] Build completes successfully
