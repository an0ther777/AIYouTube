<template>
  <div class="modal-overlay" @click="emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>AI Генерация контента</h2>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>
      
      <div class="modal-body">
        <p>Опишите, какие видео вы хотите сгенерировать:</p>
        
        <textarea
          v-model="prompt"
          placeholder="Например: обучающие видео по программированию, обзоры новых технологий, уроки фотографии..."
          class="prompt-input"
          rows="4"
        ></textarea>
        
        <div class="quick-prompts">
          <button
            v-for="quickPrompt in quickPrompts"
            :key="quickPrompt"
            class="quick-prompt-btn"
            @click="prompt = quickPrompt"
          >
            {{ quickPrompt }}
          </button>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="cancel-btn" @click="emit('close')">Отмена</button>
        <button 
          class="generate-btn"
          :disabled="!prompt.trim()"
          @click="handleGenerate"
        >
          Сгенерировать видео
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  generate: [prompt: string]
  close: []
}>()

const prompt = ref('')
const quickPrompts = [
  'Обучающие видео по программированию',
  'Обзоры новых технологий 2025',
  'Уроки фотографии для начинающих',
  'Научные эксперименты и открытия',
  'Музыкальные клипы и выступления'
]

const handleGenerate = () => {
  if (prompt.value.trim()) {
    emit('generate', prompt.value.trim())
  }
}
</script>

<style scoped>
.modal-overlay {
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
  max-height: 90vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #404040;
}

.modal-header h2 {
  color: #fff;
  font-size: 20px;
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
  color: #fff;
}

.modal-body {
  padding: 24px;
}

.modal-body p {
  color: #fff;
  margin-bottom: 16px;
}

.prompt-input {
  width: 100%;
  background: #404040;
  border: 1px solid #555;
  border-radius: 8px;
  padding: 12px;
  color: #fff;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 16px;
}

.prompt-input:focus {
  outline: none;
  border-color: #ff0000;
}

.quick-prompts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-prompt-btn {
  background: #404040;
  border: 1px solid #555;
  border-radius: 20px;
  padding: 8px 16px;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
}

.quick-prompt-btn:hover {
  background: #505050;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #404040;
}

.cancel-btn {
  background: #404040;
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  color: #fff;
  cursor: pointer;
}

.generate-btn {
  background: linear-gradient(135deg, #ff6b6b, #ff0000);
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  color: #fff;
  cursor: pointer;
  font-weight: 500;
}

.generate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>