import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* YUNI — istri Darno ~28 thn, penjaga lilin (PROTAGONIS).
   Kepang panjang + jepit bulat + kebaya + selendang bahu kiri.
   Wajah R74: kepala r43/cy115, mata besar bulat rx4,2/ry5,4, hidung +12,
   alis tipis melengkung. Signature props: baskom + lilin (set, bukan
   dipegang), KAIN HITAM (holdKain Shot 22 — R77: kain HANYA di tangan
   Yuni di shot itu). */
export type YuniProps = {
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

export const Yuni: React.FC<YuniProps> = (props) => (
  <CharacterStage {...props} variant="yuni" speaker="YUNI" width={props.width ?? 290} />
);
