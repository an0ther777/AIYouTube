export interface Video {
  id: string
  title: string
  description: string
  thumbnail: string
  duration: string
  views: string
  uploadDate: Date
  channel: Channel
  category: string
  aiGenerated: boolean
}

export interface Channel {
  id: string
  name: string
  avatar: string
  subscribers?: string
}

export interface AIVideoResponse {
  videos: Video[]
  generatedFrom: string
}

export interface SearchFilters {
  category?: string
  duration?: 'short' | 'medium' | 'long'
  sortBy?: 'relevance' | 'date' | 'views'
}