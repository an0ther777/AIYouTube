<template>
  <div class="home">
    <div class="container">
      <!-- Баннер AI генерации -->
      <AIBanner v-if="!videoStore.hasSearchQuery" />
      
      <!-- Заголовок поиска -->
      <div v-if="videoStore.hasSearchQuery" class="search-header">
        <h2>Результаты поиска: "{{ videoStore.searchQuery }}"</h2>
        <p>{{ videoStore.videos.length }} видео найдено</p>
      </div>
      
      <!-- Сетка видео -->
      <div class="videos-grid">
        <VideoCard
          v-for="video in videoStore.displayedVideos"
          :key="video.id"
          :video="video"
        />
      </div>
      
      <!-- Кнопка загрузки еще -->
      <div v-if="videoStore.hasMoreVideos" class="load-more">
        <button 
          class="load-more-btn"
          @click="videoStore.loadMoreVideos()"
          :disabled="videoStore.loadingMore"
        >
          {{ videoStore.loadingMore ? 'Загрузка...' : 'Загрузить больше видео' }}
        </button>
      </div>
      
      <!-- Состояние пустого поиска -->
      <div v-if="!videoStore.isLoading && videoStore.videos.length === 0" class="empty-state">
        <div class="empty-icon">🎬</div>
        <h3>Видео не найдены</h3>
        <p>Попробуйте изменить поисковый запрос или сгенерировать новый контент</p>
        <button 
          class="ai-generate-empty-btn"
          @click="handleGenerate('интересные видео')"
        >
          Сгенерировать видео
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import VideoCard from '../components/VideoCard.vue'
import AIBanner from '../components/AIBanner.vue'
import { useVideoStore } from '../stores/videoStore'

const route = useRoute()
const videoStore = useVideoStore()

// Загрузка видео при изменении поискового запроса
watch(() => route.query.q, async (newQuery) => {
  if (newQuery) {
    await videoStore.loadVideos(newQuery as string)
  } else {
    await videoStore.loadVideos('популярные видео')
  }
})

const handleGenerate = async (prompt: string) => {
  await videoStore.loadVideos(prompt)
}

// Инициализация
onMounted(async () => {
  if (route.query.q) {
    await videoStore.loadVideos(route.query.q as string)
  }
})
</script>

<style scoped>
.home {
  padding: 24px 0;
  min-height: calc(100vh - 56px);
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 16px;
}

.search-header {
  margin-bottom: 24px;
}

.search-header h2 {
  color: #fff;
  font-size: 20px;
  margin-bottom: 8px;
}

.search-header p {
  color: #aaa;
  font-size: 14px;
}

.videos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.load-more {
  display: flex;
  justify-content: center;
  margin: 32px 0;
}

.load-more-btn {
  background: #272727;
  color: #fff;
  border: none;
  border-radius: 20px;
  padding: 12px 24px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
  min-width: 200px;
}

.load-more-btn:hover:not(:disabled) {
  background: #3d3d3d;
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 24px;
  margin-bottom: 12px;
  color: #fff;
}

.empty-state p {
  color: #aaa;
  margin-bottom: 24px;
  font-size: 16px;
}

.ai-generate-empty-btn {
  background: linear-gradient(135deg, #ff6b6b, #ff0000);
  color: white;
  border: none;
  border-radius: 24px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s;
}

.ai-generate-empty-btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .videos-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
}
</style>