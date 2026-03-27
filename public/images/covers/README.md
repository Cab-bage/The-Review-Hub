# 封面图片目录

本目录按照内容类型组织评测封面图片。

## 目录结构

```
covers/
├── anime/       # 动漫封面
├── manga/       # 漫画封面
├── game/        # 游戏封面
├── movie/       # 电影封面
├── tv/          # 电视剧封面
└── book/        # 书籍封面
```

## 图片路径格式

在评测的 Markdown 文件中引用时，使用以下格式：

```yaml
---
cover: "/images/covers/game/elden-ring.jpg"
---
```

**注意：**
- 路径必须以 `/` 开头
- 指向对应的类型子目录
- 使用英文文件名，推荐用连字符分隔

## 文件命名建议

- 使用英文小写
- 用连字符 `-` 分隔单词
- 简洁明了，易于识别

**好的示例：**
- `elden-ring.jpg`
- `fate-grand-order.jpg`
- `interstellar.jpg`

**不好的示例：**
- `图片1.jpg` ❌
- `新建图片.jpg` ❌
- `我的游戏.jpg` ❌
- 使用中文或空格 ❌

## 图片规格建议

- **尺寸**：推荐 400x600 像素（2:3 比例）
- **格式**：JPG 或 PNG
- **大小**：建议小于 500KB
- **质量**：清晰但不失真

## 添加新封面

1. 根据作品类型，选择对应的目录
2. 将封面图片放入该目录
3. 在对应的 Markdown 文件中引用：
   ```yaml
   cover: "/images/covers/your-type/your-image.jpg"
   ```

## 示例

**游戏封面** → `game/collar-malice.jpg`
- 引用路径：`/images/covers/game/collar-malice.jpg`

**电影封面** → `movie/interstellar.jpg`
- 引用路径：`/images/covers/movie/interstellar.jpg`
