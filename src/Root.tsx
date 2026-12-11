import React from 'react';
import {Composition} from 'remotion';
import {KembangVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => (
  <Composition id="Kembang" component={KembangVideo} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
