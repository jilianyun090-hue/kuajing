import fs from 'node:fs';
import path from 'node:path';

const BACKLOG_PATH = path.join(process.cwd(), 'ARTICLE-BACKLOG.md');
const SEED_PATH = path.join(process.cwd(), 'data', 'backlog-seed.json');
const KEYWORD_MAP_PATH = path.join(process.cwd(), 'data', 'keyword-map.json');

// 160篇文章的精确 slug、主关键词、专题归属与模板配置
const METADATA_BY_NUMBER = {
  // 1-20 跨境电商与独立站 (/ecommerce/)
  1: { slug: 'cross-border-network-setup', topic: 'ecommerce-acceleration', kw: '跨境电商网络环境搭建', template: 'tutorial', intent: 'how-to', diagram: 'topology', disclosure: true },
  2: { slug: 'cross-border-acceleration-principles', topic: 'ecommerce-acceleration', kw: '跨境电商网络加速原理', template: 'encyclopedia', intent: 'informational', diagram: 'latency', disclosure: true },
  3: { slug: 'independent-site-speed-optimization', topic: 'independent-site-optimization', kw: '外贸独立站访问速度优化', template: 'tutorial', intent: 'how-to', diagram: 'cdn', disclosure: false },
  4: { slug: 'multi-store-network-security', topic: 'ecommerce-acceleration', kw: '跨境电商多店铺网络安全配置', template: 'enterprise', intent: 'how-to', diagram: 'topology', disclosure: true },
  5: { slug: 'ecommerce-office-network-planning', topic: 'ecommerce-acceleration', kw: '跨境电商团队独立办公网络规划', template: 'enterprise', intent: 'how-to', diagram: 'topology', disclosure: true },
  6: { slug: 'shopify-global-speed-optimization', topic: 'independent-site-optimization', kw: 'Shopify独立站全球访问速度优化', template: 'tutorial', intent: 'how-to', diagram: 'cdn', disclosure: false },
  7: { slug: 'amazon-seller-security-checklist', topic: 'ecommerce-acceleration', kw: '亚马逊卖家办公网络安全清单', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  8: { slug: 'ecommerce-overseas-cloud-server-selection', topic: 'independent-site-optimization', kw: '跨境电商海外云服务器选型', template: 'comparison', intent: 'comparison', diagram: 'topology', disclosure: false },
  9: { slug: 'trade-email-system-network-security', topic: 'ecommerce-acceleration', kw: '外贸企业邮件系统安全配置', template: 'tutorial', intent: 'how-to', diagram: 'dns', disclosure: false },
  10: { slug: 'cross-border-remote-work-network', topic: 'ecommerce-acceleration', kw: '跨境电商远程办公网络方案', template: 'enterprise', intent: 'comparison', diagram: 'topology', disclosure: true },
  11: { slug: 'erp-connection-slow-troubleshooting', topic: 'ecommerce-acceleration', kw: '跨境电商ERP连接缓慢排查', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },
  12: { slug: 'independent-site-cdn-deployment', topic: 'independent-site-optimization', kw: '独立站CDN加速原理及部署', template: 'encyclopedia', intent: 'informational', diagram: 'cdn', disclosure: false },
  13: { slug: 'ecommerce-media-transfer-optimization', topic: 'ecommerce-acceleration', kw: '跨境电商图片视频素材传输优化', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  14: { slug: 'overseas-customer-slow-site-fix', topic: 'independent-site-optimization', kw: '外贸网站海外客户访问缓慢', template: 'diagnostic', intent: 'diagnostic', diagram: 'cdn', disclosure: false },
  15: { slug: 'ecommerce-team-account-device-management', topic: 'ecommerce-acceleration', kw: '跨境电商团队账号权限与设备管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
  16: { slug: 'overseas-warehouse-wms-network-optimization', topic: 'ecommerce-acceleration', kw: '海外仓管理系统网络连接优化', template: 'enterprise', intent: 'how-to', diagram: 'topology', disclosure: true },
  17: { slug: 'cross-border-digital-tools-directory', topic: 'ecommerce-acceleration', kw: '跨境电商常用数字化工具', template: 'comparison', intent: 'informational', diagram: 'workflow', disclosure: false },
  18: { slug: 'cross-border-office-network-cost-calculation', topic: 'ecommerce-acceleration', kw: '跨境企业办公网络成本计算', template: 'enterprise', intent: 'comparison', diagram: 'cost', disclosure: true },
  19: { slug: 'multi-region-ecommerce-network-architecture', topic: 'ecommerce-acceleration', kw: '跨境电商多地区业务网络架构', template: 'enterprise', intent: 'informational', diagram: 'topology', disclosure: true },
  20: { slug: 'trade-digital-infrastructure-roadmap', topic: 'independent-site-optimization', kw: '外贸企业数字化基础设施建设路线图', template: 'enterprise', intent: 'informational', diagram: 'workflow', disclosure: false },

  // 21-40 国际网络技术 (/network/)
  21: { slug: 'what-is-international-leased-line', topic: 'international-leased-lines', kw: '国际专线是什么', template: 'encyclopedia', intent: 'informational', diagram: 'topology', disclosure: true },
  22: { slug: 'what-is-sd-wan-enterprise', topic: 'sd-wan-architecture', kw: 'SD-WAN是什么', template: 'encyclopedia', intent: 'informational', diagram: 'topology', disclosure: true },
  23: { slug: 'leased-line-vs-sd-wan-selection', topic: 'sd-wan-architecture', kw: '国际专线与SD-WAN区别选型', template: 'comparison', intent: 'comparison', diagram: 'cost', disclosure: true },
  24: { slug: 'iplc-technical-principles-use-cases', topic: 'international-leased-lines', kw: 'IPLC国际专线技术原理', template: 'encyclopedia', intent: 'informational', diagram: 'topology', disclosure: true },
  25: { slug: 'iepl-ethernet-private-line-guide', topic: 'international-leased-lines', kw: 'IEPL国际以太网专线技术', template: 'encyclopedia', intent: 'informational', diagram: 'topology', disclosure: true },
  26: { slug: 'bgp-cross-region-routing-optimization', topic: 'international-leased-lines', kw: 'BGP网络技术跨区域连接', template: 'encyclopedia', intent: 'informational', diagram: 'latency', disclosure: true },
  27: { slug: 'why-cross-border-latency-increases', topic: 'international-leased-lines', kw: '跨境网络延迟升高原因', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },
  28: { slug: 'bandwidth-latency-jitter-packet-loss', topic: 'international-leased-lines', kw: '网络带宽延迟抖动丢包区别', template: 'encyclopedia', intent: 'informational', diagram: 'latency', disclosure: false },
  29: { slug: 'how-to-read-enterprise-network-sla', topic: 'international-leased-lines', kw: '企业跨境网络SLA服务协议', template: 'enterprise', intent: 'informational', diagram: 'cost', disclosure: true },
  30: { slug: 'overseas-office-network-disaster-recovery', topic: 'sd-wan-architecture', kw: '企业海外办公网络容灾方案', template: 'enterprise', intent: 'how-to', diagram: 'topology', disclosure: true },
  31: { slug: 'tcp-vs-udp-international-transmission', topic: 'international-leased-lines', kw: '国际网络传输TCP与UDP协议', template: 'encyclopedia', intent: 'informational', diagram: 'latency', disclosure: false },
  32: { slug: 'cross-border-peak-hour-congestion', topic: 'international-leased-lines', kw: '跨境网络晚高峰拥塞原因', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },
  33: { slug: 'enterprise-static-ip-vs-dynamic-ip', topic: 'sd-wan-architecture', kw: '企业静态IP与动态IP区别', template: 'comparison', intent: 'comparison', diagram: 'topology', disclosure: false },
  34: { slug: 'residential-ip-vs-datacenter-ip', topic: 'international-leased-lines', kw: '住宅IP与数据中心IP技术区别', template: 'comparison', intent: 'comparison', diagram: 'topology', disclosure: true },
  35: { slug: 'dns-resolution-overseas-speed-impact', topic: 'international-leased-lines', kw: 'DNS解析对海外网站访问速度影响', template: 'encyclopedia', intent: 'informational', diagram: 'dns', disclosure: false },
  36: { slug: 'submarine-cables-global-internet', topic: 'international-leased-lines', kw: '国际海底光缆连接全球互联网', template: 'encyclopedia', intent: 'informational', diagram: 'topology', disclosure: false },
  37: { slug: 'enterprise-cross-region-network-testing', topic: 'sd-wan-architecture', kw: '企业跨区域网络质量测试方法', template: 'tutorial', intent: 'how-to', diagram: 'latency', disclosure: true },
  38: { slug: 'ipv4-vs-ipv6-global-networking', topic: 'international-leased-lines', kw: 'IPv4与IPv6在全球网络中的应用', template: 'encyclopedia', intent: 'informational', diagram: 'dns', disclosure: false },
  39: { slug: 'enterprise-zero-trust-network-guide', topic: 'sd-wan-architecture', kw: '企业零信任网络架构入门', template: 'enterprise', intent: 'informational', diagram: 'auth', disclosure: false },
  40: { slug: 'cross-border-network-troubleshooting-flowchart', topic: 'sd-wan-architecture', kw: '跨境办公网络故障诊断流程', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },

  // 41-60 TikTok与海外社媒 (/social/)
  41: { slug: 'tiktok-stable-overseas-network-setup', topic: 'tiktok-live-setup', kw: 'TikTok运营海外网络环境搭建', template: 'tutorial', intent: 'how-to', diagram: 'topology', disclosure: true },
  42: { slug: 'tiktok-live-network-configuration-guide', topic: 'tiktok-live-setup', kw: 'TikTok直播网络配置指南', template: 'tutorial', intent: 'how-to', diagram: 'stream', disclosure: true },
  43: { slug: 'tiktok-live-upload-bandwidth-requirements', topic: 'tiktok-live-setup', kw: 'TikTok直播需要多少上传带宽', template: 'encyclopedia', intent: 'informational', diagram: 'stream', disclosure: false },
  44: { slug: 'tiktok-live-lag-frame-drop-troubleshooting', topic: 'tiktok-live-setup', kw: 'TikTok直播卡顿掉帧排查方法', template: 'diagnostic', intent: 'diagnostic', diagram: 'stream', disclosure: true },
  45: { slug: 'overseas-live-streaming-protocols-analysis', topic: 'tiktok-live-setup', kw: '海外直播推流协议与网络质量', template: 'encyclopedia', intent: 'informational', diagram: 'stream', disclosure: false },
  46: { slug: 'obs-overseas-live-encoding-settings', topic: 'tiktok-live-setup', kw: 'OBS海外直播编码参数配置', template: 'tutorial', intent: 'how-to', diagram: 'stream', disclosure: false },
  47: { slug: 'tiktok-shop-team-network-security', topic: 'social-media-network', kw: 'TikTok Shop团队网络安全管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: true },
  48: { slug: 'overseas-short-video-upload-optimization', topic: 'social-media-network', kw: '海外短视频素材上传速度优化', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: true },
  49: { slug: 'overseas-social-media-tools-directory', topic: 'social-media-network', kw: '海外社媒运营常用工具大全', template: 'comparison', intent: 'informational', diagram: 'workflow', disclosure: false },
  50: { slug: 'social-media-multi-account-compliance', topic: 'social-media-network', kw: '海外社媒多账号合规管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
  51: { slug: 'youtube-slow-upload-causes-solutions', topic: 'social-media-network', kw: 'YouTube视频上传缓慢原因解决', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },
  52: { slug: 'youtube-live-network-quality-testing', topic: 'tiktok-live-setup', kw: 'YouTube直播网络质量检测', template: 'tutorial', intent: 'how-to', diagram: 'stream', disclosure: false },
  53: { slug: 'instagram-content-digital-asset-management', topic: 'social-media-network', kw: 'Instagram内容运营与素材管理', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  54: { slug: 'facebook-business-page-security-checklist', topic: 'social-media-network', kw: 'Facebook企业主页安全检查清单', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  55: { slug: 'linkedin-b2b-lead-generation-guide', topic: 'social-media-network', kw: 'LinkedIn外贸获客工具与方法', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  56: { slug: 'social-team-shared-device-management', topic: 'social-media-network', kw: '海外社媒团队共享工作设备管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
  57: { slug: 'overseas-live-network-backup-design', topic: 'tiktok-live-setup', kw: '海外直播网络备用方案设计', template: 'enterprise', intent: 'how-to', diagram: 'topology', disclosure: true },
  58: { slug: 'live-stream-quality-vs-bitrate-balance', topic: 'tiktok-live-setup', kw: '海外直播画质与码率平衡', template: 'comparison', intent: 'informational', diagram: 'stream', disclosure: false },
  59: { slug: 'social-media-2fa-setup-guide', topic: 'social-media-network', kw: '海外社媒账号双重验证设置', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  60: { slug: 'overseas-content-analytics-tool-selection', topic: 'social-media-network', kw: '海外内容运营数据分析工具选型', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },

  // 61-80 AI工具与生产力 (/ai/)
  61: { slug: 'global-ai-tools-directory-comparison', topic: 'ai-productivity-tools', kw: '全球主流AI工具导航与对比', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  62: { slug: 'chatgpt-getting-started-faq', topic: 'ai-productivity-tools', kw: 'ChatGPT入门使用指南', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  63: { slug: 'gemini-office-productivity-guide', topic: 'ai-productivity-tools', kw: 'Gemini办公应用指南', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  64: { slug: 'claude-long-document-knowledge-workflow', topic: 'ai-productivity-tools', kw: 'Claude长文档处理与知识整理', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  65: { slug: 'ai-search-trade-market-research', topic: 'ai-productivity-tools', kw: 'AI搜索工具辅助外贸市场调研', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  66: { slug: 'ai-ecommerce-product-descriptions', topic: 'ai-productivity-tools', kw: '跨境电商AI撰写商品描述', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  67: { slug: 'ai-outreach-email-workflow', topic: 'ai-productivity-tools', kw: 'AI生成外贸开发信工作流程', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  68: { slug: 'ai-cross-border-customer-support', topic: 'ai-productivity-tools', kw: 'AI辅助跨境电商客服应用', template: 'enterprise', intent: 'how-to', diagram: 'workflow', disclosure: false },
  69: { slug: 'ai-multilingual-translation-selection', topic: 'ai-productivity-tools', kw: 'AI多语言翻译工具选型指南', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  70: { slug: 'ai-product-image-copyright-guide', topic: 'ai-productivity-tools', kw: 'AI商品图片生成与版权注意', template: 'encyclopedia', intent: 'informational', diagram: 'auth', disclosure: false },
  71: { slug: 'ai-video-tools-cross-border-marketing', topic: 'ai-productivity-tools', kw: 'AI视频工具跨境营销应用', template: 'comparison', intent: 'informational', diagram: 'workflow', disclosure: false },
  72: { slug: 'ai-digital-avatar-overseas-marketing', topic: 'ai-productivity-tools', kw: 'AI数字人技术海外营销场景', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  73: { slug: 'ai-tools-free-tier-vs-subscription', topic: 'ai-productivity-tools', kw: 'AI工具免费额度与订阅模式对比', template: 'comparison', intent: 'comparison', diagram: 'cost', disclosure: false },
  74: { slug: 'ai-assisted-seo-content-research', topic: 'ai-productivity-tools', kw: 'AI辅助独立站SEO内容研究', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  75: { slug: 'ai-automation-workflows-trade-efficiency', topic: 'ai-productivity-tools', kw: 'AI自动化工作流提升外贸效率', template: 'enterprise', intent: 'how-to', diagram: 'workflow', disclosure: false },
  76: { slug: 'ai-social-media-content-calendar', topic: 'ai-productivity-tools', kw: 'AI辅助海外社媒内容日历制作', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  77: { slug: 'enterprise-ai-data-privacy-guide', topic: 'ai-productivity-tools', kw: '企业使用AI工具数据隐私指南', template: 'enterprise', intent: 'informational', diagram: 'auth', disclosure: false },
  78: { slug: 'ai-overseas-customer-review-analysis', topic: 'ai-productivity-tools', kw: 'AI辅助分析海外用户评论', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  79: { slug: 'ecommerce-ai-prompt-engineering-guide', topic: 'ai-productivity-tools', kw: '跨境电商AI提示词设计指南', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  80: { slug: 'ai-tools-connection-failure-diagnostics', topic: 'ai-productivity-tools', kw: 'AI工具无法正常连接诊断方法', template: 'diagnostic', intent: 'diagnostic', diagram: 'dns', disclosure: true },

  // 81-100 海外网站与APP (/resources/)
  81: { slug: 'global-practical-websites-directory', topic: 'ai-productivity-tools', kw: '出海从业者全球实用网站导航', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  82: { slug: 'overseas-office-collaboration-apps', topic: 'ecommerce-acceleration', kw: '海外办公APP与协作工具推荐', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  83: { slug: 'us-apple-id-registration-eligibility-guide', topic: 'google-account-verification', kw: '美区Apple ID注册与地区资格', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  84: { slug: 'apple-account-region-change-requirements', topic: 'google-account-verification', kw: 'Apple账户地区变更条件注意事项', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  85: { slug: 'overseas-app-store-region-policies', topic: 'google-account-verification', kw: '海外应用商店地区政策与下载规则', template: 'encyclopedia', intent: 'informational', diagram: 'auth', disclosure: false },
  86: { slug: 'overseas-email-services-security-comparison', topic: 'ecommerce-acceleration', kw: '海外邮箱服务功能与安全性对比', template: 'comparison', intent: 'comparison', diagram: 'auth', disclosure: false },
  87: { slug: 'international-cloud-storage-sharing-guide', topic: 'ecommerce-acceleration', kw: '国际云盘与文件共享工具指南', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  88: { slug: 'overseas-design-assets-licensing-guide', topic: 'social-media-network', kw: '海外设计素材网站与授权规则', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  89: { slug: 'global-free-learning-platforms-directory', topic: 'ai-productivity-tools', kw: '全球免费学习资源网站导航', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  90: { slug: 'overseas-business-data-lookup-directory', topic: 'ecommerce-acceleration', kw: '海外商业数据查询网站大全', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  91: { slug: 'global-academic-search-open-literature', topic: 'ai-productivity-tools', kw: '全球学术搜索与开放文献资源', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  92: { slug: 'overseas-news-industry-media-guide', topic: 'social-media-network', kw: '海外新闻网站与行业资讯获取', template: 'tutorial', intent: 'informational', diagram: 'workflow', disclosure: false },
  93: { slug: 'overseas-video-conferencing-network-requirements', topic: 'sd-wan-architecture', kw: '海外在线会议工具网络要求对比', template: 'comparison', intent: 'comparison', diagram: 'latency', disclosure: true },
  94: { slug: 'international-payment-account-security-basics', topic: 'ecommerce-acceleration', kw: '国际支付工具账户安全基础', template: 'encyclopedia', intent: 'informational', diagram: 'auth', disclosure: false },
  95: { slug: 'global-maps-geodata-resources-directory', topic: 'independent-site-optimization', kw: '全球地图与地理数据资源导航', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  96: { slug: 'overseas-remote-jobs-hiring-platforms', topic: 'ecommerce-acceleration', kw: '海外招聘与远程工作网站导航', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  97: { slug: 'international-team-task-management-tools', topic: 'ecommerce-acceleration', kw: '国际团队任务管理工具选型', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  98: { slug: 'overseas-knowledge-management-note-apps', topic: 'ai-productivity-tools', kw: '海外知识管理与笔记软件介绍', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  99: { slug: 'global-open-data-public-apis-list', topic: 'github-acceleration', kw: '全球开放数据与公共API资源清单', template: 'encyclopedia', intent: 'informational', diagram: 'workflow', disclosure: false },
  100: { slug: 'overseas-digital-service-privacy-guide', topic: 'google-account-verification', kw: '海外数字服务账号注册隐私保护', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },

  // 101-120 开发者与网站技术 (/developer/)
  101: { slug: 'github-access-acceleration-troubleshooting', topic: 'github-acceleration', kw: 'GitHub访问加速与故障排查', template: 'diagnostic', intent: 'diagnostic', diagram: 'dns', disclosure: true },
  102: { slug: 'github-clone-slow-causes-fixes', topic: 'github-acceleration', kw: 'GitHub Clone下载缓慢常见原因', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: true },
  103: { slug: 'github-releases-download-failure-fix', topic: 'github-acceleration', kw: 'GitHub Releases文件下载失败', template: 'diagnostic', intent: 'diagnostic', diagram: 'cdn', disclosure: true },
  104: { slug: 'github-actions-automated-deployment-intro', topic: 'github-acceleration', kw: 'GitHub Actions自动化部署入门', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  105: { slug: 'github-ssh-connection-auth-setup', topic: 'github-acceleration', kw: 'GitHub SSH连接与身份验证配置', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  106: { slug: 'developer-overseas-vps-selection', topic: 'independent-site-optimization', kw: '开发者海外云服务器选型方法', template: 'comparison', intent: 'comparison', diagram: 'cost', disclosure: false },
  107: { slug: 'cross-border-dev-team-repo-security', topic: 'github-acceleration', kw: '跨境开发团队代码仓库安全管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
  108: { slug: 'npm-dependency-slow-download-diagnostics', topic: 'github-acceleration', kw: 'npm依赖下载缓慢排查方法', template: 'diagnostic', intent: 'diagnostic', diagram: 'cdn', disclosure: false },
  109: { slug: 'docker-image-pull-speed-optimization', topic: 'github-acceleration', kw: 'Docker镜像拉取速度优化', template: 'tutorial', intent: 'how-to', diagram: 'cdn', disclosure: true },
  110: { slug: 'python-pip-mirror-security-selection', topic: 'github-acceleration', kw: 'Python依赖安装软件源安全选择', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  111: { slug: 'overseas-website-https-tls-deployment', topic: 'independent-site-optimization', kw: '海外网站HTTPS证书部署流程', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  112: { slug: 'dns-record-types-independent-site-setup', topic: 'independent-site-optimization', kw: 'DNS记录类型及独立站配置', template: 'tutorial', intent: 'how-to', diagram: 'dns', disclosure: false },
  113: { slug: 'high-ttfb-diagnosis-optimization', topic: 'independent-site-optimization', kw: '网站TTFB过高诊断与优化', template: 'diagnostic', intent: 'diagnostic', diagram: 'latency', disclosure: false },
  114: { slug: 'how-to-test-global-site-performance', topic: 'independent-site-optimization', kw: '测试独立站全球访问性能', template: 'tutorial', intent: 'how-to', diagram: 'latency', disclosure: false },
  115: { slug: 'cloudflare-cdn-cache-rules-guide', topic: 'independent-site-optimization', kw: 'Cloudflare CDN基础配置与缓存原理', template: 'tutorial', intent: 'how-to', diagram: 'cdn', disclosure: false },
  116: { slug: 'website-image-webp-avif-optimization', topic: 'independent-site-optimization', kw: '网站图片WebP与AVIF格式优化', template: 'tutorial', intent: 'how-to', diagram: 'cdn', disclosure: false },
  117: { slug: 'ssg-vs-ssr-seo-differences', topic: 'independent-site-optimization', kw: '静态网站与服务端渲染SEO区别', template: 'comparison', intent: 'comparison', diagram: 'workflow', disclosure: false },
  118: { slug: 'bing-webmaster-tools-management-guide', topic: 'independent-site-optimization', kw: 'Bing Webmaster Tools网站管理教程', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  119: { slug: 'baidu-search-resource-indexing-guide', topic: 'independent-site-optimization', kw: '百度搜索资源平台网站收录操作', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  120: { slug: 'tech-blog-seo-geo-architecture-guide', topic: 'independent-site-optimization', kw: '出海技术博客SEO与GEO建设方法', template: 'enterprise', intent: 'how-to', diagram: 'workflow', disclosure: false },

  // 121-160 全球账号与数字安全 (/accounts/)
  121: { slug: 'google-account-sms-verification-missing', topic: 'google-account-verification', kw: '谷歌账号注册收不到短信验证码', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  122: { slug: 'google-account-recovery-email-security', topic: 'google-account-verification', kw: 'Google账号安全验证与辅助邮箱', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  123: { slug: 'google-authenticator-phone-migration', topic: 'google-account-verification', kw: '谷歌两步验证器换手机迁移', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  124: { slug: 'google-account-registration-complete-guide', topic: 'google-account-verification', kw: 'Google账号注册完整教程', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  125: { slug: 'google-phone-cannot-be-used-verification', topic: 'google-account-verification', kw: '谷歌账号提示此电话号码无法用于验证', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  126: { slug: 'google-could-not-verify-identity-fix', topic: 'google-account-verification', kw: 'Google账号登录提示无法验证身份', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  127: { slug: 'google-account-forgot-password-recovery', topic: 'google-account-verification', kw: '谷歌账号忘记密码找回', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  128: { slug: 'google-account-change-phone-number', topic: 'google-account-verification', kw: 'Google账号更换绑定手机号码', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  129: { slug: 'google-suspicious-sign-in-alert-handling', topic: 'google-account-verification', kw: '谷歌账号异常登录提醒处理', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  130: { slug: 'google-account-security-checklist', topic: 'google-account-verification', kw: 'Google账号安全设置检查清单', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  131: { slug: 'gmail-registration-basics-guide', topic: 'google-account-verification', kw: 'Gmail邮箱注册与基础使用', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  132: { slug: 'gmail-not-receiving-emails-fix', topic: 'google-account-verification', kw: 'Gmail邮箱收不到邮件原因解决', template: 'diagnostic', intent: 'diagnostic', diagram: 'dns', disclosure: false },
  133: { slug: 'gmail-auto-forwarding-filters-guide', topic: 'google-account-verification', kw: 'Gmail邮箱自动转发与邮件过滤', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  134: { slug: 'google-drive-usage-guide', topic: 'google-account-verification', kw: 'Google Drive谷歌云盘使用教程', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  135: { slug: 'google-play-cannot-download-apps-fix', topic: 'google-account-verification', kw: 'Google Play商店无法下载应用', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  136: { slug: 'google-play-country-region-rules', topic: 'google-account-verification', kw: 'Google Play账号地区设置与变更规则', template: 'encyclopedia', intent: 'informational', diagram: 'auth', disclosure: false },
  137: { slug: 'chrome-profile-sync-setup-guide', topic: 'google-account-verification', kw: 'Google Chrome账号同步设置', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  138: { slug: 'google-maps-usage-faq', topic: 'google-account-verification', kw: 'Google Maps谷歌地图使用常见问题', template: 'tutorial', intent: 'informational', diagram: 'workflow', disclosure: false },
  139: { slug: 'google-translate-practical-features', topic: 'google-account-verification', kw: 'Google Translate谷歌翻译实用功能', template: 'tutorial', intent: 'how-to', diagram: 'workflow', disclosure: false },
  140: { slug: 'google-workspace-enterprise-suite-guide', topic: 'google-account-verification', kw: 'Google Workspace企业办公套件指南', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
  141: { slug: 'youtube-account-channel-creation-guide', topic: 'social-media-network', kw: 'YouTube账号注册与频道创建', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  142: { slug: 'tiktok-account-registration-verification-rules', topic: 'tiktok-live-setup', kw: 'TikTok账号注册条件与验证问题', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  143: { slug: 'instagram-account-registration-security', topic: 'social-media-network', kw: 'Instagram账号注册与安全设置', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  144: { slug: 'facebook-identity-verification-faq', topic: 'social-media-network', kw: 'Facebook账号身份验证解答', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  145: { slug: 'x-twitter-account-registration-guide', topic: 'social-media-network', kw: 'X Twitter账号注册与使用教程', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  146: { slug: 'telegram-sms-verification-code-missing', topic: 'google-account-verification', kw: 'Telegram收不到短信验证码', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  147: { slug: 'discord-account-registration-email-verify', topic: 'social-media-network', kw: 'Discord账号注册与邮箱验证', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  148: { slug: 'whatsapp-registration-verification-fix', topic: 'social-media-network', kw: 'WhatsApp注册收不到验证码', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  149: { slug: 'microsoft-account-registration-security', topic: 'google-account-verification', kw: 'Microsoft账号注册与安全验证', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  150: { slug: 'github-account-registration-2fa-setup', topic: 'github-acceleration', kw: 'GitHub账号注册与两步验证配置', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  151: { slug: 'chatgpt-account-eligibility-faq', topic: 'ai-productivity-tools', kw: 'ChatGPT账号注册条件与常见问题', template: 'tutorial', intent: 'informational', diagram: 'auth', disclosure: false },
  152: { slug: 'chatgpt-login-auth-failure-troubleshooting', topic: 'ai-productivity-tools', kw: 'ChatGPT登录失败与身份验证排查', template: 'diagnostic', intent: 'diagnostic', diagram: 'auth', disclosure: false },
  153: { slug: 'claude-account-eligibility-login-faq', topic: 'ai-productivity-tools', kw: 'Claude账号使用条件与登录解答', template: 'tutorial', intent: 'informational', diagram: 'auth', disclosure: false },
  154: { slug: 'google-gemini-account-login-guide', topic: 'ai-productivity-tools', kw: 'Google Gemini账号登录与使用', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  155: { slug: 'perplexity-ai-registration-usage-guide', topic: 'ai-productivity-tools', kw: 'Perplexity AI账号注册与使用', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  156: { slug: 'ai-tools-email-verification-missing', topic: 'ai-productivity-tools', kw: '海外AI工具收不到邮箱验证码', template: 'diagnostic', intent: 'diagnostic', diagram: 'dns', disclosure: false },
  157: { slug: 'google-vs-microsoft-authenticator-comparison', topic: 'google-account-verification', kw: 'Google与Microsoft Authenticator区别', template: 'comparison', intent: 'comparison', diagram: 'auth', disclosure: false },
  158: { slug: 'what-is-passkey-how-to-use', topic: 'google-account-verification', kw: 'Passkey通行密钥是什么如何使用', template: 'encyclopedia', intent: 'informational', diagram: 'auth', disclosure: false },
  159: { slug: 'overseas-tool-account-backup-recovery', topic: 'google-account-verification', kw: '海外数字工具账号备份与恢复', template: 'tutorial', intent: 'how-to', diagram: 'auth', disclosure: false },
  160: { slug: 'ecommerce-staff-digital-account-security', topic: 'ecommerce-acceleration', kw: '跨境电商运营数字账号安全管理', template: 'enterprise', intent: 'how-to', diagram: 'auth', disclosure: false },
};

const SECTION_TO_CATEGORY = {
  '跨境电商与独立站': 'ecommerce',
  '国际网络技术': 'network',
  'TikTok与海外社媒': 'social',
  'AI工具与生产力': 'ai',
  '海外网站与APP': 'resources',
  '开发者与网站技术': 'developer',
  '全球账号与数字安全': 'accounts',
};

function parseBacklog() {
  const raw = fs.readFileSync(BACKLOG_PATH, 'utf8');
  const lines = raw.split('\n');
  let currentSection = '';
  const tasks = [];

  for (const line of lines) {
    const secMatch = /^##\s+(.+)$/.exec(line.trim());
    if (secMatch) {
      currentSection = secMatch[1].trim();
      continue;
    }
    const itemMatch = /^(\d+)\.\s+(.+)$/.exec(line.trim());
    if (!itemMatch) continue;

    const number = Number(itemMatch[1]);
    const title = itemMatch[2].trim();
    const category = SECTION_TO_CATEGORY[currentSection];
    const meta = METADATA_BY_NUMBER[number];

    if (!category || !meta) {
      throw new Error(`Missing metadata or category for #${number} (${title}) in section "${currentSection}"`);
    }

    const id = `art-${String(number).padStart(3, '0')}`;
    const filePath = `content/articles/${category}/${meta.slug}.mdx`;
    const url = `/${category}/${meta.slug}/`;

    tasks.push({
      id,
      number,
      title,
      section: currentSection,
      category,
      topic: meta.topic,
      slug: meta.slug,
      primaryKeyword: meta.kw,
      searchIntent: meta.intent,
      template: meta.template,
      diagramType: meta.diagram,
      commercialDisclosure: meta.disclosure,
      status: 'pending',
      filePath,
      url,
    });
  }

  return tasks;
}

const tasks = parseBacklog();
if (tasks.length !== 160) {
  throw new Error(`Expected 160 tasks, got ${tasks.length}`);
}

const slugSet = new Set();
const kwSet = new Set();
for (const t of tasks) {
  if (slugSet.has(t.slug)) throw new Error(`Duplicate slug: ${t.slug}`);
  slugSet.add(t.slug);
  if (kwSet.has(t.primaryKeyword)) throw new Error(`Duplicate primaryKeyword: ${t.primaryKeyword}`);
  kwSet.add(t.primaryKeyword);
}

fs.mkdirSync(path.dirname(SEED_PATH), { recursive: true });
fs.writeFileSync(SEED_PATH, JSON.stringify({ generatedAt: '2026-12-12T18:00:00+08:00', total: tasks.length, tasks }, null, 2));

const keywordMap = {
  version: '2.0.0',
  policy: '一意图一主URL（One Primary Intent = One Canonical URL）',
  homepage: {
    url: '/',
    primaryKeyword: '出海技术与网络优化',
    intent: 'brand-hub',
  },
  topics: [
    { url: '/topics/ecommerce-acceleration/', primaryKeyword: '跨境电商网络加速' },
    { url: '/topics/independent-site-optimization/', primaryKeyword: '外贸独立站优化' },
    { url: '/topics/tiktok-live-setup/', primaryKeyword: 'TikTok直播配置' },
    { url: '/topics/social-media-network/', primaryKeyword: '海外社媒网络' },
    { url: '/topics/international-leased-lines/', primaryKeyword: '国际专线' },
    { url: '/topics/sd-wan-architecture/', primaryKeyword: 'SD-WAN' },
    { url: '/topics/ai-productivity-tools/', primaryKeyword: 'AI工具' },
    { url: '/topics/github-acceleration/', primaryKeyword: 'GitHub访问加速' },
    { url: '/topics/google-account-verification/', primaryKeyword: 'Google账号注册及验证码' },
  ],
  articles: tasks.map((t) => ({
    id: t.id,
    number: t.number,
    title: t.title,
    url: t.url,
    category: t.category,
    topic: t.topic,
    primaryKeyword: t.primaryKeyword,
    searchIntent: t.searchIntent,
    template: t.template,
  })),
};

fs.writeFileSync(KEYWORD_MAP_PATH, JSON.stringify(keywordMap, null, 2));
console.log(`Initialized ${tasks.length} backlog tasks and keyword-map.json successfully.`);
