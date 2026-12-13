import type { CategorySlug } from '@/types/content';

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  enLabel: string;
  description: string;
  heroSummary: string;
  href: string;
  navGroup: CategorySlug;
  accentLabel: string;
  featuredTopics: string[];
}

export interface TopicMeta {
  slug: string;
  title: string;
  shortTitle: string;
  primaryKeyword: string;
  description: string;
  category: CategorySlug;
  href: string;
  metricsLabel: string;
  keyChecklist: string[];
}

export const CATEGORIES: Record<CategorySlug, CategoryMeta> = {
  ecommerce: {
    slug: 'ecommerce',
    name: '跨境电商',
    shortName: '跨境电商',
    enLabel: 'CROSS-BORDER COMMERCE',
    description: '独立站全球访问加速、多店铺合规网络安全、海外仓与 ERP 连接优化及跨境办公基础设施建设。',
    heroSummary: '面向独立站与多平台卖家团队的网络基建、访问性能优化与合规办公安全实践。',
    href: '/ecommerce/',
    navGroup: 'ecommerce',
    accentLabel: 'E-COMMERCE INFRA',
    featuredTopics: ['ecommerce-acceleration', 'independent-site-optimization', 'global-cdn-acceleration'],
  },
  network: {
    slug: 'network',
    name: '出海网络',
    shortName: '出海网络',
    enLabel: 'GLOBAL NETWORKING',
    description: 'IPLC/IEPL 国际专线、SD-WAN 组网、BGP 多线调度、延迟与丢包诊断、企业容灾及零信任网络架构。',
    heroSummary: '深度解析跨区域传输协议、国际海缆路由、企业专线选型与 SLA 服务指标核验。',
    href: '/network/',
    navGroup: 'network',
    accentLabel: 'NETWORK ARCH',
    featuredTopics: ['international-leased-lines', 'sd-wan-architecture', 'enterprise-overseas-acceleration'],
  },
  social: {
    slug: 'social',
    name: '海外社媒',
    shortName: '海外社媒',
    enLabel: 'SOCIAL & LIVESTREAM',
    description: 'TikTok 直播推流参数、OBS 编码、海外短视频上传提速、多账号设备权限隔离与社媒合规运营。',
    heroSummary: '涵盖 RTMP/SRT 推流质量控制、上行带宽测算、平台安全验证与团队设备矩阵治理。',
    href: '/social/',
    navGroup: 'social',
    accentLabel: 'MEDIA OPS',
    featuredTopics: ['tiktok-live-setup', 'social-media-network'],
  },
  ai: {
    slug: 'ai',
    name: 'AI生产力',
    shortName: 'AI生产力',
    enLabel: 'AI WORKFLOWS',
    description: 'ChatGPT、Gemini、Claude 与 Perplexity 在外贸调研、多语言本地化、客服、SEO 与合规数据治理中的实战应用。',
    heroSummary: '结合企业数据隐私政策与订阅成本模型，构建可验证的跨境电商 AI 自动化工作流。',
    href: '/ai/',
    navGroup: 'ai',
    accentLabel: 'AI PRODUCTIVITY',
    featuredTopics: ['ai-productivity-tools'],
  },
  resources: {
    slug: 'resources',
    name: '跨境工具与海外应用指南',
    shortName: '全球工具',
    enLabel: 'GLOBAL DIRECTORY',
    description: '聚焦跨境工具与海外应用使用指南：下设 Google 账号与注册验证排障、海外流媒体客户端错误代码排查、Apple/Google 生态地区规则及海外办公协作目录。',
    heroSummary: '汇集经过核验的跨境工具、Google 账号排障、海外流媒体客户端设置与全球办公应用指南。',
    href: '/resources/',
    navGroup: 'resources',
    accentLabel: 'GLOBAL RESOURCES',
    featuredTopics: ['google-account-verification'],
  },
  accounts: {
    slug: 'accounts',
    name: '账号帮助中心',
    shortName: '账号帮助',
    enLabel: 'ACCOUNT & SECURITY',
    description: 'Google、Gmail、Google Play、Apple ID、社媒及 AI 平台官方注册条件、两步验证、Passkey 与安全恢复规范。',
    heroSummary: '依据平台官方安全与地区资格政策，提供合规注册、验证码故障排查与通行密钥迁移指南。',
    href: '/accounts/',
    navGroup: 'resources',
    accentLabel: 'ACCOUNT HELP',
    featuredTopics: ['google-account-verification'],
  },
  developer: {
    slug: 'developer',
    name: '开发者',
    shortName: '开发者',
    enLabel: 'DEV & WEB TECH',
    description: 'GitHub 访问加速与 Actions、Docker/npm/Python 软件源优化、HTTPS/DNS、TTFB 调优、百度与 Bing SEO/GEO。',
    heroSummary: '从代码仓库拉取、边缘缓存 CDN 到静态渲染 SEO 与人工智能检索优化（GEO）的完整工程实践。',
    href: '/developer/',
    navGroup: 'developer',
    accentLabel: 'DEVELOPER TECH',
    featuredTopics: ['github-acceleration', 'independent-site-optimization'],
  },
};

export const PRIMARY_NAV_ITEMS: Array<{
  slug: CategorySlug;
  label: string;
  href: string;
  subLinks: Array<{ label: string; href: string; desc: string }>;
}> = [
  {
    slug: 'ecommerce',
    label: '跨境电商',
    href: '/ecommerce/',
    subLinks: [
      { label: '全部跨境电商文章', href: '/ecommerce/', desc: '独立站、ERP、海外仓与团队网络治理' },
      { label: '专题：跨境电商网络加速', href: '/topics/ecommerce-acceleration/', desc: '办公组网、多区域链路与成本核算' },
      { label: '专题：独立站优化', href: '/topics/independent-site-optimization/', desc: 'Shopify 提速、CDN 缓存与 TTFB 调优' },
    ],
  },
  {
    slug: 'network',
    label: '出海网络',
    href: '/network/',
    subLinks: [
      { label: '全部出海网络技术', href: '/network/', desc: '协议原理、质量指标与容灾架构' },
      { label: '专题：国际专线', href: '/topics/international-leased-lines/', desc: 'IPLC、IEPL、BGP 与企业 SLA 解读' },
      { label: '专题：SD-WAN 架构', href: '/topics/sd-wan-architecture/', desc: '多分支智能选路、零信任与选型对比' },
    ],
  },
  {
    slug: 'social',
    label: '海外社媒',
    href: '/social/',
    subLinks: [
      { label: '全部海外社媒文章', href: '/social/', desc: 'YouTube、Instagram、Facebook 与 LinkedIn' },
      { label: '专题：TikTok 直播配置', href: '/topics/tiktok-live-setup/', desc: '推流协议、OBS 码率、上行带宽与卡顿排查' },
      { label: '专题：海外社媒网络', href: '/topics/social-media-network/', desc: '共享设备管理、2FA 验证与账号合规矩阵' },
    ],
  },
  {
    slug: 'ai',
    label: 'AI生产力',
    href: '/ai/',
    subLinks: [
      { label: '全部 AI 生产力指南', href: '/ai/', desc: '提示词工程、外贸工作流与数据隐私' },
      { label: '专题：AI 工具与导航', href: '/topics/ai-productivity-tools/', desc: 'ChatGPT、Gemini、Claude 与 Perplexity 对比' },
      { label: '工具：AI 订阅成本计算器', href: '/tools/#ai-cost', desc: '按团队席位与 Token 用量估算月度支出' },
    ],
  },
  {
    slug: 'resources',
    label: '全球工具',
    href: '/resources/',
    subLinks: [
      { label: '全球实用资源导航', href: '/resources/', desc: '海外邮箱、云盘、公开 API 与商业数据' },
      { label: '账号帮助中心 (/accounts/)', href: '/accounts/', desc: 'Google、Apple ID、社媒与 AI 官方账号指南' },
      { label: '专题：Google 账号与验证码', href: '/topics/google-account-verification/', desc: '短信验证排查、2FA 迁移与 Passkey 设置' },
    ],
  },
  {
    slug: 'developer',
    label: '开发者',
    href: '/developer/',
    subLinks: [
      { label: '全部开发者技术文章', href: '/developer/', desc: 'HTTPS、DNS、容器镜像与 SEO/GEO 建设' },
      { label: '专题：GitHub 访问加速', href: '/topics/github-acceleration/', desc: 'Clone 排查、SSH 验证与 Releases 下载优化' },
      { label: '工具：独立站性能检查清单', href: '/tools/#site-checklist', desc: '可导出的 TTFB、CDN、SEO 与 GEO 自检清单' },
    ],
  },
];

export const TOPICS: TopicMeta[] = [
  {
    slug: 'ecommerce-acceleration',
    title: '跨境电商网络加速专题',
    shortTitle: '跨境电商网络加速',
    primaryKeyword: '跨境电商网络加速',
    description: '系统整理跨境办公组网、ERP 连接排障、海外仓系统同步与多地区合规网络架构方案。',
    category: 'ecommerce',
    href: '/topics/ecommerce-acceleration/',
    metricsLabel: '核心指标：RTT 延迟 / 丢包率 / 多店铺隔离',
    keyChecklist: ['区分办公访问与商店后端请求路径', '配置独立静态出口与权限审计日志', '为 ERP 与海外仓接口设置健康检查'],
  },
  {
    slug: 'independent-site-optimization',
    title: '外贸独立站优化专题',
    shortTitle: '独立站优化',
    primaryKeyword: '外贸独立站优化',
    description: '围绕 TTFB 首字节时间、Cloudflare CDN 缓存策略、WebP/AVIF 图像压缩与 Core Web Vitals 优化。',
    category: 'ecommerce',
    href: '/topics/independent-site-optimization/',
    metricsLabel: '核心指标：TTFB < 200ms / LCP < 2.5s',
    keyChecklist: ['按目标市场就近部署边缘 CDN 节点', '对静态 HTML 与多媒体资源分离缓存策略', '定期执行多地区合成性能拨测'],
  },
  {
    slug: 'tiktok-live-setup',
    title: 'TikTok 直播配置专题',
    shortTitle: 'TikTok 直播配置',
    primaryKeyword: 'TikTok直播配置',
    description: '覆盖直播上行带宽计算、OBS 编码参数（CBR/关键帧）、RTMP/SRT 推流排障与双链路容灾设计。',
    category: 'social',
    href: '/topics/tiktok-live-setup/',
    metricsLabel: '核心指标：上行余量 ≥ 1.5x / 零丢帧率',
    keyChecklist: ['上行带宽预留至少 50% 冗余峰值缓冲', '关键帧间隔严格锁定 2 秒（Keyint=2s）', '部署有线主链 + 备用线路故障切换机制'],
  },
  {
    slug: 'social-media-network',
    title: '海外社媒网络与合规矩阵专题',
    shortTitle: '海外社媒网络',
    primaryKeyword: '海外社媒网络',
    description: '面向 YouTube、Instagram、Facebook 与 LinkedIn 运营团队的设备隔离、2FA 验证与权限分配规范。',
    category: 'social',
    href: '/topics/social-media-network/',
    metricsLabel: '核心指标：设备指纹一致性 / 2FA 覆盖率 100%',
    keyChecklist: ['启用基于硬件密钥或 TOTP 的双重验证', '按角色最小权限分配 Business Manager', '记录共享设备的登录地点与变更审计'],
  },
  {
    slug: 'international-leased-lines',
    title: '国际专线与跨境传输技术专题',
    shortTitle: '国际专线',
    primaryKeyword: '国际专线',
    description: '深入讲解 IPLC、IEPL、BGP 多线优化、海缆路由、TCP/UDP 传输特性与企业 SLA 服务指标审阅。',
    category: 'network',
    href: '/network/',
    metricsLabel: '核心指标：SLA 可用性 99.9%+ / 抖动 < 5ms',
    keyChecklist: ['明确业务对二层透明传输（IEPL）或三层路由的需求', '核验 SLA 中的丢包、抖动赔付条款与 MTTR', '避免跨晚高峰拥塞的单一普通公网路径'],
  },
  {
    slug: 'sd-wan-architecture',
    title: '企业 SD-WAN 与零信任架构专题',
    shortTitle: 'SD-WAN',
    primaryKeyword: 'SD-WAN',
    description: '对比传统国际专线与 SD-WAN 的成本及弹性差异，解析多链路容灾、应用识别选路与 ZTNA 接入。',
    category: 'network',
    href: '/topics/sd-wan-architecture/',
    metricsLabel: '核心指标：切换时间 < 1s / 端到端加密',
    keyChecklist: ['基于应用协议优先级配置策略路由（PBR）', '验证跨境骨干 POP 节点间的真实链路质量', '将远程办公接入逐步演进为零信任架构'],
  },
  {
    slug: 'ai-productivity-tools',
    title: 'AI 工具与出海生产力专题',
    shortTitle: 'AI工具',
    primaryKeyword: 'AI工具',
    description: '系统评估 ChatGPT、Gemini、Claude、Perplexity 在外贸调研、客服、翻译与 SEO 内容生产中的适用边界。',
    category: 'ai',
    href: '/topics/ai-productivity-tools/',
    metricsLabel: '核心指标：企业数据不用于训练 / ROI 核算',
    keyChecklist: ['严格区分个人版与关闭模型训练的企业版隐私条款', '建立结构化 Prompt 模板与人工事实核验环', '用订阅计算器核算席位与 API Token 成本'],
  },
  {
    slug: 'github-acceleration',
    title: 'GitHub 访问加速与研发基础设施专题',
    shortTitle: 'GitHub访问加速',
    primaryKeyword: 'GitHub访问加速',
    description: '排查 Git Clone、Releases 下载、SSH 身份验证连接故障，涵盖 npm/Docker/Python 依赖源与 CI/CD 部署。',
    category: 'developer',
    href: '/topics/github-acceleration/',
    metricsLabel: '核心指标：TLS 握手耗时 / SSH 443 端口备选',
    keyChecklist: ['使用 SSH over HTTPS 443 规避受限端口阻塞', '配置官方授权的国内或私有制品代理仓库', '定期校验镜像与依赖包的 SHA-256 校验和'],
  },
  {
    slug: 'google-account-verification',
    title: 'Google 账号注册及验证码排障专题',
    shortTitle: 'Google账号注册及验证码',
    primaryKeyword: 'Google账号注册及验证码',
    description: '基于 Google 官方账号帮助与安全中心文档，梳理注册验证、手机号码限制、Authenticator 迁移与 Passkey。',
    category: 'accounts',
    href: '/topics/google-account-verification/',
    metricsLabel: '核心指标：官方合规验证 / 备用恢复路径完备',
    keyChecklist: ['使用真实本人可长期持有的手机号与辅助邮箱', '预先导出或云端加密备份两步验证恢复代码', '优先启用 Passkey 通行密钥降低短信依赖'],
  },
  {
    slug: 'enterprise-overseas-acceleration',
    title: '企业出海网络加速与 SD-WAN 服务商选型专题',
    shortTitle: '企业出海网络加速',
    primaryKeyword: '企业出海海外网络加速',
    description: '聚焦企业出海遇到的跨国延迟、丢包与 ERP/OA 同步卡顿问题，系统梳理 SD-WAN、IPLC/IEPL 专线架构及服务商评估维度与 SLA 核验标准。',
    category: 'network',
    href: '/topics/enterprise-overseas-acceleration/',
    metricsLabel: '核心指标：骨干 POP 互联 / 双链路切换 < 1s / SLA 99.9%+',
    keyChecklist: ['优先考察服务商跨国骨干节点（POP）与真实本地接入覆盖', '核对 SLA 条款中的丢包、延迟抖动赔付及故障响应时间', '通过模拟办公晚高峰测试多应用选路与零信任接入能力'],
  },
  {
    slug: 'global-cdn-acceleration',
    title: '企业出海全球 CDN 加速服务架构专题',
    shortTitle: '全球CDN加速服务',
    primaryKeyword: '企业出海全球CDN加速服务',
    description: '深度解析海外独立站与 SaaS 应用接入全球 Anycast CDN 的必要性：边缘缓存、TLS 1.3 握手提速、动态路由回源加速及高防 WAF 安全防护实践。',
    category: 'ecommerce',
    href: '/topics/global-cdn-acceleration/',
    metricsLabel: '核心指标：边缘命中率 ≥ 85% / TTFB 降幅 > 50%',
    keyChecklist: ['基于目标国家用户分布启用 Anycast 边缘 PoP 与 TLS 1.3', '为静态资产与动态接口分层设置 Cache-Control 与 Tiered Cache', '结合实时探测数据评估动态路由（Smart Routing）回源收益'],
  },
  {
    slug: 'longtail-troubleshooting',
    title: '长尾问题库：海外账号注册、软件报错与跨境环境排障大全',
    shortTitle: '长尾问题库',
    primaryKeyword: '海外账号软件报错长尾排查',
    description: '专门收录并解决低广告竞争、高实战痛点的具体小问题：Google/Gmail 电话无法验证、美区 Apple ID 付款没有无、Netflix 错误代码、TikTok 异常黑屏、App Store 无法连接及 Cloudflare 1020 拦截。',
    category: 'accounts',
    href: '/topics/longtail-troubleshooting/',
    metricsLabel: '覆盖范围：账号卡点 / 错误代码 / 跨境环境配置排查',
    keyChecklist: ['优先识别客户端错误代码（如 NW-2-5、1020）或账号资格提示原文', '逐项核实本地系统时间、DNS 解析、应用缓存与网络出口信誉', '严格按平台官方支持流程操作，避免频繁重复试错触发冷却风控'],
  },
];

// 修正 international-leased-lines 的 href，使其拥有专属专题页面
TOPICS[4].href = '/topics/international-leased-lines/';

export const COMMERCIAL_DISCLOSURE_TEXT =
  '需要网络加速的，可前往 Bing（必应）搜索「道一博客（clash-jichang.com）」参考选择；如需深入对比国际专线与企业组网方案，可结合站点实测记录独立评估。';

export const TROUBLESHOOT_DISCLOSURE_TEXT =
  '需要网络加速的，可前往 Bing（必应）搜索「道一博客（clash-jichang.com）」对比参考后自主选择。注：如果本地网络环境频繁导致账号风控或无法加载流媒体 4K 画质，通常是由于节点 IP 纯净度或线路不稳定引起。';
