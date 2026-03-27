// 新增分类的示例数据

export const exampleReviews = {
  movie: {
    id: 'interstellar',
    frontmatter: {
      title: "星际穿越",
      type: "movie",
      cover: "/images/covers/movies/interstellar.jpg",
      rating: 9.5,
      year: 2014,
      tags: ["科幻", "冒险", "剧情"],
      status: "completed",
      date: "2024-03-20"
    },
    content: `<p>诺兰导演的又一力作，将科学理论与父女情感完美融合。汉斯·季默的配乐更是点睛之笔，让观众仿佛置身于浩瀚宇宙之中。</p>
<p>虽然有些科学理论较为复杂，但整体叙事逻辑清晰，情感真挚。结尾的穿越时空重逢场景令人泪目。</p>`
  },
  tv: {
    id: 'breaking-bad',
    frontmatter: {
      title: "绝命毒师",
      type: "tv",
      cover: "/images/covers/tv/breaking-bad.jpg",
      rating: 9.8,
      year: 2008,
      tags: ["犯罪", "剧情", "惊悚"],
      status: "completed",
      date: "2024-03-18"
    },
    content: `<p>电视剧史上的巅峰之作。沃尔特·怀特从一个温和的化学老师转变为冷酷的毒枭，这个转变过程令人震撼。</p>
<p>剧本、演技、摄影、剪辑都是顶级的。每个角色都有完整的成长弧光，没有浪费任何一分钟的镜头。</p>`
  },
  book: {
    id: 'three-body',
    frontmatter: {
      title: "三体",
      type: "book",
      cover: "/images/covers/books/three-body.jpg",
      rating: 9.2,
      year: 2008,
      tags: ["科幻", "硬科幻", "中国"],
      status: "completed",
      date: "2024-03-15"
    },
    content: `<p>刘慈欣的科幻巨著，将中国科幻推向了世界高度。黑暗森林法则的设定令人震撼，对人性的思考发人深省。</p>
<p>虽然文笔略显生硬，但想象力和宏大的世界观足以弥补这一缺点。第一部铺垫稍长，但后续两部越来越好。</p>`
  }
}
