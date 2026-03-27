# 图片组织指南

## 目录结构

```
public/images/covers/
├── anime/       # 动漫封面
│   ├── README.md
│   └── 妖狐.png
├── manga/       # 漫画封面
│   └── README.md
├── game/        # 游戏封面
│   ├── README.md
│   ├── CM.png
│   └── stardew valley.png
├── movie/       # 电影封面
│   └── README.md
├── tv/          # 电视剧封面
│   └── README.md
└── book/        # 书籍封面
    └── README.md
```

## 如何添加封面图片

### 1. 选择正确的目录

根据作品类型选择对应目录：

| 作品类型 | 目录 |
|---------|------|
| 动漫 | `anime/` |
| 漫画 | `manga/` |
| 游戏 | `game/` |
| 电影 | `movie/` |
| 电视剧 | `tv/` |
| 书籍 | `book/` |

### 2. 命名规则

**推荐命名：**
- ✅ `elden-ring.jpg`
- ✅ `fate-grand-order.png`
- ✅ `your-game-name.jpg`

**不推荐命名：**
- ❌ `图片1.jpg`
- ❌ `新建图片.jpg`
- ❌ `使用中文字符.jpg`
- ❌ `包含空格的文件名.jpg`

### 3. 图片规格

- **尺寸**：推荐 400x600 像素（2:3 竖版海报比例）
- **格式**：JPG 或 PNG
- **大小**：建议小于 500KB
- **质量**：清晰但不过大

### 4. 在评测中引用

在 Markdown 文件的 frontmatter 中引用：

```yaml
---
title: "作品标题"
type: "game"  # 与目录类型对应
cover: "/images/covers/game/your-image.jpg"  # 注意路径格式
rating: 9.0
year: 2024
tags: ["标签1", "标签2"]
status: "completed"
date: "2024-03-24"
---
```

**重要提示：**
- 路径必须以 `/` 开头
- 必须包含对应的类型子目录（`anime/`, `manga/`, `game/` 等）
- 使用英文文件名

## 完整示例

### 添加游戏封面

**步骤：**
1. 将图片命名为 `elden-ring.jpg`
2. 放到 `public/images/covers/game/` 目录
3. 在评测文件 `src/data/reviews/game/elden-ring.md` 中引用：

```yaml
---
title: "艾尔登法环"
type: "game"
cover: "/images/covers/game/elden-ring.jpg"
rating: 9.0
year: 2022
tags: ["动作RPG", "开放世界"]
status: "completed"
date: "2024-03-24"
---
```

## 路径对照表

| 评测文件位置 | 封面路径 |
|-------------|---------|
| `src/data/reviews/anime/*.md` | `/images/covers/anime/*.jpg` |
| `src/data/reviews/manga/*.md` | `/images/covers/manga/*.jpg` |
| `src/data/reviews/game/*.md` | `/images/covers/game/*.jpg` |
| `src/data/reviews/movie/*.md` | `/images/covers/movie/*.jpg` |
| `src/data/reviews/tv/*.md` | `/images/covers/tv/*.jpg` |
| `src/data/reviews/book/*.md` | `/images/covers/book/*.jpg` |

## 常见问题

**Q: 为什么图片不显示？**
A: 检查以下几点：
1. 路径是否以 `/` 开头
2. 路径是否包含正确的类型子目录
3. 文件名是否正确（区分大小写）
4. 图片文件是否真的在对应目录中

**Q: 可以使用中文文件名吗？**
A: 技术上可以，但不推荐。建议使用英文文件名，避免编码问题。

**Q: 图片太大怎么办？**
A: 建议压缩图片。可以使用在线工具或图片编辑软件将图片调整到 400x600 像素，质量设为 80-90%。

**Q: 可以使用网络图片吗？**
A: 可以，但建议使用本地图片以保证访问速度和稳定性。如需使用网络图片，直接填写完整 URL 即可。
