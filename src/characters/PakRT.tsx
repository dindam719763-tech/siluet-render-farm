import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* PAK RT — kepala kampung ~55 thn, penangkap babi (1 baris).
   Jenggot pendek + kumis lebat + peci + perut buncit.
   Wajah R74: kepala r44/cy114, mata rx3,8/ry4,6, hidung +15.
   Membawa OBOR (lantern -> obor di Shot 10; R77: satu obor per tangan). */
export type PakRTProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; walkSwing?: number; walkKnee?: number; headDown?: number; headTurn?: number;
  headUp?: number; sleep?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  pointUp?: number; runLean?: number;
  shield?: number; holdBack?: number;
  countThree?: number; whistle?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number; earCover?: number;
  pullRope?: number; pullBoth?: number; tieRope?: number; pour?: number;
  stepBack?: number; jawSet?: number; rope?: number; bucket?: number; pail?: number;
  gapit?: number;
  leanIn?: number; holdLetter?: number; hugChild?: number; coverMouth?: number; doll?: number;
  holdCamera?: number; holdRoll?: number; holdPhoto?: number;
  holdPhotoKind?: 'jendela' | 'dariDalam' | 'kosong';
  wrapKain?: number; holdKain?: number; wrapBulge?: number; torch?: number;
  width?: number;
};

export const PakRT: React.FC<PakRTProps> = (props) => (
  <CharacterStage {...props} variant="pakrt" speaker="PAK RT" width={props.width ?? 285} />
);
