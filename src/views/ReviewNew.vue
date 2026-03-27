<template>
  <div class="new-review">
    <div class="container">
      <div class="page-header">
        <button @click="goBack" class="back-button">← 返回</button>
        <h1 class="page-title">新建评测</h1>
        <button @click="saveReview" class="save-button" :disabled="saving">
          {{ saving ? '保存中...' : '💾 保存' }}
        </button>
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>
      <div v-if="success" class="success-message">{{ success }}</div>

      <div class="form-sections">
        <!-- 基本信息 -->
        <div class="form-section">
          <h2 class="section-title">基本信息</h2>

          <div class="form-row">
            <div class="form-group">
              <label>标题 *</label>
              <input v-model="formData.title" type="text" class="form-input" placeholder="输入作品标题">
            </div>

            <div class="form-group">
              <label>类型 *</label>
              <select v-model="formData.type" class="form-select">
                <option value="anime">动漫</option>
                <option value="manga">漫画</option>
                <option value="game">游戏</option>
                <option value="movie">电影</option>
                <option value="tv">电视剧</option>
                <option value="book">书籍</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>评分 (0-10) *</label>
              <input v-model.number="formData.rating" type="number" min="0" max="10" step="0.1" class="form-input" placeholder="例如: 8.5">
            </div>

            <div class="form-group">
              <label>年份 *</label>
              <input v-model.number="formData.year" type="number" min="1900" max="2100" class="form-input" placeholder="例如: 2024">
            </div>
          </div>

          <div class="form-group">
            <label>标签 *</label>
            <TagInput v-model="formData.tags" placeholder="输入标签后按回车添加" />
          </div>
        </div>

        <!-- 封面图片 -->
        <div class="form-section">
          <h2 class="section-title">封面图片</h2>

          <div class="cover-upload-area">
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              style="display: none"
              @change="handleFileUpload"
            >

            <div v-if="formData.cover" class="cover-preview">
              <img :src="formData.cover" alt="封面预览">
              <button type="button" class="cover-remove" @click="removeCover">✕ 移除</button>
            </div>

            <div v-else class="cover-upload-placeholder" @click="selectFile">
              <div class="upload-icon">📷</div>
              <div class="upload-text">点击上传封面图片</div>
              <div class="upload-hint">支持 JPG、PNG、GIF、WebP 格式，最大10MB</div>
            </div>

            <div v-if="uploading" class="uploading-indicator">
              <span class="spinner"></span>
              上传中...
            </div>
          </div>
        </div>

        <!-- 评测内容 -->
        <div class="form-section">
          <h2 class="section-title">评测内容</h2>
          <textarea
            v-model="formData.content"
            class="content-textarea"
            placeholder="在这里输入评测内容（支持Markdown语法）..."
            rows="15"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import TagInput from '@/components/TagInput.vue'
import { createReview, uploadCover } from '@/utils/api'

export default {
  name: 'ReviewNew',
  components: {
    TagInput
  },
  setup() {
    const router = useRouter()
    const saving = ref(false)
    const uploading = ref(false)
    const error = ref('')
    const success = ref('')
    const fileInput = ref(null)

    const formData = reactive({
      title: '',
      type: 'anime',
      rating: 8.0,
      year: new Date().getFullYear(),
      tags: [],
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      content: ''
    })

    const selectFile = () => {
      fileInput.value?.click()
    }

    const handleFileUpload = async (event) => {
      const file = event.target.files?.[0]
      if (!file) return

      uploading.value = true
      error.value = ''

      try {
        const formData = new FormData()
        formData.append('cover', file)
        formData.append('type', formData.type)
        formData.append('id', `temp_${Date.now()}`)

        const result = await uploadCover(formData)
        formData.cover = result.data.coverPath
        success.value = '图片上传成功！'
        setTimeout(() => {
          success.value = ''
        }, 2000)
      } catch (e) {
        error.value = '图片上传失败: ' + e.message
      } finally {
        uploading.value = false
        if (fileInput.value) {
          fileInput.value.value = ''
        }
      }
    }

    const removeCover = () => {
      formData.cover = ''
    }

    const validateForm = () => {
      if (!formData.title.trim()) {
        error.value = '请输入标题'
        return false
      }
      if (!formData.type) {
        error.value = '请选择类型'
        return false
      }
      if (formData.rating < 0 || formData.rating > 10) {
        error.value = '评分必须在0-10之间'
        return false
      }
      if (!formData.year || formData.year < 1900 || formData.year > 2100) {
        error.value = '请输入有效的年份'
        return false
      }
      if (!formData.tags || formData.tags.length === 0) {
        error.value = '请至少添加一个标签'
        return false
      }
      if (!formData.content.trim()) {
        error.value = '请输入评测内容'
        return false
      }
      return true
    }

    const saveReview = async () => {
      error.value = ''
      success.value = ''

      if (!validateForm()) {
        return
      }

      saving.value = true

      try {
        const id = `${formData.type}_${Date.now()}`

        const reviewData = {
          id,
          title: formData.title,
          type: formData.type,
          cover: formData.cover || '/images/covers/default.png',
          rating: formData.rating,
          year: formData.year,
          tags: formData.tags,
          status: formData.status,
          date: formData.date,
          content: formData.content
        }

        await createReview(reviewData)
        success.value = '创建成功！'

        setTimeout(() => {
          router.push({ name: 'ReviewDetail', params: { id } })
        }, 1500)

      } catch (e) {
        error.value = '创建失败: ' + e.message
      } finally {
        saving.value = false
      }
    }

    const goBack = () => {
      router.push({ name: 'Home' })
    }

    return {
      formData,
      saving,
      uploading,
      error,
      success,
      fileInput,
      selectFile,
      handleFileUpload,
      removeCover,
      saveReview,
      goBack
    }
  }
}
</script>

<style scoped>
.new-review {
  min-height: 100vh;
  padding: 40px 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  gap: 20px;
}

.back-button {
  padding: 10px 20px;
  background: rgba(255, 250, 245, 0.85);
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 20px;
  color: #7a6a6a;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow:
    0 4px 15px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.8);
}

.back-button:hover {
  background: rgba(255, 250, 245, 0.95);
  border-color: rgba(255, 200, 210, 0.5);
}

.page-title {
  font-size: 2rem;
  color: #5a4a4a;
  margin: 0;
  flex: 1;
}

.save-button {
  padding: 10px 24px;
  background: linear-gradient(135deg, #ffb6c1 0%, #ffd9e0 100%);
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow:
    0 4px 15px rgba(255, 182, 193, 0.4),
    0 0 25px rgba(255, 218, 224, 0.3);
}

.save-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow:
    0 6px 25px rgba(255, 182, 193, 0.5),
    0 0 35px rgba(255, 218, 224, 0.4);
  background: linear-gradient(135deg, #ffc4cc 0%, #ffe4ee 100%);
}

.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: rgba(255, 220, 225, 0.8);
  border: 2px solid rgba(255, 180, 190, 0.5);
  color: #c85a6a;
  padding: 12px 20px;
  border-radius: 20px;
  margin-bottom: 20px;
  text-align: center;
  box-shadow:
    0 4px 15px rgba(255, 180, 190, 0.25),
    inset 0 2px 4px rgba(255, 255, 255, 0.7);
}

.success-message {
  background: rgba(220, 255, 220, 0.8);
  border: 2px solid rgba(180, 255, 180, 0.5);
  color: #5a9a5a;
  padding: 12px 20px;
  border-radius: 20px;
  margin-bottom: 20px;
  text-align: center;
  box-shadow:
    0 4px 15px rgba(180, 255, 180, 0.25),
    inset 0 2px 4px rgba(255, 255, 255, 0.7);
}

.form-sections {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.form-section {
  background: rgba(255, 250, 245, 0.9);
  border-radius: 25px;
  padding: 24px;
  border: 3px solid rgba(255, 218, 224, 0.5);
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8),
    inset 0 -2px 4px rgba(255, 218, 224, 0.1);
  position: relative;
  overflow: hidden;
}

.form-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 218, 224, 0.6), transparent);
}

.section-title {
  font-size: 1.3rem;
  color: #5a4a4a;
  margin: 0 0 20px 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 0.95rem;
  color: #7a6a6a;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-input,
.form-select {
  padding: 10px 16px;
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 18px;
  font-size: 1rem;
  background: rgba(255, 250, 245, 0.7);
  color: #7a6a6a;
  transition: all 0.3s;
  box-shadow:
    inset 0 2px 4px rgba(255, 218, 224, 0.15),
    0 2px 6px rgba(255, 218, 224, 0.1);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: rgba(255, 200, 210, 0.5);
  background: rgba(255, 250, 245, 0.85);
  box-shadow:
    0 0 0 4px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 218, 224, 0.1);
}

.cover-upload-area {
  position: relative;
}

.cover-preview {
  position: relative;
  width: 200px;
  height: 280px;
  border-radius: 20px;
  overflow: hidden;
  border: 3px solid rgba(255, 218, 224, 0.5);
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8);
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-remove {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 6px 12px;
  background: rgba(255, 150, 160, 0.9);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.9rem;
}

.cover-upload-placeholder {
  width: 200px;
  height: 280px;
  border: 3px dashed rgba(255, 218, 224, 0.5);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: rgba(255, 250, 245, 0.5);
  box-shadow:
    inset 0 2px 4px rgba(255, 218, 224, 0.15),
    0 2px 8px rgba(255, 218, 224, 0.1);
}

.cover-upload-placeholder:hover {
  border-color: rgba(255, 200, 210, 0.6);
  background: rgba(255, 250, 245, 0.6);
}

.upload-icon {
  font-size: 3rem;
}

.upload-text {
  color: #7a6a6a;
  font-size: 1rem;
  font-weight: 500;
}

.upload-hint {
  color: #baa8a0;
  font-size: 0.85rem;
  text-align: center;
  padding: 0 20px;
}

.uploading-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  color: #9a8a7a;
  font-size: 0.95rem;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 230, 200, 0.3);
  border-top-color: #ffb6c1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.content-textarea {
  width: 100%;
  padding: 16px;
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 20px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 0.95rem;
  line-height: 1.6;
  color: #7a6a6a;
  background: rgba(255, 250, 245, 0.7);
  resize: vertical;
  box-shadow:
    inset 0 2px 4px rgba(255, 218, 224, 0.15),
    0 2px 6px rgba(255, 218, 224, 0.1);
}

.content-textarea:focus {
  outline: none;
  border-color: rgba(255, 200, 210, 0.5);
  background: rgba(255, 250, 245, 0.85);
  box-shadow:
    0 0 0 4px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 218, 224, 0.1);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .form-section {
    padding: 20px;
  }
}
</style>
