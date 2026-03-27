import { marked } from 'marked'

// 使用 Vite 的 import.meta.glob 动态导入所有 Markdown 文件
// 递归加载所有子文件夹中的 .md 文件
const markdownModules = import.meta.glob('../data/reviews/**/*.md', {
  query: '?raw',
  import: 'default'
})

// 解析 frontmatter 的函数
function parseFrontmatter(markdown) {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/
  const match = markdown.match(frontmatterRegex)

  if (!match) {
    return null
  }

  const frontmatterText = match[1]
  const content = match[2]

  // 解析 YAML 格式的 frontmatter
  const frontmatter = {}
  frontmatterText.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':')
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim()
      let value = line.substring(colonIndex + 1).trim()

      // 处理带引号的字符串
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      // 处理数组
      else if (value.startsWith('[') && value.endsWith(']')) {
        value = value
          .slice(1, -1)
          .split(',')
          .map(item => item.trim().replace(/^["']|["']$/g, ''))
          .filter(item => item)
      }
      // 处理数字
      else if (!isNaN(value)) {
        value = Number(value)
      }

      frontmatter[key] = value
    }
  })

  return { frontmatter, content }
}

// 加载所有评测数据
let cachedReviews = null

export async function loadAllReviews() {
  if (cachedReviews) {
    return cachedReviews
  }

  const reviews = []

  for (const path in markdownModules) {
    try {
      const markdown = await markdownModules[path]()
      const parsed = parseFrontmatter(markdown)

      if (parsed) {
        const { frontmatter, content } = parsed

        // 从文件路径生成 ID
        const id = path.split('/').pop().replace('.md', '')

        // 使用 marked 将 Markdown 转换为 HTML
        const htmlContent = marked(content)

        reviews.push({
          id,
          frontmatter,
          content: htmlContent
        })
      }
    } catch (error) {
      console.error(`Error loading ${path}:`, error)
    }
  }

  // 按日期排序
  reviews.sort((a, b) => {
    return new Date(b.frontmatter.date) - new Date(a.frontmatter.date)
  })

  cachedReviews = reviews
  return reviews
}

export async function loadReviewById(id) {
  const reviews = await loadAllReviews()
  return reviews.find(review => review.id === id)
}

export async function getReviewsByType(type) {
  const reviews = await loadAllReviews()
  return reviews.filter(review => review.frontmatter.type === type)
}

// 清除缓存
export function clearCache() {
  cachedReviews = null
}
