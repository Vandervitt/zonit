// types/schema.draft.ts
//
// 由 `schema 的定义.md` 草稿忠实提取的代码级 TS schema 定义。
// 独立于 types/schema.ts（现有产品模型），仅按草稿的模块与字段粒度建模，
// 不引入定价/结账/订单等交易语义（套餐模块的 label / 价值点均为展示文案）。

// ============ 通用原子类型 ============

/** 图片引用 */
export interface ImageRef {
  src: string;
  alt?: string;
  /**
   * 原始像素尺寸，**两个要么都有要么都没有**（只有一个算不出宽高比）。
   *
   * 唯一用途是让渲染器输出 width/height 属性，浏览器据此在图片下载完成前就留好位置，
   * 消除累积布局偏移（CLS）。不参与实际显示尺寸——显示尺寸一律由 CSS 决定。
   *
   * 后加字段，历史数据与现有模板普遍没有；没有时渲染器如常工作，只是不占位。
   * 由上传/选图环节采集（那时拿得到真实尺寸），不做推断：猜错比例会把图挤变形，
   * 比不占位更糟。
   */
  width?: number;
  height?: number;
}

/** 富媒体素材：图片或视频 */
export type Media =
  // 尺寸语义与 ImageRef 的 width/height 完全一致（要么都有要么都没有，仅用于占位消 CLS）。
  | { type: 'image'; src: string; alt?: string; width?: number; height?: number }
  | { type: 'video'; src: string; poster?: string };

/** 顶部小标签：emoji + 文案 */
export interface Badge {
  emoji?: string;
  text: string;
}

/** 留资渠道。form = 页内表单，其余 = 外部深链。 */
export type LeadChannel = "form" | "whatsapp" | "phone" | "email" | "telegram";

/** 即时通讯类渠道：悬浮按钮默认值的候选集（顺序即优先级）。 */
export const INSTANT_CHANNELS: LeadChannel[] = ["whatsapp", "phone", "telegram"];

/**
 * CTA 落点。渠道类落点不再存 URL，只存引用，渲染期由 resolveCtaHref 解析。
 * 这样换一次号码，全页所有按钮同步生效。
 */
export type CtaTarget =
  | { kind: 'primary'; prefill?: string }                        // 跟随页面主渠道（绝大多数落点）
  | { kind: 'channel'; channel: LeadChannel; prefill?: string }  // 钉死某渠道（如悬浮按钮常驻 WhatsApp）
  | { kind: 'url'; url: string };                                // 二级外链（Instagram / 官网等）

// prefill：点开聊天时预先填进输入框的消息（仅 WhatsApp 支持）。
// 它必须留在 CTA 上而不是 contact 里 —— 同一张页面上每个按钮问的是不同的事：
// 首屏「我想预约免费评估」、套餐区「我想了解隐形矫正」、悬浮「我有个问题」。
// 商家一眼就知道访客要什么，这是 wa.me 深链最有价值的部分，不能为了归一号码丢掉。

/** 行动按钮（CTA）：文案 + 落点引用 */
export interface CtaButton {
  text: string;                                          // 按钮文案
  /**
   * 按渠道的文案。切主渠道时由编辑器写进 text，渲染器不参与解析
   * —— 所见即所得，快照存的就是最终显示的字符串。
   */
  textByChannel?: Partial<Record<LeadChannel, string>>;
  /** 用户手改过文案则为 true，之后切渠道不再覆盖。 */
  textEdited?: boolean;
  target: CtaTarget;                                     // 按钮落点
}

/** 带图标的标题：icon + 文案 */
export interface IconHeading {
  icon?: string;
  text: string;
}

// ============ 1. 首屏 ============

export interface HeroSection {
  backgroundImage?: ImageRef;  // 背景图；缺省时由主题色兜底
  badge?: Badge;               // emoji + text
  title: string;               // 主标题
  subtitle?: string;           // 副标题
  cta: CtaButton;              // CTA 按钮
  secondaryCta?: CtaButton;    // 副按钮
  endorsementText?: string;    // 背书文字
  showcase?: Media;            // 产品展示：图片或视频
}

// ============ 2. 数据展示模块 ============

export interface StatItem {
  backgroundImage?: ImageRef;  // bgImg
  icon?: string;
  value: string;               // 草稿 text：指标数值/主文案
  label: string;               // 指标名称
}

export interface StatsSection {
  title: string;
  subtitle?: string;
  items: StatItem[];
}

// ============ 3. 套餐模块 ============
// 展示咨询/服务方案；label 与价值点均为展示文案，不含价格或账单字段。

export interface PlanItem {
  name: string;
  description: string;            // desc
  badge?: string;
  label?: string;                 // 展示用标签文案（非价格）
  valueProps: string[];           // 价值点（多行文本）
  countdown?: { endsAt: string }; // 倒计时：带时区的 ISO 截止时间
  cta: CtaButton;                 // 该方案对应的 CTA 按钮
}

export interface PlansSection {
  title: string;
  subtitle?: string;
  items: PlanItem[];
}

// ============ 4. 产品模块 ============

export interface ProductItem {
  name: string;
  description: string;         // desc
  backgroundImage?: ImageRef;  // bgImg
}

export interface ProductsSection {
  title: string;
  subtitle?: string;
  items: ProductItem[];
}

// ============ 5. 前后对比模块 ============

export interface BeforeAfterItem {
  crmName: string;             // 案例来源/客户名
  duration: string;            // 使用时长
  caseDescription: string;     // 案例描述
  beforeImage: ImageRef;       // beforeImg
  afterImage: ImageRef;        // afterImg
}

export interface BeforeAfterSection {
  title: string;
  subtitle?: string;
  disclaimer?: string;         // 免责声明
  items: BeforeAfterItem[];    // 对比项
}

// ============ 6. 服务流程模块 ============

export interface ProcessStep {
  title: string;               // 步骤标题
  description: string;         // 步骤描述
  image?: ImageRef;
}

export interface ProcessSection {
  title: string;
  subtitle?: string;
  steps: ProcessStep[];
  /**
   * 可选的区块级 CTA。
   *
   * 为什么加：此前全库只有 hero.cta / hero.secondaryCta / plans.items[].cta /
   * floatingButton 四个落点，价值论述型区块一个都没有——访客读完「凭什么信你」
   * 之后，最近的按钮要么在首屏（已经划过去了），要么在页尾。业界通行做法是
   * CTA 在首屏、价值阐述之后、页尾各出现一次，中间这次我们缺。
   *
   * 刻意是可选的：54 套现成模板一套都不该被迫改，加了字段不填就跟以前一样。
   */
  cta?: CtaButton;
}

// ============ 7. 信任模块 ============

export interface TrustBadgeItem {
  icon?: string;
  title: string;               // 主文案
  subtitle?: string;           // 副文案
}

export interface TrustSection {
  backgroundImage?: ImageRef;  // 背景图
  badges: TrustBadgeItem[];    // 信任徽章
}

// ============ 8. 特性模块 ============

export interface FeatureItem {
  icon?: string;
  title: string;               // 草稿写作 tile，应为 title
  description: string;         // desc
}

export interface FeaturesSection {
  title: string;
  subtitle?: string;
  items: FeatureItem[];        // 特性项
  /**
   * 可选的区块级 CTA。
   *
   * 为什么加：此前全库只有 hero.cta / hero.secondaryCta / plans.items[].cta /
   * floatingButton 四个落点，价值论述型区块一个都没有——访客读完「凭什么信你」
   * 之后，最近的按钮要么在首屏（已经划过去了），要么在页尾。业界通行做法是
   * CTA 在首屏、价值阐述之后、页尾各出现一次，中间这次我们缺。
   *
   * 刻意是可选的：54 套现成模板一套都不该被迫改，加了字段不填就跟以前一样。
   */
  cta?: CtaButton;
}

// ============ 9. 评价模块 ============

/** 评价内容：text + img */
export interface ReviewContent {
  text: string;
  image?: ImageRef;
}

export interface ReviewItem {
  avatar?: ImageRef;           // 草稿 avater
  name: string;
  location?: string;
  channel?: string;
  content: ReviewContent;      // 评价内容
}

export interface ReviewsSection {
  title: string;
  subtitle?: string;
  description?: string;        // desc
  items: ReviewItem[];         // 评价项
  /**
   * 可选的区块级 CTA。
   *
   * 为什么加：此前全库只有 hero.cta / hero.secondaryCta / plans.items[].cta /
   * floatingButton 四个落点，价值论述型区块一个都没有——访客读完「凭什么信你」
   * 之后，最近的按钮要么在首屏（已经划过去了），要么在页尾。业界通行做法是
   * CTA 在首屏、价值阐述之后、页尾各出现一次，中间这次我们缺。
   *
   * 刻意是可选的：54 套现成模板一套都不该被迫改，加了字段不填就跟以前一样。
   */
  cta?: CtaButton;
}

// ============ 10. 产品故事 ============

export interface StorySection {
  title: string;
  subtitle?: string;
  body: string;                // 正文段落 desc
  backgroundImage?: ImageRef;  // 背景 img
  signatureName?: string;      // 署名
  signatureRole?: string;      // 职位
}

// ============ 11. 倒计时模块 ============

export interface CountdownSection {
  title: IconHeading;          // 主标题：icon + text
  subtitle?: string;
  endsAt: string;              // 截止时间：带时区的 ISO 日期字符串
}

// ============ 12. 常见问题模块 ============

export interface FaqItem {
  question: string;            // q
  answer: string;              // a
}

export interface FaqSection {
  title: IconHeading;          // 主标题：icon + text
  subtitle?: string;
  items: FaqItem[];            // 问题项
}

// ============ 13. 安全保障模块 ============

export interface GuaranteeItem {
  icon?: string;
  title: string;               // 主标题
  subtitle?: string;           // 副标题
}

export interface GuaranteeSection {
  title: string;
  subtitle?: string;
  description?: string;        // desc
  items: GuaranteeItem[];      // 保障项
}

// ============ 14. 页脚模块 ============

export interface FooterSection {
  brandName: string;           // 品牌名称
  copyrightYear: string;       // 版权年份
  // contactEmail 已删除：它是 contact.email 的重复表达，正属本次要消灭的分散真源。
  // 页脚改为渲染 contact 中所有已填、且未在主 CTA / 悬浮按钮出现过的渠道。
  privacyPolicy: string;       // 隐私政策
  termsOfService: string;      // 服务条款
  /**
   * 经营主体（company_profiles）的引用。TikTok 对电商与金融类页面明确要求页脚
   * 展示公司信息与执照，Meta / LinkedIn 的「真实身份」也吃这一项。
   *
   * 存 id 而非文案快照：主体信息是**账号级**的，一个账号可以有多份（不同实体 /
   * 不同市场），同一份被多张页引用。改一次主体信息，所有引用它的已发布页跟着更新
   * ——快照做不到这点，且会立刻分裂成 N 份互相矛盾的主体信息。
   *
   * 渲染端不从 draft 读文案：由页面路由按 id 查库并把成文的一行传给渲染器
   * （见 lib/company-profiles）。id 失效（主体被删）时页脚就是不展示，不留残影。
   */
  companyProfileId?: string;
}

// ============ 15. 悬浮按钮 ============

export interface FloatingButton {
  text: string;                // 按钮文案
  target: CtaTarget;           // 按钮落点（通常钉死某即时渠道，不跟随主渠道）
}

// ============ 页面级追踪（Pixel / UTM / 同意）============
// 事件名不进 schema：内部事件→各平台标准事件映射为代码内置常量（见 landing-renderer/tracking/events.ts），
// 用户只填 Pixel ID，从根上杜绝越界交易事件名（非交易硬约束）。

/** 支持的 Pixel 平台（首刀 4 家；扩展只需在此与映射表增项）。 */
export type PixelProvider = 'meta' | 'ga4' | 'googleAds' | 'tiktok';

/** 单平台 Pixel 配置：用户只填 ID。 */
export interface PixelConfig {
  provider: PixelProvider;
  id: string;        // Pixel / Measurement / Conversion ID
  enabled: boolean;  // 关闭则不注入（保留已填 ID）
  serverSide?: boolean;  // 是否对该 provider 启用服务端 CAPI（仅 meta/tiktok），非敏感，可进 draft
}

/** 页面级追踪配置。 */
export interface PageTracking {
  pixels: PixelConfig[];        // 多方 pixel，按 provider 去重
  utmPassthrough: boolean;      // 是否把 UTM 拼到 http(s) 外链 CTA
  consent: {
    enabled: boolean;           // 是否显示同意条并做 opt-in 门控
    text?: string;              // 同意条文案（留空用默认）
  };
}

// ============ 页面组合 ============
// 首屏 / 页脚为页面级必填单例，固定在顶部/底部，不进入可排序列表；
// 其余模块进入 sections[]，可自由增删与排序。

// ============ 13. Logo 墙 ============

/**
 * 合作方 / 客户 logo 墙。
 *
 * 为什么不复用 trust：TrustSection 只有 `icon?: string`（emoji 或图标名），
 * 放不了图片，而市场清单里点名的「合作 Logo」「资质徽章」本质是图片背书。
 * 用 emoji 冒充别人的品牌标识既不像也不诚实。
 */
export interface LogoItem {
  image: ImageRef;
  /** 品牌名。既作 alt（无障碍与 SEO），也在图挂掉时兜底显示。 */
  name: string;
}

export interface LogoWallSection {
  title: string;
  subtitle?: string;
  items: LogoItem[];
}

// ============ 14. 客户案例 ============

/**
 * 客户案例。
 *
 * 与 story 的区别：story 讲品牌自己（创始人、缘起），案例讲**客户**发生了什么。
 * 与 beforeAfter 的区别：那个是图片对比，这个是叙事。
 *
 * ⚠️ metric 是可选的，且刻意只给「标签 + 值」两个自由字符串，不做数值计算、
 * 不做百分比推导：一旦平台替用户算出「提升 300%」，那个数字的举证责任就落到
 * 我们头上。用户自己写什么就显示什么，合规提示另在编辑器侧给（见 complianceHints）。
 */
export interface CaseStudyItem {
  /** 客户 / 项目名 */
  client: string;
  /** 一句话结果概述 */
  summary: string;
  /** 展开描述（可选） */
  detail?: string;
  image?: ImageRef;
  /** 可选的量化指标：标签与值都由用户自己填，平台不参与计算。 */
  metricLabel?: string;
  metricValue?: string;
}

export interface CaseStudySection {
  title: string;
  subtitle?: string;
  items: CaseStudyItem[];
  /** 读完案例正是最愿意行动的时刻，故这一块同样支持区块级 CTA。 */
  cta?: CtaButton;
}

export type LandingSection =
  | { type: 'stats'; data: StatsSection }
  | { type: 'plans'; data: PlansSection }
  | { type: 'products'; data: ProductsSection }
  | { type: 'beforeAfter'; data: BeforeAfterSection }
  | { type: 'process'; data: ProcessSection }
  | { type: 'trust'; data: TrustSection }
  | { type: 'features'; data: FeaturesSection }
  | { type: 'reviews'; data: ReviewsSection }
  | { type: 'story'; data: StorySection }
  | { type: 'countdown'; data: CountdownSection }
  | { type: 'faq'; data: FaqSection }
  | { type: 'guarantee'; data: GuaranteeSection }
  | { type: 'logoWall'; data: LogoWallSection }
  | { type: 'caseStudy'; data: CaseStudySection };

export type LandingSectionType = LandingSection['type'];

/**
 * 留资表单单字段配置（预设字段，只能开关 + 必填 + 改标签）。
 * label 可选：缺省由渲染器回退到英文标签（落地页面向海外访客）；
 * 填了则覆盖，供非英语市场（西语 / 阿语等）自行本地化。
 */
export interface LeadFormFieldConfig {
  enabled: boolean;
  required: boolean;
  label?: string;
}

/**
 * 页内留资表单（页面级可选件）。
 *
 * 不是「兜底」——它与深链渠道对等，由用户在联系方式面板里选择谁当主转化
 * （contact.primary === "form" 即表单主转化）。旧注释写的「默认关、转化优先走深链」
 * 是渠道由模板决定时代的说法，已不成立。
 */
export interface LeadForm {
  enabled: boolean;
  title: string;
  description?: string;
  submitText: string;
  successMessage: string;
  fields: {
    name: LeadFormFieldConfig;
    email: LeadFormFieldConfig;
    phone: LeadFormFieldConfig;
    whatsapp: LeadFormFieldConfig;
    telegram: LeadFormFieldConfig;
    message: LeadFormFieldConfig;
  };
}

/** 联系方式字段键（用于「至少一个联系方式」校验）。 */
export type LeadContactField = "email" | "phone" | "whatsapp" | "telegram";
export const LEAD_CONTACT_FIELDS: LeadContactField[] = ["email", "phone", "whatsapp", "telegram"];

/**
 * 页面联系方式：全页 CTA 的单一真源。
 *
 * 刻意扁平不嵌套 —— 形状与 lib/leads 的 LeadPayload 一致，可直接喂给 channelHref。
 * 表单的启用状态不在此重复表达，仍由 leadForm.enabled 负责：同一件事只能有一个
 * 地方能声明，否则两者迟早不一致。
 */
export interface PageContact {
  /** 主转化渠道。hero 主 CTA 与所有 target:"primary" 的 CTA 都指向它。 */
  primary: LeadChannel;
  /** 外部渠道的值。格式与线索侧同一套：号码 E.164、telegram 裸用户名。 */
  whatsapp?: string;
  phone?: string;
  email?: string;
  telegram?: string;
}

/** 预设品牌主题 id（单一真源，渲染器 theme.ts 引用本类型）。 */
export type ThemeId = "teal" | "blue" | "rose" | "amber" | "violet" | "slate";

/** 页面品牌化：主题 + Logo + favicon（页面级，缺省 teal、无标识）。 */
export interface Branding {
  theme: ThemeId;
  logo?: string;
  favicon?: string;
}

/** 页面 SEO 覆盖（留空回退首屏派生）。 */
export interface PageSeo {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  noindex?: boolean;
  /** BCP-47 页面语言标签（如 "en"、"es"、"ar"、"zh-Hans"），缺省为 "en"。 */
  lang?: string;
}

// 方案 A：首屏 / 页脚为顶层必填字段（编译期保证），且不在 sections[] 中 → 天然固定、不可排序。
export interface LandingPageDraft {
  contact: PageContact;            // 必填，全页 CTA 的单一真源（置于 hero 之前：它是所有 CTA 的上游）
  hero: HeroSection;               // 必填，固定首屏
  sections: LandingSection[];      // 中部模块，可自由排序；必须性由下方注册表 + 校验保证
  footer: FooterSection;           // 必填，固定页脚
  floatingButton?: FloatingButton; // 悬浮按钮（可选）
  leadForm?: LeadForm;             // 页内留资表单（可选；contact.primary 为 form 时是主转化）
  tracking?: PageTracking;         // 页面级追踪配置（缺省视为无 pixel）
  branding?: Branding;             // 页面品牌化（主题 / Logo / favicon）
  seo?: PageSeo;                   // SEO 覆盖（留空回退首屏派生）
  variantSeed?: string;            // 反同质化种子（缺省渲染端回退 page.id；Pro/Agency 生效）
}

// ============ 方案 C：模块注册表（必须性 / 唯一性元数据） ============
// 可排序模块的「必须出现」「至少其一」「能否重复」全部以数据声明，供编辑器与校验共用。
// 注：singleton 为默认策略（每类模块默认仅一个），按需放开即可。

/** 必须分组：组内至少出现一个模块即满足。core-value 覆盖「套餐 / 特性」等核心价值入口。 */
export type RequiredGroup = 'core-value';

export interface SectionMeta {
  type: LandingSectionType;
  label: string;
  required: boolean;             // 该模块本身必须单独出现
  singleton: boolean;            // 是否只能出现一次
  requiredGroup?: RequiredGroup; // 归属的「至少其一」分组
}

export const SECTION_REGISTRY: Record<LandingSectionType, SectionMeta> = {
  stats:       { type: 'stats',       label: '数据展示', required: false, singleton: true },
  plans:       { type: 'plans',       label: '套餐',     required: false, singleton: true, requiredGroup: 'core-value' },
  products:    { type: 'products',    label: '产品',     required: false, singleton: true },
  beforeAfter: { type: 'beforeAfter', label: '前后对比', required: false, singleton: true },
  process:     { type: 'process',     label: '服务流程', required: false, singleton: true },
  trust:       { type: 'trust',       label: '信任',     required: false, singleton: true },
  features:    { type: 'features',    label: '特性',     required: false, singleton: true, requiredGroup: 'core-value' },
  reviews:     { type: 'reviews',     label: '评价',     required: false, singleton: true },
  story:       { type: 'story',       label: '产品故事', required: false, singleton: true },
  countdown:   { type: 'countdown',   label: '倒计时',   required: false, singleton: true },
  faq:         { type: 'faq',         label: '常见问题', required: false, singleton: true },
  guarantee:   { type: 'guarantee',   label: '安全保障', required: false, singleton: true },
  logoWall:    { type: 'logoWall',    label: 'Logo 墙', required: false, singleton: true },
  caseStudy:   { type: 'caseStudy',   label: '客户案例', required: false, singleton: true },
};

// ============ 方案 B：运行期校验 ============
// 编译期无法表达「无序数组必含某类型」，故必须性由此函数在编辑器保存等节点兜底校验。

export interface SectionValidationResult {
  missingRequired: LandingSectionType[];      // 缺失的单独必须模块
  unsatisfiedGroups: RequiredGroup[];         // 未满足「至少其一」的分组
  duplicatedSingletons: LandingSectionType[]; // 违反唯一性、重复出现的模块
}

export function validateSections(sections: LandingSection[]): SectionValidationResult {
  const counts = new Map<LandingSectionType, number>();
  for (const s of sections) counts.set(s.type, (counts.get(s.type) ?? 0) + 1);

  const metas = Object.values(SECTION_REGISTRY);

  const missingRequired = metas
    .filter((m) => m.required && !counts.has(m.type))
    .map((m) => m.type);

  const allGroups = new Set<RequiredGroup>(
    metas.map((m) => m.requiredGroup).filter((g): g is RequiredGroup => Boolean(g)),
  );
  const satisfiedGroups = new Set<RequiredGroup>(
    metas
      .filter((m) => m.requiredGroup && counts.has(m.type))
      .map((m) => m.requiredGroup as RequiredGroup),
  );
  const unsatisfiedGroups = [...allGroups].filter((g) => !satisfiedGroups.has(g));

  const duplicatedSingletons = metas
    .filter((m) => m.singleton && (counts.get(m.type) ?? 0) > 1)
    .map((m) => m.type);

  return { missingRequired, unsatisfiedGroups, duplicatedSingletons };
}

/** 页面结构是否满足全部必须性约束（首屏/页脚由类型保证，此处校验可排序区块）。 */
export function isLandingPageStructureValid(page: LandingPageDraft): boolean {
  const r = validateSections(page.sections);
  return (
    r.missingRequired.length === 0 &&
    r.unsatisfiedGroups.length === 0 &&
    r.duplicatedSingletons.length === 0
  );
}
