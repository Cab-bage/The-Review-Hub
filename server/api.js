import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import multer from 'multer'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 3001

// 中间件
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// 配置图片上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = req.body.type || 'anime'
    const destPath = path.join(__dirname, '../public/images/covers', type)

    // 确保目录存在
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true })
    }

    cb(null, destPath)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const id = req.body.id || Date.now()
    cb(null, `${id}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (extname && mimetype) {
      cb(null, true)
    } else {
      cb(new Error('只支持图片文件（jpeg, jpg, png, gif, webp）'))
    }
  }
})

// 生成frontmatter格式
function generateFrontmatter(data) {
  const { title, type, cover, rating, year, tags, status, date, content } = data

  const tagsStr = tags.map(t => `"${t}"`).join(', ')

  return `---
title: "${title}"
type: "${type}"
cover: "${cover}"
rating: ${rating}
year: ${year}
tags: [${tagsStr}]
status: "${status}"
date: "${date}"
---

${content}
`
}

// API路由

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API服务器运行正常' })
})

// 上传封面图片
app.post('/api/upload', upload.single('cover'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' })
    }

    const { type } = req.body
    const coverPath = `/images/covers/${type}/${req.file.filename}`

    res.json({
      success: true,
      message: '图片上传成功',
      data: {
        coverPath,
        filename: req.file.filename,
        size: req.file.size
      }
    })
  } catch (error) {
    console.error('上传图片失败:', error)
    res.status(500).json({ error: '上传图片失败: ' + error.message })
  }
})

// 创建评测
app.post('/api/reviews', (req, res) => {
  try {
    const { id, type, ...reviewData } = req.body

    if (!id || !type) {
      return res.status(400).json({ error: '缺少必要参数：id或type' })
    }

    const filePath = path.join(__dirname, '../src/data/reviews', type, `${id}.md`)
    const dirPath = path.dirname(filePath)

    // 确保目录存在
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true })
    }

    // 生成文件内容
    const content = generateFrontmatter({ id, type, ...reviewData })

    // 写入文件
    fs.writeFileSync(filePath, content, 'utf-8')

    res.json({
      success: true,
      message: '评测创建成功',
      data: { id, type, path: filePath }
    })
  } catch (error) {
    console.error('创建评测失败:', error)
    res.status(500).json({ error: '创建评测失败: ' + error.message })
  }
})

// 更新评测
app.put('/api/reviews/:type/:id', (req, res) => {
  try {
    const { type, id } = req.params
    const reviewData = req.body

    const filePath = path.join(__dirname, '../src/data/reviews', type, `${id}.md`)

    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '评测文件不存在' })
    }

    // 生成文件内容
    const content = generateFrontmatter({ id, type, ...reviewData })

    // 写入文件
    fs.writeFileSync(filePath, content, 'utf-8')

    res.json({
      success: true,
      message: '评测更新成功',
      data: { id, type, path: filePath }
    })
  } catch (error) {
    console.error('更新评测失败:', error)
    res.status(500).json({ error: '更新评测失败: ' + error.message })
  }
})

// 删除评测
app.delete('/api/reviews/:type/:id', (req, res) => {
  try {
    const { type, id } = req.params

    const filePath = path.join(__dirname, '../src/data/reviews', type, `${id}.md`)

    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '评测文件不存在' })
    }

    // 删除文件
    fs.unlinkSync(filePath)

    res.json({
      success: true,
      message: '评测删除成功',
      data: { id, type }
    })
  } catch (error) {
    console.error('删除评测失败:', error)
    res.status(500).json({ error: '删除评测失败: ' + error.message })
  }
})

// 启动服务器
export function startApiServer() {
  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`\n📝 API服务器已启动: http://localhost:${PORT}`)
      resolve(server)
    })

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`\n❌ 端口 ${PORT} 已被占用，请检查是否有其他服务正在运行`)
      } else {
        console.error('\n❌ API服务器启动失败:', error)
      }
    })
  })
}

export default app
