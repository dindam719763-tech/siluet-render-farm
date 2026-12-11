import React from 'react';
import {AbsoluteFill, HtmlInCanvas, interpolate, useCurrentFrame} from 'remotion';
import {brightness} from '@remotion/effects/brightness';
import {vignette} from '@remotion/effects/vignette';
import {repeatingLinearGradient} from '@remotion/effects/repeating-linear-gradient';

export const TestEffects: React.FC = () => {
  const frame = useCurrentFrame();
  // Efek berubah sepanjang 150 frame: membuktikan efek dihitung live per frame.
  // 0-49: brightness 0.25, vignette 0.8 | 50-99: brightness 0.55, vignette 0.5
  // 100-149: brightness 0.1, vignette 0.95 (pinggir makin gelap)
  const brightAmt = interpolate(frame, [0, 50, 100, 149], [0.25, 0.55, 0.1, 0.1]);
  const vigAmt = interpolate(frame, [0, 50, 100, 149], [0.8, 0.5, 0.95, 0.95]);
  return (
    <AbsoluteFill style={{backgroundColor: '#0a0a12'}}>
      {/* Blok 1: efek non-WebGPU (brightness) di atas div siluet */}
      <HtmlInCanvas
        width={540}
        height={480}
        style={{top: 0, left: 0}}
        effects={[brightness({amount: brightAmt})]}
      >
        <div
          style={{
            width: 540,
            height: 480,
            backgroundColor: '#1a0f00',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 200,
              height: 200,
              borderRadius: '50%',
              backgroundColor: '#ffb347',
              boxShadow: '0 0 120px 60px rgba(255,179,71,0.8)',
            }}
          />
          <div style={{color: 'white', fontSize: 48, marginTop: 30, fontFamily: 'sans-serif'}}>
            TES EFEK {frame}
          </div>
        </div>
      </HtmlInCanvas>
      {/* Blok 2: efek WebGPU (vignette + repeatingLinearGradient) */}
      <HtmlInCanvas
        width={540}
        height={480}
        style={{top: 480, left: 0}}
        effects={[
          vignette({amount: vigAmt}),
          repeatingLinearGradient({}),
        ]}
      >
        <div
          style={{
            width: 540,
            height: 480,
            backgroundColor: '#3a0a0a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{color: 'white', fontSize: 48, fontFamily: 'sans-serif'}}>
            WEBGPU {frame}
          </div>
        </div>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};
