import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { loadArticlesFromDirs, computeContentHash } from './lib/validator.mjs';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');

// 权威技术标准与核心文档精准中文映射
const EXACT_TITLE_MAP = {
  'NIST SP 800-207 - Zero Trust Architecture': 'NIST SP 800-207 零信任架构标准',
  'NIST SP 800-63B - Digital Identity Guidelines (Authentication & Lifecycle)': 'NIST SP 800-63B 数字身份认证与生命周期指南',
  'NIST SP 800-63B - Digital Identity Guidelines (Authentication)': 'NIST SP 800-63B 数字身份认证指南',
  'NIST SP 800-63B Digital Identity Guidelines': 'NIST SP 800-63B 数字身份认证指南',
  'NIST SP 800-63B Digital Identity Guidelines - Authenticator Recovery': 'NIST SP 800-63B 验证器恢复安全指南',
  'NIST SP 800-77 Rev. 1 - Guide to IPsec VPNs': 'NIST SP 800-77 Rev.1 IPsec 虚拟专网安全指南',
  'RFC 4271 - A Border Gateway Protocol 4 (BGP-4)': 'IETF RFC 4271 边界网关协议 BGP-4 标准',
  'RFC 4760 - Multiprotocol Extensions for BGP-4': 'IETF RFC 4760 多协议 BGP-4 扩展规范',
  'RFC 5880 - Bidirectional Forwarding Detection (BFD)': 'IETF RFC 5880 双向转发检测（BFD）协议标准',
  'RFC 9293 - Transmission Control Protocol (TCP)': 'IETF RFC 9293 传输控制协议（TCP）现行标准',
  'RFC 768 - User Datagram Protocol (UDP)': 'IETF RFC 768 用户数据报协议（UDP）标准',
  'RFC 9000 - QUIC: A UDP-Based Multiplexed and Secure Transport': 'IETF RFC 9000 QUIC 多路复用安全传输协议',
  'RFC 1034 - Domain Names: Concepts and Facilities': 'IETF RFC 1034 域名系统概念与基础设施规范',
  'RFC 7871 - Client Subnet in DNS Queries (EDNS0 ECS)': 'IETF RFC 7871 DNS 客户端子网扩展（EDNS0 ECS）',
  'RFC 8484 - DNS Queries over HTTPS (DoH)': 'IETF RFC 8484 基于 HTTPS 的加密 DNS 规范（DoH）',
  'RFC 8200 - Internet Protocol, Version 6 (IPv6) Specification': 'IETF RFC 8200 IPv6 互联网协议规范',
  'RFC 8305 - Happy Eyeballs Version 2: Better Connectivity Using Concurrency': 'IETF RFC 8305 Happy Eyeballs v2 双栈并发连接规范',
  'RFC 6349 - Framework for TCP Throughput Testing': 'IETF RFC 6349 TCP 吞吐量基准测试框架',
  'RFC 2544 - Benchmarking Methodology for Network Interconnect Devices': 'IETF RFC 2544 网络互联设备基准测试方法',
  'RFC 4301 - Security Architecture for the Internet Protocol': 'IETF RFC 4301 IPsec 协议安全架构标准',
  'RFC 7296 - Internet Key Exchange Protocol Version 2 (IKEv2)': 'IETF RFC 7296 互联网密钥交换协议 IKEv2',
  'RFC 2131 - Dynamic Host Configuration Protocol': 'IETF RFC 2131 动态主机配置协议（DHCP）',
  'RFC 1918 - Address Allocation for Private Internets': 'IETF RFC 1918 私有网络 IPv4 地址分配规范',
  'RFC 8805 - A Format for Self-Published IP Geolocation Feeds': 'IETF RFC 8805 自发布 IP 地理位置数据源格式',
  'RFC 3031 - Multiprotocol Label Switching Architecture': 'IETF RFC 3031 多协议标签交换（MPLS）架构',
  'RFC 3393 - IP Packet Delay Variation Metric': 'IETF RFC 3393 IP 数据包时延抖动（PDV）度量标准',
  'RFC 3393 - IP Packet Delay Variation Metric for IP Performance Metrics': 'IETF RFC 3393 IP 性能时延抖动指标规范',
  'RFC 6238 - TOTP: Time-Based One-Time Password Algorithm': 'IETF RFC 6238 基于时间的一次性口令（TOTP）算法',
  'IETF RFC 6238 - TOTP: Time-Based One-Time Password Algorithm': 'IETF RFC 6238 基于时间的一次性口令（TOTP）算法',
  'RFC 7208 - Sender Policy Framework (SPF)': 'IETF RFC 7208 发件人策略框架（SPF）标准',
  'RFC 7489 - Domain-based Message Authentication, Reporting, and Conformance (DMARC)': 'IETF RFC 7489 域邮件认证与一致性标准（DMARC）',
  'ITU-T Y.1541 - Network performance objectives for IP-based services': 'ITU-T Y.1541 IP 网络性能指标分级标准',
  'ITU-T G.8013 / Y.1731 - Ethernet OAM Functions and Mechanisms': 'ITU-T G.8013 以太网 OAM 运维管理机制',
  'ITU-T G.8013 / Y.1731 - Operation, administration and maintenance (OAM) functions for Ethernet': 'ITU-T G.8013 以太网运行管理与维护功能规范',
  'ARIN WHOIS & Registration Data Access Protocol (RDAP)': 'ARIN WHOIS 与注册数据访问协议（RDAP）',
  'TeleGeography Global Submarine Cable Map': 'TeleGeography 全球海底光缆拓扑图',
  'Schema.org - TechArticle Specification': 'Schema.org 技术文章结构化数据规范',
  'IndexNow Protocol FAQ & Specification': 'IndexNow 协议官方规范与常见问题',
  'Bing Webmaster Guidelines': 'Bing 必应站长平台官方收录指南',
  'Bing Webmaster Tools & IndexNow Official Documentation': 'Bing 站长工具与 IndexNow 官方接入文档',
  'OBS Studio Documentation & Encoding Guidelines': 'OBS Studio 官方知识库与直播编码参数指南',
  'SRT Alliance Official Documentation': 'SRT 联盟安全可靠传输协议官方文档',
  'Haivision SRT Official GitHub & Technical Documentation': 'Haivision SRT 低延迟传输协议技术文档',
  'FFmpeg Documentation - Video Scaling and Encoding': 'FFmpeg 官方视频缩放与编码参数手册',
  'Passkeys (Passkey Authentication) - FIDO Alliance': 'FIDO 联盟通行密钥（Passkey）技术规范',
  'Passkeys Overview & WebAuthn Guide - web.dev': 'web.dev 通行密钥与 WebAuthn 身份认证指南',
  'Creative Commons - About The Licenses': '知识共享组织（Creative Commons）授权协议说明',
  'DOAJ - Directory of Open Access Journals': 'DOAJ 开放获取学术期刊目录',
  'U.S. Copyright Office - Copyright and Artificial Intelligence': '美国版权局人工智能作品版权指南',
};

const PUBLISHER_PREFIX_CN = [
  ['Google Account Help', 'Google 账号帮助'],
  ['Google Play Help', 'Google Play 帮助'],
  ['Google Workspace Admin Help', 'Google Workspace 管理指南'],
  ['Google Search Central', 'Google 搜索中心'],
  ['Google Chrome Help', 'Chrome 浏览器帮助'],
  ['Google Drive Help Center', 'Google Drive 帮助中心'],
  ['Google Drive Help', 'Google Drive 帮助'],
  ['Google Maps Help', 'Google Maps 帮助'],
  ['Google Maps Platform', 'Google Maps 平台文档'],
  ['Google Translate Help', 'Google 翻译帮助'],
  ['Google Safety Center', 'Google 安全中心'],
  ['Google Payments Help', 'Google 付款资料帮助'],
  ['Google Gemini Help', 'Google Gemini 帮助'],
  ['Gmail Help', 'Gmail 官方帮助'],
  ['YouTube Help', 'YouTube 官方帮助'],
  ['Apple Support', 'Apple 官方支持'],
  ['GitHub Docs', 'GitHub 官方文档'],
  ['GitHub Blog', 'GitHub 官方博客'],
  ['GitHub CLI Manual', 'GitHub CLI 官方手册'],
  ['Cloudflare Docs', 'Cloudflare 官方文档'],
  ['Cloudflare Learning Center', 'Cloudflare 技术学习中心'],
  ['OpenAI Help Center', 'OpenAI 官方帮助中心'],
  ['Anthropic Support', 'Anthropic 官方支持'],
  ['Perplexity Help Center', 'Perplexity 官方帮助中心'],
  ['TikTok Help Center', 'TikTok 官方帮助中心'],
  ['TikTok Business Help Center', 'TikTok 商业中心帮助'],
  ['Instagram Help Center', 'Instagram 官方帮助中心'],
  ['Meta Business Help Center', 'Meta 商业管理帮助中心'],
  ['Facebook Help Center', 'Facebook 官方帮助中心'],
  ['X Help Center', 'X 平台官方帮助中心'],
  ['Discord Support', 'Discord 官方支持'],
  ['WhatsApp Help Center', 'WhatsApp 官方帮助中心'],
  ['Telegram FAQ', 'Telegram 官方常见问题'],
  ['Microsoft Support', 'Microsoft 官方支持'],
  ['Microsoft Learn', 'Microsoft Learn 官方文档'],
  ['Docker Docs', 'Docker 官方文档'],
  ['npm Docs', 'npm 官方文档'],
  ['web.dev', 'Google web.dev 官方指南'],
  ['MDN Web Docs', 'MDN Web 官方文档'],
  ['Shopify', 'Shopify 官方文档'],
  ['LinkedIn Help', 'LinkedIn 官方帮助'],
  ['Zoom Support', 'Zoom 官方支持'],
  ['Slack Help Center', 'Slack 官方帮助中心'],
  ['Notion Help Center', 'Notion 官方帮助中心'],
  ['Stripe', 'Stripe 官方安全文档'],
  ['PayPal Help Center', 'PayPal 官方帮助中心'],
  ['DeepL', 'DeepL 官方技术与安全文档'],
  ['MEF Technical Specifications', 'MEF 城域以太网与 SD-WAN 技术规范'],
  ['AWS', 'AWS 官方架构与传输文档'],
  ['Dropbox Help Center', 'Dropbox 官方帮助中心'],
  ['Let\'s Encrypt Documentation', 'Let\'s Encrypt 证书官方文档'],
];

function buildChineseTitle(src) {
  const raw = (src.title || '').trim();
  if (!raw) return raw;
  if (/[\u4e00-\u9fa5]/.test(raw)) return raw;
  if (EXACT_TITLE_MAP[raw]) return EXACT_TITLE_MAP[raw];

  // 寻找匹配的中文机构名
  let orgCn = '';
  for (const [enPrefix, cnName] of PUBLISHER_PREFIX_CN) {
    if (raw.includes(enPrefix) || (src.publisher || '').includes(enPrefix)) {
      orgCn = cnName;
      break;
    }
  }
  if (!orgCn && src.publisher) {
    orgCn = src.publisher;
  }

  // 如果存在中文 summary，则提取其前一句核心中文内容作为清晰标题
  if (src.summary && /[\u4e00-\u9fa5]/.test(src.summary)) {
    let clause = src.summary
      .split(/[。；]/)[0]
      .replace(/^(本文|该|此|官方|系统)?(说明|介绍|阐述|规范|包含|涵盖|解释|提供|列明|定义|详述)了?/g, '')
      .trim();
    if (clause.length > 28) {
      const sub = clause.split(/[，,：:]/)[0].trim();
      clause = sub.length >= 8 ? sub : `${clause.slice(0, 26)}…`;
    }
    if (orgCn) {
      return `${orgCn}：${clause}`;
    }
    return clause;
  }

  return orgCn ? `${orgCn} 官方技术参考文档` : '官方技术标准与参考文档';
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const articles = loadArticlesFromDirs([ARTICLES_DIR]);
let modifiedFiles = 0;
let replacedTitles = 0;

for (const art of articles) {
  let raw = fs.readFileSync(art.filePath, 'utf8');
  const parsed = matter(raw);
  const sources = parsed.data?.sources;
  if (!Array.isArray(sources) || sources.length === 0) continue;

  let fileChanged = false;
  for (const src of sources) {
    if (!src?.title || /[\u4e00-\u9fa5]/.test(src.title)) continue;
    const oldTitle = src.title.trim();
    const newTitle = buildChineseTitle(src);
    if (!newTitle || newTitle === oldTitle) continue;

    // 在原始文本中替换（兼容双引号与单引号属性/YAML）
    const doubleQuoted = `"${oldTitle}"`;
    const singleQuoted = `'${oldTitle}'`;
    const newDouble = `"${newTitle.replace(/"/g, '\\"')}"`;
    const newSingle = `'${newTitle.replace(/'/g, "\\'")}'`;

    if (raw.includes(doubleQuoted)) {
      raw = raw.split(doubleQuoted).join(newDouble);
      fileChanged = true;
      replacedTitles += 1;
    }
    if (raw.includes(singleQuoted)) {
      raw = raw.split(singleQuoted).join(newSingle);
      fileChanged = true;
      replacedTitles += 1;
    }
    // 兼容无引号 YAML 值: title: ...
    const yamlPlainRe = new RegExp(`^(\\s*title:\\s*)${escapeRegExp(oldTitle)}\\s*$`, 'gm');
    if (yamlPlainRe.test(raw)) {
      raw = raw.replace(yamlPlainRe, `$1"${newTitle.replace(/"/g, '\\"')}"`);
      fileChanged = true;
      replacedTitles += 1;
    }
  }

  if (fileChanged) {
    const reparsed = matter(raw);
    const actualHash = computeContentHash(reparsed.content);
    raw = raw.replace(/^contentHash:\s*["']?[^"'\r\n]+["']?/m, `contentHash: "${actualHash}"`);
    fs.writeFileSync(art.filePath, raw, 'utf8');
    modifiedFiles += 1;
  }
}

console.log(`Localized ${replacedTitles} source title occurrences across ${modifiedFiles} MDX files.`);
