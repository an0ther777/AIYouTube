import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateAIVideos, generateAISearchSuggestions } from '../services/aiService'
import type { Video } from '../types'

export const useVideoStore = defineStore('video', () => {
  // State
  const videos = ref<Video[]>([])
  const currentVideo = ref<Video | null>(null)
  const searchQuery = ref('')
  const isLoading = ref(false)
  const loadingMore = ref(false)
  const currentPage = ref(1)
  const subscribedChannels = ref<Set<string>>(new Set())
  const customPrompts = ref<string[]>([])

  // Default prompts
  const defaultPrompts = [
    'Технологии будущего',
    'Обучающие курсы', 
    'Музыкальные клипы',
    'Научные открытия',
    'Спортивные события',
    'Игровые обзоры',
    'Кулинарные рецепты',
    'Путешествия'
  ]

  // Getters
  const hasSearchQuery = computed(() => !!searchQuery.value)
  const displayedVideos = computed(() => videos.value)
  const hasMoreVideos = computed(() => videos.value.length > 0 && !isLoading.value)
  const quickPrompts = computed(() => [...defaultPrompts, ...customPrompts.value])
  const isSubscribed = computed(() => (channelId: string) => subscribedChannels.value.has(channelId))

  // Actions
  const loadVideos = async (query: string = 'популярные видео', count: number = 12) => {
    isLoading.value = true
    searchQuery.value = query
    
    try {
      videos.value = await generateAIVideos(query, count)
      currentPage.value = 1
    } catch (error) {
      console.error('Ошибка загрузки видео:', error)
      videos.value = []
    } finally {
      isLoading.value = false
    }
  }

  const loadMoreVideos = async () => {
    if (loadingMore.value) return
    
    loadingMore.value = true
    try {
      const newVideos = await generateAIVideos(
        searchQuery.value || 'разные видео', 
        8
      )
      videos.value = [...videos.value, ...newVideos]
      currentPage.value++
    } catch (error) {
      console.error('Ошибка загрузки видео:', error)
    } finally {
      loadingMore.value = false
    }
  }

  const setCurrentVideo = (video: Video) => {
    currentVideo.value = video
  }

  const clearSearch = () => {
    searchQuery.value = ''
    loadVideos('популярные видео')
  }

  const addCustomPrompt = (prompt: string) => {
    if (prompt.trim() && !customPrompts.value.includes(prompt.trim())) {
      customPrompts.value.push(prompt.trim())
      // Сохраняем в localStorage для сохранения между сессиями
      localStorage.setItem('customPrompts', JSON.stringify(customPrompts.value))
    }
  }

  const toggleSubscribe = (channelId: string) => {
    if (subscribedChannels.value.has(channelId)) {
      subscribedChannels.value.delete(channelId)
    } else {
      subscribedChannels.value.add(channelId)
    }
    // Сохраняем в localStorage
    localStorage.setItem('subscribedChannels', JSON.stringify([...subscribedChannels.value]))
  }

  const getSearchSuggestions = async (query: string): Promise<string[]> => {
    return await generateAISearchSuggestions(query)
  }

  // Инициализация из localStorage
  const initializeFromStorage = () => {
    const savedPrompts = localStorage.getItem('customPrompts')
    const savedSubscriptions = localStorage.getItem('subscribedChannels')
    
    if (savedPrompts) {
      customPrompts.value = JSON.parse(savedPrompts)
    }
    
    if (savedSubscriptions) {
      subscribedChannels.value = new Set(JSON.parse(savedSubscriptions))
    }
  }

  // Вызываем инициализацию при создании хранилища
  initializeFromStorage()

  return {
    // State
    videos,
    currentVideo,
    searchQuery,
    isLoading,
    loadingMore,
    
    // Getters
    hasSearchQuery,
    displayedVideos,
    hasMoreVideos,
    quickPrompts,
    isSubscribed,
    
    // Actions
    loadVideos,
    loadMoreVideos,
    setCurrentVideo,
    clearSearch,
    addCustomPrompt,
    toggleSubscribe,
    getSearchSuggestions
  }
})