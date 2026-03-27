# The Review Hub 🎮

一个基于 Vue.js 的个人评测网站，支持动漫、漫画、游戏、电影、电视剧、书籍等多种类型。

## 功能特点

- 🎨 **粉蓝清新主题** - 精美的渐变背景和毛玻璃效果
- 🔍 **智能搜索** - 支持标题和标签搜索
- 🏷️ **分类筛选** - 按类型（动漫/漫画/游戏/电影/电视剧/书籍）筛选
- 📊 **多维度排序** - 按日期、评分、年份排序
- 📱 **响应式设计** - 完美适配移动端和桌面端
- ⭐ **评分展示** - 清晰的评分系统
- 📝 **内容预览** - 首页直接显示评价内容

## 快速开始

### 安装依赖

```bash
npm install
```

### 运行开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看网站

### 构建生产版本

```bash
npm run build
```

构建结果将输出到 `dist` 目录

## 如何添加新的评测

### 方法 1: 使用 Markdown 文件（推荐）✅

在 `src/data/reviews/` 目录下创建新的 `.md` 文件：

```markdown
---
title: "作品标题"
type: "movie"  # anime | manga | game | movie | tv | book
cover: "/images/covers/your-image.jpg"
rating: 8.5
year: 2024
tags: ["标签1", "标签2"]
status: "completed"  # completed | ongoing | dropped | planned
date: "2024-03-24"
---

这是你的评价内容，可以使用 Markdown 语法。

**支持的功能：**
- 粗体、斜体
- 列表
- 链接
- 多段落

自由书写你的想法和评价！
```

**示例文件：**
- [game/sample.md](src/data/reviews/game/sample.md) - 游戏模板
- [game/collar-malice.md](src/data/reviews/game/collar-malice.md) - 游戏示例
- [movie/interstellar.md](src/data/reviews/movie/interstellar.md) - 电影示例
- [tv/breaking-bad.md](src/data/reviews/tv/breaking-bad.md) - 电视剧示例
- [book/three-body.md](src/data/reviews/book/three-body.md) - 书籍示例
- [anime/fate-grand-order.md](src/data/reviews/anime/fate-grand-order.md) - 动漫示例
- [manga/one-piece.md](src/data/reviews/manga/one-piece.md) - 漫画示例

### 方法 2: 编辑数据文件（已弃用）

直接编辑 `src/utils/dataLoader.js` 文件（不推荐，建议使用 Markdown 文件）

## 添加封面图片

1. 在 `public/images/covers/` 目录下放置封面图片
2. 在数据文件中引用：`cover: "/images/covers/your-image.jpg"`
3. 建议尺寸：400x600 像素

## 项目结构

```
the-review-hub/
├── src/
│   ├── views/           # 页面组件
│   │   ├── Home.vue     # 首页（列表页）
│   │   └── ReviewDetail.vue  # 详情页
│   ├── utils/
│   │   └── dataLoader.js # 数据加载工具
│   ├── data/
│   │   └── reviews/     # Markdown 评测文件
│   ├── router/
│   │   └── index.js     # 路由配置
│   ├── App.vue          # 根组件
│   ├── main.js          # 入口文件
│   └── style.css        # 全局样式
├── public/
│   └── images/
│       └── covers/      # 封面图片
├── index.html
├── package.json
└── vite.config.js
```

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Vue Router** - 官方路由管理
- **Vite** - 新一代前端构建工具

## 自定义主题

你可以在 `src/style.css` 中修改全局样式：

- 背景渐变：修改 `body` 的 `background`
- 主色调：修改蓝色主题色 `#4a9eff`
- 字体：修改 `font-family`

## 本地部署

### 使用 Node.js HTTP Server

```bash
npm install -g http-server
cd dist
http-server -p 8080
```

### 使用 Python

```bash
cd dist
python -m http.server 8080
```

## 未来功能

- [ ] 集成真实的 Markdown 解析
- [ ] 支持图片懒加载
- [ ] 添加评论功能
- [ ] 导出/导入功能
- [ ] 数据统计面板

## 许可证

MIT
