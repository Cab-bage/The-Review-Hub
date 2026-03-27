<template>
  <div class="home">
    <div class="container">
      <!-- 搜索和筛选区域 -->
      <div class="filters">
        <div class="search-box">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索标题、标签..."
            class="search-input"
          >
        </div>

        <div class="filter-actions">
          <router-link to="/new" class="btn-new">
            <span class="btn-icon">+</span>
            新建评测
          </router-link>
        </div>

        <div class="filter-buttons">
          <button
            v-for="type in types"
            :key="type.value"
            @click="selectedType = type.value"
            :class="['filter-btn', { active: selectedType === type.value }]"
          >
            {{ type.label }}
          </button>
        </div>

        <div class="sort-options">
          <select v-model="sortBy" class="sort-select">
            <option value="date-desc">最新</option>
            <option value="rating-desc">评分最高</option>
            <option value="year-desc">年份最新</option>
          </select>
        </div>
      </div>

      <!-- 评测卡片网格 -->
      <div class="reviews-grid">
        <div
          v-for="review in filteredReviews"
          :key="review.id"
          class="review-card"
          @click="goToDetail(review.id)"
        >
          <div class="card-cover">
            <img :src="review.frontmatter.cover" :alt="review.frontmatter.title">
            <div class="card-type-badge">{{ getTypeLabel(review.frontmatter.type) }}</div>
            <button
              @click="handleDelete(review, $event)"
              class="card-delete-btn"
              title="删除评测"
            >
              🗑
            </button>
          </div>
          <div class="card-content">
            <h3 class="card-title">{{ review.frontmatter.title }}</h3>
            <div class="card-meta">
              <span class="card-rating">
                <span class="star">★</span>
                {{ review.frontmatter.rating }}
              </span>
              <span class="card-year">{{ review.frontmatter.year }}</span>
            </div>
            <div class="card-review" v-html="review.content"></div>
            <div class="card-tags">
              <span
                v-for="tag in review.frontmatter.tags"
                :key="tag"
                class="tag"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredReviews.length === 0" class="empty-state">
        <p>📭 没有找到匹配的评测</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { loadAllReviews, clearCache } from '@/utils/dataLoader'
import { deleteReview } from '@/utils/api'

export default {
  name: 'Home',
  setup() {
    const router = useRouter()
    const reviews = ref([])
    const searchQuery = ref('')
    const selectedType = ref('all')
    const sortBy = ref('date-desc')

    const types = [
      { label: '全部', value: 'all' },
      { label: '动漫', value: 'anime' },
      { label: '漫画', value: 'manga' },
      { label: '游戏', value: 'game' },
      { label: '电影', value: 'movie' },
      { label: '电视剧', value: 'tv' },
      { label: '书籍', value: 'book' }
    ]

    // 加载评测数据
    onMounted(async () => {
      reviews.value = await loadAllReviews()
    })

    const filteredReviews = computed(() => {
      let result = [...reviews.value]

      // 类型筛选
      if (selectedType.value !== 'all') {
        result = result.filter(r => r.frontmatter.type === selectedType.value)
      }

      // 搜索筛选
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(r => {
          const titleMatch = r.frontmatter.title.toLowerCase().includes(query)
          const tagMatch = r.frontmatter.tags.some(tag =>
            tag.toLowerCase().includes(query)
          )
          return titleMatch || tagMatch
        })
      }

      // 排序
      result.sort((a, b) => {
        switch (sortBy.value) {
          case 'rating-desc':
            return b.frontmatter.rating - a.frontmatter.rating
          case 'year-desc':
            return b.frontmatter.year - a.frontmatter.year
          case 'date-desc':
          default:
            return new Date(b.frontmatter.date) - new Date(a.frontmatter.date)
        }
      })

      return result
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

    const goToDetail = (id) => {
      router.push({ name: 'ReviewDetail', params: { id } })
    }

    const handleDelete = async (review, event) => {
      event.stopPropagation()

      if (!confirm(`确定要删除「${review.frontmatter.title}」吗？此操作不可恢复。`)) {
        return
      }

      try {
        await deleteReview(review.frontmatter.type, review.id)
        clearCache()
        reviews.value = await loadAllReviews()
      } catch (error) {
        alert('删除失败: ' + error.message)
      }
    }

    return {
      searchQuery,
      selectedType,
      sortBy,
      types,
      filteredReviews,
      getTypeLabel,
      goToDetail,
      handleDelete
    }
  }
}
</script>

<style scoped>
.home {
  min-height: 100vh;
}

.filters {
  background: rgba(255, 250, 245, 0.85);
  border-radius: 25px;
  padding: 20px;
  margin-bottom: 30px;
  border: 3px solid rgba(255, 218, 224, 0.5);
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8);
  position: relative;
  overflow: hidden;
}

.filters::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 218, 224, 0.6), transparent);
}

.search-box {
  margin-bottom: 20px;
}

.search-input {
  width: 100%;
  padding: 12px 20px;
  font-size: 1rem;
  background: rgba(255, 250, 245, 0.7);
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 20px;
  color: #6a5a5a;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow:
    inset 0 2px 4px rgba(255, 218, 224, 0.15),
    0 2px 8px rgba(255, 218, 224, 0.1);
}

.search-input:focus {
  outline: none;
  background: rgba(255, 250, 245, 0.9);
  border-color: rgba(255, 200, 210, 0.6);
  box-shadow:
    0 0 0 4px rgba(255, 218, 224, 0.2),
    inset 0 2px 4px rgba(255, 218, 224, 0.1);
  transform: scale(1.01);
}

.search-input::placeholder {
  color: #baa8a0;
}

.filter-actions {
  margin-bottom: 20px;
}

.btn-new {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #ffb6c1 0%, #ffd9e0 100%);
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  box-shadow:
    0 4px 15px rgba(255, 182, 193, 0.4),
    0 0 25px rgba(255, 218, 224, 0.3);
}

.btn-new:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow:
    0 8px 25px rgba(255, 182, 193, 0.5),
    0 0 35px rgba(255, 218, 224, 0.4);
  background: linear-gradient(135deg, #ffc4cc 0%, #ffe4ee 100%);
}

.btn-icon {
  font-size: 1.3rem;
  line-height: 1;
}

.filter-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 20px;
  background: rgba(255, 250, 245, 0.7);
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 20px;
  color: #7a6a6a;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  font-size: 0.9rem;
  position: relative;
  overflow: hidden;
  box-shadow:
    0 2px 8px rgba(255, 218, 224, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.filter-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 218, 224, 0.2);
  transform: translate(-50%, -50%);
  transition: width 0.4s, height 0.4s;
}

.filter-btn:hover::before {
  width: 200px;
  height: 200px;
}

.filter-btn:hover {
  background: rgba(255, 250, 245, 0.85);
  border-color: rgba(255, 200, 210, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 218, 224, 0.25);
}

.filter-btn:active {
  transform: translateY(0);
}

.filter-btn.active {
  background: linear-gradient(135deg, #ffb6c1 0%, #ffd9e0 100%);
  border-color: transparent;
  color: #fff;
  transform: scale(1.05);
  box-shadow:
    0 4px 15px rgba(255, 182, 193, 0.4),
    0 0 25px rgba(255, 218, 224, 0.3);
}

.filter-btn.active:hover {
  transform: scale(1.08) translateY(-2px);
  box-shadow:
    0 6px 20px rgba(255, 182, 193, 0.5),
    0 0 35px rgba(255, 218, 224, 0.4);
}

.sort-options {
  display: flex;
  justify-content: flex-end;
}

.sort-select {
  padding: 8px 15px;
  background: rgba(255, 250, 245, 0.7);
  border: 2px solid rgba(255, 218, 224, 0.4);
  border-radius: 18px;
  color: #7a6a6a;
  cursor: pointer;
  box-shadow:
    0 2px 8px rgba(255, 218, 224, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.sort-select:focus {
  outline: none;
  border-color: rgba(255, 200, 210, 0.5);
  background: rgba(255, 250, 245, 0.85);
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 25px;
}

.review-card {
  background: rgba(255, 250, 245, 0.9);
  border-radius: 25px;
  overflow: hidden;
  border: 3px solid rgba(255, 218, 224, 0.5);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow:
    0 8px 30px rgba(255, 218, 224, 0.25),
    0 0 40px rgba(255, 245, 230, 0.3),
    inset 0 2px 4px rgba(255, 255, 255, 0.8),
    inset 0 -2px 4px rgba(255, 218, 224, 0.1);
  display: flex;
  flex-direction: column;
  position: relative;
}

.review-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 218, 224, 0.6), transparent);
  opacity: 0;
  transition: opacity 0.3s;
}

.review-card:hover {
  transform: translateY(-10px) scale(1.03);
  box-shadow:
    0 15px 50px rgba(255, 218, 224, 0.35),
    0 0 60px rgba(255, 245, 230, 0.5),
    inset 0 2px 4px rgba(255, 255, 255, 0.9),
    inset 0 -2px 4px rgba(255, 218, 224, 0.15);
  border-color: rgba(255, 200, 210, 0.6);
  background: rgba(255, 250, 245, 0.95);
}

.review-card:hover::before {
  opacity: 1;
}

.review-card:active {
  transform: translateY(-5px) scale(1.015);
  box-shadow:
    0 10px 35px rgba(255, 218, 224, 0.3),
    0 0 45px rgba(255, 245, 230, 0.4);
}

.card-cover {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  background: linear-gradient(135deg, #fff5e6 0%, #ffe8f0 50%, #fff0f5 100%);
  flex-shrink: 0;
}

.card-cover::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.2) 0%, rgba(255, 245, 230, 0.15) 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.review-card:hover .card-cover::after {
  opacity: 1;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.review-card:hover .card-cover img {
  transform: scale(1.08);
}

.card-type-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 5px 14px;
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.9) 0%, rgba(255, 245, 230, 0.85) 100%);
  color: #fff;
  border-radius: 18px;
  font-size: 0.85rem;
  backdrop-filter: blur(5px);
  transition: all 0.3s;
  box-shadow: 0 3px 10px rgba(255, 218, 224, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.review-card:hover .card-type-badge {
  transform: scale(1.05);
  background: linear-gradient(135deg, rgba(255, 200, 210, 0.95) 0%, rgba(255, 235, 245, 0.9) 100%);
  box-shadow: 0 4px 15px rgba(255, 218, 224, 0.6);
}

.card-delete-btn {
  position: absolute;
  top: 10px;
  left: 10px;
  width: 36px;
  height: 36px;
  padding: 0;
  background: rgba(255, 107, 107, 0.85);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  backdrop-filter: blur(5px);
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(0.8);
  box-shadow: 0 2px 8px rgba(255, 107, 107, 0.3);
}

.review-card:hover .card-delete-btn {
  opacity: 1;
  transform: scale(1);
}

.card-delete-btn:hover {
  background: rgba(255, 107, 107, 1);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.15) !important;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.5);
}

.card-delete-btn:active {
  transform: scale(1.05) !important;
}

.card-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 1.15rem;
  margin-bottom: 10px;
  color: #5a4a4a;
  font-weight: 600;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.card-rating {
  color: #e898a8;
  font-weight: bold;
}

.star {
  margin-right: 4px;
}

.card-year {
  color: #aab8c9;
  font-size: 0.9rem;
}

.card-review {
  color: #5a6b7f;
  font-size: 0.9rem;
  line-height: 1.7;
  margin-bottom: 12px;
  flex: 1;
}

.card-review :deep(p) {
  margin-bottom: 8px;
}

.card-review :deep(p:last-child) {
  margin-bottom: 0;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}

.tag {
  padding: 4px 12px;
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.3) 0%, rgba(255, 245, 230, 0.25) 100%);
  border: 1px solid rgba(255, 218, 224, 0.4);
  border-radius: 12px;
  font-size: 0.8rem;
  color: #7a6a6a;
  transition: all 0.3s;
  cursor: default;
  box-shadow: 0 2px 6px rgba(255, 218, 224, 0.15);
}

.tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(255, 218, 224, 0.3);
  background: linear-gradient(135deg, rgba(255, 218, 224, 0.4) 0%, rgba(255, 245, 230, 0.35) 100%);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #aab8c9;
  font-size: 1.2rem;
}

@media (max-width: 768px) {
  .reviews-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .review-card {
    flex-direction: column;
  }

  .card-cover {
    height: 200px;
  }

  .card-content {
    padding: 14px;
  }

  .card-title {
    font-size: 1.1rem;
  }

  .card-review {
    font-size: 0.88rem;
  }

  .filter-buttons {
    justify-content: center;
  }

  .sort-options {
    justify-content: center;
  }

  .card-delete-btn {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
