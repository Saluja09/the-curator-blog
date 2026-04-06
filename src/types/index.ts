export type UserRole = 'admin' | 'user'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  bio: string | null
  created_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  post_count?: number
  created_at: string
}

export interface Tag {
  id: string
  name: string
  slug: string
}

export type PostStatus = 'draft' | 'published' | 'archived'

export interface Post {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  featured_image: string | null
  status: PostStatus
  visibility: 'public' | 'private'
  reading_time: number | null
  view_count: number
  author_id: string
  author?: Profile
  categories?: Category[]
  tags?: Tag[]
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface PostWithRelations extends Post {
  author: Profile
  categories: Category[]
  tags: Tag[]
}

export interface DashboardMetrics {
  total_views: number
  views_change: number
  new_readers: number
  readers_change: number
  engagement_rate: number
  total_posts: number
  published_posts: number
  draft_posts: number
}

export interface AIGenerateRequest {
  prompt: string
  tone: 'minimalist' | 'brutalist' | 'academic' | 'narrative'
  length: 'short' | 'medium' | 'long'
  factCheck: boolean
}

export interface AIRefineRequest {
  content: string
  action: 'refine_tone' | 'simplify' | 'expand' | 'formalize' | 'fact_check'
}
