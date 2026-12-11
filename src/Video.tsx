import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {Dust, Fog} from './atmosphere';
import {Yuni} from './characters/Yuni';
import {Darno} from './characters/Darno';
import {PakRT} from './characters/PakRT';
import {BabiSiluet, BaskomLilin, BayanganBabi, ContactShadow, FogBank, GangKampungSet, JejakLumpur, JokoTidur, KainHitam, Obor, RuangTengahSet, TitleCard, UangPerhiasan} from './sets';

/* STORYBOARD: ~/workspace/remotion-lilin-yang-menjaga-babi/docs/storyboard.md
   26 shot = 26 baris naskah, 11 Sequence (dari timeline.json), 4586 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: lantai y=1460, baskom x=440-640, pintu x=390-690,
   lampu minyak x=880, kamar sebelah x=40-300, rumah Pak RT x=40-420.
   Ancaman (babi) TIDAK PERNAH figur utuh: hanya jejak lumpur (Shot 04),
   siluet rendah dalam gelap (Shot 09), bayangan berkepala babi (Shot 23).
   R73: wajah/ekspresi/gender terbaca sekali lirik, rim light diperkuat,
   objek kunci (lilin/baskom, kain hitam, uang) BESAR, satu titik fokus
   per shot, subjek paling terang. R77: kain hitam SATU wujud per shot.
   Shot dirender dari helper per-shot (dipakai ulang di Sequence
   tetangga bila satu shot menyeberang batas Sequence). */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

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

/* Glow amber lembut di belakang karakter (R73: jangan hitam-di-atas-hitam). */
const BackGlow: React.FC<{left: number; top: number; w?: number; h?: number; opacity?: number}> = ({left, top, w = 420, h = 560, opacity = 0.22}) => (
  <div style={{position: 'absolute', left, top, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.22) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none', opacity: opacity / 0.22}} />
);

/* ================= SHOT 01 (baris 1) — hook: Yuni menjaga lilin, simetris Shot 26 =================
   Kartu judul TIDAK dipakai di sini — header persisten "LILIN YANG
   MENJAGA BABI" + watermark sudah jadi judul kecil (judul ganda = cacat). */
const Shot01: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 18, to: 254, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.5} fog={0.5} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        <BackGlow left={180} top={880} />
        <ContactShadow x={320} opacity={0.5} />
        <Yuni frame={g} g={g} x={180} pose="sitFloor" headTurn={0.15} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 02 (baris 2) — Yuni menjaga lilin, medium ================= */
const Shot02: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 254, to: 480, scale: 1.25, push: 1.04, ox: 540, oy: 1200}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.4} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        <BackGlow left={220} top={880} />
        <ContactShadow x={360} opacity={0.5} />
        <Yuni frame={g} g={g} x={220} pose="sitFloor" shield={0.6} headTurn={0.15} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 03 (baris 3) — gang kampung, rumah-rumah terkunci ================= */
const Shot03: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 480, to: 656, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <GangKampungSet frame={g} fog={0.6} moonShow={0.6} />
        {/* SATU pintu terbuka sedikit di kejauhan (rumah kanan) */}
        <div style={{position: 'absolute', left: 884, top: 1080, width: 22, height: 380, background: '#05070f', borderRight: '3px solid rgba(255,214,130,0.55)'}} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 04 (baris 4) — close-up JEJAK LUMPUR di dinding ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#1c1206'}}>
      <Cam g={g} shots={[{from: 656, to: 829, scale: 1.7, push: 1.02, ox: 540, oy: 800}]}>
        {/* dinding bata rumah Pak RT */}
        <div style={{position: 'absolute', inset: 0, background: '#241708'}} />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0 138px, rgba(0,0,0,0.4) 138px 142px)'}} />
        <JejakLumpur frame={g} x={540} y={800} scale={1.6} />
        {/* cahaya obor samar dari samping kiri (di dalam frame) */}
        <Obor frame={g} x={260} y={1150} scale={1} />
        <Fog frame={g} opacity={0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — Darno berpesan, kain terlipat di tangan ================= */
const Shot05: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[4] + 5, STARTS[4] + 30, STARTS[4] + 130, STARTS[4] + 155);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 835, to: 1000, scale: 1.1, push: 1.02, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.4} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        <BackGlow left={180} top={880} />
        <ContactShadow x={320} opacity={0.5} />
        <Yuni frame={g} g={g} x={180} pose="sitFloor" headTurn={0.4} />
        <BackGlow left={640} top={880} />
        <ContactShadow x={790} opacity={0.5} />
        {/* R77: kain HANYA di tangan Darno (terlipat, tangan belakang) */}
        <Darno frame={g} g={g} x={640} flip point={point} headTurn={0.15} />
        <KainHitam frame={g} x={826} y={1214} scale={0.9} open={0} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 06 (baris 6) — Yuni menjawab, Darno membalik pergi ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1000, to: 1152, scale: 1.2, push: 1.02, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.4} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        <BackGlow left={300} top={880} />
        <ContactShadow x={450} opacity={0.5} />
        <Yuni frame={g} g={g} x={300} pose="sitFloor" headTurn={0.3} headNod={0.4} />
        <ContactShadow x={850} opacity={0.5} />
        <Darno frame={g} g={g} x={700} flip headNod={0.5} headTurn={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — Darno membungkus kain hitam ================= */
const Shot07: React.FC<{g: number}> = ({g}) => {
  const wrap = interpolate(g, [STARTS[6] + 10, STARTS[6] + 90], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1152, to: 1330, scale: 1.15, push: 1.02, ox: 600, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.4} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        {/* bayangan MANUSIA Darno di dinding (motif simetris Shot 23) */}
        <BayanganBabi frame={g} reveal={0} x={800} scale={0.8} />
        <BackGlow left={180} top={880} />
        <ContactShadow x={320} opacity={0.5} />
        <Yuni frame={g} g={g} x={180} pose="sitFloor" headTurn={0.4} />
        <BackGlow left={620} top={880} />
        <ContactShadow x={770} opacity={0.5} />
        {/* R69: wrapKain crossfade 0->1, tanpa hard threshold */}
        <Darno frame={g} g={g} x={620} flip wrapKain={wrap} headDown={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 08 (baris 8) — Darno berjalan menjauh ke gang gelap ================= */
const Shot08: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[7], STARTS[7] + 140], [360, 520], CL);
  const walkAmt = interpolate(g, [STARTS[7], STARTS[7] + 12, STARTS[7] + 128, STARTS[7] + 140], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 360) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1330, to: 1530, scale: 1.05, push: 1.03, ox: 540, oy: 1056}]}>
        <GangKampungSet frame={g} fog={0.5} moonShow={0.6} />
        <BackGlow left={walkX} top={880} opacity={0.15} />
        <ContactShadow x={walkX + 155} opacity={0.5} />
        <Darno frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} wrapKain={1} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — SILUET BABI menggesek dinding Pak RT ================= */
const Shot09: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1530, to: 1691, scale: 1.4, push: 1.02, ox: 400, oy: 1250}]}>
        <GangKampungSet frame={g} fog={0.4} moonShow={0.5} />
        {/* babi RENDAH dalam gelap (scale kecil — bukan monster raksasa),
            menempel dinding rumah Pak RT di atas pagar bambu */}
        <BabiSiluet frame={g} x={300} y={1280} scale={0.6} rub={1} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 10 (baris 10) — Pak RT berteriak + menunjuk, obor di tangan ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[9] + 5, STARTS[9] + 25, STARTS[9] + 70, STARTS[9] + 90);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1691, to: 1810, scale: 1.25, push: 1.02, ox: 540, oy: 1056}]}>
        <GangKampungSet frame={g} fog={0.4} moonShow={0.5} />
        <BackGlow left={430} top={880} />
        <ContactShadow x={570} opacity={0.5} />
        {/* R77: obor SATU di tangan belakang (point di tangan depan) */}
        <PakRT frame={g} g={g} x={430} flip point={point} torch={1} headTurn={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — close-up LILIN BERGOYANG ================= */
const Shot11: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1810, to: 1925, scale: 2.0, push: 1.02, ox: 540, oy: 1330}]}>
        <RuangTengahSet frame={g} moonShow={0.3} fog={0.3} />
        <BaskomLilin frame={g} flame={1} sway={14} />
        {/* wajah Yuni SAMAR di latar belakang, mata ke api — kecil +
            redup + ke tepi supaya lilin tetap fokus utama */}
        <div style={{opacity: 0.3}}>
          <Yuni frame={g} g={g} x={200} width={340} leanIn={0.6} headTurn={0.1} />
        </div>
        <Fog frame={g} opacity={0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 12 (baris 12) — Yuni cemas menatap lilin bergoyang ================= */
const Shot12: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1925, to: 2052, scale: 1.35, push: 1.03, ox: 540, oy: 1100}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.3} />
        <BaskomLilin frame={g} flame={1} sway={10} />
        <BackGlow left={380} top={880} />
        <ContactShadow x={520} opacity={0.5} />
        <Yuni frame={g} g={g} x={380} pose="sitFloor" shield={0.5} tremble={0.15} headTurn={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 13 (baris 13) — Yuni hampir meniup, lalu menahan diri ================= */
const Shot13: React.FC<{g: number}> = ({g}) => {
  const holdBack = interpolate(g, [STARTS[12] + 10, STARTS[12] + 60, STARTS[12] + 140, STARTS[12] + 190], [0, 1, 1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2052, to: 2294, scale: 1.3, push: 1.02, ox: 540, oy: 1100}]}>
        <RuangTengahSet frame={g} moonShow={0.4} fog={0.3} />
        <BaskomLilin frame={g} flame={1} sway={6} />
        <BackGlow left={380} top={880} />
        <ContactShadow x={520} opacity={0.5} />
        <Yuni frame={g} g={g} x={380} pose="sitFloor" holdBack={holdBack} headTurn={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 14 (baris 14) — warga berlari mengejar dengan obor ================= */
const Shot14: React.FC<{g: number}> = ({g}) => {
  // Warga berlari mendekat dari ujung gang: x + lebar membesar (perspektif),
  // siklus langkah cepat (fase x2 jarak) + badan condong (runLean).
  const runX1 = interpolate(g, [STARTS[13], STARTS[13] + 180], [780, 580], CL);
  const runW1 = interpolate(g, [STARTS[13], STARTS[13] + 180], [170, 250], CL);
  const runAmt = interpolate(g, [STARTS[13], STARTS[13] + 15, STARTS[13] + 165, STARTS[13] + 180], [0, 1, 1, 0], CL);
  const runPhase1 = ((780 - runX1) / 53) * 2;
  const runX2 = interpolate(g, [STARTS[13] + 20, STARTS[13] + 180], [860, 700], CL);
  const runW2 = interpolate(g, [STARTS[13] + 20, STARTS[13] + 180], [150, 220], CL);
  const runPhase2 = ((860 - runX2) / 53) * 2 + 1.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2294, to: 2498, scale: 1.05, push: 1.03, ox: 540, oy: 1056}]}>
        <GangKampungSet frame={g} fog={0.5} moonShow={0.6} />
        <ContactShadow x={runX2 + 110} opacity={0.4} />
        <PakRT frame={g} g={g} x={runX2} width={runW2} walkAmt={runAmt} walkPhase={runPhase2} runLean={0.9} torch={1} />
        <ContactShadow x={runX1 + 125} opacity={0.5} />
        <Darno frame={g} g={g} x={runX1} width={runW1} walkAmt={runAmt} walkPhase={runPhase1} runLean={0.9} torch={1} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 15 (baris 15) — close-up Yuni berbisik "demi Joko" ================= */
const Shot15: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2498, to: 2641, scale: 1.9, push: 1.02, ox: 540, oy: 1000}]}>
        <RuangTengahSet frame={g} moonShow={0.3} fog={0.3} />
        <BaskomLilin frame={g} flame={0.7} sway={3} />
        <BackGlow left={340} top={700} w={500} h={600} />
        <Yuni frame={g} g={g} x={340} width={420} headDown={0.3} headTurn={0.25} />
        <Fog frame={g} opacity={0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 16 (baris 16) — close-up LILIN MENGECIL + tangan terangkat ================= */
const Shot16: React.FC<{g: number}> = ({g}) => {
  const flame = interpolate(g, [STARTS[15], STARTS[15] + 170], [1, 0.4], CL);
  const holdBack = interpolate(g, [STARTS[15] + 20, STARTS[15] + 70, STARTS[15] + 150, STARTS[15] + 180], [0, 1, 1, 0.6], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2641, to: 2854, scale: 1.7, push: 1.02, ox: 540, oy: 1350}]}>
        <RuangTengahSet frame={g} moonShow={0.3} fog={0.3} />
        <BaskomLilin frame={g} flame={flame} sway={4} />
        {/* tangan Yuni masuk dari tepi kiri, terangkat tapi tidak meniup */}
        <Yuni frame={g} g={g} x={120} pose="sitFloor" holdBack={holdBack} />
        <Fog frame={g} opacity={0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 17 (baris 17) — extreme close-up PANTULAN API di air ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2854, to: 3020, scale: 2.0, push: 1.02, ox: 540, oy: 1412}]}>
        <div style={{position: 'absolute', inset: 0, background: '#0d1a24'}} />
        <BaskomLilin frame={g} flame={1} sway={10} />
        <Fog frame={g} opacity={0.15} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — LILIN PADAM (hentakan pendek) ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  const flame = interpolate(g, [STARTS[17], STARTS[17] + 12], [0.4, 0], CL);
  const dark = interpolate(g, [STARTS[17], STARTS[17] + 30], [0, 0.35], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3020, to: 3086, scale: 1.8, push: 1, ox: 540, oy: 1350}]}>
        <RuangTengahSet frame={g} moonShow={0.3} fog={0.2} />
        <BaskomLilin frame={g} flame={flame} sway={2} />
      </Cam>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dark, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — Yuni dalam gelap memanggil "Mas Darno...?" ================= */
const Shot19: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3086, to: 3139, scale: 1.3, push: 1, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.5} fog={0.2} />
        <BaskomLilin frame={g} flame={0} sway={0} />
        <BackGlow left={380} top={880} opacity={0.1} />
        <ContactShadow x={520} opacity={0.4} />
        <Yuni frame={g} g={g} x={380} pose="sitFloor" headTurn={0.5} leanIn={0.5} />
      </Cam>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.45, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 20 (baris 20) — pintu terbuka, Darno di ambang berkain hitam ================= */
const Shot20: React.FC<{g: number}> = ({g}) => {
  const doorOpen = interpolate(g, [STARTS[19], STARTS[19] + 30], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3139, to: 3348, scale: 1.05, push: 1.02, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} doorOpen={doorOpen} moonShow={0.5} fog={0.3} />
        <BaskomLilin frame={g} flame={0} sway={0} />
        <BackGlow left={180} top={880} opacity={0.15} />
        <ContactShadow x={320} opacity={0.4} />
        <Yuni frame={g} g={g} x={180} coverMouth={0.5} headTurn={0.3} />
        <ContactShadow x={545} opacity={0.5} />
        <Darno frame={g} g={g} x={390} wrapKain={1} freeze={0.6} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 21 (baris 21) — Darno: "kainnya penuh lho" ================= */
const Shot21: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[20], STARTS[20] + 60], [200, 260], CL);
  const walkAmt = interpolate(g, [STARTS[20], STARTS[20] + 12, STARTS[20] + 48, STARTS[20] + 60], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 200) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3348, to: 3469, scale: 1.25, push: 1.03, ox: 600, oy: 1056}]}>
        <RuangTengahSet frame={g} doorOpen={1} moonShow={0.5} fog={0.3} />
        <BaskomLilin frame={g} flame={0} sway={0} />
        <ContactShadow x={walkX + 145} opacity={0.5} />
        <Yuni frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.3} />
        <BackGlow left={520} top={880} />
        <ContactShadow x={675} opacity={0.5} />
        <Darno frame={g} g={g} x={520} wrapKain={1} wrapBulge={1} grip={0.7} headTurn={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 22 (baris 22) — Yuni membuka kain: uang + perhiasan ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  const open = interpolate(g, [STARTS[21] + 5, STARTS[21] + 60], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3469, to: 3651, scale: 1.35, push: 1.05, ox: 540, oy: 1200}]}>
        <RuangTengahSet frame={g} doorOpen={1} moonShow={0.5} fog={0.3} />
        <BackGlow left={340} top={900} />
        <ContactShadow x={485} opacity={0.5} />
        {/* R77: kain HANYA di tangan Yuni — Darno TANPA kain */}
        <Yuni frame={g} g={g} x={340} holdKain={open} headDown={0.25} />
        <div style={{opacity: open}}>
          <UangPerhiasan frame={g} x={568} y={1210} scale={1.1} />
        </div>
        <ContactShadow x={825} opacity={0.5} />
        <Darno frame={g} g={g} x={620} headTurn={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — PAYOFF: bayangan berkepala babi (R76) =================
   Reveal DITAHAN: lampu menyala (0-2 dtk) -> bayangan muncul ->
   kata "berkepala" (f3788) -> kepala berubah manusia->babi (crossfade
   30 frame) + BOOM di mix -> tahan sampai akhir shot. */
const Shot23: React.FC<{g: number}> = ({g}) => {
  const lampLit = interpolate(g, [STARTS[22], STARTS[22] + 60], [0, 1], CL);
  const reveal = interpolate(g, [EVENTS.reveal_23 - 15, EVENTS.reveal_23 + 15], [0, 1], CL);
  const react = interpolate(g, [EVENTS.reveal_23, EVENTS.reveal_23 + 30], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3651, to: 3857, scale: 1.1, push: 1.04, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} doorOpen={1} lampLit={lampLit} moonShow={0.4} fog={0.3} />
        {/* BAYANGAN BESAR di dinding — subjek paling terang */}
        <BayanganBabi frame={g} reveal={reveal} x={420} scale={1.3} />
        <ContactShadow x={455} opacity={0.5} />
        <Darno frame={g} g={g} x={300} headTurn={0.1} />
        <BackGlow left={600} top={880} />
        <ContactShadow x={745} opacity={0.5} />
        <Yuni frame={g} g={g} x={600} grip={1} headTurn={0.6 * react} freeze={0.7 * react} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 24 (baris 24) — Yuni syok: "Mas... bayanganmu..." ================= */
const Shot24: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3863, to: 3939, scale: 1.9, push: 1, ox: 540, oy: 1000}]}>
        <RuangTengahSet frame={g} doorOpen={1} lampLit={1} moonShow={0.3} fog={0.2} />
        <div style={{opacity: 0.5}}>
          <BayanganBabi frame={g} reveal={1} x={540} scale={0.8} />
        </div>
        <BackGlow left={330} top={700} w={500} h={600} />
        <Yuni frame={g} g={g} x={330} width={430} coverMouth={1} tremble={0.5} freeze={0.6} />
        <Fog frame={g} opacity={0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — malam berikutnya: lilin menyala lagi, Joko tidur ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3939, to: 4187, scale: 1.05, push: 1.02, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} kamarOpen={0.75} moonShow={0.5} fog={0.5} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        {/* Joko tidur lewat pintu kamar yang terbuka sedikit */}
        <JokoTidur frame={g} x={45} y={1355} scale={0.85} />
        <BackGlow left={180} top={880} />
        <ContactShadow x={320} opacity={0.5} />
        <Yuni frame={g} g={g} x={180} pose="sitFloor" headTurn={0.15} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — PENUTUP: komposisi Shot 01 + kartu penutup =================
   Kartu penutup HANYA di 2 detik terakhir (closing scene f4535-4586) —
   BUKAN sejak EVENTS.endcard (f4178, sebelum shot ini mulai). */
const Shot26: React.FC<{g: number}> = ({g}) => {
  const cardIn = interpolate(g, [SCENES.closing.from, SCENES.closing.from + 30], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4187, to: 4586, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <RuangTengahSet frame={g} moonShow={0.5} fog={0.5} />
        <BaskomLilin frame={g} flame={1} sway={3} />
        <BackGlow left={180} top={880} />
        <ContactShadow x={320} opacity={0.5} />
        <Yuni frame={g} g={g} x={180} pose="sitFloor" headTurn={0.15} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
      <TitleCard frame={g} lines={['LILIN YANG MENJAGA BABI', '— TAMAT']} small="SILUET MALAM STORIES" show={cardIn} size={54} top="30%" />
    </AbsoluteFill>
  );
};

/* ================= SCENE WRAPPERS (Sequence = scene timeline.json) ================= */
const pick = (g: number, table: [number, number, React.FC<{g: number}>][]) => {
  const hit = table.find(([a, b]) => g >= a && g < b);
  return hit ? hit[2] : table[table.length - 1][2];
};

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.opening.from + frame;
  const C = pick(g, [[0, 254, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[248, 254, Shot01], [254, 480, Shot02], [480, 656, Shot03], [656, 829, Shot04]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[829, 835, Shot04], [835, 1000, Shot05], [1000, 1146, Shot06]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[1146, 1152, Shot06], [1152, 1330, Shot07], [1330, 1530, Shot08], [1530, 1685, Shot09]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[1685, 1691, Shot09], [1691, 1810, Shot10], [1810, 1925, Shot11], [1925, 2052, Shot12], [2052, 2288, Shot13]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[2288, 2294, Shot13], [2294, 2498, Shot14], [2498, 2641, Shot15], [2641, 2848, Shot16]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[2848, 2854, Shot16], [2854, 3020, Shot17], [3020, 3086, Shot18], [3086, 3133, Shot19]]);
  return <C g={g} />;
};
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s7.from + frame;
  const C = pick(g, [[3133, 3139, Shot19], [3139, 3348, Shot20], [3348, 3469, Shot21], [3469, 3651, Shot22], [3651, 3857, Shot23]]);
  return <C g={g} />;
};
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s8.from + frame;
  const C = pick(g, [[3857, 3863, Shot23], [3863, 3939, Shot24], [3939, 4187, Shot25], [4187, 4535, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[4535, 4586, Shot26]]);
  return <C g={g} />;
};

/* ---------------- subtitle (pola Wayang/Memotret: overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        LILIN YANG MENJAGA BABI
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
              {!isNarration && (
                <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)', marginBottom: 8}}>{sub.speaker}</div>
              )}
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

export const LilinYangMenjagaBabiVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence from={SCENES.opening.from} durationInFrames={SCENES.opening.dur}><Opening /></Sequence>
      <Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.dur}><Scene1 /></Sequence>
      <Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.dur}><Scene2 /></Sequence>
      <Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.dur}><Scene3 /></Sequence>
      <Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.dur}><Scene4 /></Sequence>
      <Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.dur}><Scene5 /></Sequence>
      <Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.dur}><Scene6 /></Sequence>
      <Sequence from={SCENES.s7.from} durationInFrames={SCENES.s7.dur}><Scene7 /></Sequence>
      <Sequence from={SCENES.s8.from} durationInFrames={SCENES.s8.dur}><Scene8 /></Sequence>
      <Sequence from={SCENES.closing.from} durationInFrames={SCENES.closing.dur}><Closing /></Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.36) 74%, rgba(0,0,0,0.72) 100%)', pointerEvents: 'none'}} />
      <Subtitles />
      <Audio src={staticFile('assets/mix.wav')} volume={1} />
    </AbsoluteFill>
  );
};
