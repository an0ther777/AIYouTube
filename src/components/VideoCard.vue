<template>
  <div class="video-card" @click="handleClick">
    <div class="thumbnail-container">
      <img 
        :src="video.thumbnail" 
        :alt="video.title"
        class="thumbnail"
        loading="lazy"
        @error="handleImageError"
      />
      <div class="duration-badge">
        {{ video.duration }}
      </div>
      <div v-if="video.aiGenerated" class="ai-badge">
        AI
      </div>
    </div>
    
    <div class="video-info">
      <div class="channel-avatar">
        <img 
          :src="video.channel.avatar" 
          :alt="video.channel.name"
          class="avatar"
          @error="handleAvatarError"
        />
      </div>
      
      <div class="info-content">
        <h3 class="video-title" :title="video.title">
          {{ video.title }}
        </h3>
        <div class="video-meta">
          <span class="channel-name">{{ video.channel.name }}</span>
          <div class="stats">
            <span class="views">{{ video.views }} просмотров</span>
            <span class="dot">•</span>
            <span class="date">{{ formatDate(video.uploadDate) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useVideoStore } from '../stores/videoStore'
import type { Video } from '../types'

interface Props {
  video: Video
}

const props = defineProps<Props>()
const router = useRouter()
const videoStore = useVideoStore()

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

const handleClick = () => {
  videoStore.setCurrentVideo(props.video)
  router.push(`/watch/${props.video.id}`)
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  console.log('Ошибка загрузки изображения:', target.src)
  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjI0MCIgdmlld0JveD0iMCAwIDMyMCAyNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjMyMCIgaGVpZ2h0PSIyNDAiIGZpbGw9IiMyNzI3MjciLz48Y2lyY2xlIGN4PSIxNjAiIGN5PSIxMDAiIHI9IjQwIiBmaWxsPSIjNjY2Ii8+PHBvbHlnb24gcG9pbnRzPSIxNDUsODAgMTQ1LDEyMCAxNzUsMTAwIiBmaWxsPSJ3aGl0ZSIvPjx0ZXh0IHg9IjE2MCIgeT0iMTgwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPvCflLcg0LLRi9C/0L7Qu9C90Y/RjyDQuNC90LjRhtC40LDRgtC+0YfQvdGL0LU8L3RleHQ+PC9zdmc+'
}

const handleAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIyMCIgZmlsbD0iIzY2NiIvPjx0ZXh0IHg9IjIwIiB5PSIyNiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+8J+UpzwvdGV4dD48L3N2Zz4='
}
</script>

<style scoped>
.video-card {
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
  border-radius: 12px;
  overflow: hidden;
  background: #181818;
}

.video-card:hover {
  transform: translateY(-4px);
  background: #202020;
}

.thumbnail-container {
  position: relative;
  border-radius: 12px 12px 0 0;
  overflow: hidden;
  margin-bottom: 12px;
}

.thumbnail {
  width: 100%;
  height: 240px; /* Увеличили высоту */
  object-fit: cover;
  background: #272727;
  transition: transform 0.3s ease;
  display: block;
}

.video-card:hover .thumbnail {
  transform: scale(1.05);
}

.duration-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.ai-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: linear-gradient(135deg, #ff6b6b, #ff0000);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.video-info {
  display: flex;
  gap: 12px;
  padding: 0 12px 12px 12px;
}

.channel-avatar {
  flex-shrink: 0;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.info-content {
  flex: 1;
  min-width: 0;
}

.video-title {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.video-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.channel-name {
  color: #aaa;
  font-size: 14px;
}

.stats {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #aaa;
  font-size: 12px;
}

.dot {
  font-size: 8px;
}

@media (max-width: 768px) {
  .thumbnail {
    height: 200px;
  }
  
  .video-title {
    font-size: 14px;
  }
}
</style>