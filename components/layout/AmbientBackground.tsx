'use client';

import React from 'react';

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F3F5F8]"
    >
      {/* 柔和极浅点阵背景，保留轻盈秩序感 */}
      <div className="ambient-dot-pattern absolute inset-0 opacity-45" />

      {/* 顶部微弱深海青光晕 */}
      <div className="ambient-orb-primary absolute -top-40 left-1/4 h-[460px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(14,116,144,0.055)_0%,rgba(14,116,144,0.015)_48%,transparent_72%)]" />

      {/* 右侧极克制暖金点缀 */}
      <div className="ambient-orb-secondary absolute top-24 -right-28 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(234,122,30,0.045)_0%,rgba(234,122,30,0.012)_45%,transparent_72%)]" />
    </div>
  );
}
