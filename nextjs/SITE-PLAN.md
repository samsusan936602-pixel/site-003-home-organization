# Site-003 Organize Home 网站方案

> 状态：等待用户确认。确认前不安装依赖、不修改业务代码。
> 更新日期：2026-07-22

## 1. 品牌定位

- **品牌名称：** Organize Home
- **开发地址：** `http://localhost:3003`
- **生产域名：** 延后到部署阶段，由用户提供；代码通过 `NEXT_PUBLIC_SITE_URL` 注入，不猜测或占用第三方域名。
- **品牌主张：** Less clutter. More room to live.
- **核心价值：** 用清晰尺寸、完整信息和真实图片，帮助消费者在购买前判断一件收纳用品是否适合自己的空间。
- **目标受众：** 美国 28–45 岁城市及近郊租住者和年轻家庭；习惯在线比较尺寸、价格和评价；关注小空间利用、外观统一、易搬迁与日常维护。
- **品牌调性：** 温暖、克制、有秩序、具体、实用。
- **视觉方向：** 暖调编辑式家居。保留生活感和纸张质感，采用杂志式排版、充足留白、真实场景图和克制动效。
- **竞品参考：**
  - The Container Store：分类与筛选信息架构。
  - Yamazaki Home：留白、比例和安静的产品呈现。
  - Open Spaces：暖调生活摄影和居家语境。

Organize Home 不使用“premium”“curated collection”一类无证据形容词。网站用商品数量、尺寸、材料、适用位置和审核方法建立信任。

## 2. 分类定义

最终目录严格为 120 个商品，每类 20 个。分类同时写入 `config/site.ts`，Header、Shop pills、API 和 sitemap 只读取这一份配置。

| slug | 名称 | 描述 | 目标数 |
|---|---|---|---:|
| `kitchen` | Kitchen & Pantry | Drawer dividers, counter racks, pantry bins, dish storage, and tools that reduce visual clutter around food prep. | 20 |
| `bathroom` | Bathroom Storage | Shower, vanity, towel, and under-sink storage sized for compact bathrooms and shared routines. | 20 |
| `storage` | Baskets & Bins | Open baskets, lidded bins, stackable boxes, and flexible containers for shelves and everyday drop zones. | 20 |
| `office` | Office & Desk | File, cable, stationery, monitor, and desktop organizers for focused work in limited space. | 20 |
| `closet` | Closet & Entryway | Hangers, shoe storage, garment racks, under-bed boxes, and entryway organizers that simplify daily departures. | 20 |
| `garage` | Garage & Utility | Pegboards, hooks, tool bins, wall storage, and utility organizers designed for weight, access, and clear zones. | 20 |

分类按使用空间划分，而不是按来源或材料划分。一个商品只进入最主要的使用空间，避免同一商品重复出现在多个分类。

## 3. 产品来源与筛选

### 3.1 固定配额

每个分类固定：AliExpress 8 个、Amazon 6 个、Shopify 6 个。全站合计：AliExpress 48 个、Amazon 36 个、Shopify 36 个，严格达到 40% / 30% / 30%。

现有 223 个 Shopify 商品作为候选池，不默认保留。每类选择质量评分最高的 6 个；garage 或其他分类若无法从现有四个店铺选出 6 个合格商品，则继续寻找公开可验证的 Shopify 店铺。

### 3.2 搜索关键词

| 分类 | AliExpress / Amazon / Shopify 搜索词 |
|---|---|
| Kitchen | pantry organizer, drawer divider, dish rack, spice rack, under sink kitchen organizer |
| Bathroom | shower caddy, bathroom counter organizer, over toilet storage, vanity organizer, towel storage |
| Storage | stackable storage bins, woven basket, lidded storage box, shelf basket, collapsible bin |
| Office | desk organizer, cable management box, file organizer, monitor stand storage, drawer tray |
| Closet | slim hangers, shoe rack, under bed storage, garment rack, closet shelf divider |
| Garage | garage pegboard, tool organizer, wall hooks, parts bin, utility shelf organizer |

### 3.3 入选硬条件

商品必须同时满足：

1. 标题明确且不为 Standard；价格大于 0；至少一个可用变体。
2. 至少两张来自同一商品页的图片；主图建议不低于 1000px；无明显错图、通用分类图或严重水印。
3. 图片 URL 返回 HTTP 200 且 Content-Type 为图片；短期签名 URL 或不稳定图片直接淘汰。
4. 描述不少于 120 个英文字符，并能提取至少一项材质或两项可验证规格。
5. 来源 URL、外部商品 ID、抓取时间、图片检查时间可记录。
6. ID 与 slug 唯一；同款不同颜色不作为多个独立商品占用配额。

候选商品按 10 分制排序：图片清晰度与双图完整性 4 分、描述/材料/规格完整性 3 分、价格与变体可用性 2 分、分类匹配度 1 分。按来源和分类配额从高到低入选；同分时选择信息更完整、主图更少文字覆盖的商品。

### 3.4 数据与审计

- `lib/data/products.ts`：36 个 Shopify 商品。
- `lib/data/external-products.ts`：84 个 AliExpress/Amazon 商品。
- `lib/data/product-source-manifest.ts`：内部来源审计，不由产品 API 返回。
- `lib/data/index.ts`：合并并导出唯一的 `allProducts`。

来源审计记录 `productId`、`sourceKind`、`sourceDomain`、`sourceUrl`、`externalId`、`capturedAt`、`imageCheckedAt` 和评价来源 URL。价格是带日期的静态快照，不宣称实时同步。

### 3.5 评价策略

只使用能在入选商品来源页追溯的评价。展示文字采用忠实摘要，不长篇复制；地点只在来源明确提供时展示；`verified` 只在来源明确标注已验证购买时为 true。首页从具备商品名、具体体验和真实地点的候选中，按来源可追溯性和信息量选择三条。找不到地点的评价可以进入产品详情页，但不能进入首页评价区。

## 4. 设计系统

先运行 auto-design 的 `home-organization` 配置并保留生成结果作为审计基线，再使用已批准的 Warm Editorial fallback。

### 4.1 色彩

| Token | 值 | 用途 |
|---|---|---|
| `--paper` | `#FAF8F5` | 页面底色 |
| `--ink` | `#27231F` | 主文字和深色区 |
| `--primary` | `#9A5C45` | 主按钮和重点链接 |
| `--primary-hover` | `#7D4633` | 主按钮 hover |
| `--accent` | `#5F765D` | 通过状态、次重点 |
| `--surface` | `#F3EEE8` | 柔和分区和卡片 |
| `--surface-elevated` | `#FFFDFC` | 提升卡片 |
| `--border` | `#D8CEC4` | 分隔线和输入框 |
| `--muted` | `#6E665E` | 次要文字 |
| `--sage-soft` | `#DDE4D8` | 品牌证明区背景 |
| `--peach-soft` | `#EAC9BA` | 装饰与 badge |

主色 `#C4856A` 保留为装饰性陶土色，不承担小字号正文；交互按钮使用更深的 `#9A5C45` 确保对比度。

### 4.2 字体和组件语言

- Space Grotesk：标题、数字、导航，通过 `next/font/google` variable 加载。
- Inter：正文、表单、商品信息，通过 `next/font/google` variable 加载。
- 卡片圆角克制，主要使用 8–16px；图片比例保持稳定，阴影轻且只在 hover/浮层出现。
- 动效时长 180–600ms；滚动揭示、购物车弹簧和主 CTA 磁吸是主要动效。`prefers-reduced-motion` 下关闭位移和循环动画。
- Lucide 图标保持 1.75–2px 描边，不混用手写 SVG；支付品牌图标除外，使用独立 JSX SVG。

### 4.3 CSS 与 UI 基础

`globals.css` 使用 `@theme inline`，包含 15+ token、5+ keyframes、滚动条、焦点、reduced-motion 和至少 25 个品牌类。必须包含：`metal-text`、`btn-brand`、`card-brand`、`divider-brand`、`glow-cta`、`skeleton-shimmer`、`link-underline`、`noise-overlay`、`glass`、`glass-dark`、`input-brand`、`section-elevated`、`prose-legal`、`line-clamp-1`、`line-clamp-2`。

使用 CVA 建立 Button（primary/secondary/outline/ghost/danger）、Card、Badge、Input；使用 `clsx` 与 `tailwind-merge` 统一 class 合并。

## 5. 首页八区段

首页严格为以下八段，Newsletter 位于 Footer，不计为首页区段。

### 1. Hero

- Eyebrow：`Storage that earns its space`
- 标题：`Make room for the way you live.`
- 正文：`120 storage tools checked for clear dimensions, usable photos, and a real place in one of six rooms.`
- CTA：`Shop all 120` → `/shop`；`See how we choose` → `/about`
- 图片：入选目录中最清晰的横向生活场景图；必须能追溯到商品或获准的场景图片来源。
- 图标/动效：ArrowRight、Mouse；主 CTA 使用 MagneticButton，底部有滚动提示。

### 2. Trust Bar

四项：`Free shipping over $50`（Truck）、`Secure checkout`（ShieldCheck）、`30-day returns`（RotateCcw）、`120 listings reviewed`（ClipboardCheck）。配送和退货政策在部署前随真实商业资料复核。

### 3. Category Tiles

展示 Kitchen、Bathroom、Closet、Garage 四张卡片，分别链接 `/shop?cat=...`。每张使用该分类中图片评分最高的真实商品图，包含图标、名称、一句具体用途和 hover 放大。Storage 与 Office 继续在 Header 和 Shop pills 中可达。

### 4. Featured Products

只展示 `featuredRank` 前四名；加载时正好四个 skeleton；提供 `View all 120`。ProductCard 支持第二图 hover、quick add、真实 badge、评分和真实 compare-at price 条件显示。

### 5. Guides

三张卡片链接 `/guides` 对应锚点：

1. `Measure a cabinet before you buy another bin` — 4 min read。
2. `The 20-minute bathroom reset` — 5 min read。
3. `Build a garage drop zone that stays usable` — 6 min read。

每篇包含可执行步骤、所需测量项和适用分类链接，不编造作者履历。

### 6. Brand Proof

三项真实选品规则：`Dimensions before adjectives`（Ruler）、`Two usable images minimum`（Images）、`Source page retained`（Link2）。文案解释商品为何被保留或淘汰，不宣称未执行的实验室测试。

### 7. Brand Story

- 标题：`We cut the list before asking you to browse it.`
- 第一段说明首批目录来自四个 Shopify 商店，共 223 个候选，但类别失衡且 garage 图片资料不足。
- 第二段说明新目录按六类和三种来源重做，每类只保留 20 个信息足够消费者判断的商品。
- CTA：`Read our selection notes` → `/about`
- 图片：入选商品的真实整理场景图，不使用文字占位。

### 8. Reviews

展示三条真实可追溯评价摘要。每张包含星级、具体商品名、具体使用体验、评价者显示名和来源提供的地点；不满足这些条件的评价不进入首页。

## 6. 功能与页面

### 必须实现

- Header：公告栏、六分类链接、搜索、Account、Cart、AnimatePresence 移动菜单。
- Footer：Newsletter、Brand/Shop/Rooms/Help/Legal 五列、六个独立支付 SVG；未提供真实联系资料时不显示虚构地址和电话。
- Shop：Suspense、`cat`/`sort`/`q`、分类 pills、面包屑、计数、四种排序、加载/错误/空状态。
- Product：gallery、双图、变体、加入购物车、评价、Product JSON-LD。
- CartDrawer：居中弹窗、spring、数量调整、Remove、Continue Shopping、Checkout。
- CookieBanner、Toast、RevealOnScroll、MagneticButton。
- `/guides`、`/account`、`/returns`、sitemap、robots 和每页 metadata。
- Account：登录/注册前端原型、校验、密码显示切换；提交只显示“Demo only — authentication is not connected.”，不发送或保存凭据。

### 明确不实现

- 真实账户认证、用户数据库、订单后台和评价提交。
- Stripe、PayPal 或其他真实支付。
- AWS Amplify 部署、生产域名和真实公司资料。
- 自动价格同步、库存同步和定时抓取。

## 7. API 约定

- `GET /api/products` 支持 `id`、`category`、`sort`、`q`、`limit`。
- `sort` 接受 `featured`、`price-low`、`price-high`、`rating`；兼容 `new`、`price-asc`、`price-desc` 三个旧值。
- 列表返回 `{ products, count, total, filters }`；未知 ID 返回 404；非法分类、排序或 limit 返回 400。
- `GET /api/categories` 从 `siteConfig` 与 `allProducts` 计算分类及数量，六类必须各为 20。
- Product 增加可选 `compareAtPrice`、`badge`、`featuredRank`；Review 增加可选 `location`。内部来源数据不随 API 返回。

## 8. 质量检查与验收

### 数据

- [ ] 总数严格 120；每类严格 20。
- [ ] 来源严格 48 AliExpress / 36 Amazon / 36 Shopify；每类严格 8/6/6。
- [ ] ID/slug 唯一，无空标题、Standard 标题、空图片或空变体。
- [ ] 每个商品至少两图、正价格、可用变体、完整描述及材质/规格。
- [ ] 主图 HTTP 200 且 MIME 正确。
- [ ] 人工抽检 12 个商品，每类 2 个，对照来源检查标题、图片、价格、分类和描述。

### 设计和功能

- [ ] `@theme inline`、`next/font`、20+ 品牌类、5+ keyframes、reduced-motion。
- [ ] 首页正好八段，Featured 正好四个，无占位图和禁用 AI 文案。
- [ ] 六分类 pills、搜索、排序、计数、URL 状态和空状态工作正常。
- [ ] Header、Account 原型、Toast、Cookie、居中购物车和移动菜单工作正常。
- [ ] 375px、768px、1440px 无横向滚动；键盘焦点清晰。

### SEO 和构建

- [ ] 所有页面有准确 metadata、canonical 和 alt；产品 JSON-LD 不包含虚假字段。
- [ ] sitemap 覆盖静态页、六分类、120 产品和 Guides；robots 可访问。
- [ ] 清理损坏的 `.next/cache` 后生产构建零错误、零类型错误。
- [ ] reality-probe 与 state-lint 必须 PASS；design-reviewer、content-writer、seo-optimizer 无阻塞问题。
- [ ] 更新交接文档与错误日志。

## 9. 部署前阻塞项

以下资料由用户在部署前提供：公司法定名称、地址、客服电话、客服邮箱、生产域名、AWS 凭证和支付配置。在资料提供前，项目可以完成开发与本地验收，但不得部署，也不得用虚构信息填充 Footer、法律页或 Organization JSON-LD。
