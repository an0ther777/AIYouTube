<template>
  <div id="app">
    <TheHeader />
    <router-view />
    <LoadingSpinner v-if="videoStore.isLoading" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import TheHeader from './components/TheHeader.vue'
import LoadingSpinner from './components/LoadingSpinner.vue'
import { useVideoStore } from './stores/videoStore'

const route = useRoute()
const videoStore = useVideoStore()

// Загрузка начальных видео
onMounted(async () => {
  if (route.query.q) {
    await videoStore.loadVideos(route.query.q as string)
  } else {
    await videoStore.loadVideos('популярные видео')
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: 'Roboto', Arial, sans-serif;
  background-color: #0f0f0f;
  color: #fff;
  min-height: 100vh;
}

body {
  background-color: #0f0f0f;
  margin: 0;
}
</style>