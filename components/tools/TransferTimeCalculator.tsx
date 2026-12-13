'use client';

import React, { useId, useMemo, useState } from 'react';
import { Clock, HardDriveDownload, Info, Wrench } from 'lucide-react';

type SizeUnit = 'MB' | 'GB' | 'TB';
type EfficiencyPresetKey = 'lan' | 'leased' | 'oceanic' | 'custom';

const EFFICIENCY_PRESETS: Array<{
  key: EfficiencyPresetKey;
  label: string;
  pct: number | null;
  desc: string;
}> = [
  { key: 'lan', label: '局域网内网', pct: 92, desc: '约 92% 有效吞吐' },
  { key: 'leased', label: '优质跨境专线', pct: 80, desc: '约 80% 有效吞吐' },
  { key: 'oceanic', label: '跨洋公网高峰', pct: 35, desc: '约 35%（受 RTT 与丢包折损）' },
  { key: 'custom', label: '自定义吞吐率', pct: null, desc: '手动设定 5%–98%' },
];

function sanitizeFloat(value: string, fallback: number, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function formatDuration(totalSeconds: number): { hours: number; minutes: number; seconds: number; text: string } {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} 小时`);
  if (minutes > 0 || hours > 0) parts.push(`${minutes} 分`);
  parts.push(`${seconds} 秒`);
  return { hours, minutes, seconds, text: parts.join(' ') };
}

export function TransferTimeCalculator() {
  const uid = useId();
  const [sizeInput, setSizeInput] = useState<string>('25');
  const [unit, setUnit] = useState<SizeUnit>('GB');
  const [bandwidthInput, setBandwidthInput] = useState<string>('100');
  const [preset, setPreset] = useState<EfficiencyPresetKey>('leased');
  const [customPctInput, setCustomPctInput] = useState<string>('80');

  const handlePresetChange = (next: EfficiencyPresetKey) => {
    setPreset(next);
    const found = EFFICIENCY_PRESETS.find((item) => item.key === next);
    if (found && found.pct !== null) {
      setCustomPctInput(String(found.pct));
    }
  };

  const metrics = useMemo(() => {
    const fileSize = sanitizeFloat(sizeInput, 0, 0.01, 100000);
    const bandwidthMbps = sanitizeFloat(bandwidthInput, 1, 0.5, 100000);
    const efficiencyPct = sanitizeFloat(customPctInput, 80, 5, 98);

    // 十进制换算标准: 1 TB = 1,000 GB, 1 GB = 1,000 MB, 1 MB = 8 Mb
    const sizeInMb =
      unit === 'MB' ? fileSize : unit === 'GB' ? fileSize * 1000 : fileSize * 1_000_000;
    const totalMegabits = sizeInMb * 8;

    const theoreticalSeconds = totalMegabits / bandwidthMbps;
    const effectiveMbps = bandwidthMbps * (efficiencyPct / 100);
    const effectiveMBps = effectiveMbps / 8;
    const actualSeconds = totalMegabits / effectiveMbps;

    const theoreticalFormatted = formatDuration(theoreticalSeconds);
    const actualFormatted = formatDuration(actualSeconds);

    // 工程建议分层
    const recommendations: string[] = [];
    if (sizeInMb >= 500 || actualSeconds >= 300) {
      recommendations.push(
        '启用分片并发上传与断点续传（如 S3/OSS Multipart Upload、rclone --transfers 或 rsync --partial），防止单连接中断导致重传归零。'
      );
    }
    if (sizeInMb >= 10_000) {
      recommendations.push(
        '素材包体积 ≥ 10 GB：建议先做分卷归档并生成 SHA-256 校验清单（sha256sum），跨区投递后逐片核验完整性。'
      );
    }
    if (efficiencyPct <= 50) {
      recommendations.push(
        '当前有效吞吐折损较大：高 RTT 跨洋链路可验证服务端是否启用 TCP BBR 拥塞控制、调优 TCP Receive Window，或改用基于 QUIC/UDP 的传输加速与就近对象存储中转。'
      );
    }
    if (recommendations.length === 0) {
      recommendations.push(
        '当前素材包耗时较短，常规 HTTPS/SFTP 单连接即可完成；建议保留基础传输校验以确保文件无截断。'
      );
    }

    return {
      fileSize,
      sizeInMb,
      totalMegabits,
      bandwidthMbps,
      efficiencyPct,
      effectiveMbps,
      effectiveMBps,
      theoreticalFormatted,
      actualFormatted,
      recommendations,
    };
  }, [sizeInput, unit, bandwidthInput, customPctInput]);

  return (
    <section
      id="transfer"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <HardDriveDownload className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              跨境文件传输测算
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              跨境文件传输时间计算器
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-slate-200/80 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#151C2C] tabular-nums">
          有效吞吐 {metrics.effectiveMBps.toFixed(2)} MB/s
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Input Form */}
        <form
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={`${uid}-heading`}
          className="space-y-5 border-b border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0"
        >
          {/* File Volume & Unit */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-7">
              <label htmlFor={`${uid}-size`} className="block text-sm font-semibold text-[#151C2C]">
                文件 / 素材包体积
              </label>
              <input
                id={`${uid}-size`}
                name="fileSize"
                type="number"
                inputMode="decimal"
                min={0.01}
                max={100000}
                step="any"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
                onBlur={() => setSizeInput(String(sanitizeFloat(sizeInput, 25, 0.01, 100000)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>

            <fieldset className="space-y-1.5 sm:col-span-5">
              <legend className="text-sm font-semibold text-[#151C2C]">体积单位</legend>
              <div className="grid grid-cols-3 gap-2">
                {(['MB', 'GB', 'TB'] as SizeUnit[]).map((u) => {
                  const inputId = `${uid}-unit-${u}`;
                  const selected = unit === u;
                  return (
                    <label
                      key={u}
                      htmlFor={inputId}
                      className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-sm font-bold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                        selected
                          ? 'border-[#163BCE] bg-[#EDF1F8] text-[#163BCE]'
                          : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`${uid}-unit`}
                        value={u}
                        checked={selected}
                        onChange={() => setUnit(u)}
                        className="sr-only"
                      />
                      {u}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Physical Bandwidth */}
          <div className="space-y-2">
            <label htmlFor={`${uid}-bw`} className="block text-sm font-semibold text-[#151C2C]">
              标称物理带宽 <span className="font-normal text-[#64748B]">(Mbps)</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id={`${uid}-bw`}
                name="bandwidthMbps"
                type="number"
                inputMode="decimal"
                min={0.5}
                max={100000}
                step="any"
                value={bandwidthInput}
                onChange={(e) => setBandwidthInput(e.target.value)}
                onBlur={() =>
                  setBandwidthInput(String(sanitizeFloat(bandwidthInput, 100, 0.5, 100000)))
                }
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE] sm:flex-1"
              />
              <div className="flex flex-wrap gap-1.5">
                {[50, 100, 300, 1000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBandwidthInput(String(val))}
                    className="min-h-11 rounded-full border border-slate-200/80 bg-[#F9FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#151C2C] tabular-nums transition-colors hover:border-[#163BCE] hover:text-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                  >
                    {val}M
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Protocol Efficiency Presets */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">
              协议效率与 TCP 拥塞 / RTT 折损预设
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EFFICIENCY_PRESETS.map((item) => {
                const inputId = `${uid}-eff-${item.key}`;
                const selected = preset === item.key;
                return (
                  <label
                    key={item.key}
                    htmlFor={inputId}
                    className={`flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border px-3 py-2.5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                      selected
                        ? 'border-[#163BCE] bg-[#EDF1F8] text-[#151C2C]'
                        : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${uid}-efficiency`}
                      value={item.key}
                      checked={selected}
                      onChange={() => handlePresetChange(item.key)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-[11px] text-[#64748B]">{item.desc}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Custom Efficiency % */}
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-pct`} className="block text-sm font-semibold text-[#151C2C]">
              有效吞吐率 <span className="font-normal text-[#64748B]">(%)</span>
            </label>
            <input
              id={`${uid}-pct`}
              name="efficiencyPct"
              type="number"
              inputMode="numeric"
              min={5}
              max={98}
              step={1}
              value={customPctInput}
              onChange={(e) => {
                setCustomPctInput(e.target.value);
                setPreset('custom');
              }}
              onBlur={() => setCustomPctInput(String(sanitizeFloat(customPctInput, 80, 5, 98)))}
              aria-describedby={`${uid}-pct-hint`}
              className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
            />
            <p id={`${uid}-pct-hint`} className="text-xs text-[#64748B]">
              包含 TCP/TLS 头部开销、RTT 往返时延窗口限制与丢包重传折损（范围 5% – 98%）
            </p>
          </div>
        </form>

        {/* Output Column */}
        <div className="flex flex-col justify-between bg-[#F9FAFC] p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="rounded-xl border border-[#163BCE]/30 bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Clock className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
                实际预估传输耗时（含 {metrics.efficiencyPct}% 折损）
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-[#163BCE] tabular-nums">
                {metrics.actualFormatted.text}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-xs text-[#64748B]">理论极限耗时 (100%)</p>
                <p className="mt-1 text-base font-bold text-[#151C2C] tabular-nums">
                  {metrics.theoreticalFormatted.text}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-xs text-[#64748B]">有效吞吐速率</p>
                <p className="mt-1 text-base font-bold text-[#151C2C] tabular-nums">
                  {metrics.effectiveMBps.toFixed(2)} MB/s
                </p>
                <p className="text-[11px] text-[#64748B] tabular-nums">
                  ({metrics.effectiveMbps.toFixed(1)} Mbps)
                </p>
              </div>
            </div>

            {/* Engineering Advice */}
            <div className="rounded-xl border border-[#C49B57]/50 bg-white p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#151C2C]">
                <Wrench className="h-3.5 w-3.5 text-[#C49B57]" aria-hidden="true" />
                断点续传 / 分片传输工程建议
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#64748B]">
                {metrics.recommendations.map((rec, idx) => (
                  <li key={idx}>• {rec}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#EDF1F8] p-3.5 text-xs text-[#64748B]">
            <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#151C2C]">
              <Info className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
              透明公式与换算基准
            </p>
            <ul className="space-y-1 tabular-nums">
              <li>
                • 总比特数 = {metrics.sizeInMb.toLocaleString()} MB × 8 ={' '}
                <strong className="text-[#151C2C]">{metrics.totalMegabits.toLocaleString()} Mb</strong>
                （1 TB = 1,000 GB = 1,000,000 MB）
              </li>
              <li>
                • 有效速率 = {metrics.bandwidthMbps} Mbps × {metrics.efficiencyPct}% ÷ 8 ={' '}
                <strong className="text-[#151C2C]">{metrics.effectiveMBps.toFixed(2)} MB/s</strong>
              </li>
              <li>• 实际耗时 = 总比特数 ÷ 有效速率(Mbps)</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TransferTimeCalculator;
