'use client';

import React, { useId, useMemo, useState } from 'react';
import { Bot, Info, ShieldAlert } from 'lucide-react';

type TierKey = 'free' | 'standard' | 'custom';

const TIER_OPTIONS: Array<{
  key: TierKey;
  label: string;
  defaultSeatUsd: number | null;
  desc: string;
}> = [
  { key: 'free', label: '免费版参考', defaultSeatUsd: 0, desc: '$0 / 席位 / 月（有配额与隐私限制）' },
  { key: 'standard', label: '标准团队版参考', defaultSeatUsd: 25, desc: '参考区间 $20–$30 / 席位 / 月（取中位 $25）' },
  { key: 'custom', label: '自定义席位单价', defaultSeatUsd: null, desc: '手动输入任意企业版席位单价' },
];

function clampNumber(val: string, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function formatUsd(val: number): string {
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function AiCostCalculator() {
  const uid = useId();
  const [opsCount, setOpsCount] = useState<string>('6');
  const [supportCount, setSupportCount] = useState<string>('5');
  const [devCount, setDevCount] = useState<string>('4');
  const [designCount, setDesignCount] = useState<string>('3');

  const [tier, setTier] = useState<TierKey>('standard');
  const [seatPriceUsdInput, setSeatPriceUsdInput] = useState<string>('25');

  const [inputMillionTokens, setInputMillionTokens] = useState<string>('45');
  const [outputMillionTokens, setOutputMillionTokens] = useState<string>('15');
  const [inputRateUsd, setInputRateUsd] = useState<string>('2.5');
  const [outputRateUsd, setOutputRateUsd] = useState<string>('10');

  const [hybridSeatSharePct, setHybridSeatSharePct] = useState<string>('35');
  const [fxRateInput, setFxRateInput] = useState<string>('7.2');

  const handleTierChange = (next: TierKey) => {
    setTier(next);
    const found = TIER_OPTIONS.find((item) => item.key === next);
    if (found && found.defaultSeatUsd !== null) {
      setSeatPriceUsdInput(String(found.defaultSeatUsd));
    }
  };

  const metrics = useMemo(() => {
    const ops = clampNumber(opsCount, 0, 0, 5000);
    const support = clampNumber(supportCount, 0, 0, 5000);
    const dev = clampNumber(devCount, 0, 0, 5000);
    const design = clampNumber(designCount, 0, 0, 5000);
    const totalSeats = Math.max(1, ops + support + dev + design);

    const seatPriceUsd = clampNumber(seatPriceUsdInput, 25, 0, 500);
    const inM = clampNumber(inputMillionTokens, 0, 0, 100000);
    const outM = clampNumber(outputMillionTokens, 0, 0, 100000);
    const inRate = clampNumber(inputRateUsd, 0, 0, 500);
    const outRate = clampNumber(outputRateUsd, 0, 0, 500);
    const hybridRatio = clampNumber(hybridSeatSharePct, 35, 0, 100);
    const fxRate = clampNumber(fxRateInput, 7.2, 1, 20);

    // 纯席位订阅模式
    const pureSeatMonthlyUsd = totalSeats * seatPriceUsd;
    const pureSeatAnnualUsd = pureSeatMonthlyUsd * 12;

    // 纯 API 按量模式（全员通过 API 门户）
    const apiInputCostUsd = inM * inRate;
    const apiOutputCostUsd = outM * outRate;
    const pureApiMonthlyUsd = apiInputCostUsd + apiOutputCostUsd;
    const pureApiAnnualUsd = pureApiMonthlyUsd * 12;

    // 混合模式：核心比例成员保留订阅席位 + 全团队/其余成员按量调用 API
    const retainedSeats = Math.ceil((totalSeats * hybridRatio) / 100);
    const hybridSeatMonthlyUsd = retainedSeats * seatPriceUsd;
    const hybridTotalMonthlyUsd = hybridSeatMonthlyUsd + pureApiMonthlyUsd;
    const hybridTotalAnnualUsd = hybridTotalMonthlyUsd * 12;

    const deltaMonthlyUsd = hybridTotalMonthlyUsd - pureSeatMonthlyUsd;
    const deltaPct =
      pureSeatMonthlyUsd > 0 ? (deltaMonthlyUsd / pureSeatMonthlyUsd) * 100 : 0;

    return {
      totalSeats,
      seatPriceUsd,
      inM,
      outM,
      inRate,
      outRate,
      hybridRatio,
      retainedSeats,
      fxRate,
      pureSeatMonthlyUsd,
      pureSeatAnnualUsd,
      apiInputCostUsd,
      apiOutputCostUsd,
      pureApiMonthlyUsd,
      pureApiAnnualUsd,
      hybridSeatMonthlyUsd,
      hybridTotalMonthlyUsd,
      hybridTotalAnnualUsd,
      deltaMonthlyUsd,
      deltaPct,
    };
  }, [
    opsCount,
    supportCount,
    devCount,
    designCount,
    seatPriceUsdInput,
    inputMillionTokens,
    outputMillionTokens,
    inputRateUsd,
    outputRateUsd,
    hybridSeatSharePct,
    fxRateInput,
  ]);

  return (
    <section
      id="ai-cost"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              AI 团队订阅与用量测算
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              AI 团队订阅与 API 成本估算器
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-slate-200/80 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#151C2C] tabular-nums">
          团队总席位 {metrics.totalSeats} 人
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Inputs */}
        <form
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={`${uid}-heading`}
          className="space-y-6 border-b border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0"
        >
          {/* Team Seats by Function */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">
              团队职能席位分布（总人数：{metrics.totalSeats} 人）
            </legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <label htmlFor={`${uid}-ops`} className="block text-xs font-semibold text-[#151C2C]">
                  运营团队
                </label>
                <input
                  id={`${uid}-ops`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000}
                  value={opsCount}
                  onChange={(e) => setOpsCount(e.target.value)}
                  onBlur={() => setOpsCount(String(clampNumber(opsCount, 0, 0, 5000)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={`${uid}-support`} className="block text-xs font-semibold text-[#151C2C]">
                  客服团队
                </label>
                <input
                  id={`${uid}-support`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000}
                  value={supportCount}
                  onChange={(e) => setSupportCount(e.target.value)}
                  onBlur={() => setSupportCount(String(clampNumber(supportCount, 0, 0, 5000)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={`${uid}-dev`} className="block text-xs font-semibold text-[#151C2C]">
                  研发团队
                </label>
                <input
                  id={`${uid}-dev`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000}
                  value={devCount}
                  onChange={(e) => setDevCount(e.target.value)}
                  onBlur={() => setDevCount(String(clampNumber(devCount, 0, 0, 5000)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor={`${uid}-design`} className="block text-xs font-semibold text-[#151C2C]">
                  设计团队
                </label>
                <input
                  id={`${uid}-design`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000}
                  value={designCount}
                  onChange={(e) => setDesignCount(e.target.value)}
                  onBlur={() => setDesignCount(String(clampNumber(designCount, 0, 0, 5000)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
            </div>
          </fieldset>

          {/* Subscription Tier */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">
              主流团队订阅层级参考
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {TIER_OPTIONS.map((item) => {
                const inputId = `${uid}-tier-${item.key}`;
                const selected = tier === item.key;
                return (
                  <label
                    key={item.key}
                    htmlFor={inputId}
                    className={`flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                      selected
                        ? 'border-[#163BCE] bg-[#EDF1F8] text-[#151C2C]'
                        : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${uid}-tier`}
                      value={item.key}
                      checked={selected}
                      onChange={() => handleTierChange(item.key)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="mt-0.5 text-[11px] text-[#64748B]">{item.desc}</span>
                  </label>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor={`${uid}-seat-price`} className="block text-xs font-semibold text-[#151C2C]">
                  席位订阅单价 (USD / 席位 / 月)
                </label>
                <input
                  id={`${uid}-seat-price`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={500}
                  step="any"
                  value={seatPriceUsdInput}
                  onChange={(e) => {
                    setSeatPriceUsdInput(e.target.value);
                    setTier('custom');
                  }}
                  onBlur={() =>
                    setSeatPriceUsdInput(String(clampNumber(seatPriceUsdInput, 25, 0, 500)))
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-fx`} className="block text-xs font-semibold text-[#151C2C]">
                  预算参考汇率 (1 USD = ? CNY)
                </label>
                <input
                  id={`${uid}-fx`}
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={20}
                  step={0.05}
                  value={fxRateInput}
                  onChange={(e) => setFxRateInput(e.target.value)}
                  onBlur={() => setFxRateInput(String(clampNumber(fxRateInput, 7.2, 1, 20)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
            </div>
          </fieldset>

          {/* API Token Usage & Rates */}
          <fieldset className="space-y-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-4">
            <legend className="px-1 text-xs font-bold tracking-wide text-[#163BCE]">
              API 月度 Token 用量与自定义模型单价
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor={`${uid}-in-m`} className="block text-xs font-semibold text-[#151C2C]">
                  月度输入 Token 总量 (百万 Tokens / M)
                </label>
                <input
                  id={`${uid}-in-m`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100000}
                  step="any"
                  value={inputMillionTokens}
                  onChange={(e) => setInputMillionTokens(e.target.value)}
                  onBlur={() =>
                    setInputMillionTokens(String(clampNumber(inputMillionTokens, 45, 0, 100000)))
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-out-m`} className="block text-xs font-semibold text-[#151C2C]">
                  月度输出 Token 总量 (百万 Tokens / M)
                </label>
                <input
                  id={`${uid}-out-m`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100000}
                  step="any"
                  value={outputMillionTokens}
                  onChange={(e) => setOutputMillionTokens(e.target.value)}
                  onBlur={() =>
                    setOutputMillionTokens(String(clampNumber(outputMillionTokens, 15, 0, 100000)))
                  }
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-in-rate`} className="block text-xs font-semibold text-[#151C2C]">
                  输入单价 (USD / 1M Tokens)
                </label>
                <input
                  id={`${uid}-in-rate`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={500}
                  step="any"
                  value={inputRateUsd}
                  onChange={(e) => setInputRateUsd(e.target.value)}
                  onBlur={() => setInputRateUsd(String(clampNumber(inputRateUsd, 2.5, 0, 500)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={`${uid}-out-rate`} className="block text-xs font-semibold text-[#151C2C]">
                  输出单价 (USD / 1M Tokens)
                </label>
                <input
                  id={`${uid}-out-rate`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={500}
                  step="any"
                  value={outputRateUsd}
                  onChange={(e) => setOutputRateUsd(e.target.value)}
                  onBlur={() => setOutputRateUsd(String(clampNumber(outputRateUsd, 10, 0, 500)))}
                  className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
                />
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label htmlFor={`${uid}-hybrid-pct`} className="block text-xs font-semibold text-[#151C2C]">
                混合模式：核心人员保留固定席位比例 (%){' '}
                <span className="font-normal text-[#64748B] tabular-nums">
                  （当前保留 {metrics.retainedSeats} 席，其余走共享 API 门户）
                </span>
              </label>
              <input
                id={`${uid}-hybrid-pct`}
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={5}
                value={hybridSeatSharePct}
                onChange={(e) => setHybridSeatSharePct(e.target.value)}
                onBlur={() =>
                  setHybridSeatSharePct(String(clampNumber(hybridSeatSharePct, 35, 0, 100)))
                }
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-[#163BCE]"
              />
            </div>
          </fieldset>
        </form>

        {/* Right Comparison Output */}
        <div className="flex flex-col justify-between bg-[#F9FAFC] p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            {/* Mode Comparison Cards */}
            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#64748B]">全员纯席位订阅方案</span>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    {metrics.totalSeats} 席
                  </span>
                </div>
                <p className="mt-1.5 text-2xl font-bold text-[#151C2C] tabular-nums">
                  {formatUsd(metrics.pureSeatMonthlyUsd)}
                  <span className="text-xs font-normal text-[#64748B]"> / 月</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  年度 {formatUsd(metrics.pureSeatAnnualUsd)}（约 ¥
                  {Math.round(metrics.pureSeatAnnualUsd * metrics.fxRate).toLocaleString('zh-CN')}）
                </p>
              </div>

              <div className="rounded-xl border border-[#163BCE]/40 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#163BCE]">核心席位 + API 混合方案</span>
                  <span className="font-mono text-xs text-[#163BCE] tabular-nums">
                    {metrics.retainedSeats} 席 + API
                  </span>
                </div>
                <p className="mt-1.5 text-2xl font-bold text-[#163BCE] tabular-nums">
                  {formatUsd(metrics.hybridTotalMonthlyUsd)}
                  <span className="text-xs font-normal text-[#64748B]"> / 月</span>
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  年度 {formatUsd(metrics.hybridTotalAnnualUsd)}（约 ¥
                  {Math.round(metrics.hybridTotalAnnualUsd * metrics.fxRate).toLocaleString('zh-CN')}）
                </p>
                <p className="mt-2 border-t border-slate-200/70 pt-2 text-xs font-semibold tabular-nums">
                  {metrics.deltaMonthlyUsd <= 0 ? (
                    <span className="text-[#163BCE]">
                      相比全员订阅月节省 {formatUsd(Math.abs(metrics.deltaMonthlyUsd))}（
                      {Math.abs(metrics.deltaPct).toFixed(1)}%）
                    </span>
                  ) : (
                    <span className="text-[#C49B57]">
                      相比全员订阅月增支 {formatUsd(metrics.deltaMonthlyUsd)}（+
                      {metrics.deltaPct.toFixed(1)}%）
                    </span>
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-[#EDF1F8]/70 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#151C2C]">纯 API 按量方案（零固定席位）</span>
                  <span className="font-bold text-[#151C2C] tabular-nums">
                    {formatUsd(metrics.pureApiMonthlyUsd)}/月
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  年度 {formatUsd(metrics.pureApiAnnualUsd)} · 输入 {formatUsd(metrics.apiInputCostUsd)} + 输出{' '}
                  {formatUsd(metrics.apiOutputCostUsd)}
                </p>
              </div>
            </div>

            {/* Privacy / Governance Tip */}
            <div className="rounded-xl border border-[#C49B57]/50 bg-white p-3.5 text-xs text-[#64748B]">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#151C2C]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#C49B57]" aria-hidden="true" />
                企业数据隐私与选型边界
              </p>
              <p>
                切勿将客户 PII、商业报价单或未公开选品数据粘贴至消费级免费版对话框；Team/Enterprise 席位与商业 API 端点通常默认不将业务载荷用于模型训练，具体以各平台最新企业条款为准。
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#EDF1F8] p-3.5 text-xs text-[#64748B]">
            <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#151C2C]">
              <Info className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
              透明计算公式
            </p>
            <ul className="space-y-1 tabular-nums">
              <li>
                • 纯席位月费 = {metrics.totalSeats} × ${metrics.seatPriceUsd} ={' '}
                {formatUsd(metrics.pureSeatMonthlyUsd)}
              </li>
              <li>
                • API 月费 = ({metrics.inM}M × ${metrics.inRate}) + ({metrics.outM}M × ${metrics.outRate}) ={' '}
                {formatUsd(metrics.pureApiMonthlyUsd)}
              </li>
              <li>
                • 混合模式月费 = ⌈{metrics.totalSeats} × {metrics.hybridRatio}%⌉ × ${metrics.seatPriceUsd} + API 月费
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AiCostCalculator;
