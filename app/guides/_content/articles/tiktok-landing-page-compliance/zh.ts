import type { GuideArticle } from "../../types";

export const tiktokLandingPageCompliance: GuideArticle = {
  slug: "tiktok-landing-page-compliance",
  title: "TikTok 落地页拒审：和 Meta 差在哪",
  seoTitle: "TikTok 广告落地页拒审：和 Meta 差在哪",
  description:
    "一张在 Meta 过审的页面，到 TikTok 照样可能被拒。本文讲清两边的分歧点、TikTok 审得更严的类目，以及最容易踩的「广告与页面一致性」规则。",
  keywords: ["TikTok 落地页拒审", "TikTok 广告落地页", "TikTok 广告政策", "TikTok 素材合规"],
  ctaTarget: "anti-ban",
  datePublished: "2026-08-02",
  intro:
    "多数广告主带着一张已经在 Meta 跑通的页面来到 TikTok，默认审核逻辑也一样。并不一样。两边政策重叠很多，但执行侧重、类目准入，以及对「广告与页面关系」的预期差得足够远——一张干净的 Meta 页面完全可能因为以前从没遇到过的理由在这里挂掉。",
  sections: [
    {
      id: "where-they-diverge",
      heading: "TikTok 与 Meta 的分歧点",
      blocks: [
        {
          t: "p",
          text: "重叠部分很大——而让你损失一整个上量周的，是那些差异。",
        },
        {
          t: "table",
          head: ["方面", "通常差在哪", "实际影响"],
          rows: [
            ["广告与页面一致性", "TikTok 更看重视频里的说法与页面是否对得上", "「创意向视频 + 通用页面」在这里更容易挂"],
            ["类目准入", "若干垂类需要资质文件，或按市场门控", "过不过可能取决于你是谁，而不只取决于页面写了什么"],
            ["受众年龄结构", "用户更年轻，年龄敏感类目的审查随之提高", "保健、金融与外貌类宣称会被读得更严"],
            ["着陆体验", "移动优先的程度更高，慢页面更早被惩罚", "为桌面优化的页面即使合规也跑不动"],
            ["地区差异", "政策执行的地区差异更明显", "一个市场过了，对另一个市场几乎没有参考价值"],
          ],
        },
        {
          t: "callout",
          tone: "info",
          text: "最有用的一次视角转换：在 TikTok 上，把视频和页面当成「一份必须讲同一个故事的提交材料」。那些把页面当独立资产处理的广告主，最先在这里栽跟头。",
        },
      ],
    },
    {
      id: "consistency",
      heading: "最容易踩的一致性规则",
      blocks: [
        {
          t: "p",
          text: "TikTok 素材天生是原生的——视频看起来像自然内容。这正是它有效的原因，也正是缺口所在：一条从头到尾没说清 offer 的娱乐化视频，指向一张开场就是硬 offer 的页面，即使两个都是你自己的，读起来也是错配。",
        },
        {
          t: "steps",
          items: [
            {
              title: "两边说同一个 offer",
              desc: "视频里承诺了免费评估，这几个字就该出现在页面首屏——而不是在下方换个说法出现一次。",
            },
            {
              title: "视觉识别要延续过来",
              desc: "尽可能同产品、同人、同场景。刚看完一张脸就点进来的访客，应该能认出这张页面。",
            },
            {
              title: "不要在页面上把话说得更大",
              desc: "克制的视频接一张激进的页面，正是会被标记的那种形态。最强的那句宣称，要么两边都有，要么两边都没有。",
            },
            {
              title: "语言与市场要对上",
              desc: "本地化的视频指向一张英文页面，既是合规信号，也是转化问题。",
            },
          ],
        },
      ],
    },
    {
      id: "stricter-categories",
      heading: "在这里会被读得更严的类目",
      blocks: [
        {
          t: "p",
          text: "这些未必是禁投——其中几项在提供资质或特定市场下是允许的。但它们承担的审核权重高于同等的 Meta 提交。",
        },
        {
          t: "list",
          items: [
            "体重管理，以及一切靠近身材形象的产品——实务中这一组最严",
            "保健品，以及任何暗示健康作用的表述，包括打「养生」旗号的",
            "金融服务、收益宣称，以及一切近似「赚钱机会」的东西",
            "医美项目与外貌效果类宣称",
            "自然受众偏低龄的产品，无论产品本身属于哪个类目",
          ],
        },
        {
          t: "callout",
          tone: "warning",
          text: "类目规则与市场开放情况会变，而且各国不同。请按你要进入的市场查当前政策，不要靠上个季度或另一个市场的经验推断。",
        },
      ],
    },
    {
      id: "page-checklist",
      heading: "提交前的页面清单",
      blocks: [
        {
          t: "p",
          text: "这里每一项在提交前修都很便宜，等拒审之后才发现就很贵。",
        },
        {
          t: "list",
          items: [
            "在中端手机 + 移动数据下加载够快，而不是在你的笔电上够快",
            "视频里的那个 offer 出现在首屏，而且是同样的措辞",
            "限定语紧挨着它所限定的宣称，不用滑过去才看得到",
            "隐私政策与服务条款是真实存在、点得开的页面",
            "没有自动播放的声音、没有内容前的插页、没有强制跳 App",
            "跳转链上的每一环，从目标市场访问都能正常解析",
            "涉及年龄敏感内容的，按类目要求做了门控",
          ],
        },
      ],
    },
    {
      id: "faq",
      heading: "常见问题",
      blocks: [
        {
          t: "faq",
          items: [
            {
              q: "同一张页面在 Meta 过了，为什么这里被拒？",
              a: "各平台按自己的政策独立审核，而侧重不同——TikTok 更看重广告与页面的一致性和类目准入，其更年轻的受众结构也抬高了年龄敏感垂类的审查强度。在别处过审，在这次审核里不构成任何加分。",
            },
            {
              q: "需要为 TikTok 单独做一张落地页吗？",
              a: "通常需要，而且首先是出于转化而非合规。流量来自一条原生视频、带着特定预期而来，而一张为搜索意图写的页面回答的是另一个问题。一个渠道一张页也意味着一次拒审能告诉你是哪个渠道出了问题。",
            },
            {
              q: "视频里必须明确提到 offer 吗？",
              a: "这样转化更好，也更好过审。纯娱乐的视频接一张纯促销的页面就是那种错配形态——你不必把视频拍成电视购物，但 offer 不该是访客点进来才发现的惊喜。",
            },
            {
              q: "账户没事，但投放量极小，这算拒审吗？",
              a: "不算。无声的低投放通常反映的是质量与相关性信号而非政策裁定——常见的是移动端加载慢，或着陆体验导致立刻退出。这类情况没有通知也无从申诉，只能在页面上解决。",
            },
          ],
        },
      ],
    },
  ],
  references: [
    {
      label: "TikTok for Business — Advertising policies: Industry entry",
      url: "https://ads.tiktok.com/help/article/tiktok-advertising-policies-industry-entry",
    },
    {
      label: "TikTok for Business — Advertising policies: Ad creatives and landing page",
      url: "https://ads.tiktok.com/help/article/tiktok-advertising-policies-ad-creatives-landing-page",
    },
  ],
};
