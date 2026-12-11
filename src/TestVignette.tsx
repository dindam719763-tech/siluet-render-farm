import React from 'react';
import {AbsoluteFill, HtmlInCanvas, useCurrentFrame} from 'remotion';
import {vignette} from '@remotion/effects/vignette';

export const TestVignette: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#0a0a12'}}>
      <HtmlInCanvas
        width={540}
        height={960}
        effects={[vignette({amount: 0.8})]}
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
          <div style={{color: 'white', fontSize: 64, fontFamily: 'sans-serif'}}>
            VIGNETTE {frame}
          </div>
        </div>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};
