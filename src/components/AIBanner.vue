<template>
  <div class="ai-banner">
    <div class="banner-content">
      <div class="banner-text">
        <h2>🎬 Сгенерируйте уникальный контент с ИИ</h2>
        <p>Создавайте персонализированные видео на любую тему мгновенно</p>
      </div>
      <div class="banner-actions">
        <button 
          v-for="prompt in videoStore.quickPrompts" 
          :key="prompt"
          class="prompt-btn"
          @click="handlePromptClick(prompt)"
        >
          {{ prompt }}
        </button>
        <button class="custom-prompt-btn" @click="showCustomPrompt = true">
          Своя тема +
        </button>
      </div>
    </div>

    <!-- Модальное окно для кастомного промпта -->
    <div v-if="showCustomPrompt" class="custom-prompt-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Создание кастомного запроса</h3>
          <button class="close-btn" @click="showCustomPrompt = false">×</button>
        </div>
        <div class="modal-body">
          <input
            v-model="customPrompt"
            type="text"
            placeholder="Например: обзоры игр 2024, кулинарные рецепты, научные лекции..."
            class="custom-input"
            @keyup.enter="handleCustomGenerate"
          />
          <div class="saved-prompts" v-if="videoStore.quickPrompts.length > 8">
            <h4>Ваши сохраненные темы:</h4>
            <div class="saved-list">
              <span 
                v-for="prompt in videoStore.quickPrompts.slice(8)" 
                :key="prompt"
                class="saved-prompt"
                @click="customPrompt = prompt"
              >
                {{ prompt }}
              </span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showCustomPrompt = false">Отмена</button>
          <button 
            class="generate-btn"
            :disabled="!customPrompt.trim()"
            @click="handleCustomGenerate"
          >
            Сгенерировать
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useVideoStore } from '../stores/videoStore'

const router = useRouter()
const videoStore = useVideoStore()

const showCustomPrompt = ref(false)
const customPrompt = ref('')

const handlePromptClick = async (prompt: string) => {
  await router.push({ path: '/search', query: { q: prompt } })
  await videoStore.loadVideos(prompt)
}

const handleCustomGenerate = async () => {
  if (customPrompt.value.trim()) {
    // Добавляем кастомную тему в хранилище
    videoStore.addCustomPrompt(customPrompt.value.trim())
    
    // Генерируем видео
    await router.push({ path: '/search', query: { q: customPrompt.value.trim() } })
    await videoStore.loadVideos(customPrompt.value.trim())
    
    showCustomPrompt.value = false
    customPrompt.value = ''
  }
}
</script>

<style scoped>
.ai-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
  color: white;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.banner-text h2 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.banner-text p {
  opacity: 0.9;
  font-size: 16px;
}

.banner-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.prompt-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  padding: 8px 16px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.prompt-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.custom-prompt-btn {
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 20px;
  padding: 8px 16px;
  color: #667eea;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.custom-prompt-btn:hover {
  background: white;
  transform: translateY(-2px);
}

.custom-prompt-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #282828;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #404040;
}

.modal-header h3 {
  color: white;
  font-size: 18px;
  font-weight: 500;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: white;
}

.modal-body {
  padding: 20px;
}

.custom-input {
  width: 100%;
  background: #404040;
  border: 1px solid #555;
  border-radius: 8px;
  padding: 12px;
  color: white;
  font-size: 14px;
  outline: none;
  margin-bottom: 16px;
}

.custom-input:focus {
  border-color: #667eea;
}

.saved-prompts h4 {
  color: #fff;
  font-size: 14px;
  margin-bottom: 8px;
}

.saved-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.saved-prompt {
  background: #404040;
  color: #ccc;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.saved-prompt:hover {
  background: #505050;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #404040;
}

.cancel-btn {
  background: #404040;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  color: white;
  cursor: pointer;
}

.generate-btn {
  background: #667eea;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  color: white;
  cursor: pointer;
  font-weight: 500;
}

.generate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .banner-content {
    flex-direction: column;
    text-align: center;
  }
  
  .banner-actions {
    justify-content: center;
  }
}
</style>