'use client';

import React, { useId, useMemo, useState } from 'react';
import { AlertTriangle, Building2, Info, RotateCcw } from 'lucide-react';

type ArchKey = 'broadband_cdn' | 'sdwan' | 'iplc_iepl';

interface ArchTemplate {
  key: ArchKey;
  label: string;
  summary: string;
  setupPerNode: number;
  bandwidthPerMbps: number;
  nodeBaseMonthly: number;
  opsMonthlyPerNode: number;
  redundancyRatePct: number;
  ztnaPerSeat: number;
  rangeNote: string;
}

const ARCH_TEMPLATES: ArchTemplate[] = [
  {
    key: 'broadband_cdn',
    label: '企业宽带 + CDN',
    summary: '本地商宽出口叠加边缘 CDN 静态加速，适合轻度独立站运营团队',
    setupPerNode: 1500,
    bandwidthPerMbps: 18,
    nodeBaseMonthly: 600,
    opsMonthlyPerNode: 350,
    redundancyRatePct: 30,
    ztnaPerSeat: 35,
    rangeNote: '行业结构性参考区间：节点初装 1,000–3,000 元，带宽参考 10–35 元/Mbps/月',
  },
  {
    key: 'sdwan',
    label: 'SD-WAN 混合组网',
    summary: '多线智能选路叠加跨境骨干 POP 调度，兼顾弹性与分支互联',
    setupPerNode: 4500,
    bandwidthPerMbps: 85,
    nodeBaseMonthly: 1200,
    opsMonthlyPerNode: 800,
    redundancyRatePct: 35,
    ztnaPerSeat: 45,
    rangeNote: '行业结构性参考区间：网关初装 3,000–8,000 元，骨干带宽参考 50–150 元/Mbps/月',
  },
  {
    key: 'iplc_iepl',
    label: 'IPLC / IEPL 国际专线',
    summary: '点对点物理/以太网二层专网通道，面向高 SLA 与大促实时直播',
    setupPerNode: 8000,
    bandwidthPerMbps: 260,
    nodeBaseMonthly: 2000,
    opsMonthlyPerNode: 1500,
    redundancyRatePct: 50,
    ztnaPerSeat: 55,
    rangeNote: '行业结构性参考区间：专线开通 5,000–15,000 元，专线带宽参考 150–450 元/Mbps/月',
  },
];

function clampNum(val: string, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function formatCny(val: number): string {
  return `¥${Math.round(val).toLocaleString('zh-CN')}`;
}

export function NetworkCostCalculator() {
  const uid = useId();
  const [arch, setArch] = useState<ArchKey>('sdwan');
  const [headcountInput, setHeadcountInput] = useState<string>('25');
  const [nodesInput, setNodesInput] = useState<string>('2');
  const [bandwidthInput, setBandwidthInput] = useState<string>('50');
  const [dualLink, setDualLink] = useState<boolean>(true);
  const [ztnaEnabled, setZtnaEnabled] = useState<boolean>(true);

  const initialTpl = ARCH_TEMPLATES[1];
  const [setupPerNodeInput, setSetupPerNodeInput] = useState<string>(String(initialTpl.setupPerNode));
  const [bwUnitPriceInput, setBwUnitPriceInput] = useState<string>(String(initialTpl.bandwidthPerMbps));
  const [nodeBaseInput, setNodeBaseInput] = useState<string>(String(initialTpl.nodeBaseMonthly));
  const [opsPerNodeInput, setOpsPerNodeInput] = useState<string>(String(initialTpl.opsMonthlyPerNode));
  const [redundancyPctInput, setRedundancyPctInput] = useState<string>(String(initialTpl.redundancyRatePct));
  const [ztnaUnitInput, setZtnaUnitInput] = useState<string>(String(initialTpl.ztnaPerSeat));
  const [statusMsg, setStatusMsg] = useState<string>('');

  const applyTemplateDefaults = (nextArch: ArchKey, announce = false) => {
    const tpl = ARCH_TEMPLATES.find((item) => item.key === nextArch) ?? ARCH_TEMPLATES[1];
    setArch(nextArch);
    setSetupPerNodeInput(String(tpl.setupPerNode));
    setBwUnitPriceInput(String(tpl.bandwidthPerMbps));
    setNodeBaseInput(String(tpl.nodeBaseMonthly));
    setOpsPerNodeInput(String(tpl.opsMonthlyPerNode));
    setRedundancyPctInput(String(tpl.redundancyRatePct));
    setZtnaUnitInput(String(tpl.ztnaPerSeat));
    if (announce) {
      setStatusMsg(`已加载 ${tpl.label} 的结构性参考单价基准`);
    }
  };

  const activeTemplate = ARCH_TEMPLATES.find((item) => item.key === arch) ?? ARCH_TEMPLATES[1];

  const calc = useMemo(() => {
    const headcount = clampNum(headcountInput, 1, 1, 10000);
    const nodes = clampNum(nodesInput, 1, 1, 500);
    const bandwidthMbps = clampNum(bandwidthInput, 10, 1, 50000);

    const setupPerNode = clampNum(setupPerNodeInput, 0, 0, 500000);
    const bwUnitPrice = clampNum(bwUnitPriceInput, 0, 0, 10000);
    const nodeBaseMonthly = clampNum(nodeBaseInput, 0, 0, 100000);
    const opsPerNode = clampNum(opsPerNodeInput, 0, 0, 100000);
    const redundancyPct = clampNum(redundancyPctInput, 0, 0, 200);
    const ztnaPerSeat = clampNum(ztnaUnitInput, 0, 0, 2000);

    // 一次性部署（主节点设备/调测；双链路容灾按每节点增加 20% 冗余网关/接入初装估算）
    const baseSetup = setupPerNode * nodes;
    const redundancySetup = dualLink ? baseSetup * 0.2 : 0;
    const oneTimeSetupTotal = baseSetup + redundancySetup;

    // 带宽与基础接入月租
    const bandwidthMonthly = bandwidthMbps * bwUnitPrice;
    const nodeAccessMonthly = nodes * nodeBaseMonthly;
    const baseLinkMonthly = bandwidthMonthly + nodeAccessMonthly;

    // 维护运维成本
    const opsMonthly = nodes * opsPerNode;

    // 冗余容灾 + 零信任接入成本
    const dualLinkMonthly = dualLink ? baseLinkMonthly * (redundancyPct / 100) : 0;
    const ztnaMonthly = ztnaEnabled ? headcount * ztnaPerSeat : 0;
    const resilienceAndSecurityMonthly = dualLinkMonthly + ztnaMonthly;

    const totalMonthly = baseLinkMonthly + opsMonthly + resilienceAndSecurityMonthly;
    const annualRecurring = totalMonthly * 12;
    const firstYearTco = oneTimeSetupTotal + annualRecurring;
    const perSeatMonthly = totalMonthly / headcount;

    return {
      headcount,
      nodes,
      bandwidthMbps,
      setupPerNode,
      bwUnitPrice,
      nodeBaseMonthly,
      opsPerNode,
      redundancyPct,
      ztnaPerSeat,
      oneTimeSetupTotal,
      bandwidthMonthly,
      nodeAccessMonthly,
      baseLinkMonthly,
      opsMonthly,
      dualLinkMonthly,
      ztnaMonthly,
      resilienceAndSecurityMonthly,
      totalMonthly,
      annualRecurring,
      firstYearTco,
      perSeatMonthly,
    };
  }, [
    headcountInput,
    nodesInput,
    bandwidthInput,
    dualLink,
    ztnaEnabled,
    setupPerNodeInput,
    bwUnitPriceInput,
    nodeBaseInput,
    opsPerNodeInput,
    redundancyPctInput,
    ztnaUnitInput,
  ]);

  return (
    <section
      id="network-cost"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              出海网络成本结构估算
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              企业出海网络成本结构估算器
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => applyTemplateDefaults(arch, true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-[#151C2C] transition-colors hover:border-[#163BCE] hover:text-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          重置当前架构参考单价
        </button>
      </div>

      {/* Prominent Disclaimer Banner */}
      <div
        role="note"
        className="flex items-start gap-2.5 border-b border-[#C49B57]/40 bg-[#C49B57]/12 px-5 py-3 text-xs font-semibold text-[#151C2C] sm:px-6"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C49B57]" aria-hidden="true" />
        <p>
          重要声明：本工具为<strong className="underline decoration-[#C49B57] underline-offset-2">结构化预算测算模板，不构成任何运营商真实报价</strong>。默认单价仅反映跨行业结构性预算区间，实际采购需以持有合规资质的电信运营商或云服务商正式商务询价为准。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Inputs & Custom Unit Rates */}
        <form
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={`${uid}-heading`}
          className="space-y-6 border-b border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0"
        >
          {/* Scale Inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-headcount`} className="block text-sm font-semibold text-[#151C2C]">
                办公人数 <span className="font-normal text-[#64748B]">(人)</span>
              </label>
              <input
                id={`${uid}-headcount`}
                name="headcount"
                type="number"
                inputMode="numeric"
                min={1}
                max={10000}
                value={headcountInput}
                onChange={(e) => setHeadcountInput(e.target.value)}
                onBlur={() => setHeadcountInput(String(clampNum(headcountInput, 25, 1, 10000)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${uid}-nodes`} className="block text-sm font-semibold text-[#151C2C]">
                分支节点数 <span className="font-normal text-[#64748B]">(个)</span>
              </label>
              <input
                id={`${uid}-nodes`}
                name="nodes"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={nodesInput}
                onChange={(e) => setNodesInput(e.target.value)}
                onBlur={() => setNodesInput(String(clampNum(nodesInput, 2, 1, 500)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${uid}-bw`} className="block text-sm font-semibold text-[#151C2C]">
                专线/骨干带宽 <span className="font-normal text-[#64748B]">(Mbps)</span>
              </label>
              <input
                id={`${uid}-bw`}
                name="bandwidth"
                type="number"
                inputMode="numeric"
                min={1}
                max={50000}
                value={bandwidthInput}
                onChange={(e) => setBandwidthInput(e.target.value)}
                onBlur={() => setBandwidthInput(String(clampNum(bandwidthInput, 50, 1, 50000)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>
          </div>

          {/* Primary Architecture */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">主接入架构选择</legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {ARCH_TEMPLATES.map((tpl) => {
                const inputId = `${uid}-arch-${tpl.key}`;
                const selected = arch === tpl.key;
                return (
                  <label
                    key={tpl.key}
                    htmlFor={inputId}
                    className={`flex min-h-14 cursor-pointer flex-col justify-between rounded-xl border p-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                      selected
                        ? 'border-[#163BCE] bg-[#EDF1F8] text-[#151C2C]'
                        : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${uid}-arch`}
                      value={tpl.key}
                      checked={selected}
                      onChange={() => applyTemplateDefaults(tpl.key, true)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{tpl.label}</span>
                    <span className="mt-1 text-[11px] leading-snug text-[#64748B]">{tpl.summary}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-[#64748B] tabular-nums">{activeTemplate.rangeNote}</p>
          </fieldset>

          {/* Resilience & ZTNA Checkboxes */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">容灾与安全增强模块</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex min-h-12 items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-3">
                <input
                  id={`${uid}-dual-link`}
                  name="dualLink"
                  type="checkbox"
                  checked={dualLink}
                  onChange={(e) => setDualLink(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                />
                <label htmlFor={`${uid}-dual-link`} className="cursor-pointer text-sm">
                  <span className="block font-semibold text-[#151C2C]">启用双链路容灾备份</span>
                  <span className="text-xs text-[#64748B]">
                    含 +20% 冗余节点初装与异构备链月租系数
                  </span>
                </label>
              </div>

              <div className="flex min-h-12 items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-3">
                <input
                  id={`${uid}-ztna`}
                  name="ztnaEnabled"
                  type="checkbox"
                  checked={ztnaEnabled}
                  onChange={(e) => setZtnaEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                />
                <label htmlFor={`${uid}-ztna`} className="cursor-pointer text-sm">
                  <span className="block font-semibold text-[#151C2C]">启用零信任接入 (ZTNA)</span>
                  <span className="text-xs text-[#64748B]">
                    按办公席位核算身份认证与隧道安全策略开销
                  </span>
                </label>
              </div>
            </div>
          </fieldset>

          {/* Editable Unit Prices */}
          <fieldset className="space-y-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-4">
            <legend className="px-1 text-xs font-bold tracking-wide text-[#163BCE]">
              自定义参考单价（CNY 人民币 · 测算可调参数）
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              <div className="space-y-1">
                <label htmlFor={`${uid}-u-setup`} className="block text-xs font-semibold text-[#151C2C]">
                  单节点初装费 (元)
                </label>
                <input
                  id={`${uid}-u-setup`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={500000}
                  value={setupPerNodeInput}
                  onChange={(e) => setSetupPerNodeInput(e.target.value)}
                  onBlur={() =>
                    setSetupPerNodeInput(
                      String(clampNum(setupPerNodeInput, activeTemplate.setupPerNode, 0, 500000))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-u-bw`} className="block text-xs font-semibold text-[#151C2C]">
                  带宽单价 (元/Mbps/月)
                </label>
                <input
                  id={`${uid}-u-bw`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={10000}
                  value={bwUnitPriceInput}
                  onChange={(e) => setBwUnitPriceInput(e.target.value)}
                  onBlur={() =>
                    setBwUnitPriceInput(
                      String(clampNum(bwUnitPriceInput, activeTemplate.bandwidthPerMbps, 0, 10000))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-u-node`} className="block text-xs font-semibold text-[#151C2C]">
                  节点基础月租 (元/节点/月)
                </label>
                <input
                  id={`${uid}-u-node`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000}
                  value={nodeBaseInput}
                  onChange={(e) => setNodeBaseInput(e.target.value)}
                  onBlur={() =>
                    setNodeBaseInput(
                      String(clampNum(nodeBaseInput, activeTemplate.nodeBaseMonthly, 0, 100000))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-u-ops`} className="block text-xs font-semibold text-[#151C2C]">
                  维护运维费 (元/节点/月)
                </label>
                <input
                  id={`${uid}-u-ops`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000}
                  value={opsPerNodeInput}
                  onChange={(e) => setOpsPerNodeInput(e.target.value)}
                  onBlur={() =>
                    setOpsPerNodeInput(
                      String(clampNum(opsPerNodeInput, activeTemplate.opsMonthlyPerNode, 0, 100000))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-u-red`} className="block text-xs font-semibold text-[#151C2C]">
                  双链冗余附加率 (%)
                </label>
                <input
                  id={`${uid}-u-red`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={200}
                  value={redundancyPctInput}
                  onChange={(e) => setRedundancyPctInput(e.target.value)}
                  onBlur={() =>
                    setRedundancyPctInput(
                      String(clampNum(redundancyPctInput, activeTemplate.redundancyRatePct, 0, 200))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-u-ztna`} className="block text-xs font-semibold text-[#151C2C]">
                  零信任单价 (元/人/月)
                </label>
                <input
                  id={`${uid}-u-ztna`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={2000}
                  value={ztnaUnitInput}
                  onChange={(e) => setZtnaUnitInput(e.target.value)}
                  onBlur={() =>
                    setZtnaUnitInput(
                      String(clampNum(ztnaUnitInput, activeTemplate.ztnaPerSeat, 0, 2000))
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
            </div>
          </fieldset>
        </form>

        {/* Right: TCO Breakdown */}
        <div className="flex flex-col justify-between bg-[#F9FAFC] p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            {/* Summary Headline Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#163BCE]/30 bg-white p-4">
                <p className="text-xs font-medium text-[#64748B]">预估月度经常性支出</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#163BCE] tabular-nums">
                  {formatCny(calc.totalMonthly)}
                  <span className="text-xs font-normal text-[#64748B]"> / 月</span>
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  折合人均 {formatCny(calc.perSeatMonthly)}/人/月
                </p>
              </div>

              <div className="rounded-xl border border-[#151C2C]/20 bg-[#151C2C] p-4 text-white">
                <p className="text-xs font-medium text-[#EDF1F8]/80">首年年度总成本 (TCO)</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#C49B57] tabular-nums">
                  {formatCny(calc.firstYearTco)}
                </p>
                <p className="mt-1 text-[11px] text-[#EDF1F8]/70 tabular-nums">
                  一次性部署 + 12 个月经常性支出
                </p>
              </div>
            </div>

            {/* 4-Part Breakdown Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <caption className="border-b border-slate-200/80 bg-[#EDF1F8] px-3.5 py-2 text-left font-bold text-[#151C2C]">
                  TCO 四维成本拆分明细（非真实商业报价）
                </caption>
                <thead>
                  <tr className="border-b border-slate-200/80 text-[#64748B]">
                    <th scope="col" className="px-3.5 py-2 font-semibold">成本项目</th>
                    <th scope="col" className="px-3.5 py-2 text-right font-semibold">月度估算</th>
                    <th scope="col" className="px-3.5 py-2 text-right font-semibold">首年合计</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 tabular-nums">
                  <tr>
                    <th scope="row" className="px-3.5 py-2.5 font-medium text-[#151C2C]">
                      一次性部署与开通
                    </th>
                    <td className="px-3.5 py-2.5 text-right text-[#64748B]">—</td>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-[#151C2C]">
                      {formatCny(calc.oneTimeSetupTotal)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-3.5 py-2.5 font-medium text-[#151C2C]">
                      带宽与节点基础月租
                    </th>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-[#151C2C]">
                      {formatCny(calc.baseLinkMonthly)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-[#64748B]">
                      {formatCny(calc.baseLinkMonthly * 12)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-3.5 py-2.5 font-medium text-[#151C2C]">
                      维护运维成本
                    </th>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-[#151C2C]">
                      {formatCny(calc.opsMonthly)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-[#64748B]">
                      {formatCny(calc.opsMonthly * 12)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-3.5 py-2.5 font-medium text-[#151C2C]">
                      双链容灾与零信任
                    </th>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-[#151C2C]">
                      {formatCny(calc.resilienceAndSecurityMonthly)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-[#64748B]">
                      {formatCny(calc.resilienceAndSecurityMonthly * 12)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#EDF1F8] p-3.5 text-xs text-[#64748B]">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#151C2C]">
              <Info className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
              透明计算公式
            </p>
            <ul className="space-y-1 tabular-nums">
              <li>
                • 一次性部署 = 节点 {calc.nodes} × {formatCny(calc.setupPerNode)}
                {dualLink ? ' × 1.2 (容灾冗余)' : ''} = {formatCny(calc.oneTimeSetupTotal)}
              </li>
              <li>
                • 基础月租 = ({calc.bandwidthMbps} Mbps × {formatCny(calc.bwUnitPrice)}) + ({calc.nodes} ×{' '}
                {formatCny(calc.nodeBaseMonthly)}) = {formatCny(calc.baseLinkMonthly)}
              </li>
              <li>
                • 容灾与零信任 = {dualLink ? `基础月租 × ${calc.redundancyPct}%` : '¥0'} +{' '}
                {ztnaEnabled ? `${calc.headcount} 人 × ${formatCny(calc.ztnaPerSeat)}` : '¥0'}
              </li>
              <li>• 首年 TCO = 一次性部署 + 12 × 月度总支出</li>
            </ul>
          </div>

          <div role="status" aria-live="polite" className="sr-only">
            {statusMsg}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NetworkCostCalculator;
