const API_BASE_URL = 'http://localhost:3001'

// 通用请求函数
async function request(url, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || '请求失败')
    }

    return data
  } catch (error) {
    console.error('API请求错误:', error)
    throw error
  }
}

// 创建评测
export async function createReview(reviewData) {
  return request('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData)
  })
}

// 更新评测
export async function updateReview(type, id, reviewData) {
  return request(`/api/reviews/${type}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(reviewData)
  })
}

// 上传封面图片
export async function uploadCover(formData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: 'POST',
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || '上传失败')
    }

    return data
  } catch (error) {
    console.error('图片上传错误:', error)
    throw error
  }
}

// 删除评测
export async function deleteReview(type, id) {
  return request(`/api/reviews/${type}/${id}`, {
    method: 'DELETE'
  })
}
