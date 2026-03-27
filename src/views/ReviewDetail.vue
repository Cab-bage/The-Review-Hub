<template>
  <div class="detail">
    <div class="container">
      <div class="detail-actions">
        <button @click="goBack" class="back-button">← 返回</button>
        <div class="actions-right">
          <div v-if="saving" class="saving-indicator">
            <span class="spinner"></span>
            保存中...
          </div>
          <div v-else-if="lastSaved" class="last-saved">
            ✓ 已保存 {{ lastSaved }}
          </div>
          <button @click="confirmDelete" class="delete-button">🗑 删除</button>
        </div>
      </div>

      <div v-if="review" class="detail-content">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleFileUpload"
        >
        <!-- 头部信息 -->
        <div class="detail-header">
          <div class="cover-large" @click="selectFile">
            <img :src="currentCover" :alt="review.frontmatter.title">
            <div class="cover-overlay">
              <span class="upload-icon">📷</span>
              <span class="upload-text">点击更换封面</span>
            </div>
          </div>
          <div class="header-info">
            <div class="type-badge">{{ getTypeLabel(review.frontmatter.type) }}</div>
            <h1
              class="detail-title"
              contenteditable="true"
              @blur="autoSave"
            >{{ review.frontmatter.title }}</h1>
            <div class="detail-meta">
              <span class="rating-large">
                <span class="star">★</span>
                <span contenteditable="true" @blur="autoSave">{{ review.frontmatter.rating }}</span>
              </span>
              <span class="year">
                <span contenteditable="true" @blur="autoSave">{{ review.frontmatter.year }}</span>
              </span>
            </div>
            <div class="tags-large">
              <span
                v-for="(tag, index) in review.frontmatter.tags"
                :key="index"
                class="tag"
              >
                <span contenteditable="true" @blur="autoSave">{{ tag }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- 评测内容 -->
        <div class="review-body" contenteditable="true" @blur="autoSave">
          <div v-html="review.content"></div>
        </div>

        <!-- 提示信息 -->
        <div v-if="error" class="error-message">{{ error }}</div>
        <div v-else class="edit-hint">
          💡 提示：点击任意文本即可编辑，编辑完成后自动保存
        </div>
      </div>

      <div v-else class="not-found">
        <p>😕 未找到该评测</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadReviewById, clearCache } from '@/utils/dataLoader'
import { updateReview, uploadCover, deleteReview } from '@/utils/api'

export default {
  name: 'ReviewDetail',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const review = ref(null)
    const saving = ref(false)
    const error = ref('')
    const lastSaved = ref('')
    const currentCover = ref('')
    const fileInput = ref(null)

    let saveTimeout = null

    onMounted(async () => {
      review.value = await loadReviewById(route.params.id)
      if (review.value) {
        currentCover.value = review.value.frontmatter.cover
      }
    })

    const getTypeLabel = (type) => {
      const typeMap = {
        anime: '动漫',
        manga: '漫画',
        game: '游戏',
        movie: '电影',
        tv: '电视剧',
        book: '书籍'
      }
      return typeMap[type] || type
    }

    const getStatusLabel = (status) => {
      const statusMap = {
        completed: '已完成',
        ongoing: '连载中',
        dropped: '已弃坑',
        planned: '计划中'
      }
      return statusMap[status] || status
    }

    const formatDate = (dateStr) => {
      const date = new Date(dateStr)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const collectData = () => {
      // 从DOM中收集所有编辑后的数据
      const titleEl = document.querySelector('.detail-title')
      const ratingEl = document.querySelector('.rating-large [contenteditable]')
      const yearEl = document.querySelector('.year [contenteditable]')
      const tagEls = document.querySelectorAll('.tags-large [contenteditable]')
      const contentEl = document.querySelector('.review-body')

      return {
        title: titleEl?.innerText || review.value.frontmatter.title,
        rating: parseFloat(ratingEl?.innerText) || review.value.frontmatter.rating,
        year: parseInt(yearEl?.innerText) || review.value.frontmatter.year,
        tags: Array.from(tagEls).map(el => el.innerText.trim()).filter(t => t),
        content: contentEl?.innerText || ''
      }
    }

    const autoSave = async () => {
      // 清除之前的定时器
      if (saveTimeout) {
        clearTimeout(saveTimeout)
      }

      // 设置新的定时器，1秒后保存
      saveTimeout = setTimeout(async () => {
        await saveReview()
      }, 1000)
    }

    const saveReview = async () => {
      if (saving.value) return

      error.value = ''
      saving.value = true

      try {
        const data = collectData()

        await updateReview(review.value.frontmatter.type, review.value.id, {
          title: data.title,
          type: review.value.frontmatter.type,
          cover: review.value.frontmatter.cover,
          rating: data.rating,
          year: data.year,
          tags: data.tags,
          status: review.value.frontmatter.status,
          date: review.value.frontmatter.date,
          content: data.content
        })

        // 清除缓存并重新加载
        clearCache()
        review.value = await loadReviewById(route.params.id)

        // 显示保存时间
        const now = new Date()
        lastSaved.value = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`

        // 3秒后隐藏保存时间
        setTimeout(() => {
          lastSaved.value = ''
        }, 3000)

      } catch (e) {
        error.value = '保存失败: ' + e.message
        setTimeout(() => {
          error.value = ''
        }, 5000)
      } finally {
        saving.value = false
      }
    }

    const goBack = () => {
      router.push({ name: 'Home' })
    }

    const confirmDelete = () => {
      if (confirm(`确定要删除「${review.value.frontmatter.title}」吗？此操作不可恢复。`)) {
        deleteReviewData()
      }
    }

    const deleteReviewData = async () => {
      saving.value = true
      error.value = ''

      try {
        await deleteReview(review.value.frontmatter.type, review.value.id)

        // 清除缓存
        clearCache()

        // 跳转回首页
        router.push({ name: 'Home' })
      } catch (e) {
        error.value = '删除失败: ' + e.message
        setTimeout(() => {
          error.value = ''
        }, 5000)
      } finally {
        saving.value = false
      }
    }

    const selectFile = () => {
      fileInput.value?.click()
    }

    const handleFileUpload = async (event) => {
      const file = event.target.files?.[0]
      if (!file) return

      saving.value = true
      error.value = ''

      try {
        // 创建FormData
        const formData = new FormData()
        formData.append('cover', file)
        formData.append('type', review.value.frontmatter.type)
        formData.append('id', review.value.id)

        // 上传图片
        const result = await uploadCover(formData)

        // 更新封面路径
        currentCover.value = result.data.coverPath
        review.value.frontmatter.cover = result.data.coverPath

        // 保存到文件
        await saveReview()

      } catch (e) {
        error.value = '上传失败: ' + e.message
        setTimeout(() => {
          error.value = ''
        }, 5000)
      } finally {
        saving.value = false
        // 清空input，允许重复上传同一文件
        if (fileInput.value) {
          fileInput.value.value = ''
        }
      }
    }

    return {
      review,
      saving,
      error,
      lastSaved,
      currentCover,
      fileInput,
      getTypeLabel,
      getStatusLabel,
      formatDate,
      autoSave,
      selectFile,
      handleFileUpload,
      confirmDelete,
      goBack
    }
  }
}
</script>

<style scoped>
.detail {
  min-height: 100vh;
}

.detail-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  align-items: center;
  justify-content: space-between;
}

.actions-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.back-button {
  padding: 10px 20px;
  background: rgba(255, 250, 245, 0.85);
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 20px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  color: #7a6a6a;
  box-shadow:
    0 4px 15px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.8);
}

.back-button:hover {
  background: rgba(255, 250, 245, 0.95);
  border-color: rgba(255, 200, 210, 0.5);
  transform: translateY(-2px);
  box-shadow:
    0 6px 20px rgba(255, 218, 224, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.9);
}

.saving-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(255, 240, 220, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 200, 150, 0.5);
  border-radius: 15px;
  color: #9a7a5a;
  font-size: 0.95rem;
  box-shadow:
    0 4px 15px rgba(255, 200, 150, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 200, 150, 0.3);
  border-top-color: #4dd0e1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.last-saved {
  padding: 10px 20px;
  background: rgba(182, 255, 192, 0.3);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(100, 200, 120, 0.4);
  border-radius: 15px;
  color: #198754;
  font-size: 0.95rem;
  box-shadow:
    0 4px 15px rgba(100, 200, 120, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.delete-button {
  padding: 10px 20px;
  background: rgba(255, 180, 190, 0.25);
  border: 2px solid rgba(255, 180, 190, 0.4);
  border-radius: 20px;
  color: #e88a98;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
  box-shadow:
    0 4px 15px rgba(255, 180, 190, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.6);
}

.delete-button:hover {
  background: rgba(255, 180, 190, 0.35);
  border-color: rgba(255, 160, 170, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 180, 190, 0.3);
}

.detail-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.detail-header {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
}

.cover-large {
  flex-shrink: 0;
  width: 300px;
  border-radius: 25px;
  overflow: hidden;
  border: 3px solid rgba(255, 218, 224, 0.5);
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  cursor: pointer;
  position: relative;
  background: rgba(255, 250, 245, 0.5);
}

.cover-large:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow:
    0 12px 45px rgba(255, 218, 224, 0.35),
    0 0 55px rgba(255, 245, 230, 0.5),
    inset 0 2px 4px rgba(255, 255, 255, 0.9);
  border-color: rgba(255, 200, 210, 0.6);
}

.cover-large img {
  width: 100%;
  height: auto;
  display: block;
  background: linear-gradient(135deg, #fff0f5 0%, #e6f3ff 100%);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.cover-large:hover img {
  transform: scale(1.05);
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.cover-large:hover .cover-overlay {
  opacity: 1;
}

.upload-icon {
  font-size: 3rem;
}

.upload-text {
  color: #fff;
  font-size: 1rem;
  font-weight: 500;
}

.header-info {
  flex: 1;
}

.type-badge {
  display: inline-block;
  padding: 6px 15px;
  background: linear-gradient(135deg, #ffb6c1 0%, #ffd9e0 100%);
  color: #fff;
  border-radius: 20px;
  font-size: 0.9rem;
  margin-bottom: 15px;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(255, 182, 193, 0.4);
}

.type-badge:hover {
  transform: scale(1.05);
  filter: brightness(1.1);
  box-shadow: 0 6px 20px rgba(255, 182, 193, 0.5);
}

.detail-title {
  font-size: 2.5rem;
  margin-bottom: 15px;
  color: #5a4a4a;
  font-weight: 700;
  transition: all 0.3s;
}

.detail-title:hover {
  outline: 2px dashed rgba(255, 218, 224, 0.3);
  outline-offset: 4px;
}

.detail-title:focus {
  outline: 2px solid rgba(255, 200, 210, 0.5);
  outline-offset: 4px;
}

.detail-meta {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.rating-large {
  font-size: 1.8rem;
  color: #e898a8;
  font-weight: bold;
}

.rating-large [contenteditable] {
  transition: all 0.2s;
}

.rating-large [contenteditable]:hover {
  outline: 1px dashed rgba(255, 218, 224, 0.5);
}

.rating-large [contenteditable]:focus {
  outline: 1px solid rgba(255, 200, 210, 0.5);
}

.rating-large .star {
  font-size: 1.5rem;
}

.year, .status {
  color: #aab8c9;
  font-size: 1rem;
}

.year [contenteditable] {
  transition: all 0.2s;
}

.year [contenteditable]:hover {
  outline: 1px dashed rgba(77, 208, 225, 0.5);
}

.year [contenteditable]:focus {
  outline: 1px solid rgba(255, 200, 210, 0.5);
}

.tags-large {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}

.tags-large .tag {
  padding: 5px 15px;
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.3) 0%, rgba(255, 245, 230, 0.25) 100%);
  border: 1px solid rgba(255, 218, 224, 0.4);
  border-radius: 15px;
  font-size: 0.9rem;
  color: #7a6a6a;
  transition: all 0.3s;
  cursor: text;
  box-shadow: 0 2px 6px rgba(255, 218, 224, 0.15);
}

.tags-large .tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(255, 218, 224, 0.3);
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.4) 0%, rgba(255, 245, 230, 0.35) 100%);
}

.tags-large .tag [contenteditable] {
  outline: none;
}

.tags-large .tag [contenteditable]:focus {
  text-decoration: underline;
  text-decoration-style: dashed;
  text-decoration-color: rgba(255, 200, 210, 0.6);
}

.review-date {
  color: #aab8c9;
  font-size: 0.9rem;
}

.review-body {
  background: rgba(255, 250, 245, 0.9);
  border-radius: 25px;
  padding: 30px;
  border: 3px solid rgba(255, 218, 224, 0.5);
  margin-bottom: 20px;
  line-height: 1.8;
  font-size: 1.05rem;
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8),
    inset 0 -2px 4px rgba(255, 218, 224, 0.1);
  transition: all 0.3s;
  min-height: 200px;
}

.review-body:hover {
  border-color: rgba(255, 200, 210, 0.5);
  background: rgba(255, 250, 245, 0.95);
}

.review-body:focus {
  outline: none;
  border-color: rgba(255, 200, 210, 0.6);
  border-style: solid;
  box-shadow:
    0 0 0 4px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.9);
}

.review-body :deep(h2) {
  color: #e898a8;
  margin-top: 25px;
  margin-bottom: 12px;
  font-size: 1.4rem;
}

.review-body :deep(h2:first-child) {
  margin-top: 0;
}

.review-body :deep(p) {
  margin-bottom: 15px;
  color: #6a5a5a;
  line-height: 1.9;
}

.review-body :deep(ul) {
  margin-left: 20px;
  margin-bottom: 15px;
}

.review-body :deep(li) {
  margin-bottom: 8px;
  color: #6a5a5a;
}

.error-message {
  background: rgba(255, 220, 225, 0.8);
  border: 2px solid rgba(255, 180, 190, 0.5);
  color: #c85a6a;
  padding: 12px 20px;
  border-radius: 20px;
  text-align: center;
  box-shadow:
    0 4px 15px rgba(255, 180, 190, 0.25),
    inset 0 2px 4px rgba(255, 255, 255, 0.7);
}

.edit-hint {
  background: rgba(255, 245, 230, 0.8);
  border: 2px solid rgba(255, 230, 200, 0.5);
  border-radius: 20px;
  padding: 12px 20px;
  color: #9a8a7a;
  font-size: 0.9rem;
  text-align: center;
  box-shadow:
    0 4px 15px rgba(255, 230, 200, 0.25),
    inset 0 2px 4px rgba(255, 255, 255, 0.7);
}

.not-found {
  text-align: center;
  padding: 100px 20px;
  color: #9ca3af;
  font-size: 1.5rem;
}

@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
    gap: 20px;
  }

  .cover-large {
    width: 100%;
    max-width: 300px;
    margin: 0 auto;
  }

  .detail-title {
    font-size: 1.8rem;
  }

  .rating-large {
    font-size: 1.4rem;
  }

  .rating-large .star {
    font-size: 1.2rem;
  }

  .review-body {
    padding: 20px;
  }
}
</style>
