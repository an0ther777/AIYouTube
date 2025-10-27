<template>
  <div class="watch-view" v-if="videoStore.currentVideo">
    <div class="watch-container">
      <!-- Основной контент -->
      <div class="main-content">
        <!-- Видеоплеер -->
        <div class="video-player-section">
          <div class="video-wrapper">
            <!-- Состояние до воспроизведения -->
            <div class="video-placeholder" v-if="!isPlaying">
              <img 
                :src="videoStore.currentVideo.thumbnail" 
                :alt="videoStore.currentVideo.title"
                class="preview-image"
              />
              <!-- Кнопка воспроизведения поверх изображения -->
              <div class="play-overlay">
                <button class="play-button" @click="playVideo">
                  <div class="play-icon">▶</div>
                  <span>Смотреть</span>
                </button>
              </div>
            </div>
            
            <!-- Состояние во время воспроизведения -->
            <div class="video-player-active" v-else>
              <div class="player-header">
                <h3>🎬 Воспроизведение видео</h3>
                <button class="close-player" @click="stopVideo">✕</button>
              </div>
              <div class="player-content">
                <div class="fake-player">
                  <div class="player-screen">
                    <div class="playing-animation">
                      <div class="sound-wave">
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                        <div class="bar"></div>
                      </div>
                      <p>Идет воспроизведение: {{ videoStore.currentVideo.title }}</p>
                    </div>
                  </div>
                  <div class="player-controls">
                    <button class="control-btn" @click="togglePlay">
                      {{ isPaused ? '▶' : '⏸' }}
                    </button>
                    <div class="progress-bar">
                      <div class="progress" :style="{ width: progress + '%' }"></div>
                    </div>
                    <span class="time">{{ currentTime }} / {{ videoDuration }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Детали видео - теперь этот блок всегда виден -->
        <div class="video-details-section">
          <div class="video-details">
            <h1 class="video-title">{{ videoStore.currentVideo.title }}</h1>
            <div class="video-stats">
              <span class="views">{{ videoStore.currentVideo.views }} просмотров</span>
              <span class="dot">•</span>
              <span class="date">{{ formatDate(videoStore.currentVideo.uploadDate) }}</span>
              <span v-if="videoStore.currentVideo.aiGenerated" class="ai-tag">AI сгенерировано</span>
            </div>
            
            <div class="channel-info">
              <img 
                :src="videoStore.currentVideo.channel.avatar" 
                :alt="videoStore.currentVideo.channel.name" 
                class="channel-avatar"
                @error="handleAvatarError"
              />
              <div class="channel-details">
                <h4 class="channel-name">{{ videoStore.currentVideo.channel.name }}</h4>
                <p class="subscribers">{{ getSubscriberCount() }} подписчиков</p>
              </div>
              <button 
                class="subscribe-btn"
                :class="{ subscribed: videoStore.isSubscribed(videoStore.currentVideo.channel.id) }"
                @click="toggleSubscribe"
              >
                {{ videoStore.isSubscribed(videoStore.currentVideo.channel.id) ? '✓ Подписка оформлена' : 'Подписаться' }}
              </button>
            </div>
            
            <div class="video-description">
              <p>{{ videoStore.currentVideo.description }}</p>
            </div>
            
            <div class="video-actions">
              <button 
                class="action-btn like-btn" 
                :class="{ active: isLiked }"
                @click="handleLike"
              >
                <span class="icon">👍</span>
                <span>{{ likes }} Нравится</span>
              </button>
              <button 
                class="action-btn dislike-btn" 
                :class="{ active: isDisliked }"
                @click="handleDislike"
              >
                <span class="icon">👎</span>
                <span>{{ dislikes }} Не нравится</span>
              </button>
              <button class="action-btn share-btn" @click="handleShare">
                <span class="icon">↗️</span>
                <span>Поделиться</span>
              </button>
</div>
          </div>
        </div>
      </div>
      
      <!-- Сайдбар с рекомендациями -->
      <div class="sidebar-section">
        <h3 class="sidebar-title">Рекомендуемые видео</h3>
        <div class="recommended-videos">
          <VideoCard
            v-for="recVideo in recommendedVideos"
            :key="recVideo.id"
            :video="recVideo"
            class="recommended-card"
          />
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="loading-view">
    <div class="loading-spinner"></div>
    <p>Загрузка видео...</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import VideoCard from '../components/VideoCard.vue'
import { useVideoStore } from '../stores/videoStore'
import { generateAIVideos } from '../services/aiService'
import type { Video } from '../types'

// Состояния для кнопок действий
const likes = ref(Math.floor(Math.random() * 1000) + 100)
const dislikes = ref(Math.floor(Math.random() * 100) + 10)
const isLiked = ref(false)
const isDisliked = ref(false)


const route = useRoute()
const videoStore = useVideoStore()
const recommendedVideos = ref<Video[]>([])

// Видеоплеер состояния
const isPlaying = ref(false)
const isPaused = ref(false)
const progress = ref(0)
const currentTime = ref('0:00')
const videoDuration = ref('10:00')

// Обработчики для кнопок
const handleLike = () => {
  if (isLiked.value) {
    likes.value--
    isLiked.value = false
  } else {
    likes.value++
    isLiked.value = true
    if (isDisliked.value) {
      dislikes.value--
      isDisliked.value = false
    }
  }
}

const handleShare = () => {
  const videoUrl = `${window.location.origin}/watch/${videoStore.currentVideo?.id}`
  navigator.clipboard.writeText(videoUrl).then(() => {
    alert('Ссылка на видео скопирована в буфер обмена!')
  }).catch(() => {
    // Fallback для старых браузеров
    const textArea = document.createElement('textarea')
    textArea.value = videoUrl
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    alert('Ссылка на видео скопирована в буфер обмена!')
  })
}

const handleDislike = () => {
  if (isDisliked.value) {
    dislikes.value--
    isDisliked.value = false
  } else {
    dislikes.value++
    isDisliked.value = true
    if (isLiked.value) {
      likes.value--
      isLiked.value = false
    }
  }
}

const formatDate = (date: Date): string => {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'Сегодня'
  if (diffDays === 1) return 'Вчера'
  if (diffDays < 7) return `${diffDays} дней назад`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} недель назад`
  return `${Math.floor(diffDays / 30)} месяцев назад`
}

const handleAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyNCIgY3k9IjI0IiByPSIyNCIgZmlsbD0iIzY2NiIvPjx0ZXh0IHg9IjI0IiB5PSIzMCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+8J+UpzwvdGV4dD48L3N2Zz4='
}

const toggleSubscribe = () => {
  if (videoStore.currentVideo) {
    videoStore.toggleSubscribe(videoStore.currentVideo.channel.id)
  }
}

const getSubscriberCount = (): string => {
  const count = Math.floor(Math.random() * 900 + 100)
  return count > 1000 ? `${(count / 1000).toFixed(1)}K` : count.toString()
}

const playVideo = () => {
  isPlaying.value = true
  isPaused.value = false
  startProgressSimulation()
}

const stopVideo = () => {
  isPlaying.value = false
  isPaused.value = false
  progress.value = 0
  currentTime.value = '0:00'
}

const togglePlay = () => {
  isPaused.value = !isPaused.value
}

const startProgressSimulation = () => {
  let currentProgress = 0
  const interval = setInterval(() => {
    if (!isPlaying.value || isPaused.value) {
      clearInterval(interval)
      return
    }
    
    currentProgress += 0.5
    progress.value = Math.min(currentProgress, 100)
    
    // Обновляем время
    const totalSeconds = 600 // 10 минут
    const currentSeconds = Math.floor((currentProgress / 100) * totalSeconds)
    const minutes = Math.floor(currentSeconds / 60)
    const seconds = currentSeconds % 60
    currentTime.value = `${minutes}:${seconds.toString().padStart(2, '0')}`
    
    if (currentProgress >= 100) {
      clearInterval(interval)
      setTimeout(() => {
        stopVideo()
      }, 1000)
    }
  }, 100)
}

const loadVideoData = async (videoId: string) => {
  // Загружаем рекомендованные видео
  const videos = await generateAIVideos('рекомендованные видео', 6)
  recommendedVideos.value = videos.filter(v => v.id !== videoId).slice(0, 5)
  
  // Находим текущее видео
  const currentVideo = videos.find(v => v.id === videoId) || videos[0]
  videoStore.setCurrentVideo(currentVideo)
}

onMounted(() => {
  loadVideoData(route.params.id as string)
})

watch(() => route.params.id, (newId) => {
  if (newId) {
    loadVideoData(newId as string)
    stopVideo() // Останавливаем видео при смене
  }
})
</script>

<style scoped>
.watch-view {
  min-height: calc(100vh - 56px);
  background: #0f0f0f;
}

.watch-container {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Секция видеоплеера */
.video-player-section {
  background: #000;
  border-radius: 12px;
  overflow: hidden;
}

.video-wrapper {
  width: 100%;
}

.video-placeholder {
  width: 100%;
  height: 500px;
  position: relative;
  background: #000;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
  transition: background 0.3s ease;
}

.video-placeholder:hover .play-overlay {
  background: rgba(0, 0, 0, 0.5);
}

.play-button {
  background: rgba(255, 255, 255, 0.95);
  border: none;
  border-radius: 50px;
  padding: 16px 32px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 600;
  color: #000;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.play-button:hover {
  background: white;
  transform: scale(1.1);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.4);
}

.play-icon {
  font-size: 24px;
}

/* Состояние воспроизведения */
.video-player-active {
  background: #000;
  color: white;
  height: 500px;
  display: flex;
  flex-direction: column;
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #333;
}

.player-header h3 {
  margin: 0;
  font-size: 18px;
}

.close-player {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
}

.player-content {
  padding: 0;
  flex: 1;
}

.fake-player {
  background: #111;
  border-radius: 0;
  overflow: hidden;
  height: 100%;
}

.player-screen {
  height: 100%;
  background: linear-gradient(135deg, #1a1a1a, #2d2d2d);
  display: flex;
  align-items: center;
  justify-content: center;
}

.playing-animation {
  text-align: center;
}

.sound-wave {
  display: flex;
  align-items: end;
  justify-content: center;
  gap: 4px;
  height: 60px;
  margin-bottom: 20px;
}

.bar {
  width: 6px;
  background: #ff0000;
  border-radius: 3px;
  animation: soundWave 1.5s ease-in-out infinite;
}

.bar:nth-child(1) { animation-delay: 0.1s; height: 20px; }
.bar:nth-child(2) { animation-delay: 0.2s; height: 40px; }
.bar:nth-child(3) { animation-delay: 0.3s; height: 60px; }
.bar:nth-child(4) { animation-delay: 0.4s; height: 40px; }
.bar:nth-child(5) { animation-delay: 0.5s; height: 20px; }

@keyframes soundWave {
  0%, 100% { transform: scaleY(0.5); }
  50% { transform: scaleY(1); }
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  background: #222;
}

.control-btn {
  background: #ff0000;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  color: white;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #444;
  border-radius: 3px;
  overflow: hidden;
}

.progress {
  height: 100%;
  background: #ff0000;
  transition: width 0.1s linear;
}

.time {
  font-size: 14px;
  color: #aaa;
  min-width: 80px;
  text-align: center;
}

/* Секция деталей видео */
.video-details-section {
  width: 100%;
}

.video-details {
  background: #181818;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
}

.video-title {
  color: #fff;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
  line-height: 1.4;
}

.video-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #aaa;
  font-size: 14px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.ai-tag {
  background: #ff0000;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.channel-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #272727;
}

.channel-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
}

.channel-details {
  flex: 1;
}

.channel-name {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.subscribers {
  color: #aaa;
  font-size: 14px;
}

.subscribe-btn {
  background: #cc0000;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.subscribe-btn.subscribed {
  background: #303030;
  color: #aaa;
}

.subscribe-btn:hover {
  opacity: 0.9;
}

.video-description {
  color: #fff;
  line-height: 1.6;
  font-size: 14px;
  margin-bottom: 24px;
  padding: 16px;
  background: #202020;
  border-radius: 8px;
}

.video-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #272727;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #333;
}

.like-btn.active {
  background: rgba(255, 255, 255, 0.1);
  color: #3ea6ff;
}

.dislike-btn.active {
  background: rgba(255, 255, 255, 0.1);
  color: #ff3e3e;
}

.share-btn:hover {
  background: #333;
}

/* Сайдбар */
.sidebar-section {
  height: fit-content;
}

.sidebar-title {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.recommended-videos {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommended-card {
  transform: none !important;
}

.recommended-card:hover {
  transform: translateY(-2px) !important;
}

/* Состояние загрузки */
.loading-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 56px);
  color: #aaa;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #272727;
  border-top: 4px solid #ff0000;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 1024px) {
  .watch-container {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 16px;
  }
  
  .sidebar-section {
    display: none;
  }
  
  .video-placeholder {
    height: 400px;
  }
  
  .video-player-active {
    height: 400px;
  }
  
  .player-screen {
    height: 100%;
  }
  
  .video-details {
    padding: 16px;
  }
  
  .video-title {
    font-size: 20px;
  }
}
</style>