'use client';

import React, { useId, useMemo, useState } from 'react';
import { Check, Copy, Info, Sliders } from 'lucide-react';

type PlatformKey = 'tiktok' | 'youtube' | 'twitch' | 'generic';
type AspectKey = '9:16' | '16:9';
type ResFpsKey = '1080p60' | '1080p30' | '720p60' | '720p30';
type MotionKey = 'static' | 'medium' | 'high';
type EncoderKey = 'nvenc_h264' | 'x264' | 'hevc';

const PLATFORMS: Array<{
  key: PlatformKey;
  label: string;
  maxRecommendedKbps: number;
  audioKbps: number;
  hevcNote: string;
}> = [
  {
    key: 'tiktok',
    label: 'TikTok LIVE',
    maxRecommendedKbps: 8000,
    audioKbps: 160,
    hevcNote: 'TikTok LIVE 常规 RTMP 推流优先推荐 H.264 High，兼容性最稳定。',
  },
  {
    key: 'youtube',
    label: 'YouTube Live',
    maxRecommendedKbps: 12000,
    audioKbps: 192,
    hevcNote: 'YouTube Live 支持 H.264 RTMP 及 HLS/RTMPS HEVC 推流。',
  },
  {
    key: 'twitch',
    label: 'Twitch',
    maxRecommendedKbps: 6000,
    audioKbps: 160,
    hevcNote: 'Twitch 常规摄取上限参考约 6,000 Kbps (H.264)；HEVC 需特定测试通道支持。',
  },
  {
    key: 'generic',
    label: '通用 RTMP / SRT',
    maxRecommendedKbps: 15000,
    audioKbps: 192,
    hevcNote: '私有媒体服务器或 SRT 协议原生支持 H.264 与 HEVC (H.265)。',
  },
];

const RES_FPS_OPTIONS: Array<{
  key: ResFpsKey;
  label: string;
  fps: number;
  baseKbps: number;
  landscape: string;
  portrait: string;
}> = [
  { key: '1080p60', label: '1080p 60fps', fps: 60, baseKbps: 6000, landscape: '1920x1080', portrait: '1080x1920' },
  { key: '1080p30', label: '1080p 30fps', fps: 30, baseKbps: 4200, landscape: '1920x1080', portrait: '1080x1920' },
  { key: '720p60', label: '720p 60fps', fps: 60, baseKbps: 4000, landscape: '1280x720', portrait: '720x1280' },
  { key: '720p30', label: '720p 30fps', fps: 30, baseKbps: 2600, landscape: '1280x720', portrait: '720x1280' },
];

const MOTION_OPTIONS: Array<{ key: MotionKey; label: string; factor: number; desc: string }> = [
  { key: 'static', label: '静态口播带货', factor: 0.85, desc: '固定机位主播讲解/桌面展示' },
  { key: 'medium', label: '中等走播', factor: 1.0, desc: '门店巡播/试穿/常规交互' },
  { key: 'high', label: '高动态游戏户外', factor: 1.25, desc: '快速切镜/户外走动/高帧游戏' },
];

const ENCODER_OPTIONS: Array<{
  key: EncoderKey;
  label: string;
  factor: number;
  profile: string;
  obsEncoderId: string;
}> = [
  { key: 'nvenc_h264', label: 'H.264 NVENC', factor: 1.0, profile: 'high', obsEncoderId: 'jim_nvenc' },
  { key: 'x264', label: 'x264 (CPU)', factor: 0.92, profile: 'high', obsEncoderId: 'obs_x264' },
  { key: 'hevc', label: 'HEVC (H.265)', factor: 0.72, profile: 'main', obsEncoderId: 'jim_hevc_nvenc' },
];

function roundTo50(n: number): number {
  return Math.round(n / 50) * 50;
}

export function BitrateCalculator() {
  const uid = useId();
  const [platform, setPlatform] = useState<PlatformKey>('tiktok');
  const [aspect, setAspect] = useState<AspectKey>('9:16');
  const [resFps, setResFps] = useState<ResFpsKey>('1080p30');
  const [motion, setMotion] = useState<MotionKey>('static');
  const [encoder, setEncoder] = useState<EncoderKey>('nvenc_h264');
  const [copiedType, setCopiedType] = useState<'json' | 'text' | null>(null);

  const result = useMemo(() => {
    const plat = PLATFORMS.find((p) => p.key === platform) ?? PLATFORMS[0];
    const res = RES_FPS_OPTIONS.find((r) => r.key === resFps) ?? RES_FPS_OPTIONS[1];
    const mot = MOTION_OPTIONS.find((m) => m.key === motion) ?? MOTION_OPTIONS[0];
    const enc = ENCODER_OPTIONS.find((e) => e.key === encoder) ?? ENCODER_OPTIONS[0];

    const resolutionPx = aspect === '9:16' ? res.portrait : res.landscape;
    const rawTarget = res.baseKbps * mot.factor * enc.factor;
    const cappedTarget = Math.min(plat.maxRecommendedKbps, Math.max(1200, roundTo50(rawTarget)));
    const minKbps = Math.max(1000, roundTo50(cappedTarget * 0.88));
    const maxKbps = Math.min(plat.maxRecommendedKbps, roundTo50(cappedTarget * 1.12));

    const obsJson = JSON.stringify(
      {
        platform: plat.label,
        canvas_aspect: aspect,
        output_resolution: resolutionPx,
        fps: res.fps,
        video: {
          encoder: enc.obsEncoderId,
          encoder_label: enc.label,
          rate_control: 'CBR',
          bitrate_kbps: cappedTarget,
          recommended_range_kbps: [minKbps, maxKbps],
          keyframe_interval_sec: 2,
          profile: enc.profile === 'high' ? 'High' : 'Main',
          preset: encoder === 'x264' ? 'veryfast / medium' : 'P5 (Quality)',
        },
        audio: {
          codec: 'AAC-LC',
          sample_rate_hz: 48000,
          bitrate_kbps: plat.audioKbps,
          channels: 'Stereo',
        },
      },
      null,
      2
    );

    const obsText = [
      `[GlobalOps OBS 推流参数建议]`,
      `平台目标: ${plat.label} (${aspect} · ${resolutionPx} @ ${res.fps}fps)`,
      `编码器: ${enc.label}`,
      `速率控制 (Rate Control): CBR`,
      `推荐目标视频码率: ${cappedTarget} Kbps (适用区间 ${minKbps} - ${maxKbps} Kbps)`,
      `关键帧间隔 (Keyframe Interval): 2 s`,
      `配置档 (Profile): ${enc.profile === 'high' ? 'High' : 'Main'}`,
      `音频编码: AAC-LC 48kHz Stereo · ${plat.audioKbps} Kbps`,
    ].join('\n');

    return {
      plat,
      res,
      mot,
      enc,
      resolutionPx,
      rawTarget: Math.round(rawTarget),
      cappedTarget,
      minKbps,
      maxKbps,
      obsJson,
      obsText,
    };
  }, [platform, aspect, resFps, motion, encoder]);

  const handleCopy = async (mode: 'json' | 'text') => {
    const payload = mode === 'json' ? result.obsJson : result.obsText;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedType(mode);
      window.setTimeout(() => setCopiedType(null), 2400);
    } catch {
      setCopiedType(null);
    }
  };

  return (
    <section
      id="bitrate"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <Sliders className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              直播编码码率推荐
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              直播编码码率推荐计算器
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-slate-200/80 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#151C2C] tabular-nums">
          {result.resolutionPx} · {result.res.fps}fps
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Form Controls */}
        <form
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={`${uid}-heading`}
          className="space-y-5 border-b border-slate-200/80 bg-white p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0"
        >
          {/* Platform */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#151C2C]">推流目标平台</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {PLATFORMS.map((item) => {
                const inputId = `${uid}-plat-${item.key}`;
                const selected = platform === item.key;
                return (
                  <label
                    key={item.key}
                    htmlFor={inputId}
                    className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                      selected
                        ? 'border-[#163BCE] bg-[#EDF1F8] text-[#163BCE]'
                        : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${uid}-platform`}
                      value={item.key}
                      checked={selected}
                      onChange={() => setPlatform(item.key)}
                      className="sr-only"
                    />
                    {item.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Aspect Ratio + Resolution/FPS */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <fieldset className="space-y-2 sm:col-span-4">
              <legend className="text-sm font-semibold text-[#151C2C]">画幅方向</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['9:16', '16:9'] as AspectKey[]).map((key) => {
                  const inputId = `${uid}-aspect-${key}`;
                  const selected = aspect === key;
                  return (
                    <label
                      key={key}
                      htmlFor={inputId}
                      className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                        selected
                          ? 'border-[#163BCE] bg-[#EDF1F8] text-[#163BCE]'
                          : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`${uid}-aspect`}
                        value={key}
                        checked={selected}
                        onChange={() => setAspect(key)}
                        className="sr-only"
                      />
                      <span className="text-sm font-bold tabular-nums">{key}</span>
                      <span className="text-[11px] text-[#64748B]">
                        {key === '9:16' ? '竖屏' : '横屏'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2 sm:col-span-8">
              <legend className="text-sm font-semibold text-[#151C2C]">分辨率与帧率</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RES_FPS_OPTIONS.map((item) => {
                  const inputId = `${uid}-res-${item.key}`;
                  const selected = resFps === item.key;
                  return (
                    <label
                      key={item.key}
                      htmlFor={inputId}
                      className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-center text-xs font-bold tabular-nums transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] sm:text-sm ${
                        selected
                          ? 'border-[#163BCE] bg-[#EDF1F8] text-[#163BCE]'
                          : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`${uid}-resfps`}
                        value={item.key}
                        checked={selected}
                        onChange={() => setResFps(item.key)}
                        className="sr-only"
                      />
                      {item.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Motion Complexity */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#151C2C]">画面动态复杂度</legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {MOTION_OPTIONS.map((item) => {
                const inputId = `${uid}-mot-${item.key}`;
                const selected = motion === item.key;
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
                      name={`${uid}-motion`}
                      value={item.key}
                      checked={selected}
                      onChange={() => setMotion(item.key)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-[11px] text-[#64748B]">
                      {item.desc}（×{item.factor}）
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Encoder */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#151C2C]">视频编码器</legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {ENCODER_OPTIONS.map((item) => {
                const inputId = `${uid}-enc-${item.key}`;
                const selected = encoder === item.key;
                return (
                  <label
                    key={item.key}
                    htmlFor={inputId}
                    className={`flex min-h-11 cursor-pointer items-center justify-between rounded-xl border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#163BCE] ${
                      selected
                        ? 'border-[#163BCE] bg-[#EDF1F8] text-[#163BCE]'
                        : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]/50'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`${uid}-encoder`}
                      value={item.key}
                      checked={selected}
                      onChange={() => setEncoder(item.key)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">×{item.factor}</span>
                  </label>
                );
              })}
            </div>
            {encoder === 'hevc' && (
              <p className="rounded-xl border border-[#C49B57]/50 bg-[#EDF1F8]/70 px-3 py-2 text-xs text-[#151C2C]">
                兼容性提醒：{result.plat.hevcNote}
              </p>
            )}
          </fieldset>
        </form>

        {/* Output & Copy Column */}
        <div className="flex flex-col justify-between bg-[#F9FAFC] p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="rounded-xl border border-[#163BCE]/30 bg-white p-4">
              <p className="text-xs font-medium text-[#64748B]">推荐视频码率区间 (CBR)</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-[#163BCE] tabular-nums">
                {result.minKbps.toLocaleString()} – {result.maxKbps.toLocaleString()}{' '}
                <span className="text-sm font-semibold">Kbps</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-[#151C2C] tabular-nums">
                建议目标锁定值：{result.cappedTarget.toLocaleString()} Kbps
              </p>
            </div>

            {/* OBS Parameter Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <p className="text-[11px] text-[#64748B]">音频码率 (AAC-LC)</p>
                <p className="mt-0.5 text-base font-bold text-[#151C2C] tabular-nums">
                  {result.plat.audioKbps} Kbps
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <p className="text-[11px] text-[#64748B]">关键帧间隔 (Keyframe)</p>
                <p className="mt-0.5 text-base font-bold text-[#151C2C] tabular-nums">2s</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <p className="text-[11px] text-[#64748B]">速率控制 (Rate Control)</p>
                <p className="mt-0.5 font-mono text-base font-bold text-[#151C2C]">CBR</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <p className="text-[11px] text-[#64748B]">编码档位 (Profile)</p>
                <p className="mt-0.5 font-mono text-base font-bold text-[#151C2C]">
                  {result.enc.profile === 'high' ? 'High' : 'Main (HEVC)'}
                </p>
              </div>
            </div>

            {/* Copy Action Buttons */}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('json')}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#163BCE] bg-[#163BCE] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#122FA8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                >
                  {copiedType === 'json' ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedType === 'json' ? '已复制 OBS JSON' : '复制 OBS 参数 JSON'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('text')}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-[#151C2C] transition-colors hover:border-[#163BCE] hover:text-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                >
                  {copiedType === 'text' ? (
                    <Check className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedType === 'text' ? '已复制文本清单' : '复制纯文本配置'}
                </button>
              </div>
              <pre className="max-h-40 overflow-auto rounded-xl border border-slate-200/80 bg-[#151C2C] p-3 font-mono text-[11px] leading-relaxed text-[#EDF1F8] tabular-nums">
                {result.obsJson}
              </pre>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#EDF1F8] p-3.5 text-xs text-[#64748B]">
            <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#151C2C]">
              <Info className="h-3.5 w-3.5 text-[#163BCE]" aria-hidden="true" />
              公式与边界说明
            </p>
            <p className="tabular-nums">
              目标码率 = min(平台建议上限 {result.plat.maxRecommendedKbps.toLocaleString()}, 基准码率{' '}
              {result.res.baseKbps.toLocaleString()} × 动态系数 {result.mot.factor} × 编码器效率{' '}
              {result.enc.factor}) = <strong className="text-[#151C2C]">{result.cappedTarget.toLocaleString()} Kbps</strong>
              。实际摄取上限因地区账号权限而异，请以目标平台控制台实测为准。
            </p>
          </div>

          <div role="status" aria-live="polite" className="sr-only">
            {copiedType === 'json'
              ? '已将 OBS JSON 参数复制到剪贴板'
              : copiedType === 'text'
                ? '已将 OBS 纯文本参数复制到剪贴板'
                : ''}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BitrateCalculator;
