<template>
  <div id="app" :class="themeClass" :style="starStyle">
    <CursorEffect :theme="theme" />
    <button class="theme-toggle" @click="toggleTheme" :title="theme === THEMES.DARK ? '切换到浅色模式' : '切换到深色模式'">
      <span class="theme-btn">{{ theme === THEMES.DARK ? '☀️' : '🌙' }}</span>
    </button>
    <header class="header">
      <div class="container">
        <div class="header-content">
          <h1 class="logo">
            <router-link to="/">🎮 The Review Hub</router-link>
          </h1>
        </div>
      </div>
    </header>
    <main class="main">
      <router-view />
    </main>
    <footer class="footer">
      <div class="container">
        <p>&copy; 2024 The Review Hub. 本地部署的个人评测站</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import CursorEffect from './components/CursorEffect.vue'
import { THEMES } from './utils/theme'

export default {
  name: 'App',
  components: {
    CursorEffect
  },
  setup() {
    const theme = ref(THEMES.LIGHT)
    const mouseX = ref(0)
    const mouseY = ref(0)

    const themeClass = computed(() => {
      return `theme-${theme.value}`
    })

    const starStyle = computed(() => {
      if (theme.value !== THEMES.DARK) return {}
      const offsetX = (mouseX.value / window.innerWidth - 0.5) * 30
      const offsetY = (mouseY.value / window.innerHeight - 0.5) * 30
      return {
        '--star-offset-x': `${offsetX}px`,
        '--star-offset-y': `${offsetY}px`
      }
    })

    const toggleTheme = () => {
      theme.value = theme.value === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT
    }

    const handleMouseMove = (e) => {
      mouseX.value = e.clientX
      mouseY.value = e.clientY
    }

    onMounted(() => {
      window.addEventListener('mousemove', handleMouseMove)
    })

    onUnmounted(() => {
      window.removeEventListener('mousemove', handleMouseMove)
    })

    return {
      theme,
      themeClass,
      starStyle,
      toggleTheme,
      THEMES
    }
  }
}
</script>

<style>
#app {
  min-height: 100vh;
  transition: background 0.5s ease;
}

/* 浅色模式 - 毛茸茸治愈风格 */
#app.theme-light {
  background: linear-gradient(180deg, #fff9f0 0%, #fff5e6 30%, #ffe8f0 60%, #fff0f5 100%);
  position: relative;
  overflow: hidden;
}

/* 柔和的光晕效果 */
#app.theme-light::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 200%;
  height: 200%;
  background:
    radial-gradient(ellipse at 20% 30%, rgba(255, 218, 224, 0.2) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 70%, rgba(255, 245, 230, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 40% 80%, rgba(255, 228, 235, 0.18) 0%, transparent 50%);
  animation: soft-glow 20s ease-in-out infinite;
  pointer-events: none;
  z-index: 0;
}

@keyframes soft-glow {
  0%, 100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translate(-2%, -2%) scale(1.05);
    opacity: 1;
  }
}

/* 深色模式 - 温柔夜色 */
#app.theme-dark {
  background: linear-gradient(180deg, #1a1520 0%, #251828 30%, #2d1a30 50%, #1a1520 100%);
  position: relative;
}

/* 深色模式星空背景 */
#app.theme-dark::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(2px 2px at 20px 30px, rgba(255, 255, 255, 0.8), transparent),
    radial-gradient(2px 2px at 40px 70px, rgba(255, 200, 210, 0.6), transparent),
    radial-gradient(1px 1px at 90px 40px, #fff, transparent),
    radial-gradient(2px 2px at 130px 80px, rgba(255, 180, 200, 0.5), transparent),
    radial-gradient(1px 1px at 160px 120px, rgba(255, 255, 255, 0.7), transparent),
    radial-gradient(2px 2px at 200px 50px, rgba(255, 220, 230, 0.6), transparent),
    radial-gradient(1px 1px at 250px 90px, rgba(255, 255, 255, 0.5), transparent),
    radial-gradient(2px 2px at 280px 140px, rgba(255, 200, 220, 0.7), transparent),
    radial-gradient(1px 1px at 320px 60px, rgba(255, 255, 255, 0.8), transparent),
    radial-gradient(1px 1px at 350px 100px, rgba(255, 180, 200, 0.5), transparent),
    radial-gradient(2px 2px at 380px 130px, rgba(255, 255, 255, 0.6), transparent);
  background-repeat: repeat;
  background-size: 400px 200px;
  animation: twinkle 5s ease-in-out infinite;
  pointer-events: none;
  z-index: 0;
  opacity: 1;
  transform: translate(var(--star-offset-x, 0), var(--star-offset-y, 0));
  transition: transform 0.3s ease-out;
}

/* 星星闪烁动画 */
@keyframes twinkle {
  0%, 100% {
    opacity: 0.9;
  }
  50% {
    opacity: 0.5;
  }
}

.theme-toggle {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 1001;
  background: none;
  border: none;
  cursor: pointer;
}

.theme-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  cursor: pointer;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
  border-color: rgba(255, 255, 255, 0.5);
}

.theme-btn:active {
  transform: scale(0.95);
}

.header {
  background: rgba(255, 250, 245, 0.85);
  backdrop-filter: blur(10px);
  border-bottom: 3px solid rgba(255, 218, 224, 0.4);
  padding: 20px 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 4px 20px rgba(255, 218, 224, 0.2), 0 0 30px rgba(255, 245, 230, 0.3);
  transition: background 0.5s ease, border-color 0.5s ease, box-shadow 0.5s ease;
  border-radius: 0 0 25px 25px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo a {
  font-size: 1.8rem;
  font-weight: bold;
  background: linear-gradient(135deg, #ffb6c1 0%, #ffd9e0 30%, #ffe8f0 70%, #ffccd5 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-decoration: none;
  transition: all 0.3s;
  filter: drop-shadow(0 2px 4px rgba(255, 218, 224, 0.3));
}

.logo a:hover {
  background: linear-gradient(135deg, #ffc4cc 0%, #ffe4ee 30%, #fff0f5 70%, #ffd9e0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 3px 6px rgba(255, 218, 224, 0.5));
}

.main {
  min-height: calc(100vh - 140px);
  padding: 40px 0;
}

.footer {
  background: rgba(255, 250, 245, 0.85);
  border-top: 3px solid rgba(255, 218, 224, 0.4);
  padding: 20px 0;
  text-align: center;
  color: #9a8a7a;
  font-size: 0.9rem;
  transition: background 0.5s ease, border-color 0.5s ease, color 0.5s ease;
  box-shadow: 0 -4px 20px rgba(255, 218, 224, 0.2);
  border-radius: 25px 25px 0 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 深色模式下的样式覆盖 */
#app.theme-dark .header {
  background: rgba(45, 30, 45, 0.85);
  border-bottom-color: rgba(255, 180, 200, 0.3);
  box-shadow: 0 4px 20px rgba(255, 100, 150, 0.15);
}

#app.theme-dark .logo a {
  background: linear-gradient(135deg, #e8b4c8 0%, #d4a0b8 50%, #c890b0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 2px 4px rgba(255, 150, 180, 0.3));
}

#app.theme-dark .footer {
  background: rgba(45, 30, 45, 0.85);
  border-top-color: rgba(255, 180, 200, 0.3);
  color: #c8a8b8;
}

/* 深色模式卡片样式 */
#app.theme-dark .review-card {
  background: rgba(45, 35, 45, 0.85) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  box-shadow:
    0 8px 30px rgba(0, 0, 0, 0.4) !important,
    0 0 40px rgba(255, 100, 150, 0.15) !important,
    inset 0 2px 4px rgba(255, 255, 255, 0.1) !important;
}

#app.theme-dark .review-card:hover {
  background: rgba(50, 40, 50, 0.9) !important;
  border-color: rgba(255, 180, 200, 0.4) !important;
}

#app.theme-dark .card-title {
  color: #e8d0d8 !important;
}

#app.theme-dark .card-review {
  color: #d8c0c8 !important;
}

#app.theme-dark .card-year {
  color: #c8a8b8 !important;
}

#app.theme-dark .filters {
  background: rgba(45, 35, 45, 0.85) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  box-shadow:
    0 8px 30px rgba(0, 0, 0, 0.4) !important,
    0 0 40px rgba(255, 100, 150, 0.15) !important,
    inset 0 2px 4px rgba(255, 255, 255, 0.1) !important;
}

#app.theme-dark .search-input {
  background: rgba(55, 45, 55, 0.7) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #d8c0c8 !important;
}

#app.theme-dark .search-input:focus {
  background: rgba(60, 50, 60, 0.8) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .search-input::placeholder {
  color: #a89898 !important;
}

#app.theme-dark .filter-btn {
  background: rgba(55, 45, 55, 0.7) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .filter-btn:hover {
  background: rgba(60, 50, 60, 0.8) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .sort-select {
  background: rgba(55, 45, 55, 0.7) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .empty-state {
  color: #c8a8b8 !important;
}

#app.theme-dark .card-delete-btn {
  background: rgba(255, 150, 160, 0.9) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .card-delete-btn:hover {
  background: rgba(255, 150, 160, 1) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .tag {
  background: linear-gradient(135deg, rgba(255, 180, 200, 0.2) 0%, rgba(255, 200, 180, 0.15) 100%) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .tag:hover {
  background: linear-gradient(135deg, rgba(255, 180, 200, 0.3) 0%, rgba(255, 200, 180, 0.25) 100%) !important;
  box-shadow: 0 4px 8px rgba(255, 150, 180, 0.2) !important;
}

/* 深色模式详情页样式 */
#app.theme-dark .back-button {
  background: rgba(45, 35, 45, 0.85) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .back-button:hover {
  background: rgba(50, 40, 50, 0.9) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .delete-button {
  background: rgba(255, 150, 160, 0.25) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .delete-button:hover {
  background: rgba(255, 150, 160, 0.35) !important;
}

#app.theme-dark .cover-large {
  background: rgba(55, 45, 55, 0.5) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .cover-large:hover {
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .type-badge {
  background: linear-gradient(135deg, #e8b4c8 0%, #d4a0b8 100%) !important;
}

#app.theme-dark .detail-title {
  color: #e8d0d8 !important;
}

#app.theme-dark .detail-title:hover {
  outline-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .detail-title:focus {
  outline-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .rating-large {
  color: #e8a8b8 !important;
}

#app.theme-dark .rating-large [contenteditable]:hover {
  outline-color: rgba(255, 180, 200, 0.4) !important;
}

#app.theme-dark .rating-large [contenteditable]:focus {
  outline-color: rgba(255, 200, 210, 0.5) !important;
}

#app.theme-dark .year [contenteditable]:hover {
  outline-color: rgba(255, 180, 200, 0.4) !important;
}

#app.theme-dark .year [contenteditable]:focus {
  outline-color: rgba(255, 200, 210, 0.5) !important;
}

#app.theme-dark .tags-large .tag {
  background: linear-gradient(135deg, rgba(255, 180, 200, 0.2) 0%, rgba(255, 200, 180, 0.15) 100%) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .tags-large .tag:hover {
  background: linear-gradient(135deg, rgba(255, 180, 200, 0.3) 0%, rgba(255, 200, 180, 0.25) 100%) !important;
  box-shadow: 0 4px 8px rgba(255, 150, 180, 0.2) !important;
}

#app.theme-dark .review-body {
  background: rgba(45, 35, 45, 0.85) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .review-body:hover {
  border-color: rgba(255, 200, 210, 0.4) !important;
  background: rgba(50, 40, 50, 0.9) !important;
}

#app.theme-dark .review-body :deep(h2) {
  color: #e8a8b8 !important;
}

#app.theme-dark .review-body :deep(p) {
  color: #c8a0a8 !important;
}

#app.theme-dark .review-body :deep(li) {
  color: #c8a0a8 !important;
}

/* 深色模式新建页面样式 */
#app.theme-dark .save-button {
  background: linear-gradient(135deg, #e8b4c8 0%, #d4a0b8 100%) !important;
}

#app.theme-dark .save-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #f0c4d8 0%, #e0b0c8 100%) !important;
}

#app.theme-dark .page-title {
  color: #e8d0d8 !important;
}

#app.theme-dark .form-section {
  background: rgba(45, 35, 45, 0.85) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .section-title {
  color: #e8d0d8 !important;
}

#app.theme-dark .form-group label {
  color: #c8a8b8 !important;
}

#app.theme-dark .form-input,
#app.theme-dark .form-select {
  background: rgba(55, 45, 55, 0.7) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .form-input:focus,
#app.theme-dark .form-select:focus {
  background: rgba(60, 50, 60, 0.8) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

#app.theme-dark .cover-preview {
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .cover-upload-placeholder {
  background: rgba(55, 45, 55, 0.5) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
}

#app.theme-dark .cover-upload-placeholder:hover {
  border-color: rgba(255, 200, 210, 0.4) !important;
  background: rgba(60, 50, 60, 0.6) !important;
}

#app.theme-dark .upload-text {
  color: #c8a8b8 !important;
}

#app.theme-dark .upload-hint {
  color: #a89898 !important;
}

#app.theme-dark .spinner {
  border-top-color: #ffb6c1 !important;
}

#app.theme-dark .content-textarea {
  background: rgba(55, 45, 55, 0.7) !important;
  border-color: rgba(255, 180, 200, 0.3) !important;
  color: #c8a8b8 !important;
}

#app.theme-dark .content-textarea:focus {
  background: rgba(60, 50, 60, 0.8) !important;
  border-color: rgba(255, 200, 210, 0.4) !important;
}

/* 移动端调整 */
@media (max-width: 768px) {
  .theme-toggle {
    top: auto;
    bottom: 20px;
    right: 20px;
  }
}
</style>

<style scoped>
</style>
