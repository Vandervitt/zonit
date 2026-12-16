// 落地页自检器文案（中文面）。结构与 en/tools.ts 严格对齐。
//
// ⚠️ 红线同英文面：不给评分、不说「会过审」。措辞停在「审核常盯这个 + 你这页
// 的实际情况」，不出现「合格 / 通过 / 达标」这类判定词。
//
// ⚠️ unknown 档尤其重要：静态检查看不到 JS 动态注入的像素，
// 「没找到」必须写成「初始 HTML 中未发现」，绝不能写成「你没装」。

export const tools = {
  check: {
    meta: {
      title: "落地页自检器——看看审核到底在看什么 | Urgizat",
      description:
        "贴一个落地页地址，看审核常盯的那些地方在你这页上是什么情况：政策链接、跳转链、联系方式，以及追踪是否可能在同意前触发。不打分、不判过审，只陈述事实。",
    },
    kicker: "免费工具",
    title: "审核在你的落地页上，实际看到的是什么？",
    subtitle:
      "贴一个地址。我们列出审核常检查的项目，以及你这页当前的实际情况。不打分、不下结论——那是平台的事，不是我们的。",
    urlLabel: "落地页地址",
    urlPlaceholder: "https://你的域名.com/你的落地页",
    submit: "检查这张页面",
    submitting: "检查中…",
    note: "像一次普通访问那样读取页面一次；遵守你的 robots.txt；结果缓存 15 分钟。",
    errors: {
      url_required: "先填一个地址。",
      invalid_url: "这不像一个我们能读取的公开 https 地址。",
      scheme_not_https: "只能检查 https 地址——而页面没上 https 本身就该先修。",
      ip_literal_host: "请填域名，不要填 IP 地址。",
      credentials_in_url: "请去掉地址里的用户名与密码。",
      port_not_allowed: "只支持标准的 https 端口。",
      rate_limited: "你刚跑过几次检查，稍后再试。",
      check_failed: "没能读完那张页面，可能是它太慢或屏蔽了我们。",
      generic: "出了点问题，稍后再试。",
    },
    inspections: {
      heading: "这个落地页自检器实际检查哪些项目",
      intro:
        "每一项只陈述公开 HTML、HTTP 响应或真实浏览器中能核实的客观事实——不打分，也不预测或保证广告过审。",
      items: [
        {
          title: "政策链接与可达性",
          desc: "在页面 HTML 中查找隐私政策与服务条款链接，并实测对应地址是否返回正常的 2xx/3xx 状态而非 404。",
        },
        {
          title: "跳转链与最终状态码",
          desc: "检查是否走 HTTPS、统计从广告点击地址到落地的跳转跳数，并标出 4xx/5xx 等异常状态。",
        },
        {
          title: "联系方式与留资入口",
          desc: "识别留资表单、mailto 邮箱与 tel 电话链接，提示表单字段是否超过 5 个，并观察转化入口是否出现在 HTML 前段。",
        },
        {
          title: "追踪与同意前触发信号",
          desc: "先看初始 HTML 是否含像素与同意管理工具；登录后可用真实浏览器实测在同意交互前实际发出了哪些追踪请求。",
        },
        {
          title: "移动端 Viewport 与加载信号",
          desc: "核对是否声明移动端 viewport、是否禁用双指缩放，并标出过大的页面体积或阻塞渲染的同步脚本。",
        },
        {
          title: "多页横向对比",
          desc: "一次对比最多 5 个落地页地址，方便代运营和投手横向排查各活动页的政策链接与追踪差异。",
        },
      ],
    },
    platforms: {
      heading: "各广告平台审核落地页时的关注重点",
      intro:
        "Meta、Google Ads 与 TikTok 对落地页的侧重点不同，下方卡片分别对应各平台实操指南。",
      readGuide: "阅读指南",
      items: [
        {
          name: "Meta（Facebook / Instagram）",
          focus:
            "广告与落地页表述一致、隐私政策与联系方式清晰可达，并避免多账户共用高度雷同模板触发查重限流。",
          guideSlug: "facebook-ad-landing-page-compliance",
        },
        {
          name: "Google Ads",
          focus:
            "目标网址需可被爬虫正常抓取（不被 robots.txt 屏蔽）、走 HTTPS、跳转链简短且移动端可读性良好。",
          guideSlug: "google-ads-landing-page-policy",
        },
        {
          name: "TikTok Ads",
          focus:
            "移动端无需放大即可阅读、表单或联系通道可用、政策披露清楚，且页面承诺与视频素材一致。",
          guideSlug: "tiktok-landing-page-compliance",
        },
      ],
    },
    faq: {
      heading: "常见问题",
      items: [
        {
          q: "自检器会给页面打分，或判断广告能不能过审吗？",
          a: "不会。自检器只列出页面上可核实的事实（例如是否缺隐私链接、跳转跳数、viewport 设置），不打分也不下结论，只有审核广告的平台能决定是否过审。",
        },
        {
          q: "如果像素是通过 GTM 或 JS 动态注入的，能检查出来吗？",
          a: "静态检查只读取初始 HTML，动态注入的像素会如实提示「初始 HTML 中未发现」。登录账号后可运行真实浏览器检查，实测在用户同意前是否发出追踪请求。",
        },
        {
          q: "生成的检查报告会被搜索引擎收录吗？",
          a: "不会。单页检查报告与多页横向对比报告均带有 noindex 标记，不会进入搜索索引，且数据在 30 天后自动过期。",
        },
        {
          q: "代运营团队可以一次检查多个落地页吗？",
          a: "可以。在上方多页对比框中按行贴入 2 至 5 个 HTTPS 地址，即可同一维度横向查看各页面信号。",
        },
      ],
    },
  },

  report: {
    metaTitle: "落地页检查 — {host} | Urgizat",
    kicker: "检查结果",
    title: "审核常看的那些地方",
    checkedUrl: "已检查",
    redirectedTo: "最终落到",
    createdAt: "运行于 {date}",
    shareNotice:
      "任何持有此链接的人都能查看这份报告。它不会被搜索引擎收录。结果保留 30 天，到期后链接依然可用，会引导你重新检查一次。",
    /**
     * 过期态。链接是发到站外去的，收件人什么时候回头点它不由我们决定——
     * 所以过期不能是 404，得是一次重新检查的入口。
     */
    expired: {
      kicker: "已过期",
      title: "这份结果已经过期",
      body: "结果保留 30 天。这段时间里页面多半已经改过，把旧结论摆给你看反而是误导。重新跑一次只要几秒。",
      checkedUrl: "当初检查的是",
      ranOn: "运行于 {date}",
      rerun: "重新检查这个页面",
      rerunOther: "检查另一张页面",
    },
    // 报告页最重要的一句：不把「我们不下结论」说清楚，整份报告就会被读成评分。
    disclaimer:
      "这是一份观察清单，不是判定。我们不给页面打分，也无法告诉你广告会不会过审——只有审核它的平台能。下面每一条都是你自己也能核实的事实。",
    levels: {
      attention: "值得看看",
      unknown: "从外部判断不了",
      info: "供参考",
    },
    empty: "在我们能从页面外部做的检查里，没有发现值得特别指出的项。",
    rerun: "检查另一张页面",
    ctaTitle: "你要做的是页面本身，而不是体检？",
    ctaBody: "Urgizat 的模板自带合规页脚、真实的隐私政策，以及不依赖像素触发的留资链路。",
    ctaTemplates: "浏览模板",
    ctaAntiBan: "了解反同质化怎么做",
    readMore: "延伸阅读",
    verify: {
      heading: "想要确定，而不是怀疑？",
      bodyAnon:
        "上面关于追踪的那条，是从 HTML 推断出来的。真实浏览器检查会打开你的页面，实测同意之前到底发出了什么。登录后即可运行。",
      bodyUser:
        "跑一次真实浏览器检查：我们用真实浏览器打开你的页面，记录在任何同意交互之前实际发出的请求。",
      cta: "运行真实浏览器检查",
      running: "正在用真实浏览器打开你的页面…",
      signIn: "登录后实测",
      done: "已实测——查看更新后的报告。",
      errors: {
        rate_limited: "你刚跑过几次实测，稍后再试。",
        budget_exhausted: "实测暂时不可用。上面的静态结论依然成立。",
        verify_failed: "浏览器检查没能完成。上面的静态结论依然成立。",
        url_not_allowed: "这个页面已经无法被安全访问。",
        generic: "出了点问题。",
      },
    },
  },

  /** 多页横向对比报告。 */
  compare: {
    metaTitle: "落地页横向对比 — {count} 张页 | Urgizat",
    kicker: "横向对比",
    title: "同一套检查，跑在 {count} 张页上",
    createdAt: "运行于 {date}",
    shareNotice:
      "任何持有此链接的人都能查看这份对比。它不会被搜索引擎收录。结果保留 30 天，到期后链接依然可用，会引导你重新跑一次对比。",
    /** 过期态。语义同单页报告，但要把「当初比的是哪几张页」列全。 */
    expired: {
      kicker: "已过期",
      title: "这份对比已经过期",
      body: "结果保留 30 天。这几张页多半已经改过，拿过期数据拼出来的对比，会被读成「页面之间的差异」，而它其实只是时间差。",
      checkedUrls: "当初对比的是",
      ranOn: "运行于 {date}",
      rerun: "重新跑一次这组对比",
    },
    // 与单页报告同源的免责声明；多页更容易被读成排名，所以说得更直白。
    disclaimer:
      "这是一份观察清单，不是排名。我们不给页面打分，也不告诉你哪张最差——每列顶上的数字只是「有几张页在这一项上值得看看」。",
    attentionCount: "{total} 张中 {n} 张",
    unknownCount: "{n} 张看不出",
    noAttention: "无",
    blockedRow: "未检查成功 — 见该页报告",
    openReport: "完整报告",
    empty: "这份对比已过期。",
    rerun: "再跑一次对比",
    dimensions: {
      privacy: "隐私政策",
      terms: "服务条款",
      consent: "跟踪与同意",
      contact: "联系方式",
      form_fields: "表单长度",
      conversion_position: "联系方式位置",
      trust: "信任元素",
      hero_clarity: "首屏清晰度",
      cta_clarity: "行动号召文案",
      viewport: "移动端 viewport",
      hops: "跳转",
      weight: "页面体积",
      scripts: "阻塞脚本",
      copyright: "页脚年份",
    },
    ctaTitle: "手上不止一个客户？",
    ctaBody:
      "Urgizat 给每个客户一张自己的页、一个自己的域名，页脚合规，留资不依赖像素是否触发。",
    ctaTemplates: "浏览模板",
    ctaAntiBan: "看看反同质化怎么做",
  },

  /** 多页对比的提交表单。 */
  batchForm: {
    heading: "一次比对多张页",
    body: "在帮多个客户看页？每行一个网址，最多 {max} 个，一次并排比出来。",
    label: "落地页网址，每行一个",
    placeholder: "https://client-one.com/offer\nhttps://client-two.com/quote",
    submit: "开始对比",
    submitting: "正在检查 {n} 张页…",
    note: "每个网址与单页检查共用同一份每小时额度。",
    errors: {
      too_few_urls: "至少填两个网址才能对比。",
      too_many_urls: "一次最多对比 {max} 张页。",
      duplicate_url: "有一个网址填了两遍。",
      invalid_url: "其中有一个不是我们能检查的网址。",
      rate_limited: "你刚跑过几次检查，稍后再试。",
      check_failed: "其中有一张页抓不到。",
      generic: "出了点问题。",
    },
  },

  /**
   * 每条 finding 的文案。key 必须与 lib/tools/report.ts 产出的 id 完全一致，
   * 由 tools.test.ts 断言覆盖——漏一条就是页面上出现一个空白条目。
   */
  findings: {
    privacy_missing: {
      title: "没找到隐私政策链接",
      why: "只要页面收集个人信息，平台就要求有一个点得开的隐私政策；缺这一条是最廉价的一种拒审原因。",
      guide: "landing-page-privacy-policy-footer",
    },
    privacy_broken: {
      title: "隐私政策链接返回 {status}",
      why: "链接在但打不开，等同于没有。请从你自己浏览器缓存之外的环境验证一次。",
      guide: "landing-page-privacy-policy-footer",
    },
    privacy_ok: { title: "隐私政策链接存在且可访问", why: "" },
    terms_missing: {
      title: "没找到服务条款链接",
      why: "平台的目标网址要求期待服务条款是一个真实存在的页面。",
      guide: "landing-page-privacy-policy-footer",
    },
    terms_broken: {
      title: "服务条款链接返回 {status}",
      why: "一条打不开的条款链接，和没有一样过不了目标网址要求。",
      guide: "landing-page-privacy-policy-footer",
    },
    terms_ok: { title: "服务条款链接存在且可访问", why: "" },
    redirect_chain: {
      title: "经过 {hops} 跳才到达",
      why: "每一跳都是这条路径可能在某些市场断掉的地方。审核跟的是整条链，不只是终点页。",
      guide: "ad-account-ban-landing-page-audit",
    },
    final_status_error: {
      title: "页面返回 {status}",
      why: "打不开的落地页既无法被审核，也无法转化。",
      guide: "google-ads-landing-page-policy",
    },
    contact_missing: {
      title: "页面上没找到表单、邮箱或电话",
      why: "「你是谁」的透明度会进入着陆页体验评分，而这是留资类页面上最常缺失的一项。",
      guide: "google-ads-landing-page-policy",
    },
    contact_ok: { title: "页面上有联系方式", why: "" },
    form_fields_many: {
      title: "表单要填 {fields} 个字段",
      why: "每多一个字段就多一个放弃的理由。超过 {threshold} 个时，值得回头看看哪些是第一次回复之前真的必须问的。",
      guide: "google-ads-landing-page-policy",
    },
    conversion_reachable_early: {
      title: "页面靠前的位置就能找到联系方式",
      why: "",
    },
    conversion_late_only: {
      title: "只有翻到页面靠后才能找到联系方式",
      why: "从广告点进来的访客决定得很快。这一条按文档顺序判断，不是按实际显示位置——页面很长时可能比实际情况偏严。",
      guide: "google-ads-landing-page-policy",
    },
    trust_signals_present: {
      title: "找到了信任元素（{kinds}）",
      why: "",
    },
    // ⚠️ 同 pixel_not_found_in_html 的红线：静态读不到 ≠ 页面上没有。
    trust_signals_not_found: {
      title: "初始 HTML 中没找到信任元素",
      why: "这不代表页面上没有。由 JavaScript 在加载后渲染的评价、案例，静态读取看不到。",
      guide: "google-ads-landing-page-policy",
    },
    // 以下六条来自 AI 阅读，文案里必须说明来源。
    ai_hero_clear: { title: "AI 阅读：首屏说清了你是谁、卖什么", why: "" },
    ai_hero_unclear: {
      title: "AI 阅读：首屏没说清你是谁、卖什么",
      why: "从广告点进来的访客几秒内就会决定去留。这是语言模型对你文案的阅读结果，不是实测，当作第二意见看。",
      guide: "google-ads-landing-page-policy",
    },
    ai_cta_clear: { title: "AI 阅读：行动号召说清了下一步会发生什么", why: "" },
    ai_cta_vague: {
      title: "AI 阅读：行动号召文案偏笼统",
      why: "「提交」这类写法只要求点击，没告诉访客能得到什么。这是语言模型的阅读结果，不是实测。",
      guide: "google-ads-landing-page-policy",
    },
    ai_trust_present: { title: "AI 阅读：页面上有评价、案例或资质", why: "" },
    ai_trust_absent: {
      title: "AI 阅读：页面上没有评价、案例或资质",
      why: "信任元素是从广告来的陌生人判断你是否真实存在的依据。这是语言模型的阅读结果，不是实测。",
      guide: "google-ads-landing-page-policy",
    },
    pixel_before_consent_suspected: {
      title: "发现追踪代码，且没有同意门控（{pixels}）",
      why: "在欧盟与英国，非必要追踪通常需要先取得同意才能触发。我们看到了追踪代码，却没看到任何同意工具在拦着它——这是基于 HTML 的**怀疑**，不是实测。",
      guide: "landing-page-privacy-policy-footer",
    },
    pixel_with_cmp: {
      title: "同时存在追踪（{pixels}）与同意工具（{cmp}）",
      why: "追踪到底有没有等到同意，光看 HTML 判断不了——它取决于运行时行为。登录后可以跑一次真实浏览器检查把它测出来。",
      guide: "landing-page-privacy-policy-footer",
    },
    // ⚠️ 这条的措辞是红线所在：不能写成「你没装像素」。
    pixel_not_found_in_html: {
      title: "初始 HTML 中没有追踪代码",
      why: "这不代表页面没有追踪。由 JavaScript 在加载后注入的像素，静态读取根本看不到——只有真实浏览器检查才能确认。",
      guide: "landing-page-duplicate-detection",
    },
    pixel_before_consent_verified: {
      title: "实测：追踪在同意前已触发（{pixels}）",
      why: "真实浏览器打开了你的页面，这些请求在任何同意动作之前就发了出去。在欧盟与英国，这既是合规问题也是归因问题——这样采集到的事件在当地可能本就不该被采集。",
      guide: "landing-page-privacy-policy-footer",
    },
    pixel_no_fire_before_consent_verified: {
      title: "实测：同意前没有追踪请求发出",
      why: "真实浏览器打开了你的页面，在任何同意交互之前没有观察到已知的追踪请求。",
    },
    viewport_missing: {
      title: "没有声明移动端 viewport",
      why: "没有 viewport 标签，手机会按桌面宽度渲染再整体缩小，正文小到必须双指放大才看得清。TikTok 要求页面在移动端不放大就能读，Google 也把移动端可用性算进着陆页体验。",
      guide: "google-ads-landing-page-policy",
    },
    viewport_zoom_blocked: {
      title: "移动端禁止了缩放",
      why: "viewport 标签里禁掉了双指缩放（user-scalable=no 或 maximum-scale=1）。一旦页面上有小字号文本，访客连放大这条退路都没有——这既是审核问题，也是无障碍问题。",
      guide: "google-ads-landing-page-policy",
    },
    viewport_ok: { title: "已声明移动端 viewport，且允许缩放", why: "" },
    page_heavy: {
      title: "页面体积 {bytes} 字节",
      why: "体积进的是着陆页体验而不是政策：后果是排名更低、单次点击更贵，而且没有任何通知。",
      guide: "google-ads-landing-page-policy",
    },
    blocking_scripts: {
      title: "{count} 个阻塞渲染的脚本",
      why: "同步脚本会推迟移动端首屏——而审核和你的大部分流量，看到的都是移动端。",
      guide: "google-ads-landing-page-policy",
    },
    copyright_stale: {
      title: "版权年份写的是 {year}",
      why: "「没人维护这张页面」的小信号。改起来极便宜，而审核确实会注意到陈旧的页面。",
    },
    robots_disallows_check: {
      title: "你的 robots.txt 不允许我们读取这张页面",
      why: "我们选择停下而不是无视它。这件事本身也值得知道：如果 robots 屏蔽了主流爬虫，Google 就无法评估落地页，这本身就是一条拒登理由。",
      guide: "google-ads-landing-page-policy",
    },
    fetch_failed: {
      title: "没能读取这张页面",
      why: "所有检查都没能进行。具体原因见下。",
    },
  },

  /** fetch_failed 的具体原因。id 保持稳定，原因走 data.reason 在此取文案。 */
  fetchFailed: {
    private_address: "该域名解析到内网或私有地址，我们不会去抓取它。",
    dns_failed: "该域名没有解析结果。",
    scheme_not_https: "这个页面没有走 https。",
    too_many_redirects: "跳转次数过多——这条链一直没落到一个终点页。",
    bad_redirect: "某一次跳转格式有误或指向了空地址。",
    response_too_large: "页面超过了我们读取的体积上限。",
    unsupported_content_type: "这个地址返回的不是 HTML 页面。",
    fetch_failed: "服务器没有在超时前响应。",
    invalid_url: "这个地址无法解析。",
    ip_literal_host: "请填域名，不要填 IP 地址。",
    credentials_in_url: "地址里带了登录凭据。",
    port_not_allowed: "只支持标准的 https 端口。",
    exception: "读取页面时出了点问题。",
  },
};
