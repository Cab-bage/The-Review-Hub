# 添加新内容指南

## 目录结构

根据内容类型，将评测文件放在对应目录：

```
src/data/reviews/
├── anime/       # 动漫
├── manga/       # 漫画
├── game/        # 游戏
├── movie/       # 电影
├── tv/          # 电视剧
└── book/        # 书籍
```

## 支持的内容类型

网站支持以下 6 种内容类型：

| 类型值 | 显示名称 | 说明 |
|--------|----------|------|
| `anime` | 动漫 | 动画作品 |
| `manga` | 漫画 | 漫画作品 |
| `game` | 游戏 | 游戏作品 |
| `movie` | 电影 | 电影作品 |
| `tv` | 电视剧 | 电视剧/网剧 |
| `book` | 书籍 | 书籍作品 |

## 添加新评测

### 基本格式

编辑 `src/utils/dataLoader.js`，在 `reviewsData` 数组中添加：

```javascript
{
  id: 'unique-id',  // 唯一标识符，使用英文小写和连字符
  frontmatter: {
    title: "作品名称",
    type: "movie",  // 选择上面表格中的类型值
    cover: "/images/covers/movies/poster.jpg",  // 封面图片路径
    rating: 9.0,    // 评分 (0-10)
    year: 2024,     // 年份
    tags: ["标签1", "标签2", "标签3"],  // 标签数组
    status: "completed",  // completed | ongoing | dropped | planned
    date: "2024-03-24"  // 评测日期
  },
  content: `<p>你的评价内容...</p><p>支持多段落。</p>`
}
```

### 内容类型示例

#### 添加电影

**文件：** `src/data/reviews/movie/dune-2.md`

```markdown
---
title: "沙丘2"
type: "movie"
cover: "/images/covers/movies/dune2.jpg"
rating: 9.0
year: 2024
tags: ["科幻", "冒险", "剧情"]
status: "completed"
date: "2024-03-24"
---

维伦纽瓦的视觉盛宴...
```

#### 添加电视剧

**文件：** `src/data/reviews/tv/fallout-2024.md`

```markdown
---
title: "辐射剧集"
type: "tv"
cover: "/images/covers/tv/fallout.jpg"
rating: 8.5
year: 2024,
tags: ["科幻", "末日", "游戏改编"]
status: "ongoing"
date: "2024-03-24"
---

游戏改编的成功案例...
```

#### 添加书籍

**文件：** `src/data/reviews/book/project-hail-mary.md`

```markdown
---
title: "挽救计划"
type: "book"
cover: "/images/covers/books/hail-mary.jpg"
rating: 9.3
year: 2021
tags: ["科幻", "硬科幻", "生存"]
status: "completed"
date: "2024-03-24"
---

安迪·威尔又一力作...
```

## 图片组织建议

建议在 `public/images/covers/` 下按类型组织图片：

```
public/images/covers/
├── anime/       # 动漫封面
├── manga/       # 漫画封面
├── game/        # 游戏封面
├── movies/      # 电影封面
├── tv/          # 电视剧封面
└── books/       # 书籍封面
```

**注意：** 图片路径仍然使用统一的格式，如：
```yaml
cover: "/images/covers/movies/dune-2.jpg"
```

## status 状态说明

| 值 | 显示名称 | 适用场景 |
|---|---|---|
| `completed` | 已完成 | 已看完/玩完 |
| `ongoing` | 连载中 | 动漫/漫画/电视剧连载中，游戏/书籍在读中 |
| `dropped` | 已弃坑 | 中途放弃 |
| `planned` | 计划中 | 打算看/玩/读 |

## 注意事项

1. **id 必须唯一** - 不要重复使用已有的 id
2. **图片路径** - 必须以 `/` 开头，指向 `public` 目录
3. **评分范围** - 0 到 10 之间，支持小数
4. **内容格式** - content 使用 HTML 格式，用 `<p>` 标签分段
5. **标签** - 建议每个内容 2-5 个标签
