import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Sastro} from './characters/Sastro';
import {ContactShadow, FogBank, PendapaSet, TitleCard, WayangTrioClose} from './sets';

/* STORYBOARD: ~/workspace/remotion-wayang-dalang/docs/storyboard.md
   26 shot, 8 Sequence, 5011 frame. Kamera = scale/translate pada canvas
   1080x1920; cut antar-shot DALAM scene = hard cut (ganti transform di
   batas frame shot, tanpa crossfade — R69). Geometri DIKUNCI: kelir
   x=200-800 y=560-1460, Sastro duduk x=760 (lebar 260), kotak wayang KIRI
   x=30-250, tanah y=1460, blencong (500,470). */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* Kamera per shot: scale + push-in di dalam shot + (opsional) pan translateX.
   Hard cut antar-shot: transform berganti seketika di batas frame. */
type CamSpec = {from: number; to: number; scale: number; push: number; ox: number; oy: number; tx?: number; txTo?: number};
const camFor = (g: number, shots: CamSpec[]) => {
  const s = shots.find((sh) => g >= sh.from && g < sh.to) ?? shots[shots.length - 1];
  const p = interpolate(g, [s.from, s.to], [0, 1], CL);
  const scale = s.scale * (1 + (s.push - 1) * p);
  const tx = s.tx !== undefined ? interpolate(g, [s.from, s.to], [s.tx, s.txTo ?? s.tx], CL) : 0;
  return {scale, ox: s.ox, oy: s.oy, tx};
};
const Cam: React.FC<{g: number; shots: CamSpec[]; children: React.ReactNode}> = ({g, shots, children}) => {
  const c = camFor(g, shots);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${c.tx}px) scale(${c.scale})`, transformOrigin: `${c.ox}px ${c.oy}px`}}>
      {children}
    </div>
  );
};

/* Gapit tergeletak di tikar (setelah jatuh, sebelum diambil lagi) — PropLayer SVG. */
const FloorGapit: React.FC<{opacity: number}> = ({opacity}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <g opacity={opacity}>
      <path d="M840 1408 L940 1400" stroke="#6b4a22" strokeWidth="9" strokeLinecap="round" />
      <path d="M840 1408 L940 1400" stroke="rgba(255,225,160,0.35)" strokeWidth="2" strokeDasharray="8 10" />
    </g>
  </svg>
);

/* ---------------- OPENING: SHOT 01 — EWS pendapa + kartu judul (baris 1) ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame;
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  // Ketuk gapit pelan di 1,6 dtk (frame 48): getar kecil di tangan.
  const knock = ramp(g, 40, 48, 56, 64) * 0.3;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 0, to: 195, scale: 1, push: 1.1, ox: 540, oy: 1056}]}>
        <PendapaSet frame={frame} time="malam" fog={0.45} kelirGlow={1} dance={0.35} />
        <KelirGlow frame={frame} strength={0.55} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <ContactShadow x={890} opacity={0.5} />
        <Sastro frame={frame} g={g} x={760} flip pose="sitFloor" sitFloorAmt={1} gapit={1} tremble={knock} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </Cam>
      <TitleCard frame={frame} lines={['WAYANG YANG MEMAINKAN', 'DALANGNYA']} small="SILUET MALAM STORIES" show={show} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: SHOT 02 — Medium Sastro memainkan wayang (baris 2) ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  // Tangan menggerakkan gapit naik-turun pelan (pullRope berosilasi).
  const pull = 0.3 + 0.2 * Math.sin(g * 0.08);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 195, to: 446, scale: 1.5, push: 1.08, ox: 950, oy: 1150}]}>
        <PendapaSet frame={frame} time="malam" fog={0.5} kelirGlow={1} dance={0.6} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <ContactShadow x={890} opacity={0.5} />
        <Sastro frame={frame} g={g} x={760} flip pose="sitFloor" sitFloorAmt={1} gapit={1} pullRope={pull} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------------- S2: SHOT 03-07 — tertidur, wayang bergerak sendiri (baris 3-7) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  // SHOT 04: kepala menunduk + mata mengantuk (baris 4).
  const headDownSleepy = interpolate(g, [STARTS[3] + 10, STARTS[3] + 90], [0, 0.6], CL);
  const sleepIn = interpolate(g, [STARTS[3] + 20, STARTS[3] + 80], [0, 1], CL);
  // SHOT 05: gapit jatuh di frame 802 (event gapit_drop_5) — di tangan
  // sampai 802, lalu tergeletak di tikar.
  const gapitInHand = interpolate(g, [EVENTS.gapit_drop_5 - 2, EVENTS.gapit_drop_5 + 2], [1, 0], CL);
  const floorGapit = interpolate(g, [EVENTS.gapit_drop_5, EVENTS.gapit_drop_5 + 6], [0, 1], CL);
  // SHOT 06: terbangun (baris 6) — tidur 1->0, kepala terangkat.
  const wakeUp = interpolate(g, [STARTS[5] + 5, STARTS[5] + 45], [1, 0], CL);
  const headUpWake = interpolate(g, [STARTS[5] + 5, STARTS[5] + 45], [0.8, 0], CL);
  // SHOT 07: dalang kecil muncul di layar (baris 7) + kelir bergoyang.
  const littleDalang = interpolate(g, [STARTS[6] + 10, STARTS[6] + 60], [0, 1], CL);
  const kelirSway = interpolate(g, [EVENTS.kelir_sway_7, EVENTS.kelir_sway_7 + 30], [0, 0.5], CL);
  const shots: CamSpec[] = [
    {from: 446, to: 648, scale: 1.6, push: 1.06, ox: 500, oy: 1200}, // SHOT 03 CU kelir
    // SHOT 04/06 CU wajah duduk: wajah di (900,1150) — kamera (2.3, 1177,
    // 1381) menaruh wajah di tengah-atas frame, di atas subtitle.
    {from: 648, to: 780, scale: 2.3, push: 1.04, ox: 1177, oy: 1381}, // SHOT 04 CU wajah mengantuk
    {from: 780, to: 945, scale: 1.5, push: 1, ox: 950, oy: 1300}, // SHOT 05 MS tertidur (oy 1300: gapit di tikar di atas subtitle)
    {from: 945, to: 1080, scale: 2.3, push: 1, ox: 1177, oy: 1381}, // SHOT 06 CU terbangun
    {from: 1080, to: 1322, scale: 1.6, push: 1.06, ox: 500, oy: 1200}, // SHOT 07 CU kelir + dalang kecil
  ];
  const inKelirShot = (g >= 446 && g < 648) || (g >= 1080 && g < 1322);
  // Wayang TERUS menari selama Sastro tertidur/terbangun (baris 5-6) —
  // dance TIDAK boleh 0 di SHOT 06 (baris 6: "Arjuna masih menari di layar").
  const dance = g < 648 ? 0.7 : g < 1080 ? 0.6 : 0.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={shots}>
        <PendapaSet frame={frame} time="malam" fog={0.55} kelirGlow={1} dance={dance} littleDalang={littleDalang} kelirSway={kelirSway} />
        <KelirGlow frame={frame} strength={0.45} />
        {!inKelirShot && (
          <>
            <ContactShadow x={890} opacity={0.5} />
            <Sastro
              frame={frame} g={g} x={760} flip pose="sitFloor" sitFloorAmt={1}
              gapit={gapitInHand} sleep={g < 945 ? sleepIn : wakeUp}
              headDown={g < 945 ? (g < 780 ? headDownSleepy : 0.8) : headUpWake}
              reachDown={g >= 945 && g < 1080 ? 0.5 : 0}
            />
            <FloorGapit opacity={floorGapit} />
          </>
        )}
        <Fog frame={frame} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------------- S3: SHOT 08-11 — tiga perkara, gapit bergetar (baris 8-11) ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  // SHOT 08: Sastro mengambil lagi gapit yang jatuh (baris 8, off-camera
  // di CU wajah — swap tak terlihat): gapit tangan 0->1, lantai 1->0.
  const gapitBack = interpolate(g, [STARTS[7] + 10, STARTS[7] + 40], [0, 1], CL);
  const floorGapit = interpolate(g, [STARTS[7] + 10, STARTS[7] + 40], [1, 0], CL);
  // SHOT 08: menggeleng pelan (baris 8). SHOT 10: menghitung tiga (baris 10).
  const headShake = ramp(g, STARTS[7] + 20, STARTS[7] + 40, STARTS[7] + 90, STARTS[7] + 120) * 0.5;
  const countThree = interpolate(g, [STARTS[9] + 10, STARTS[9] + 90, STARTS[9] + 220, STARTS[9] + 260], [0, 1, 1, 0], CL);
  const trembleCount = countThree * 0.3;
  // SHOT 11: gapit bergetar sendiri (baris 11, event 1920).
  const trembleGapit = interpolate(g, [EVENTS.gapit_tremble_11 - 10, EVENTS.gapit_tremble_11 + 20, STARTS[10] + 150, STARTS[10] + 200], [0, 0.8, 0.8, 0.4], CL);
  const shots: CamSpec[] = [
    {from: 1322, to: 1461, scale: 2.3, push: 1, ox: 1177, oy: 1381}, // SHOT 08 CU bingung
    {from: 1461, to: 1647, scale: 1.6, push: 1, ox: 500, oy: 1200}, // SHOT 09 CU kelir menunjuk
    // SHOT 10: wajah (900,1150) + tangan menghitung (828,1276) — kamera
    // (1.9, 1224, 1561) menaruh keduanya di frame, di atas subtitle.
    {from: 1647, to: 1899, scale: 1.9, push: 1, ox: 1224, oy: 1561}, // SHOT 10 CU menghitung tiga
    // SHOT 11 ECU tangan: tangan grip di (798,1374) — kamera (2.6, 959,
    // 1670) menaruh tangan di tengah frame; ujung gapit di atas subtitle.
    {from: 1899, to: 2103, scale: 2.6, push: 1, ox: 959, oy: 1670}, // SHOT 11 ECU tangan + gapit
  ];
  const inKelirShot = g >= 1461 && g < 1647;
  const dance = inKelirShot ? 0.8 : 0.4;
  const tremble = g >= 1899 ? trembleGapit : trembleCount;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={shots}>
        <PendapaSet frame={frame} time="malam" fog={0.6} kelirGlow={1} dance={dance} littleDalang={1} />
        <KelirGlow frame={frame} strength={0.45} />
        {!inKelirShot && (
          <>
            <ContactShadow x={890} opacity={0.5} />
            <Sastro
              frame={frame} g={g} x={760} flip pose="sitFloor" sitFloorAmt={1}
              gapit={gapitBack} headShake={headShake} countThree={countThree}
              tremble={tremble} grip={g >= 1899 ? 1 : 0}
            />
            <FloorGapit opacity={floorGapit} />
          </>
        )}
        <Fog frame={frame} opacity={0.55} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------------- S4: SHOT 12-16 — melawan, lakon selesai (baris 12-16) ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  // SHOT 12: duduk -> berdiri dalam 15 frame (sitFloorAmt 1->0, tanpa pop).
  const sitFloorAmt = interpolate(g, [STARTS[11], STARTS[11] + 15], [1, 0], CL);
  const point = ramp(g, STARTS[11] + 5, STARTS[11] + 35, STARTS[11] + 130, STARTS[11] + 160);
  // SHOT 13: blencong meredup lalu menyala lebih terang (event 2292).
  const lampDim = ramp(g, EVENTS.blencong_flare_13, EVENTS.blencong_flare_13 + 48, EVENTS.blencong_flare_13 + 108, EVENTS.blencong_flare_13 + 178) * 0.7;
  const flare = ramp(g, EVENTS.blencong_flare_13, EVENTS.blencong_flare_13 + 48, EVENTS.blencong_flare_13 + 108, EVENTS.blencong_flare_13 + 178);
  // SHOT 14: anggukan mantap (baris 14).
  const headNod = ramp(g, STARTS[13] + 20, STARTS[13] + 40, STARTS[13] + 75, STARTS[13] + 105);
  // SHOT 15: Arjuna + Semar menunduk hormat (gong 2682).
  const bow = interpolate(g, [EVENTS.gong_15, EVENTS.gong_15 + 45], [0, 1], CL);
  const shots: CamSpec[] = [
    {from: 2103, to: 2271, scale: 1.5, push: 1, ox: 950, oy: 1150}, // SHOT 12 MS berdiri menunjuk
    {from: 2271, to: 2478, scale: 1.1, push: 1.05, ox: 500, oy: 1000}, // SHOT 13 WS flare
    {from: 2478, to: 2661, scale: 1.5, push: 1.07, ox: 950, oy: 1150}, // SHOT 14 MS tegak
    {from: 2661, to: 2883, scale: 1.6, push: 1, ox: 500, oy: 1200}, // SHOT 15 CU hormat
    // SHOT 16: oy 1500 menaruh dalang kecil (pusat ~1276) di tengah frame,
    // kakinya di atas subtitle (oy 1100 lama: kaki di balik subtitle).
    {from: 2883, to: 3077, scale: 1.6, push: 1.25, ox: 500, oy: 1500}, // SHOT 16 CU dalang kecil
  ];
  const inKelirShot = (g >= 2661 && g < 3077);
  const standing = g >= 2271;
  const dance = inKelirShot ? 0.2 : 0.4;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={shots}>
        <PendapaSet frame={frame} time="malam" fog={0.6} kelirGlow={1 + flare * 0.3} lampDim={lampDim} dance={dance} littleDalang={1} bow={bow} />
        <KelirGlow frame={frame} strength={0.4 + flare * 0.25} />
        {!inKelirShot && (
          <>
            <ContactShadow x={890} opacity={0.55} />
            <Sastro
              frame={frame} g={g} x={760} flip
              pose={standing ? 'stand' : 'sitFloor'} sitFloorAmt={standing ? 0 : sitFloorAmt}
              gapit={1} point={g < 2271 ? point : 0} headNod={headNod} freeze={g >= 2271 && g < 2478 ? 0.5 : 0}
            />
          </>
        )}
        <FogBank frame={frame} x={540} y={1050} w={820} h={360} opacity={0.5} />
        <Fog frame={frame} opacity={0.55} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------------- S5: SHOT 17-21 — klimaks, Sastro digerakkan seperti wayang (baris 17-21) ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  // SHOT 17: tangan terangkat sendiri (baris 17).
  const holdUp17 = interpolate(g, [STARTS[16], STARTS[16] + 45], [0, 1], CL);
  // SHOT 20: hormat lalu melangkah KAKU ke kotak wayang (760 -> 320).
  const bow20 = ramp(g, STARTS[19] + 5, STARTS[19] + 25, STARTS[19] + 30, STARTS[19] + 55) * 0.6;
  const walkX = interpolate(g, [STARTS[19] + 30, STARTS[19] + 120], [760, 320], CL);
  const walkAmt = interpolate(g, [STARTS[19] + 30, STARTS[19] + 42, STARTS[19] + 108, STARTS[19] + 120], [0, 1, 1, 0], CL);
  const walking = g >= STARTS[19] + 30 && g < STARTS[19] + 120;
  const sastroX = g < STARTS[19] + 30 ? 760 : walking ? walkX : 320;
  const walkPhase = (760 - sastroX) / 53; // walkPhase jarak-tempuh (R: kaki menapak ~0)
  // SHOT 21: blencong padam, kelir bergoyang, Sastro hilang dalam gelap.
  const lampDim = interpolate(g, [STARTS[20], STARTS[20] + 80], [0, 1], CL);
  const kelirGlow = interpolate(g, [STARTS[20], STARTS[20] + 80], [1, 0.15], CL);
  const sastroFade = interpolate(g, [STARTS[20] + 34, STARTS[20] + 124], [1, 0], CL);
  const shots: CamSpec[] = [
    // SHOT 17 ECU tangan terangkat: tangan naik (902,1230)->(862,1080);
    // kamera (2.6, 1063, 1192) menaruh tangan di tengah frame di akhir
    // gerakan naik; wajah di atas-tengah frame.
    {from: 3077, to: 3231, scale: 2.6, push: 1, ox: 1063, oy: 1192}, // SHOT 17 ECU tangan terangkat
    {from: 3231, to: 3462, scale: 1.5, push: 1, ox: 950, oy: 1150}, // SHOT 18 MS kaku
    // SHOT 19 CU wajah datar berdiri: wajah di (900,1012).
    {from: 3462, to: 3543, scale: 2.3, push: 1, ox: 1177, oy: 1137}, // SHOT 19 CU wajah datar
    {from: 3543, to: 3771, scale: 1, push: 1, ox: 540, oy: 1150, tx: 0, txTo: -180}, // SHOT 20 WS jalan kaku + pan kiri
    {from: 3771, to: 3942, scale: 1, push: 1, ox: 540, oy: 1150}, // SHOT 21 WS gelap
  ];
  const dance = g >= 3771 ? 0 : 0.3;
  const kelirSway = g >= 3771 ? interpolate(g, [STARTS[20], STARTS[20] + 40], [0, 0.7], CL) : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={shots}>
        <PendapaSet frame={frame} time="malam" fog={0.65} kelirGlow={kelirGlow} lampDim={lampDim} dance={dance} littleDalang={1} kelirSway={kelirSway} />
        <KelirGlow frame={frame} strength={0.4 * kelirGlow} />
        <ContactShadow x={sastroX + 130} opacity={0.55 * (g >= 3771 ? sastroFade : 1)} />
        <div style={{opacity: g >= 3771 ? sastroFade : 1}}>
          <Sastro
            frame={frame} g={g} x={sastroX} flip pose="stand"
            gapit={1}
            holdUp={g < 3231 ? holdUp17 : g < 3543 ? 1 : walking ? 0.7 : 0.7}
            crouchAmt={g >= 3231 && g < 3543 ? 0.5 : 0}
            tremble={g >= 3231 && g < 3462 ? 0.4 : g < 3231 ? 0.2 : 0}
            headDown={g >= 3231 && g < 3462 ? 0.2 : g >= 3462 && g < 3543 ? interpolate(g, [STARTS[18] + 53, STARTS[18] + 76], [0, 0.5], CL) : bow20}
            freeze={g >= 3462 && g < 3543 ? 1 : 0}
            walkAmt={walking ? walkAmt : 0} walkPhase={walkPhase} walkSwing={10} walkKnee={8}
          />
        </div>
        <FogBank frame={frame} x={540} y={1100} w={860} h={380} opacity={g >= 3771 ? 0.7 : 0.5} />
        <Fog frame={frame} opacity={0.65} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ---------------- S6: SHOT 22-25 — pagi + twist melingkar (baris 22-26) ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const inTrio = g >= 4362 && g < 4560; // SHOT 24: close-up trio wayang (payoff)
  const cardIn = interpolate(g, [EVENTS.endcard, EVENTS.endcard + 60], [0, 1], CL);
  const shots: CamSpec[] = [
    {from: 3942, to: 4203, scale: 1, push: 1.05, ox: 540, oy: 1056}, // SHOT 22 WS pagi kosong
    // SHOT 23 CU kotak: wayang tergantung membentang y 937-1172 + kotak
    // y 1340-1460 — oy 1543 menaruh keduanya di frame (oy 1851 lama:
    // wayang terpotong tepi atas, kotak terlalu besar, lantai kosong).
    {from: 4203, to: 4362, scale: 2.4, push: 1.05, ox: 0, oy: 1543}, // SHOT 23 CU kotak
    {from: 4362, to: 4560, scale: 1, push: 1, ox: 540, oy: 960}, // SHOT 24 trio (full-frame)
    {from: 4560, to: 4960, scale: 1, push: 1.08, ox: 540, oy: 1056}, // SHOT 25 WS simetris ulang
  ];
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={shots}>
        {inTrio ? (
          <WayangTrioClose frame={frame} show={1} />
        ) : (
          <>
            <PendapaSet frame={frame} time="pagi" fog={0.3} kelirGlow={0.5} dance={0} shadows={0} boxOpen={1} sastroPuppet={1} />
            <KelirGlow frame={frame} strength={0.25} />
            <FogBank frame={frame} x={780} y={1100} w={600} h={300} opacity={0.3} />
            <Fog frame={frame} opacity={0.3} />
          </>
        )}
      </Cam>
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={cardIn} />
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING: SHOT 26 — kartu penutup (1,7 dtk) ---------------- */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 20], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <PendapaSet frame={frame} time="pagi" fog={0.4} kelirGlow={0.5} dance={0} shadows={0} boxOpen={1} sastroPuppet={1} />
      <KelirGlow frame={frame} strength={0.5} />
      <Dust frame={frame} />
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.4} />
    </AbsoluteFill>
  );
};

/* ---------------- subtitle (pola Tumbal: overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        WAYANG YANG MEMAINKAN DALANGNYA
      </div>
      {SUBS.map((sub, i) => {
        const local = frame - sub.from;
        if (local < 0 || local >= sub.duration) return null;
        const opacity = Math.min(
          interpolate(local, [0, 6], [0, 1], CL),
          interpolate(local, [sub.duration - 6, sub.duration], [1, 0], CL)
        );
        const isNarration = sub.speaker === 'NARATOR';
        return (
          <div key={i} style={{position: 'absolute', bottom: 200, left: 60, right: 60, textAlign: 'center', opacity}}>
            <div style={{display: 'inline-block', background: 'rgba(0,0,0,0.52)', borderRadius: 18, padding: '12px 26px 16px', maxWidth: '100%'}}>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)', marginBottom: 8}}>{sub.speaker}</div>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: isNarration ? 'white' : '#FFD600', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)'}}>{sub.text}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 30, top: 118, fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.45)', textShadow: '0 1px 0 #000'}}>
        @siluetmalamstories
      </div>
    </>
  );
};

export const WayangDalangVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence from={SCENES.opening.from} durationInFrames={SCENES.opening.dur}><Opening /></Sequence>
      <Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.dur}><Scene1 /></Sequence>
      <Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.dur}><Scene2 /></Sequence>
      <Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.dur}><Scene3 /></Sequence>
      <Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.dur}><Scene4 /></Sequence>
      <Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.dur}><Scene5 /></Sequence>
      <Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.dur}><Scene6 /></Sequence>
      <Sequence from={SCENES.closing.from} durationInFrames={SCENES.closing.dur}><Closing /></Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.36) 74%, rgba(0,0,0,0.72) 100%)', pointerEvents: 'none'}} />
      <Subtitles />
      <Audio src={staticFile('assets/mix.wav')} volume={1} />
    </AbsoluteFill>
  );
};
