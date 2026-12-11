import React from 'react';
import {Composition} from 'remotion';
import {TestEffects} from './TestEffects';
import {TestVignette} from './TestVignette';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="TestEffects"
        component={TestEffects}
        durationInFrames={150}
        fps={30}
        width={540}
        height={960}
      />
      <Composition
        id="TestVignette"
        component={TestVignette}
        durationInFrames={10}
        fps={30}
        width={540}
        height={960}
      />
    </>
  );
};
