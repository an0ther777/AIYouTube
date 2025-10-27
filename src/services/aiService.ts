import type { Video, AIVideoResponse } from '../types'

// Локальные данные для генерации контента
const THUMBNAIL_COLORS = [
  { primary: 'dc2626', secondary: 'ef4444' }, // red
  { primary: 'ea580c', secondary: 'fb923c' }, // orange
  { primary: 'd97706', secondary: 'fbbf24' }, // amber
  { primary: 'ca8a04', secondary: 'eab308' }, // yellow
  { primary: '65a30d', secondary: '84cc16' }, // lime
  { primary: '16a34a', secondary: '22c55e' }, // green
  { primary: '059669', secondary: '10b981' }, // emerald
  { primary: '0d9488', secondary: '14b8a6' }, // teal
  { primary: '0891b2', secondary: '06b6d4' }, // cyan
  { primary: '0284c7', secondary: '0ea5e9' }, // blue
  { primary: '2563eb', secondary: '3b82f6' }, // indigo
  { primary: '7c3aed', secondary: '8b5cf6' }, // violet
  { primary: 'a855f7', secondary: 'c084fc' }, // purple
  { primary: 'db2777', secondary: 'ec4899' }  // pink
]

const CATEGORY_ICONS: Record<string, string> = {
  'технологии': '💻',
  'образование': '📚',
  'развлечения': '🎬',
  'музыка': '🎵',
  'спорт': '⚽',
  'игры': '🎮',
  'наука': '🔬',
  'искусство': '🎨',
  'путешествия': '✈️',
  'кулинария': '🍳'
}

const CHANNEL_NAMES = [
  'Digital Pro', 'Tech Masters', 'Creative Hub', 'Learn Fast', 'Expert Guides',
  'Future Vision', 'Smart Learning', 'Innovation Lab', 'Skill Builders', 'Knowledge Base',
  'Master Class', 'Pro Tips', 'Easy Learning', 'Step by Step', 'Deep Dive'
]

class AIService {
  private async simulateAIRequest(prompt: string, count: number): Promise<AIVideoResponse> {
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200))
    
    const categories = Object.keys(CATEGORY_ICONS)
    const videos: Video[] = []
    
    for (let i = 0; i < count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)]
      const title = this.generateTitle(prompt, category, i)
      const colorSet = THUMBNAIL_COLORS[i % THUMBNAIL_COLORS.length]
      
      videos.push({
        id: `ai_video_${Date.now()}_${i}`,
        title,
        description: this.generateDescription(title, category),
        thumbnail: this.generateThumbnailSVG(title, category, colorSet),
        duration: this.generateDuration(),
        views: this.generateViews(),
        uploadDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        channel: {
          id: `channel_${Math.floor(Math.random() * 1000)}`,
          name: this.generateChannelName(),
          avatar: this.generateAvatarSVG(i)
        },
        category,
        aiGenerated: true
      })
    }
    
    return { videos, generatedFrom: prompt }
  }

  private generateThumbnailSVG(title: string, category: string, colors: { primary: string, secondary: string }): string {
    const icon = CATEGORY_ICONS[category] || '📹'
    const shortTitle = title.length > 20 ? title.substring(0, 20) + '...' : title
    
    const svg = `
      <svg width="320" height="180" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#${colors.primary}"/>
            <stop offset="100%" stop-color="#${colors.secondary}"/>
          </linearGradient>
        </defs>
        
        <!-- Background -->
        <rect width="320" height="180" fill="url(#bg)"/>
        
        <!-- Play icon -->
        <circle cx="160" cy="90" r="40" fill="rgba(255,255,255,0.9)"/>
        <polygon points="150,75 150,105 175,90" fill="#${colors.primary}"/>
        
        <!-- Category icon -->
        <text x="280" y="40" font-family="Arial" font-size="24" fill="white" text-anchor="end">
          ${icon}
        </text>
        
        <!-- Title background -->
        <rect x="0" y="130" width="320" height="50" fill="rgba(0,0,0,0.7)"/>
        
        <!-- Title -->
        <text x="160" y="155" font-family="Arial" font-size="14" fill="white" text-anchor="middle" font-weight="bold">
          ${shortTitle}
        </text>
        
        <!-- Category -->
        <text x="160" y="170" font-family="Arial" font-size="12" fill="#ccc" text-anchor="middle">
          ${category}
        </text>
      </svg>
    `
    
    // Кодируем SVG в data URL
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
  }

  private generateAvatarSVG(index: number): string {
    const colors = THUMBNAIL_COLORS[index % THUMBNAIL_COLORS.length]
    const channelName = CHANNEL_NAMES[index % CHANNEL_NAMES.length]
    const initial = channelName.charAt(0)
    
    const svg = `
      <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="avatarBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#${colors.primary}"/>
            <stop offset="100%" stop-color="#${colors.secondary}"/>
          </linearGradient>
        </defs>
        
        <circle cx="20" cy="20" r="20" fill="url(#avatarBg)"/>
        <text x="20" y="26" font-family="Arial" font-size="16" fill="white" text-anchor="middle" font-weight="bold">
          ${initial}
        </text>
      </svg>
    `
    
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
  }

  private generateTitle(prompt: string, category: string, index: number): string {
    const prefixes = [
      'Как создать',
      'Секреты',
      'Обзор:',
      'Топ 5',
      'Удивительные факты о',
      'Полное руководство по',
      'Новости в мире',
      'Изучаем',
      'Мастер-класс:',
      'Практическое руководство по'
    ]
    
    const suffixes = [
      'для начинающих',
      '2024',
      'что изменилось',
      'лучшие практики',
      'с нуля',
      'полный разбор',
      'экспертное мнение',
      'пошаговая инструкция',
      'секреты профессионалов',
      'практические советы'
    ]
    
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)]
    
    if (prompt === 'популярные видео' || prompt === 'разные видео') {
      const topics = [
        'искусственный интеллект',
        'веб-разработка',
        'мобильные приложения',
        'дизайн интерфейсов',
        'машинное обучение',
        'кибербезопасность',
        'блокчейн технологии',
        'виртуальная реальность',
        'автоматизация процессов',
        'анализ данных'
      ]
      const topic = topics[Math.floor(Math.random() * topics.length)]
      return `${prefix} ${topic} ${suffix}`
    }
    
    if (prompt.length < 20) {
      return `${prefix} ${prompt} ${suffix}`
    } else {
      const words = prompt.split(' ').slice(0, 3).join(' ')
      return `${prefix} ${words} ${suffix}`
    }
  }

  private generateDescription(title: string, category: string): string {
    const templates = [
      `В этом видео мы подробно разберем "${title}". Узнайте все секреты и тонкости от экспертов в области ${category}. Присоединяйтесь к нашему сообществу!`,
      `"${title}" - это то, что интересует многих. В данном ролике вы найдете полное руководство и практические советы, которые помогут вам достичь успеха.`,
      `Присоединяйтесь к нашему исследованию "${title}". Новые факты, аналитика и полезная информация ждут вас. Не забудьте поставить лайк и подписаться!`,
      `Узнайте все о "${title}" в этом подробном видео. Мы рассмотрим основные концепции, лучшие практики и распространенные ошибки в области ${category}.`,
      `Добро пожаловать на наш канал! В этом видео мы поговорим о "${title}". Вы получите ценные знания и практические навыки в сфере ${category}.`
    ]
    
    return templates[Math.floor(Math.random() * templates.length)]
  }

  private generateDuration(): string {
    const minutes = Math.floor(Math.random() * 45) + 1
    const seconds = Math.floor(Math.random() * 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  private generateViews(): string {
    const views = Math.floor(Math.random() * 1000000) + 1000
    if (views > 1000000) return `${(views / 1000000).toFixed(1)}M`
    if (views > 1000) return `${(views / 1000).toFixed(1)}K`
    return views.toString()
  }

  private generateChannelName(): string {
    return CHANNEL_NAMES[Math.floor(Math.random() * CHANNEL_NAMES.length)]
  }

  async generateVideos(prompt: string, count: number = 10): Promise<Video[]> {
    const response = await this.simulateAIRequest(prompt, count)
    return response.videos
  }

  async generateSearchSuggestions(query: string): Promise<string[]> {
    await new Promise(resolve => setTimeout(resolve, 200))
    
    const baseSuggestions = [
      `${query} для начинающих`,
      `${query} 2024`,
      `как создать ${query}`,
      `обзор ${query}`,
      `${query} уроки`,
      `лучшие ${query}`,
      `${query} советы`,
      `${query} руководство`,
      `${query} пошагово`,
      `${query} практика`
    ]
    
    return baseSuggestions.slice(0, 5)
  }
}

export const aiService = new AIService()
export const generateAIVideos = aiService.generateVideos.bind(aiService)
export const generateAISearchSuggestions = aiService.generateSearchSuggestions.bind(aiService)