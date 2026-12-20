/* Entry episode Kereta Terakhir: HANYA import library shared-assets +
   JSON episode. Dilarang rig/komponen visual baru di episode (Paduka
   2026-12-18). Audio final menyusul di public/ + field "audio" JSON
   setelah timing VO final; durasi komposisi = total JSON saat ini. */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {EpisodeFromJson, validateEpisode} from '../shared-assets-siluet/src/index';
import type {EpisodeJson} from '../shared-assets-siluet/src/index';
import kereta from '../episode-kereta-terakhir.json';

const errors = validateEpisode(kereta);
if (errors.length) throw new Error(`JSON tidak valid: ${errors.join('; ')}`);

const totalSec = (kereta as EpisodeJson).scenes.reduce((a, s) => a + s.durationSec, 0);
const KeretaTerakhir: React.FC = () => <EpisodeFromJson episode={kereta as EpisodeJson} />;

const Root: React.FC = () => (
  <Composition
    id="KeretaTerakhir"
    component={KeretaTerakhir}
    durationInFrames={Math.round(totalSec * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
);
registerRoot(Root);
