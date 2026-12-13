import React, { useId } from 'react';

export type TechDiagramType =
  | 'topology'
  | 'latency'
  | 'dns'
  | 'stream'
  | 'cdn'
  | 'auth'
  | 'workflow'
  | 'cost';

export interface TechDiagramProps {
  type?: string;
  title?: string;
  caption?: string;
}

const VALID_TYPES: ReadonlySet<TechDiagramType> = new Set([
  'topology',
  'latency',
  'dns',
  'stream',
  'cdn',
  'auth',
  'workflow',
  'cost',
]);

interface DiagramMeta {
  tag: string;
  defaultTitle: string;
  defaultCaption: string;
  legend: Array<{ label: string; color: string; dashed?: boolean }>;
}

const DIAGRAM_META: Record<TechDiagramType, DiagramMeta> = {
  topology: {
    tag: '网络拓扑示意',
    defaultTitle: '企业跨境混合组网与零信任访问拓扑',
    defaultCaption: '主链与冗余加密隧道并行，按业务应用协议实施策略路由（PBR）与最小权限隔离。',
    legend: [
      { label: '主业务数据路径', color: '#163BCE' },
      { label: '冗余备链 / 策略控制', color: '#C49B57', dashed: true },
      { label: '安全边界 / 节点', color: '#151C2C' },
    ],
  },
  latency: {
    tag: '时延分解模型',
    defaultTitle: '端到端跨境传输延迟（RTT）与首字节时间拆解',
    defaultCaption: '端到端响应由物理传播、序列化发送、队列抖动、握手建连与源站处理共同决定。',
    legend: [
      { label: '传输层链路阶段', color: '#163BCE' },
      { label: '协议握手与缓冲开销', color: '#C49B57' },
      { label: '测量锚点', color: '#151C2C' },
    ],
  },
  dns: {
    tag: 'DNS 解析路径',
    defaultTitle: '加密递归 DNS 与 GeoDNS 就近调度解析路径',
    defaultCaption: '通过 DoH/DoT 保护解析隐私，结合 EDNS0 客户端子网信号返回就近边缘节点。',
    legend: [
      { label: '加密查询（DoH / DoT）', color: '#163BCE' },
      { label: '权威迭代与地理调度', color: '#C49B57', dashed: true },
    ],
  },
  stream: {
    tag: '直播推流架构',
    defaultTitle: '海外社媒直播双链路推流与边缘转码架构',
    defaultCaption: '编码端锁定 CBR 与固定关键帧间隔（Keyint=2s），主备双上行接入边缘摄入节点。',
    legend: [
      { label: '主推流路径（RTMP / SRT）', color: '#163BCE' },
      { label: '热备冗余链路', color: '#C49B57', dashed: true },
    ],
  },
  cdn: {
    tag: '边缘缓存分发',
    defaultTitle: '外贸独立站分层边缘缓存与 Origin Shield 回源模型',
    defaultCaption: '静态资源与可缓存页面在边缘 POP 命中，动态请求经区域护盾合并回源以降低 TTFB。',
    legend: [
      { label: '边缘缓存命中（HIT）', color: '#163BCE' },
      { label: '条件回源（MISS / PASS）', color: '#C49B57', dashed: true },
    ],
  },
  auth: {
    tag: '身份核验流程',
    defaultTitle: '官方账号 Passkey 通行密钥与多因素身份核验流程',
    defaultCaption: '基于 FIDO2/WebAuthn 非对称公钥挑战，降低短信通道拦截风险并强化恢复路径。',
    legend: [
      { label: '公钥挑战与签名验证', color: '#163BCE' },
      { label: '备用恢复与 RBAC 审计', color: '#C49B57', dashed: true },
    ],
  },
  workflow: {
    tag: 'AI 合规工作流',
    defaultTitle: '出海团队 AI 自动化工作流与企业数据合规边界',
    defaultCaption: '在进入外部推理网关前完成字段脱敏，输出经术语核验与人工复核后写入业务系统。',
    legend: [
      { label: '受控业务数据流', color: '#163BCE' },
      { label: '合规审查与人工复核环', color: '#C49B57', dashed: true },
    ],
  },
  cost: {
    tag: '成本结构模型',
    defaultTitle: '企业出海网络与 AI 工具总拥有成本（TCO）构成模型',
    defaultCaption: '综合评估固定资源月费、弹性用量计费、高可用冗余成本及故障恢复（MTTR）隐性损耗。',
    legend: [
      { label: '可预期固定基建成本', color: '#163BCE' },
      { label: '弹性计量与风险冗余成本', color: '#C49B57' },
    ],
  },
};

function normalizeType(type?: string): TechDiagramType {
  if (type && VALID_TYPES.has(type as TechDiagramType)) {
    return type as TechDiagramType;
  }
  return 'topology';
}

function DiagramNode({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  variant = 'default',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  variant?: 'default' | 'brand' | 'ink' | 'gold';
}) {
  const fills: Record<string, string> = {
    default: '#FFFFFF',
    brand: '#EDF1F8',
    ink: '#151C2C',
    gold: '#FBF7EE',
  };
  const strokes: Record<string, string> = {
    default: '#CBD5E1',
    brand: '#163BCE',
    ink: '#151C2C',
    gold: '#C49B57',
  };
  const accentColors: Record<string, string> = {
    default: '#151C2C',
    brand: '#163BCE',
    ink: '#3B82F6',
    gold: '#C49B57',
  };
  const titleColor = variant === 'ink' ? '#F9FAFC' : '#151C2C';
  const subColor = variant === 'ink' ? '#CBD5E1' : '#64748B';

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={fills[variant]}
        stroke={strokes[variant]}
        strokeWidth={1.5}
      />
      <rect
        x={x + 14}
        y={y + 8}
        width={Math.min(36, w - 28)}
        height={3}
        rx={1.5}
        fill={accentColors[variant]}
      />
      <text
        x={x + w / 2}
        y={subtitle ? y + h / 2 - 2 : y + h / 2 + 5}
        textAnchor="middle"
        fill={titleColor}
        fontSize={13}
        fontWeight={700}
        fontFamily="var(--font-sans)"
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 16}
          textAnchor="middle"
          fill={subColor}
          fontSize={10.5}
          fontWeight={500}
          fontFamily="var(--font-mono)"
        >
          {subtitle}
        </text>
      ) : null}
    </g>
  );
}

function renderDiagramBody(kind: TechDiagramType, markerBlue: string, markerGold: string) {
  switch (kind) {
    case 'topology':
      return (
        <>
          <rect x={24} y={28} width={196} height={248} rx={12} fill="#EDF1F8" fillOpacity={0.5} stroke="#D6DFEE" strokeDasharray="4 4" />
          <text x={38} y={48} fill="#64748B" fontSize={10} fontWeight={700} fontFamily="var(--font-mono)">本地接入区</text>

          <rect x={256} y={28} width={286} height={248} rx={12} fill="#FFFFFF" fillOpacity={0.75} stroke="#D6DFEE" strokeDasharray="4 4" />
          <text x={270} y={48} fill="#64748B" fontSize={10} fontWeight={700} fontFamily="var(--font-mono)">跨境传输通道</text>

          <rect x={578} y={28} width={198} height={248} rx={12} fill="#EDF1F8" fillOpacity={0.5} stroke="#D6DFEE" strokeDasharray="4 4" />
          <text x={592} y={48} fill="#64748B" fontSize={10} fontWeight={700} fontFamily="var(--font-mono)">海外目标节点</text>

          <DiagramNode x={40} y={76} w={164} h={64} title="企业办公 / 研发终端" subtitle="权限与零信任接入" variant="default" />
          <DiagramNode x={40} y={176} w={164} h={68} title="SD-WAN 边界网关" subtitle="PBR 策略选路 / QoS" variant="ink" />

          <DiagramNode x={294} y={76} w={210} h={64} title="国际专线骨干通道" subtitle="IPLC / IEPL 主链路" variant="brand" />
          <DiagramNode x={294} y={180} w={210} h={64} title="加密 IPsec 冗余备链" subtitle="BGP 多线自动故障切换" variant="gold" />

          <DiagramNode x={594} y={76} w={166} h={64} title="海外边缘 POP 节点" subtitle="就近出口 / 静态 IP" variant="brand" />
          <DiagramNode x={594} y={180} w={166} h={64} title="ERP / SaaS / 独立站" subtitle="HTTPS TLS 1.3 源站" variant="default" />

          <line x1={122} y1={140} x2={122} y2={174} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 204 196 L 248 196 L 248 108 L 290 108" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <line x1={204} y1={212} x2={290} y2={212} stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <line x1={504} y1={108} x2={590} y2={108} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 504 212 L 548 212 L 548 122 L 590 122" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <line x1={677} y1={140} x2={677} y2={176} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
        </>
      );

    case 'latency':
      return (
        <>
          <text x={32} y={48} fill="#151C2C" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)">
            RTT = T_access + T_prop + T_queue + T_handshake + T_origin
          </text>
          <rect x={32} y={76} width={118} height={54} rx={8} fill="#EDF1F8" stroke="#163BCE" strokeWidth={1.5} />
          <text x={91} y={100} textAnchor="middle" fill="#151C2C" fontSize={12} fontWeight={700}>本地接入</text>
          <text x={91} y={118} textAnchor="middle" fill="#64748B" fontSize={10} fontFamily="var(--font-mono)">Wi-Fi / ISP 首跳</text>

          <rect x={164} y={76} width={170} height={54} rx={8} fill="#163BCE" />
          <text x={249} y={100} textAnchor="middle" fill="#F9FAFC" fontSize={12} fontWeight={700}>跨境骨干传播 T_prop</text>
          <text x={249} y={118} textAnchor="middle" fill="#DCE5FA" fontSize={10} fontFamily="var(--font-mono)">光缆物理距离 / 路由跳数</text>

          <rect x={348} y={76} width={136} height={54} rx={8} fill="#FBF7EE" stroke="#C49B57" strokeWidth={1.5} />
          <text x={416} y={100} textAnchor="middle" fill="#151C2C" fontSize={12} fontWeight={700}>队列与抖动</text>
          <text x={416} y={118} textAnchor="middle" fill="#8A6627" fontSize={10} fontFamily="var(--font-mono)">QoS / 晚高峰拥塞</text>

          <rect x={498} y={76} width={136} height={54} rx={8} fill="#FBF7EE" stroke="#C49B57" strokeWidth={1.5} />
          <text x={566} y={100} textAnchor="middle" fill="#151C2C" fontSize={12} fontWeight={700}>TCP / TLS 握手</text>
          <text x={566} y={118} textAnchor="middle" fill="#8A6627" fontSize={10} fontFamily="var(--font-mono)">1-RTT / HTTP3 0-RTT</text>

          <rect x={648} y={76} width={120} height={54} rx={8} fill="#151C2C" />
          <text x={708} y={100} textAnchor="middle" fill="#F9FAFC" fontSize={12} fontWeight={700}>源站计算</text>
          <text x={708} y={118} textAnchor="middle" fill="#CBD5E1" fontSize={10} fontFamily="var(--font-mono)">TTFB 处理耗时</text>

          <line x1={32} y1={164} x2={768} y2={164} stroke="#151C2C" strokeWidth={1.5} />
          <line x1={32} y1={154} x2={32} y2={174} stroke="#151C2C" strokeWidth={1.5} />
          <line x1={484} y1={154} x2={484} y2={174} stroke="#163BCE" strokeWidth={1.5} />
          <line x1={768} y1={154} x2={768} y2={174} stroke="#151C2C" strokeWidth={1.5} />

          <rect x={120} y={182} width={270} height={48} rx={10} fill="#FFFFFF" stroke="#D6DFEE" />
          <text x={255} y={203} textAnchor="middle" fill="#163BCE" fontSize={11.5} fontWeight={700}>网络层 RTT（Ping / MTR 观测区间）</text>
          <text x={255} y={220} textAnchor="middle" fill="#64748B" fontSize={10} fontFamily="var(--font-mono)">重点排查路由绕行、丢包重传与抖动</text>

          <rect x={496} y={182} width={272} height={48} rx={10} fill="#FFFFFF" stroke="#D6DFEE" />
          <text x={632} y={203} textAnchor="middle" fill="#151C2C" fontSize={11.5} fontWeight={700}>应用层 TTFB（首字节响应区间）</text>
          <text x={632} y={220} textAnchor="middle" fill="#64748B" fontSize={10} fontFamily="var(--font-mono)">CDN 边缘命中可消除前置跨区握手</text>

          <rect x={32} y={248} width={736} height={34} rx={8} fill="#EDF1F8" />
          <text x={400} y={269} textAnchor="middle" fill="#151C2C" fontSize={11} fontWeight={600} fontFamily="var(--font-mono)">
            工程优化原则：优先缩短跨洋物理跳数（边缘缓存 / 专线），再压缩 TLS 建连与源站渲染耗时
          </text>
        </>
      );

    case 'dns':
      return (
        <>
          <DiagramNode x={32} y={118} w={156} h={68} title="终端 Stub 解析器" subtitle="OS / 浏览器缓存" variant="ink" />
          <DiagramNode x={236} y={118} w={164} h={68} title="加密递归解析器" subtitle="DoH (443) / DoT (853)" variant="brand" />
          <DiagramNode x={450} y={48} w={150} h={60} title="Root / TLD 迭代" subtitle="DNSSEC 签名校验" variant="default" />
          <DiagramNode x={450} y={188} w={150} h={64} title="GeoDNS 权威节点" subtitle="EDNS0 ECS 地理识别" variant="gold" />
          <DiagramNode x={644} y={118} w={128} h={68} title="就近边缘节点" subtitle="TTL 缓存返回" variant="brand" />

          <line x1={188} y1={152} x2={232} y2={152} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <text x={210} y={142} textAnchor="middle" fill="#163BCE" fontSize={9.5} fontFamily="var(--font-mono)">TLS</text>

          <path d="M 400 136 L 424 136 L 424 78 L 446 78" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="4 4" markerEnd={`url(#${markerGold})`} />
          <path d="M 400 168 L 424 168 L 424 220 L 446 220" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="4 4" markerEnd={`url(#${markerGold})`} />
          <path d="M 600 220 L 622 220 L 622 152 L 640 152" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />

          <rect x={32} y={264} width={740} height={28} rx={8} fill="#EDF1F8" />
          <text x={400} y={282} textAnchor="middle" fill="#151C2C" fontSize={10.5} fontFamily="var(--font-mono)">
            排障要点：核验本地 DNS 出口是否与实际出口同区域，避免 GeoDNS 误判导致跨洲回源
          </text>
        </>
      );

    case 'stream':
      return (
        <>
          <DiagramNode x={28} y={116} w={144} h={68} title="音视频采集源" subtitle="4K/1080p 60fps" variant="default" />
          <DiagramNode x={208} y={116} w={162} h={68} title="OBS 硬件编码" subtitle="CBR / Keyint=2s" variant="ink" />
          <DiagramNode x={412} y={56} w={168} h={58} title="有线主上行链路" subtitle="RTMP / SRT 稳定推流" variant="brand" />
          <DiagramNode x={412} y={182} w={168} h={58} title="冗余备链路" subtitle="自动切换 / 丢帧保护" variant="gold" />
          <DiagramNode x={622} y={116} w={150} h={68} title="边缘摄入与转码" subtitle="ABR 多码率分发" variant="brand" />

          <line x1={172} y1={150} x2={204} y2={150} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 370 136 L 392 136 L 392 85 L 408 85" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 370 164 L 392 164 L 392 211 L 408 211" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <path d="M 580 85 L 602 85 L 602 138 L 618 138" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 580 211 L 602 211 L 602 162 L 618 162" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />

          <rect x={28} y={262} width={744} height={28} rx={8} fill="#EDF1F8" />
          <text x={400} y={280} textAnchor="middle" fill="#151C2C" fontSize={10.5} fontWeight={600} fontFamily="var(--font-mono)">
            带宽工程约束：可用上行带宽 ≥ (视频码率 + 音频码率) × 1.5 安全冗余系数
          </text>
        </>
      );

    case 'cdn':
      return (
        <>
          <DiagramNode x={28} y={116} w={140} h={68} title="全球目标访客" subtitle="HTTP/3 QUIC" variant="default" />
          <DiagramNode x={208} y={116} w={172} h={68} title="Anycast 边缘 POP" subtitle="静态 HIT / Brotli" variant="brand" />
          <DiagramNode x={422} y={54} w={156} h={58} title="边缘即时响应" subtitle="200 OK (Cache HIT)" variant="brand" />
          <DiagramNode x={422} y={182} w={156} h={58} title="Origin Shield 护盾" subtitle="区域合并回源" variant="gold" />
          <DiagramNode x={620} y={182} w={152} h={58} title="独立站源站" subtitle="SSR / Checkout API" variant="ink" />

          <line x1={168} y1={150} x2={204} y2={150} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 380 132 L 402 132 L 402 83 L 418 83" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 380 168 L 402 168 L 402 211 L 418 211" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <line x1={578} y1={211} x2={616} y2={211} stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />

          <rect x={28} y={262} width={744} height={28} rx={8} fill="#EDF1F8" />
          <text x={400} y={280} textAnchor="middle" fill="#151C2C" fontSize={10.5} fontWeight={600} fontFamily="var(--font-mono)">
            Cache-Control: public, max-age / stale-while-revalidate · 结算与购物车接口强制 Bypass
          </text>
        </>
      );

    case 'auth':
      return (
        <>
          <DiagramNode x={28} y={112} w={156} h={72} title="受控操作终端" subtitle="硬件安全密钥 / 生物识别" variant="ink" />
          <DiagramNode x={228} y={112} w={164} h={72} title="WebAuthn 验证" subtitle="FIDO2 非对称签名挑战" variant="brand" />
          <DiagramNode x={436} y={48} w={164} h={60} title="官方身份提供商" subtitle="Passkey / TOTP 校验" variant="brand" />
          <DiagramNode x={436} y={182} w={164} h={60} title="备用恢复路径" subtitle="离线备份码 / 辅助邮箱" variant="gold" />
          <DiagramNode x={638} y={112} w={134} h={72} title="最小权限会话" subtitle="RBAC 审计日志" variant="default" />

          <line x1={184} y1={148} x2={224} y2={148} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 392 132 L 414 132 L 414 78 L 432 78" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 392 164 L 414 164 L 414 212 L 432 212" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <path d="M 600 78 L 620 78 L 620 148 L 634 148" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />

          <rect x={28} y={262} width={744} height={28} rx={8} fill="#EDF1F8" />
          <text x={400} y={280} textAnchor="middle" fill="#151C2C" fontSize={10.5} fontWeight={600} fontFamily="var(--font-mono)">
            合规准则：遵循平台地区资格与实名核验政策，严禁绕过风控或共享高危静态凭据
          </text>
        </>
      );

    case 'workflow':
      return (
        <>
          <DiagramNode x={28} y={114} w={136} h={68} title="业务原始语料" subtitle="工单 / SKU / 报文" variant="default" />
          <DiagramNode x={196} y={114} w={148} h={68} title="PII 脱敏与检索" subtitle="术语库 RAG 上下文" variant="ink" />
          <DiagramNode x={376} y={114} w={164} h={68} title="企业 AI 模型网关" subtitle="Zero Data Retention" variant="brand" />
          <DiagramNode x={572} y={54} w={196} h={58} title="人工事实与合规复核" subtitle="品牌词 / 法规边界校验" variant="gold" />
          <DiagramNode x={572} y={182} w={196} h={58} title="结构化写入交付" subtitle="ERP / 客服 / CMS 系统" variant="brand" />

          <line x1={164} y1={148} x2={192} y2={148} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <line x1={344} y1={148} x2={372} y2={148} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 540 132 L 556 132 L 556 83 L 568 83" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <line x1={670} y1={112} x2={670} y2={178} stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />

          <rect x={28} y={262} width={740} height={28} rx={8} fill="#EDF1F8" />
          <text x={400} y={280} textAnchor="middle" fill="#151C2C" fontSize={10.5} fontWeight={600} fontFamily="var(--font-mono)">
            数据治理边界：个人隐私字段与商业密钥禁止透传至默认开启模型训练的个人版账号
          </text>
        </>
      );

    case 'cost':
      return (
        <>
          <DiagramNode x={32} y={52} w={218} h={62} title="固定底座订阅支出" subtitle="带宽月租 / AI 团队席位" variant="brand" />
          <DiagramNode x={32} y={134} w={218} h={62} title="弹性用量计量支出" subtitle="超额流量 / API Token 计费" variant="gold" />
          <DiagramNode x={32} y={216} w={218} h={62} title="高可用与排障隐性成本" subtitle="冗余备链 / 停机 MTTR 损耗" variant="default" />

          <DiagramNode x={324} y={118} w={184} h={84} title="TCO 综合核算引擎" subtitle="月度总成本 ÷ 有效业务量" variant="ink" />
          <DiagramNode x={576} y={76} w={192} h={68} title="单路并发 / 席位成本" subtitle="横向对比专线 vs SD-WAN" variant="brand" />
          <DiagramNode x={576} y={176} w={192} h={68} title="SLA 可用性回报率" subtitle="避免高峰中断的边际收益" variant="gold" />

          <path d="M 250 83 L 288 83 L 288 144 L 320 144" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <line x1={250} y1={165} x2={320} y2={165} stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
          <path d="M 250 247 L 288 247 L 288 184 L 320 184" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />

          <path d="M 508 144 L 542 144 L 542 110 L 572 110" fill="none" stroke="#163BCE" strokeWidth={2} markerEnd={`url(#${markerBlue})`} />
          <path d="M 508 176 L 542 176 L 542 210 L 572 210" fill="none" stroke="#C49B57" strokeWidth={1.8} strokeDasharray="5 4" markerEnd={`url(#${markerGold})`} />
        </>
      );
  }
}

export function TechDiagram({ type, title, caption }: TechDiagramProps) {
  const uid = useId().replace(/:/g, '');
  const resolvedType = normalizeType(type);
  const meta = DIAGRAM_META[resolvedType];
  const displayTitle = title?.trim() || meta.defaultTitle;
  const displayCaption = caption?.trim() || meta.defaultCaption;

  const gridId = `tech-grid-${uid}`;
  const markerBlue = `arrow-blue-${uid}`;
  const markerGold = `arrow-gold-${uid}`;

  return (
    <figure className="my-4 w-full min-w-0 overflow-hidden rounded-2xl border border-[#D6DFEE] bg-[#F9FAFC] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6DFEE] bg-[#EDF1F8]/75 px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#163BCE] shadow-2xs">
          {meta.tag}
        </span>
        <span className="text-sm font-semibold text-[#151C2C]">{displayTitle}</span>
      </div>

      <div className="bg-[#F9FAFC] p-3 sm:p-4">
        <svg
          role="img"
          aria-label={`${displayTitle}：${displayCaption}`}
          viewBox="0 0 800 310"
          className="block h-auto w-full"
        >
          <defs>
            <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.75" />
            </pattern>
            <marker
              id={markerBlue}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#163BCE" />
            </marker>
            <marker
              id={markerGold}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#C49B57" />
            </marker>
          </defs>

          <rect width="800" height="310" fill={`url(#${gridId})`} />
          {renderDiagramBody(resolvedType, markerBlue, markerGold)}
        </svg>
      </div>

      <figcaption className="flex flex-col gap-2.5 border-t border-[#D6DFEE] bg-white px-4 py-3 text-xs text-[#64748B]">
        <span className="leading-relaxed text-[#151C2C]/85">{displayCaption}</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-2">
          {meta.legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
              <span
                aria-hidden="true"
                className="inline-block h-0.5 w-4 rounded-full"
                style={{
                  backgroundColor: item.dashed ? 'transparent' : item.color,
                  borderTop: item.dashed ? `2px dashed ${item.color}` : 'none',
                }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export default TechDiagram;
