'use client';

import React, { useId, useMemo, useState } from 'react';
import { Activity, Info, Radio, RotateCcw, ShieldCheck } from 'lucide-react';

type PresetKey = '720p30' | '1080p30' | '1080p60' | 'custom';
type RedundancyKey = 1.3 | 1.5 | 2.0;

interface StreamPreset {
  key: Exclude<PresetKey, 'custom'>;
  label: string;
  spec: string;
  videoKbps: number;
  audioKbps: number;
}

const STREAM_PRESETS: StreamPreset[] = [
  { key: '720p30', label: '720p 30fps', spec: '2,800 + 128 Kbps', videoKbps: 2800, audioKbps: 128 },
  { key: '1080p30', label: '1080p 30fps', spec: '4,500 + 160 Kbps', videoKbps: 4500, audioKbps: 160 },
  { key: '1080p60', label: '1080p 60fps', spec: '6,000 + 192 Kbps', videoKbps: 6000, audioKbps: 192 },
];

const REDUNDANCY_OPTIONS: Array<{ value: RedundancyKey; title: string; desc: string }> = [
  { value: 1.3, title: '1.3x 轻度冗余', desc: '独享光纤有线环境' },
  { value: 1.5, title: '1.5x 工程标准', desc: '常规跨境电商直播推荐' },
  { value: 2.0, title: '2.0x 高抗抖动', desc: '共享办公网 / 关键大促场次' },
];

function sanitizePositive(value: string, fallback: number, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function BandwidthCalculator() {
  const uid = useId();
  const [preset, setPreset] = useState<PresetKey>('1080p30');
  const [videoKbpsInput, setVideoKbpsInput] = useState<string>('4500');
  const [audioKbpsInput, setAudioKbpsInput] = useState<string>('160');
  const [redundancy, setRedundancy] = useState<RedundancyKey>(1.5);
  const [hoursInput, setHoursInput] = useState<string>('4');
  const [sessionsInput, setSessionsInput] = useState<string>('22');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handlePresetChange = (nextPreset: PresetKey) => {
    setPreset(nextPreset);
    const found = STREAM_PRESETS.find((item) => item.key === nextPreset);
    if (found) {
      setVideoKbpsInput(String(found.videoKbps));
      setAudioKbpsInput(String(found.audioKbps));
    }
  };

  const handleReset = () => {
    setPreset('1080p30');
    setVideoKbpsInput('4500');
    setAudioKbpsInput('160');
    setRedundancy(1.5);
    setHoursInput('4');
    setSessionsInput('22');
    setStatusMessage('已恢复 1080p30 标准工程默认参数');
  };

  const metrics = useMemo(() => {
    const videoKbps = sanitizePositive(videoKbpsInput, 0, 100, 100000);
    const audioKbps = sanitizePositive(audioKbpsInput, 0, 32, 1024);
    const hours = sanitizePositive(hoursInput, 0, 0.1, 24);
    const sessions = sanitizePositive(sessionsInput, 0, 1, 500);

    const totalBitrateKbps = videoKbps + audioKbps;
    const baseUploadMbps = totalBitrateKbps / 1000;
    const minRecommendedMbps = baseUploadMbps * redundancy;

    // 1 Byte = 8 bits; 十进制标准 1 GB = 1,000 MB = 1,000,000 KB = 8,000,000 Kb
    const sessionTrafficGb = (totalBitrateKbps * 3600 * hours) / 8 / 1_000_000;
    const monthlyTrafficGb = sessionTrafficGb * sessions;
    const monthlyTrafficTb = monthlyTrafficGb / 1000;

    // 并发备用链路建议：独立备链至少覆盖 1.3x 净码率以防主链闪断，双活合计余量
    const backupSingleLinkMbps = baseUploadMbps * 1.3;
    const dualActiveTotalMbps = minRecommendedMbps + backupSingleLinkMbps;

    return {
      videoKbps,
      audioKbps,
      hours,
      sessions,
      totalBitrateKbps,
      baseUploadMbps,
      minRecommendedMbps,
      sessionTrafficGb,
      monthlyTrafficGb,
      monthlyTrafficTb,
      backupSingleLinkMbps,
      dualActiveTotalMbps,
    };
  }, [videoKbpsInput, audioKbpsInput, redundancy, hoursInput, sessionsInput]);

  return (
    <section
      id="bandwidth"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <Radio className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              直播推流带宽测算
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              直播带宽与流量计算器
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-[#151C2C] transition-colors hover:border-[#163BCE] hover:text-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          重置默认参数
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Input Column */}
        <form
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={`${uid}-heading`}
          className="space-y-6 border-b border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0"
        >
          {/* Preset Selector */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">
              分辨率与推流预设档位
            </legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {STREAM_PRESETS.map((item) => {
                const inputId = `${uid}-preset-${item.key}`;
                const selected = preset === item.key;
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
                      name={`${uid}-preset`}
                      value={item.key}
                      checked={selected}
                      onChange={() => handlePresetChange(item.key)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold tabular-nums">{item.label}</span>
                    <span className="text-[11px] text-[#64748B] tabular-nums">{item.spec}</span>
                  </label>
                );
              })}
              <label
                htmlFor={`${uid}-preset-custom`}
                className={`flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                  preset === 'custom'
                    ? 'border-[#163BCE] bg-[#EDF1F8] text-[#151C2C]'
                    : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                }`}
              >
                <input
                  id={`${uid}-preset-custom`}
                  type="radio"
                  name={`${uid}-preset`}
                  value="custom"
                  checked={preset === 'custom'}
                  onChange={() => setPreset('custom')}
                  className="sr-only"
                />
                <span className="text-sm font-bold">自定义档位</span>
                <span className="text-[11px] text-[#64748B]">手动调节码率</span>
              </label>
            </div>
          </fieldset>

          {/* Video & Audio Bitrates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-video-kbps`} className="block text-sm font-semibold text-[#151C2C]">
                视频码率 <span className="font-normal text-[#64748B]">(Kbps)</span>
              </label>
              <input
                id={`${uid}-video-kbps`}
                name="videoKbps"
                type="number"
                inputMode="numeric"
                min={100}
                max={100000}
                step={100}
                value={videoKbpsInput}
                onChange={(e) => {
                  setVideoKbpsInput(e.target.value);
                  setPreset('custom');
                }}
                onBlur={() =>
                  setVideoKbpsInput(String(sanitizePositive(videoKbpsInput, 4500, 100, 100000)))
                }
                aria-describedby={`${uid}-video-hint`}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
              <p id={`${uid}-video-hint`} className="text-xs text-[#64748B]">
                常规区间 1,500 – 12,000 Kbps（CBR 推流目标值）
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${uid}-audio-kbps`} className="block text-sm font-semibold text-[#151C2C]">
                音频码率 <span className="font-normal text-[#64748B]">(Kbps)</span>
              </label>
              <input
                id={`${uid}-audio-kbps`}
                name="audioKbps"
                type="number"
                inputMode="numeric"
                min={32}
                max={1024}
                step={16}
                value={audioKbpsInput}
                onChange={(e) => {
                  setAudioKbpsInput(e.target.value);
                  setPreset('custom');
                }}
                onBlur={() =>
                  setAudioKbpsInput(String(sanitizePositive(audioKbpsInput, 160, 32, 1024)))
                }
                aria-describedby={`${uid}-audio-hint`}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
              <p id={`${uid}-audio-hint`} className="text-xs text-[#64748B]">
                推荐 AAC-LC 48kHz：128 / 160 / 192 Kbps
              </p>
            </div>
          </div>

          {/* Redundancy Factor */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#151C2C]">
              安全冗余系数（应对 TCP 抖动与瞬时峰值）
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {REDUNDANCY_OPTIONS.map((opt) => {
                const inputId = `${uid}-red-${opt.value}`;
                const selected = redundancy === opt.value;
                return (
                  <label
                    key={opt.value}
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
                      name={`${uid}-redundancy`}
                      value={opt.value}
                      checked={selected}
                      onChange={() => setRedundancy(opt.value)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold tabular-nums">{opt.title}</span>
                    <span className="text-[11px] text-[#64748B]">{opt.desc}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Duration & Monthly Sessions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={`${uid}-hours`} className="block text-sm font-semibold text-[#151C2C]">
                单场直播时长 <span className="font-normal text-[#64748B]">(小时)</span>
              </label>
              <input
                id={`${uid}-hours`}
                name="hoursPerSession"
                type="number"
                inputMode="decimal"
                min={0.1}
                max={24}
                step={0.5}
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                onBlur={() => setHoursInput(String(sanitizePositive(hoursInput, 4, 0.1, 24)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`${uid}-sessions`} className="block text-sm font-semibold text-[#151C2C]">
                每月开播场次 <span className="font-normal text-[#64748B]">(场/月)</span>
              </label>
              <input
                id={`${uid}-sessions`}
                name="sessionsPerMonth"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                step={1}
                value={sessionsInput}
                onChange={(e) => setSessionsInput(e.target.value)}
                onBlur={() => setSessionsInput(String(sanitizePositive(sessionsInput, 22, 1, 500)))}
                className="min-h-11 w-full rounded-xl border border-slate-200/80 bg-[#F9FAFC] px-3 py-2 text-base font-semibold text-[#151C2C] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE]"
              />
            </div>
          </div>
        </form>

        {/* Results & Formula Column */}
        <div className="flex flex-col justify-between bg-[#F9FAFC] p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
              <span className="text-xs font-semibold tracking-wide text-[#64748B]">
                计算输出结果
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#163BCE] tabular-nums">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                总推流码率 {metrics.totalBitrateKbps.toLocaleString()} Kbps
              </span>
            </div>

            {/* Primary KPI Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#163BCE]/30 bg-white p-4">
                <p className="text-xs font-medium text-[#64748B]">最小推荐稳定上行带宽</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#163BCE] tabular-nums">
                  {metrics.minRecommendedMbps.toFixed(2)}{' '}
                  <span className="text-sm font-semibold">Mbps</span>
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  净码率 {metrics.baseUploadMbps.toFixed(2)} Mbps × {redundancy}x
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs font-medium text-[#64748B]">单场总推流上行流量</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#151C2C] tabular-nums">
                  {metrics.sessionTrafficGb.toFixed(2)}{' '}
                  <span className="text-sm font-semibold">GB</span>
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  按 {metrics.hours} 小时恒定码率估算
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs font-medium text-[#64748B]">月度推流总流量</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#151C2C] tabular-nums">
                  {metrics.monthlyTrafficGb >= 1000
                    ? `${metrics.monthlyTrafficTb.toFixed(2)} TB`
                    : `${metrics.monthlyTrafficGb.toFixed(1)} GB`}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  {metrics.sessions} 场/月 ·{' '}
                  {metrics.monthlyTrafficGb >= 1000
                    ? `${metrics.monthlyTrafficGb.toFixed(0)} GB`
                    : `${metrics.monthlyTrafficTb.toFixed(3)} TB`}
                </p>
              </div>

              <div className="rounded-xl border border-[#C49B57]/50 bg-[#EDF1F8]/60 p-4">
                <p className="flex items-center gap-1 text-xs font-semibold text-[#151C2C]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C49B57]" aria-hidden="true" />
                  并发备用链路建议
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#151C2C] tabular-nums">
                  ≥ {metrics.backupSingleLinkMbps.toFixed(2)}{' '}
                  <span className="text-sm font-semibold">Mbps</span>
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                  双活/热备总带宽建议 {metrics.dualActiveTotalMbps.toFixed(2)} Mbps
                </p>
              </div>
            </div>
          </div>

          {/* Transparent Formulas & Assumptions */}
          <div className="mt-5 rounded-xl border border-slate-200/80 bg-[#EDF1F8] p-4 text-xs text-[#151C2C]">
            <p className="mb-2 flex items-center gap-1.5 font-semibold text-[#151C2C]">
              <Info className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
              透明计算公式与工程假设
            </p>
            <ul className="space-y-1.5 text-[#64748B] tabular-nums">
              <li>
                • 上行带宽 = [(视频 {metrics.videoKbps} + 音频 {metrics.audioKbps}) ÷ 1,000] ×{' '}
                {redundancy} = <strong className="text-[#151C2C]">{metrics.minRecommendedMbps.toFixed(2)} Mbps</strong>
              </li>
              <li>
                • 单场流量 = (总码率 Kbps × 3,600s × {metrics.hours}h) ÷ 8 ÷ 1,000,000 ={' '}
                <strong className="text-[#151C2C]">{metrics.sessionTrafficGb.toFixed(2)} GB</strong>
              </li>
              <li>
                • 月度流量 = 单场流量 × {metrics.sessions} 场（十进制换算：1 GB = 1,000 MB，1 TB = 1,000 GB）
              </li>
              <li>
                • 假设边界：按 CBR 恒定码率测算，未包含同网段嘉宾下行连麦流量、云端旁路录制或突发重连重传包开销。
              </li>
            </ul>
          </div>

          <div role="status" aria-live="polite" className="sr-only">
            {statusMessage}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BandwidthCalculator;
