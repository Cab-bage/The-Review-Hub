# Markdown 评测文件编写指南

## 文件位置

将评测文件放在对应的分类目录下：

```
src/data/reviews/
├── anime/       # 动漫评测
├── manga/       # 漫画评测
├── game/        # 游戏评测
├── movie/       # 电影评测
├── tv/          # 电视剧评测
└── book/        # 书籍评测
```

根据你的作品类型选择对应的目录，便于分类管理。

## 图片组织

封面图片按类型存放在对应目录：

```
public/images/covers/
├── anime/       # 动漫封面
├── manga/       # 漫画封面
├── game/        # 游戏封面
├── movie/       # 电影封面
├── tv/          # 电视剧封面
└── book/        # 书籍封面
```

### 引用格式

在 frontmatter 中引用封面：

```yaml
cover: "/images/covers/game/your-image.jpg"
```

**重要：**
- 路径必须以 `/` 开头
- 必须包含类型子目录（anime/manga/game/movie/tv/book）
- 使用英文文件名，推荐用连字符分隔
- 图片规格建议：400x600 像素，小于 500KB

详细图片指南请查看 [IMAGE_GUIDE.md](IMAGE_GUIDE.md)

## 文件格式

每个评测文件包含两部分：

### 1. Frontmatter（元数据）

文件顶部的 `---` 包围的区域，包含作品的基本信息：

```yaml
---
title: "作品名称"
type: "movie"           # 必填：类型
cover: "/images/covers/movies/poster.jpg"  # 必填：封面路径
rating: 9.0             # 必填：评分 0-10
year: 2024              # 必填：年份
tags: ["标签1", "标签2"]  # 必填：标签数组
status: "completed"     # 必填：状态
date: "2024-03-24"      # 必填：评测日期
---
```

### 2. 评测内容

Frontmatter 之后的内容就是你的评测，支持完整的 Markdown 语法：

```markdown
这是第一段评价内容。

这是第二段，可以**加粗**，可以*斜体*。

## 支持标题

### 支持多级标题

- 支持列表
- 支持嵌套列表

1. 有序列表
2. 也支持

[支持链接](https://example.com)
```

## Frontmatter 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | 字符串 | ✅ | 作品名称 |
| type | 字符串 | ✅ | 类型：anime/manga/game/movie/tv/book |
| cover | 字符串 | ✅ | 封面图片路径（以 / 开头） |
| rating | 数字 | ✅ | 评分 0-10，支持小数 |
| year | 数字 | ✅ | 发行年份 |
| tags | 数组 | ✅ | 标签列表 |
| status | 字符串 | ✅ | completed/ongoing/dropped/planned |
| date | 字符串 | ✅ | 评测日期 YYYY-MM-DD |

## type 类型值

| 值 | 中文名称 | 示例 |
|---|---|---|
| anime | 动漫 | 灌篮高手 |
| manga | 漫画 | 海贼王 |
| game | 游戏 | 艾尔登法环 |
| movie | 电影 | 星际穿越 |
| tv | 电视剧 | 绝命毒师 |
| book | 书籍 | 三体 |

## status 状态值

| 值 | 显示 | 适用场景 |
|---|---|---|
| completed | 已完成 | 已看完/玩完 |
| ongoing | 连载中 | 追番中、追剧中 |
| dropped | 已弃坑 | 中途放弃 |
| planned | 计划中 | 打算看/玩 |

## 文件命名建议

- 使用英文小写
- 用连字符分隔单词
- 简洁明了，容易识别
- 放在对应类型的目录中

**好的示例：**
- `game/elden-ring.md`
- `movie/interstellar.md`
- `tv/breaking-bad.md`
- `anime/fullmetal-alchemist.md`

**不好的示例：**
- `评测001.md` ❌
- `新建文本文档.md` ❌
- `我的游戏评测.md` ❌
- 错误的分类（如把电影放在 game/ 下）❌

## 完整示例

**文件路径：** `src/data/reviews/movie/dune-2.md`

```markdown
---
title: "沙丘2"
type: "movie"
cover: "/images/covers/movies/dune-2.jpg"
rating: 9.0
year: 2024
tags: ["科幻", "冒险", "剧情"]
status: "completed"
date: "2024-03-24"
---

维伦纽瓦的视觉盛宴再次震撼银幕。相比第一部，续集更加宏大，情感更加深刻。

甜茶的表演非常出色，将保罗从懵懂少年到帝国领袖的转变演绎得淋漓尽致。契妮的改编也很有特色。

如果你是科幻迷，这部电影绝对不能错过！
```

**重要：**
- 文件必须放在对应类型的目录中
- 文件名：`movie/dune-2.md`
- type 字段：`movie`

## 注意事项

1. **日期格式**：必须使用 YYYY-MM-DD 格式
2. **评分范围**：0 到 10 之间
3. **图片路径**：必须以 `/` 开头，指向 `public` 目录
4. **标签数量**：建议 2-5 个
5. **文件编码**：使用 UTF-8 编码
6. **YAML 格式**：确保 frontmatter 格式正确，冒号后有空格

## 常见问题

**Q: 如何换行？**
A: 在 Markdown 中，两个回车键产生新段落。

**Q: 如何显示多个空格？**
A: 使用 `&nbsp;` 或全角空格。

**Q: 支持代码块吗？**
A: 支持，用三个反引号包裹。

**Q: 图片怎么处理？**
A: 将图片放在 `public/images/covers/` 目录下，在 frontmatter 中引用路径。

**Q: 修改后看不到效果？**
A: 刷新浏览器页面，Markdown 文件会自动重新加载。
