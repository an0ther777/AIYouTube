<template>
  <header class="header">
    <div class="header-container">
      <!-- Лого -->
      <div class="logo-section">
        <router-link to="/" class="logo" @click="handleLogoClick">
          <span class="logo-text">AI</span>
          <span class="logo-tube">Tube</span>
        </router-link>
      </div>

      <!-- Поиск -->
      <div class="search-section">
        <div class="search-container">
          <input
            v-model="localQuery"
            type="text"
            placeholder="Поиск или генерация видео..."
            class="search-input"
            @keyup.enter="handleSearch"
            @input="handleInput"
          />
          <button class="search-button" @click="handleSearch">
            <SearchIcon />
          </button>
        </div>
        
        <!-- AI подсказки -->
        <div v-if="showSuggestions" class="suggestions">
          <div
            v-for="suggestion in suggestions"
            :key="suggestion"
            class="suggestion-item"
            @click="selectSuggestion(suggestion)"
          >
            {{ suggestion }}
          </div>
        </div>
      </div>

      <!-- Генерация контента -->
      <div class="ai-section">
        <button class="ai-generate-btn" @click="showAIModal = true">
          <AIIcon />
          Сгенерировать
        </button>
      </div>
    </div>

    <!-- Модальное окно AI генерации -->
    <AIGenerateModal
      v-if="showAIModal"
      @generate="handleGenerate"
      @close="showAIModal = false"
    />
  </header>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SearchIcon from './icons/SearchIcon.vue'
import AIIcon from './icons/AIIcon.vue'
import AIGenerateModal from './AIGenerateModal.vue'
import { useVideoStore } from '../stores/videoStore'

const router = useRouter()
const route = useRoute()
const videoStore = useVideoStore()

const localQuery = ref('')
const showSuggestions = ref(false)
const suggestions = ref<string[]>([])
const showAIModal = ref(false)
let suggestionTimeout: NodeJS.Timeout | null = null

// Синхронизация с URL
onMounted(() => {
  if (route.query.q) {
    localQuery.value = route.query.q as string
  }
})

watch(() => route.query.q, (newQuery) => {
  if (newQuery) {
    localQuery.value = newQuery as string
  } else {
    localQuery.value = ''
  }
})

// Обработка ввода в поиске
const handleInput = async () => {
  if (suggestionTimeout) {
    clearTimeout(suggestionTimeout)
  }

  if (localQuery.value.length > 2) {
    suggestionTimeout = setTimeout(async () => {
      suggestions.value = await videoStore.getSearchSuggestions(localQuery.value)
      showSuggestions.value = true
    }, 300)
  } else {
    showSuggestions.value = false
  }
}

// Выполнение поиска
const handleSearch = async () => {
  if (localQuery.value.trim()) {
    await router.push({ path: '/search', query: { q: localQuery.value.trim() } })
    await videoStore.loadVideos(localQuery.value.trim())
    showSuggestions.value = false
  }
}

// Клик по лого - сброс поиска
const handleLogoClick = async () => {
  localQuery.value = ''
  await router.push('/')
  await videoStore.loadVideos('популярные видео')
}

// Выбор подсказки
const selectSuggestion = async (suggestion: string) => {
  localQuery.value = suggestion
  await handleSearch()
}

// Генерация контента через AI
const handleGenerate = async (prompt: string) => {
  showAIModal.value = false
  localQuery.value = prompt
  videoStore.addQuickPrompt(prompt)
  await router.push({ path: '/search', query: { q: prompt } })
  await videoStore.loadVideos(prompt)
}

// Закрытие подсказок при клике вне
watch(showSuggestions, (value) => {
  if (value) {
    setTimeout(() => {
      document.addEventListener('click', closeSuggestions)
    }, 100)
  } else {
    document.removeEventListener('click', closeSuggestions)
  }
})

const closeSuggestions = () => {
  showSuggestions.value = false
}
</script>

<style scoped>
.header {
  background-color: #0f0f0f;
  border-bottom: 1px solid #272727;
  padding: 0 16px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  max-width: 1400px;
  margin: 0 auto;
}

.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
  font-size: 20px;
  font-weight: bold;
}

.logo-text {
  color: #ff0000;
}

.logo-tube {
  color: #fff;
}

.search-section {
  flex: 1;
  max-width: 600px;
  margin: 0 40px;
  position: relative;
}

.search-container {
  display: flex;
  height: 40px;
}

.search-input {
  flex: 1;
  background: #121212;
  border: 1px solid #303030;
  border-radius: 20px 0 0 20px;
  padding: 0 16px;
  color: #fff;
  font-size: 16px;
  outline: none;
}

.search-input:focus {
  border-color: #1c62b9;
}

.search-button {
  background: #303030;
  border: 1px solid #303030;
  border-radius: 0 20px 20px 0;
  padding: 0 20px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-button:hover {
  background: #404040;
}

.suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #282828;
  border-radius: 12px;
  margin-top: 8px;
  overflow: hidden;
  z-index: 1000;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
}

.suggestion-item:hover {
  background: #3d3d3d;
}

.ai-section {
  display: flex;
  align-items: center;
}

.ai-generate-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #ff6b6b, #ff0000);
  color: white;
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s;
}

.ai-generate-btn:hover {
  transform: translateY(-1px);
}
</style>