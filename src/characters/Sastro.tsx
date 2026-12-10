import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* SASTRO — dalang, 52 tahun, Solo (PROTAGONIS + satu-satunya manusia).
   Beskap Jawa gelap lengan panjang (kerah tegak + 2 kancing amber + lurik
   halus) + sarung batik gelap sampai mata kaki. Blangkon R66 (lipatan
   depan tinggi + simpul belakang + garis amber tipis, TANPA rambut putih
   — lebih muda dari Mbah Wiryo). Duduk bersila di tikar (sitFloor) di
   sebagian besar episode; berdiri tegak saat melawan; berdiri KAKU
   seperti wayang di klimaks (lutut menekuk, tangan terangkat).
   Signature props: GAPIT kayu wayang (di tangan — dipegang, bergetar
   sendiri, ditarik dari layar; R64: gapit WAJIB nempel di genggaman).
   Pose baru: gapit, puppetWalk (jalan kaku seperti wayang).
   Suara Proud Garden (vd3_vd2_grand_teakettle) — BELUM PERNAH dipakai. */
export type SastroProps = {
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
  width?: number; // lebar wrapper (default 300; siluet jauh lebih kecil)
};

export const Sastro: React.FC<SastroProps> = (props) => (
  <CharacterStage {...props} variant="sastro" speaker="SASTRO" width={props.width ?? 300} />
);
