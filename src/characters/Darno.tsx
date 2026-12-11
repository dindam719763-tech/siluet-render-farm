import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* DARNO — suami Yuni ~32 thn, pelaku pesugihan.
   Peci hitam + kumis tipis + rambut disisir ke belakang + kemeja.
   Wajah R74: kepala r45/cy116, mata rx4,0/ry4,8, hidung +16, alis tebal
   miring. MALAM: KAIN HITAM membungkus tubuh (wrapKain Shot 07-08,
   20-21 — crossfade, R69; R77: saat Darno memakai kain, TIDAK ADA kain
   kedua di shot yang sama). */
export type DarnoProps = {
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

export const Darno: React.FC<DarnoProps> = (props) => (
  <CharacterStage {...props} variant="darno" speaker="DARNO" width={props.width ?? 310} />
);
