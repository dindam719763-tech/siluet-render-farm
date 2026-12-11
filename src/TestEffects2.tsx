import React from 'react';
import {AbsoluteFill, HtmlInCanvas, useCurrentFrame} from 'remotion';
import {brightness} from '@remotion/effects/brightness';
import {vignette} from '@remotion/effects/vignette';

// Tes 2 (farm): apakah HtmlInCanvas yang MUNCUL DI TENGAH juga flash putih?
// f0-74: div biasa tanpa HtmlInCanvas. f75-299: HtmlInCanvas (brightness + vignette).
// Bila f75-82 putih = warm-up per-mount (setiap shot efek akan flash).
// Bila normal = warm-up cuma sekali per proses render.
export const TestEffects2: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 75) {
    return (
      <AbsoluteFill style={{backgroundColor: '#1a0f00', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{color: 'white', fontSize: 56, fontFamily: 'sans-serif'}}>
          PLAIN {frame}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#0a0a12'}}>
      <HtmlInCanvas
        width={540}
        height={960}
        effects={[brightness({amount: 0.3}), vignette({amount: 0.8})]}
      >
        <div
          style={{
            width: 540,
            height: 960,
            backgroundColor: '#3a0a0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{color: 'white', fontSize: 56, fontFamily: 'sans-serif'}}>
            EFEK {frame}
          </div>
        </div>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};
