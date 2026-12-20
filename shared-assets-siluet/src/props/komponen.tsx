import React from 'react';
import {INK, RIM} from '../rig/rig';
import {GROUND, PPM} from '../fx/index';
import {WallPattern, WallKind} from './index';

/* KOMPONEN LENGKAP 2026-12-20 — perintah Paduka "library komplitin semua
   komponen nya biar gak banyak cacat". Parameterized, BUKAN set jadi:
   episode merakit sendiri dari JSON (anti-template). Skala 269 px/m,
   siluet biru-abu berlapis, warna hanya aksen cahaya. Origin tanah-tengah
   kecuali prop genggam (origin titik genggam). Hidup via frame. */
const NEAR = '#0d1126', MID = '#11142a', FAR = '#1a1e38', AMBER = '#ffca7a';
type XY = {x: number; y?: number; s?: number; frame?: number; flip?: boolean};
const wrap = (x: number, y: number, s: number, flip?: boolean) =>
  `translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`;
const shadow = (rx: number) => <ellipse cx="0" cy="8" rx={rx} ry="18" fill="rgba(0,0,0,0.5)" />;

/* ============ KERETA & STASIUN ============ */
/* Gerbong KRL/kereta penumpang tampak samping. Tinggi badan 3,6 m di atas
   rel, lantai 1,1 m, pintu geser 1,3 m, jendela 0,9x0,8 m. lengthM panjang
   terlihat (potongan gerbong boleh < 20 m asli). doorOpen 0..1, lit 0..1,
   passenger = siluet penumpang di jendela, moving = roda berputar+getar,
   headlamp = lampu depan di ujung kanan, nomor = teks nomor gerbong. */
/* Pintu gerbong geser DUA DAUN khas KRL/kereta Indonesia (revisi
   2026-12-20, kritik Paduka pintu kereta terbaca pintu rumah): dua panel
   bertemu celah tengah, jendela kaca vertikal tiap panel, rel atas+bawah
   memanjang ke dinding, panel membuka MENYAMPING masuk kantong dinding
   (bukan berayun, tanpa gagang rumah), ambang lantai sejajar peron,
   lampu indikator di atas pintu, stiker panah arah geser. Origin:
   tengah ambang bawah. Lebar bukaan 1,3 m, tinggi 1,9 m.
   open 0..1, lit 0..1 cahaya interior, interior = tampak dari dalam. */
export const PintuGerbong: React.FC<XY & {open?: number; lit?: number; interior?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, open = 0, lit = 1, interior}) => {
  const H = 1.9 * PPM, half = 0.65 * PPM;
  const blink = open > 0.02 && open < 0.98 ? (Math.sin(frame / 30 * 9) > 0 ? 1 : 0.25) : open >= 0.98 ? 1 : 0.3;
  const panel = (d: number) => {
    const px = d < 0 ? -half : 0;
    return (
      <g key={d} transform={`translate(${d * open * 0.60 * PPM} 0)`}>
        <rect x={px} y={-H} width={half} height={H} fill={interior ? '#1a1e3c' : '#20264a'} />
        <rect x={px} y={-H} width={half} height={H} fill="none" stroke="#05060f" strokeWidth="7" />
        {/* jendela kaca vertikal khas pintu KRL */}
        <rect x={px + 0.13 * PPM} y={-H + 0.16 * PPM} width={0.39 * PPM} height={0.92 * PPM} rx="30"
          fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.30 + 0.62 * lit : 1} />
        <rect x={px + 0.13 * PPM} y={-H + 0.16 * PPM} width={0.39 * PPM} height={0.92 * PPM} rx="30"
          fill="none" stroke="#05060f" strokeWidth="11" />
        <path d={`M${px + 0.20 * PPM} ${-H + 0.98 * PPM} L${px + 0.44 * PPM} ${-H + 0.24 * PPM}`}
          stroke="rgba(255,246,220,0.5)" strokeWidth="9" strokeLinecap="round" />
        {/* rusuk panel bawah + garis aksen, BUKAN panel pintu rumah */}
        {[0.30, 0.48].map((f) => (
          <rect key={f} x={px + 0.07 * PPM} y={-H * f} width={half - 0.14 * PPM} height="9"
            fill="rgba(143,163,200,0.35)" />))}
        <rect x={px} y={-0.30 * PPM} width={half} height="13" fill="rgba(255,214,130,0.4)" />
        {/* karet segel tepi tengah */}
        <rect x={d < 0 ? -0.035 * PPM : 0} y={-H} width={0.035 * PPM} height={H} fill="#03040a" />
        {/* stiker panah arah geser */}
        <g transform={`translate(${px + half / 2} ${-0.52 * PPM})`} opacity="0.85">
          <rect x="-34" y="-24" width="68" height="48" rx="10" fill="rgba(232,220,192,0.9)" />
          <path d={`M${d * 18} 0 L${-d * 14} -13 M${d * 18} 0 L${-d * 14} 13 M${d * 18} 0 H${-d * 16}`}
            stroke="#2a2118" strokeWidth="8" fill="none" strokeLinecap="round" />
        </g>
      </g>);
  };
  return (
    <g transform={wrap(x, y, s, flip)}>
      {/* bukaan + cahaya interior */}
      <rect x={-half} y={-H} width={half * 2} height={H} fill="#03040a" />
      {open > 0 && <rect x={-half} y={-H} width={half * 2} height={H}
        fill={AMBER} opacity={(0.16 + 0.5 * lit) * Math.min(1, open * 1.6)} />}
      {/* kantong dinding tempat panel masuk */}
      {[-1, 1].map((d) => (
        <rect key={d} x={d < 0 ? -half - 0.62 * PPM : half} y={-H - 0.06 * PPM}
          width={0.62 * PPM} height={H + 0.06 * PPM} fill="rgba(5,6,15,0.55)" />))}
      {panel(-1)}{panel(1)}
      {/* rel atas memanjang + rumah motor pintu */}
      <rect x={-1.34 * PPM} y={-H - 0.20 * PPM} width={2.68 * PPM} height={0.15 * PPM} rx="12" fill="#0a0d1e" />
      <rect x={-1.34 * PPM} y={-H - 0.055 * PPM} width={2.68 * PPM} height="8" fill="rgba(143,163,200,0.6)" />
      {[-1.05, -0.55, 0.55, 1.05].map((o) => (
        <circle key={o} cx={o * PPM} cy={-H - 0.12 * PPM} r="11" fill="#39406e" />))}
      {/* lampu indikator di atas pintu */}
      <rect x={-0.16 * PPM} y={-H - 0.38 * PPM} width={0.32 * PPM} height={0.13 * PPM} rx="16" fill="#0a0d1e" />
      <circle cx={-0.07 * PPM} cy={-H - 0.315 * PPM} r="17" fill="#e03a2e" opacity={blink} />
      <circle cx={0.07 * PPM} cy={-H - 0.315 * PPM} r="17" fill="#3ecf6e" opacity={open >= 0.98 ? 1 : 0.18} />
      {/* ambang lantai gerbong sejajar peron + garis kuning keselamatan */}
      <rect x={-1.34 * PPM} y={-0.045 * PPM} width={2.68 * PPM} height={0.09 * PPM} fill="#39406e" />
      <rect x={-half} y={-0.045 * PPM} width={half * 2} height="10" fill="rgba(255,214,130,0.85)" />
      <rect x={-1.34 * PPM} y={0.045 * PPM} width={2.68 * PPM} height="7" fill="rgba(143,163,200,0.5)" />
    </g>);
};

export const KeretaGerbong: React.FC<XY & {lengthM?: number; doorOpen?: number; lit?: number;
  passenger?: boolean; moving?: number; headlamp?: boolean; nomor?: string; pantograph?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, lengthM = 6, doorOpen = 0, lit = 1,
  passenger, moving = 0, headlamp, nomor, pantograph}) => {
  const t = frame / 30;
  const W = lengthM * PPM, bodyTop = -3.55 * PPM, bodyBot = -1.05 * PPM;
  const vib = moving > 0 ? Math.sin(t * 30) * 2.2 * moving : 0;
  const winN = Math.max(3, Math.floor(lengthM / 1.02));
  const bogie = (cx: number) => (
    <g key={cx}>
      <rect x={cx - 0.95 * PPM} y={-1.02 * PPM} width={1.9 * PPM} height={0.42 * PPM} rx="14" fill="#070912" />
      {[-0.55, 0.55].map((o) => (
        <g key={o}>
          <circle cx={cx + o * PPM} cy={-0.42 * PPM} r={0.42 * PPM} fill="#05060d" stroke="#2c3260" strokeWidth="9" />
          <g transform={`rotate(${moving * frame * 16} ${cx + o * PPM} ${-0.42 * PPM})`} stroke="#232847" strokeWidth="8" strokeLinecap="round">
            {[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a} ${cx + o * PPM} ${-0.42 * PPM})`}
              d={`M${cx + o * PPM - 0.34 * PPM} ${-0.42 * PPM} L${cx + o * PPM + 0.34 * PPM} ${-0.42 * PPM}`} />)}
          </g>
          <circle cx={cx + o * PPM} cy={-0.42 * PPM} r="16" fill="#39406e" />
        </g>))}
      <path d={`M${cx - 0.7 * PPM} ${-1.0 * PPM} l${0.24 * PPM} ${0.3 * PPM} M${cx + 0.7 * PPM} ${-1.0 * PPM} l${-0.24 * PPM} ${0.3 * PPM}`}
        stroke="#232847" strokeWidth="12" />
    </g>);
  return (
    <g transform={wrap(x, y + vib, s, flip)}>
      {shadow(W * 0.52)}
      {bogie(-W / 2 + 1.25 * PPM)}{bogie(W / 2 - 1.25 * PPM)}
      {/* badan */}
      <path d={`M${-W / 2} ${bodyBot} L${-W / 2} ${bodyTop + 0.35 * PPM} Q${-W / 2} ${bodyTop} ${-W / 2 + 0.4 * PPM} ${bodyTop}
        L${W / 2 - 0.4 * PPM} ${bodyTop} Q${W / 2} ${bodyTop} ${W / 2} ${bodyTop + 0.35 * PPM} L${W / 2} ${bodyBot} Z`} fill={MID} />
      {/* atap melengkung + AC */}
      <path d={`M${-W / 2 - 10} ${bodyTop + 0.32 * PPM} Q0 ${bodyTop - 0.42 * PPM} ${W / 2 + 10} ${bodyTop + 0.32 * PPM}
        L${W / 2 - 30} ${bodyTop + 0.1 * PPM} Q0 ${bodyTop - 0.2 * PPM} ${-W / 2 + 30} ${bodyTop + 0.1 * PPM} Z`} fill="#0a0d1e" />
      <rect x={-0.9 * PPM} y={bodyTop - 0.34 * PPM} width={1.8 * PPM} height={0.3 * PPM} rx="16" fill="#0a0d1e" />
      {pantograph && <path d={`M${0.6 * PPM} ${bodyTop - 0.3 * PPM} L${1.05 * PPM} ${bodyTop - 0.95 * PPM} L${1.5 * PPM} ${bodyTop - 0.3 * PPM}
        M${0.78 * PPM} ${bodyTop - 0.95 * PPM} H${1.32 * PPM}`} stroke="#232847" strokeWidth="11" fill="none" strokeLinecap="round" />}
      {/* garis aksen + rok bawah */}
      <rect x={-W / 2} y={-1.32 * PPM} width={W} height="14" fill="rgba(255,214,130,0.35)" />
      <rect x={-W / 2} y={bodyBot - 0.16 * PPM} width={W} height={0.16 * PPM} fill="#0a0d1e" />
      <path d={`M${-W / 2} ${bodyTop + 0.3 * PPM} Q0 ${bodyTop - 0.38 * PPM} ${W / 2} ${bodyTop + 0.3 * PPM}`}
        stroke={RIM} strokeWidth="4" fill="none" opacity="0.8" />
      {/* jendela menyala berderet */}
      {Array.from({length: winN}, (_, i) => {
        const wx = -W / 2 + (i + 0.5) * (W / winN);
        if (Math.abs(wx) < 0.85 * PPM) return null; // ruang pintu tengah
        return (
          <g key={i}>
            <rect x={wx - 0.42 * PPM} y={-3.05 * PPM} width={0.84 * PPM} height={0.95 * PPM} rx="26"
              fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.28 + 0.67 * lit : 1} />
            {passenger && lit > 0 && i % 2 === 0 && (
              <g fill="rgba(10,8,4,0.85)">
                <circle cx={wx + (i % 4 - 1) * 26} cy={-2.62 * PPM} r={0.17 * PPM} />
                <path d={`M${wx - 0.3 * PPM} ${-2.1 * PPM} q${0.3 * PPM} ${-0.42 * PPM} ${0.6 * PPM} 0 Z`} />
              </g>)}
            <rect x={wx - 0.42 * PPM} y={-3.05 * PPM} width={0.84 * PPM} height={0.95 * PPM} rx="26"
              fill="none" stroke="#0a0d1e" strokeWidth="10" />
          </g>);
      })}
      {/* pintu geser dua daun KRL (komponen PintuGerbong) */}
      <PintuGerbong x={0} y={bodyBot} s={1} frame={frame} open={doorOpen} lit={lit} />
      {nomor && <text x={-W / 2 + 0.28 * PPM} y={-1.55 * PPM} fontFamily="Arial" fontWeight="700"
        fontSize="44" fill="rgba(255,240,210,0.75)">{nomor}</text>}
      {headlamp && (<g>
        <circle cx={W / 2 - 0.24 * PPM} cy={-2.2 * PPM} r="34" fill="#ffd98a" />
        <path d={`M${W / 2} ${-2.45 * PPM} L${W / 2 + 2.4 * PPM} ${-2.9 * PPM} L${W / 2 + 2.4 * PPM} ${-1.1 * PPM} L${W / 2} ${-1.95 * PPM} Z`}
          fill="rgba(255,205,110,0.12)" />
        <circle cx={W / 2 - 0.24 * PPM} cy={-1.62 * PPM} r="17" fill="#c22e2e" />
      </g>)}
    </g>
  );
};

/* Rel kereta: variant samping (dua rel + bantalan memanjang frame) /
   perspektif (rel menuju titik hilang). wM panjang terlihat. */
export const RelKereta: React.FC<XY & {wM?: number; variant?: 'samping' | 'perspektif'}> =
({x, y = GROUND, s = 1, flip, wM = 6, variant = 'samping'}) => {
  const W = wM * PPM;
  if (variant === 'perspektif') return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M${-1.5 * PPM} 0 L${-0.16 * PPM} ${-3.4 * PPM} L${0.16 * PPM} ${-3.4 * PPM} L${1.5 * PPM} 0 Z`} fill="#0a0c16" />
      {Array.from({length: 9}, (_, i) => {
        const f = i / 8, yy = -f * 3.3 * PPM, hw = (1.42 - f * 1.24) * PPM;
        return <rect key={i} x={-hw} y={yy - 10} width={hw * 2} height={20 - f * 13} fill="#141830" />;
      })}
      <path d={`M${-0.72 * PPM} 0 L${-0.09 * PPM} ${-3.4 * PPM} M${0.72 * PPM} 0 L${0.09 * PPM} ${-3.4 * PPM}`}
        stroke="#8fa3c8" strokeWidth="11" opacity="0.75" />
      <path d={`M${-0.72 * PPM} 0 L${-0.09 * PPM} ${-3.4 * PPM} M${0.72 * PPM} 0 L${0.09 * PPM} ${-3.4 * PPM}`}
        stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
    </g>);
  return (
    <g transform={wrap(x, y, s, flip)}>
      <rect x={-W / 2} y={-0.34 * PPM} width={W} height={0.36 * PPM} fill="#0a0c16" />
      {Array.from({length: Math.floor(wM / 0.65)}, (_, i) => (
        <rect key={i} x={-W / 2 + i * 0.65 * PPM} y={-0.3 * PPM} width={0.3 * PPM} height={0.3 * PPM} fill="#141830" />))}
      {[-0.26, -0.06].map((hm) => (
        <g key={hm}>
          <rect x={-W / 2} y={hm * PPM - 8} width={W} height="15" fill="#39406e" />
          <rect x={-W / 2} y={hm * PPM - 8} width={W} height="5" fill="rgba(255,214,130,0.55)" />
        </g>))}
    </g>);
};

/* Sinyal kereta tiang 3,6 m: lampu merah/hijau bergantian via state. */
export const SinyalKereta: React.FC<XY & {lampu?: 'merah' | 'hijau' | 'kuning'; kedip?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, lampu = 'merah', kedip}) => {
  const on = kedip ? (Math.sin(frame / 30 * 6) > 0 ? 1 : 0.15) : 1;
  const col = lampu === 'merah' ? '#e03a2e' : lampu === 'hijau' ? '#3ecf6e' : '#ffb02e';
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(70)}
      <rect x="-13" y={-3.6 * PPM} width="26" height={3.6 * PPM} fill="#1a1e38" />
      <rect x="-52" y={-3.95 * PPM} width="104" height={0.95 * PPM} rx="26" fill="#070912" />
      {['merah', 'kuning', 'hijau'].map((c, i) => (
        <circle key={c} cx="0" cy={(-3.72 + i * 0.3) * PPM} r="30"
          fill={c === lampu ? col : '#141830'} opacity={c === lampu ? on : 1} />))}
      {on > 0.5 && <ellipse cx="0" cy={(-3.72 + ['merah', 'kuning', 'hijau'].indexOf(lampu) * 0.3) * PPM}
        rx="130" ry="130" fill="url(#glow)" opacity="0.5" />}
      <path d={`M-52 ${-3.0 * PPM} h104 M-30 ${-0.4 * PPM} h60 M-30 ${-1.1 * PPM} h60 M-30 ${-1.8 * PPM} h60`}
        stroke="#232847" strokeWidth="9" />
    </g>);
};

/* Kanopi peron: atap miring di tiang, lampu gantung berderet. wM lebar. */
export const KanopiStasiun: React.FC<XY & {wM?: number; lit?: number; tiang?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 6, lit = 1, tiang = 3}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {Array.from({length: tiang}, (_, i) => {
        const px = -W / 2 + (i + 0.5) * (W / tiang);
        return <g key={i}>
          <rect x={px - 17} y={-3.4 * PPM} width="34" height={3.4 * PPM} fill="#1a1e38" />
          <path d={`M${px} ${-3.4 * PPM} l${-0.55 * PPM} ${0.5 * PPM} M${px} ${-3.4 * PPM} l${0.55 * PPM} ${0.5 * PPM}`}
            stroke={NEAR} strokeWidth="20" />
        </g>;
      })}
      <path d={`M${-W / 2 - 40} ${-3.55 * PPM} L${W / 2 + 40} ${-3.85 * PPM} L${W / 2 + 40} ${-3.62 * PPM} L${-W / 2 - 40} ${-3.32 * PPM} Z`} fill="#0a0d1e" />
      <path d={`M${-W / 2 - 40} ${-3.55 * PPM} L${W / 2 + 40} ${-3.85 * PPM}`} stroke={RIM} strokeWidth="4" opacity="0.8" />
      {Array.from({length: Math.max(2, Math.floor(wM / 1.6))}, (_, i) => {
        const lx = -W / 2 + (i + 0.5) * (W / Math.max(2, Math.floor(wM / 1.6)));
        const ly = -3.42 * PPM - (lx / W) * 0.3 * PPM;
        const on = lit * (0.9 + 0.1 * Math.sin(t * 8 + i * 2));
        return <g key={i}>
          <path d={`M${lx} ${ly} v44`} stroke={NEAR} strokeWidth="9" />
          <ellipse cx={lx} cy={ly + 62} rx="42" ry="20" fill={AMBER} opacity={on} />
          {lit > 0 && <ellipse cx={lx} cy={ly + 90} rx="210" ry="170" fill="url(#glow)" opacity={0.55 * on} />}
        </g>;
      })}
    </g>);
};

/* Papan nama stasiun gantung: teks besar + sub (PERON 3 dll). */
export const PapanStasiun: React.FC<XY & {text: string; sub?: string; lit?: number}> =
({x, y = GROUND, s = 1, flip, text, sub, lit = 1}) => (
  <g transform={wrap(x, y, s, flip)}>
    <path d={`M${-1.15 * PPM} ${-3.5 * PPM} v${0.55 * PPM} M${1.15 * PPM} ${-3.5 * PPM} v${0.55 * PPM}`}
      stroke={NEAR} strokeWidth="13" />
    <rect x={-1.5 * PPM} y={-2.98 * PPM} width={3 * PPM} height={0.92 * PPM} rx="18"
      fill={lit > 0 ? '#1c2145' : '#0a0d1e'} stroke="#39406e" strokeWidth="7" />
    <text x="0" y={-2.52 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
      fontSize="86" letterSpacing="3" fill={lit > 0 ? '#ffe9bd' : '#5a648f'}>{text}</text>
    {sub && <text x="0" y={-2.2 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="700"
      fontSize="46" letterSpacing="6" fill={lit > 0 ? AMBER : '#454e78'}>{sub}</text>}
  </g>);

/* Jam stasiun dua sisi di tiang 3,2 m. hour/minute jarum. */
export const JamStasiun: React.FC<XY & {hour?: number; minute?: number; lit?: number}> =
({x, y = GROUND, s = 1, flip, hour = 23, minute = 57, lit = 1}) => {
  const ha = ((hour % 12) + minute / 60) * 30 - 90, ma = minute * 6 - 90;
  const pt = (a: number, r: number) => `${Math.cos(a * Math.PI / 180) * r} ${Math.sin(a * Math.PI / 180) * r}`;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(60)}
      <rect x="-15" y={-3.2 * PPM} width="30" height={3.2 * PPM} fill={NEAR} />
      <g transform={`translate(0 ${-3.55 * PPM})`}>
        {lit > 0 && <ellipse cx="0" cy="0" rx="230" ry="230" fill="url(#glow)" opacity={0.6 * lit} />}
        <circle r={0.52 * PPM} fill="#0a0d1e" />
        <circle r={0.44 * PPM} fill={lit > 0 ? '#f3e2b8' : '#232847'} opacity={lit > 0 ? 0.92 : 1} />
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M${pt(i * 30 - 90, 0.36 * PPM)} L${pt(i * 30 - 90, 0.42 * PPM)}`}
            stroke="#0a0d1e" strokeWidth={i % 3 === 0 ? 11 : 6} />))}
        <path d={`M0 0 L${pt(ha, 0.24 * PPM)}`} stroke="#0a0d1e" strokeWidth="17" strokeLinecap="round" />
        <path d={`M0 0 L${pt(ma, 0.36 * PPM)}`} stroke="#0a0d1e" strokeWidth="11" strokeLinecap="round" />
        <circle r="13" fill="#c22e2e" />
      </g>
    </g>);
};

/* Loket stasiun: bilik kaca, jendela layanan, petugas siluet opsional. */
export const LoketStasiun: React.FC<XY & {lit?: number; petugas?: boolean; tutup?: number; text?: string}> =
({x, y = GROUND, s = 1, frame = 0, flip, lit = 1, petugas, tutup = 0, text = 'LOKET'}) => (
  <g transform={wrap(x, y, s, flip)}>
    {shadow(1.15 * PPM)}
    <rect x={-1.05 * PPM} y={-2.7 * PPM} width={2.1 * PPM} height={2.7 * PPM} fill={MID} />
    <path d={`M${-1.2 * PPM} ${-2.7 * PPM} L0 ${-3.25 * PPM} L${1.2 * PPM} ${-2.7 * PPM} Z`} fill="#0a0d1e" />
    <rect x={-0.82 * PPM} y={-2.42 * PPM} width={1.64 * PPM} height={1.15 * PPM}
      fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.3 + 0.6 * lit : 1} />
    {petugas && lit > 0 && <g fill="rgba(10,8,4,0.88)">
      <circle cx={0.18 * PPM} cy={-1.86 * PPM} r={0.19 * PPM} />
      <path d={`M${-0.16 * PPM} ${-1.27 * PPM} q${0.34 * PPM} ${-0.5 * PPM} ${0.68 * PPM} 0 Z`} />
      <path d={`M${-0.02 * PPM} ${-2.08 * PPM} q${0.2 * PPM} ${-0.12 * PPM} ${0.4 * PPM} 0 l0 ${0.07 * PPM} l${-0.4 * PPM} 0 Z`} />
    </g>}
    <path d={`M0 ${-2.42 * PPM} V${-1.27 * PPM} M${-0.82 * PPM} ${-1.85 * PPM} H${0.82 * PPM}`}
      stroke="#0a0d1e" strokeWidth="11" />
    {tutup > 0 && <rect x={-0.82 * PPM} y={-2.42 * PPM} width={1.64 * PPM} height={1.15 * PPM * tutup} fill="#141830" />}
    <rect x={-0.95 * PPM} y={-1.24 * PPM} width={1.9 * PPM} height={0.14 * PPM} fill="#0a0d1e" />
    <rect x={-0.3 * PPM} y={-1.08 * PPM} width={0.6 * PPM} height={0.42 * PPM} fill="#03040a" />
    <text x="0" y={-2.56 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
      fontSize="52" letterSpacing="8" fill={lit > 0 ? '#ffe9bd' : '#5a648f'}>{text}</text>
    <path d={`M${-1.05 * PPM} ${-2.7 * PPM} H${1.05 * PPM}`} stroke={RIM} strokeWidth="3" opacity="0.6" />
  </g>);

/* Bangku peron besi 1,8 m, sandaran. */
export const BangkuPeron: React.FC<XY & {wM?: number}> = ({x, y = GROUND, s = 1, flip, wM = 1.8}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(W * 0.55)}
      {[0.62, 0.82].map((hm) => <rect key={hm} x={-W / 2} y={-hm * PPM} width={W} height="17" rx="8" fill="#232847" />)}
      <rect x={-W / 2} y={-0.46 * PPM} width={W} height="20" rx="9" fill={MID} />
      {[-W / 2 + 30, W / 2 - 30].map((lx) => (
        <path key={lx} d={`M${lx} ${-0.9 * PPM} V0 M${lx} ${-0.46 * PPM} l${lx < 0 ? -26 : 26} ${0.46 * PPM}`}
          stroke="#232847" strokeWidth="17" />))}
      <path d={`M${-W / 2} ${-0.84 * PPM} H${W / 2}`} stroke={RIM} strokeWidth="3" opacity="0.5" />
    </g>);
};

/* Tepi peron: lantai semen, garis kuning, tactile paving, bibir peron. */
export const Peron: React.FC<XY & {wM?: number; basah?: number}> =
({x, y = GROUND, s = 1, flip, wM = 6, basah = 0}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <rect x={-W / 2} y={-0.16 * PPM} width={W} height={0.9 * PPM} fill="#10142c" />
      <rect x={-W / 2} y={-0.16 * PPM} width={W} height="12" fill="rgba(255,214,130,0.22)" />
      <rect x={-W / 2} y={0.14 * PPM} width={W} height="16" fill="#d8a83a" opacity="0.75" />
      {Array.from({length: Math.floor(wM / 0.4)}, (_, i) => (
        <circle key={i} cx={-W / 2 + (i + 0.5) * 0.4 * PPM} cy={0.34 * PPM} r="11" fill="#232847" />))}
      {basah > 0 && <rect x={-W / 2} y={-0.1 * PPM} width={W} height={0.5 * PPM}
        fill="rgba(160,180,230,0.10)" opacity={basah} />}
    </g>);
};

/* Tiang lampu peron ganda 4 m. */
export const TiangLampuPeron: React.FC<XY & {lit?: number; kedip?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, lit = 1, kedip}) => {
  const on = lit * (kedip ? (Math.sin(frame / 30 * 20) > 0.1 ? 1 : 0.12) : 0.94);
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(60)}
      <rect x="-14" y={-4 * PPM} width="28" height={4 * PPM} fill="#1a1e38" />
      <path d={`M0 ${-4 * PPM} q${-0.62 * PPM} ${-0.16 * PPM} ${-0.72 * PPM} ${0.12 * PPM}
        M0 ${-4 * PPM} q${0.62 * PPM} ${-0.16 * PPM} ${0.72 * PPM} ${0.12 * PPM}`}
        stroke={NEAR} strokeWidth="17" fill="none" strokeLinecap="round" />
      {[-0.72, 0.72].map((o) => (
        <g key={o}>
          <ellipse cx={o * PPM} cy={-3.82 * PPM} rx="52" ry="24" fill={AMBER} opacity={on} />
          {lit > 0 && <ellipse cx={o * PPM} cy={-3.6 * PPM} rx="240" ry="200" fill="url(#glow)" opacity={0.6 * on} />}
        </g>))}
    </g>);
};

/* ============ KENDARAAN ============ */
const roda = (cx: number, r: number, spin: number) => (
  <g key={cx}>
    <circle cx={cx} cy={-r} r={r} fill="#05060d" stroke="#2c3260" strokeWidth="9" />
    <g transform={`rotate(${spin} ${cx} ${-r})`} stroke="#3a4176" strokeWidth="8" strokeLinecap="round">
      {[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a} ${cx} ${-r})`}
        d={`M${cx - r * 0.72} ${-r} L${cx + r * 0.72} ${-r}`} />)}
    </g>
    <circle cx={cx} cy={-r} r={r * 0.2} fill="#39406e" />
  </g>);

/* Mobil/angkot tampak samping 4,2 m. variant sedan/angkot/pikap, lampOn,
   moving roda, penumpang siluet. Menghadap +x. */
export const Mobil: React.FC<XY & {variant?: 'sedan' | 'angkot' | 'pikap'; lampOn?: boolean;
  moving?: number; penumpang?: boolean; text?: string}> =
({x, y = GROUND, s = 1, frame = 0, flip, variant = 'sedan', lampOn = true, moving = 0, penumpang, text}) => {
  const spin = moving * frame * 15;
  const vib = moving > 0 ? Math.sin(frame / 30 * 24) * 1.6 : 0;
  return (
    <g transform={wrap(x, y + vib, s, flip)}>
      {shadow(2.15 * PPM)}
      {roda(-1.35 * PPM, 0.34 * PPM, spin)}{roda(1.35 * PPM, 0.34 * PPM, spin)}
      {variant === 'sedan' && (<g>
        <path d={`M${-2.1 * PPM} ${-0.55 * PPM} C${-2.15 * PPM} ${-0.95 * PPM} ${-1.7 * PPM} ${-1.02 * PPM} ${-1.15 * PPM} ${-1.05 * PPM}
          C${-0.85 * PPM} ${-1.42 * PPM} ${-0.4 * PPM} ${-1.52 * PPM} ${0.15 * PPM} ${-1.52 * PPM}
          C${0.75 * PPM} ${-1.52 * PPM} ${1.05 * PPM} ${-1.3 * PPM} ${1.45 * PPM} ${-1.08 * PPM}
          C${1.9 * PPM} ${-1.02 * PPM} ${2.12 * PPM} ${-0.9 * PPM} ${2.1 * PPM} ${-0.55 * PPM}
          L${1.78 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${0.92 * PPM} ${-0.5 * PPM}
          L${-0.92 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${-1.78 * PPM} ${-0.5 * PPM} Z`} fill={MID} />
        <path d={`M${-0.95 * PPM} ${-1.08 * PPM} C${-0.7 * PPM} ${-1.38 * PPM} ${-0.35 * PPM} ${-1.44 * PPM} ${0.1 * PPM} ${-1.44 * PPM}
          C${0.6 * PPM} ${-1.44 * PPM} ${0.88 * PPM} ${-1.28 * PPM} ${1.18 * PPM} ${-1.08 * PPM} Z`}
          fill={lampOn ? AMBER : '#05060f'} opacity={lampOn ? 0.55 : 1} />
        <path d={`M${0.12 * PPM} ${-1.44 * PPM} V${-1.08 * PPM}`} stroke="#0a0d1e" strokeWidth="12" />
        {penumpang && <g fill="rgba(10,8,4,0.9)"><circle cx={0.55 * PPM} cy={-1.24 * PPM} r={0.15 * PPM} />
          <path d={`M${0.32 * PPM} ${-1.08 * PPM} q${0.23 * PPM} ${-0.3 * PPM} ${0.46 * PPM} 0 Z`} /></g>}
      </g>)}
      {variant !== 'sedan' && (<g>
        <path d={variant === 'angkot'
          ? `M${-2.05 * PPM} ${-0.5 * PPM} L${-2.05 * PPM} ${-1.9 * PPM} Q${-2.05 * PPM} ${-2.05 * PPM} ${-1.85 * PPM} ${-2.05 * PPM}
             L${1.1 * PPM} ${-2.05 * PPM} C${1.6 * PPM} ${-2.0 * PPM} ${1.95 * PPM} ${-1.6 * PPM} ${2.08 * PPM} ${-1.15 * PPM}
             L${2.1 * PPM} ${-0.55 * PPM} L${1.78 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${0.92 * PPM} ${-0.5 * PPM}
             L${-0.92 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${-1.78 * PPM} ${-0.5 * PPM} Z`
          : `M${-2.1 * PPM} ${-0.5 * PPM} L${-2.1 * PPM} ${-1.05 * PPM} L${0.1 * PPM} ${-1.05 * PPM} L${0.1 * PPM} ${-1.75 * PPM}
             L${1.15 * PPM} ${-1.75 * PPM} C${1.6 * PPM} ${-1.7 * PPM} ${1.95 * PPM} ${-1.35 * PPM} ${2.08 * PPM} ${-1.0 * PPM}
             L${2.1 * PPM} ${-0.55 * PPM} L${1.78 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${0.92 * PPM} ${-0.5 * PPM}
             L${-0.92 * PPM} ${-0.5 * PPM} A${0.44 * PPM} ${0.44 * PPM} 0 0 0 ${-1.78 * PPM} ${-0.5 * PPM} Z`} fill={MID} />
        {variant === 'angkot' ? (<g>
          {[-1.55, -0.75, 0.05].map((wx) => (
            <rect key={wx} x={wx * PPM} y={-1.82 * PPM} width={0.62 * PPM} height={0.58 * PPM} rx="14"
              fill={lampOn ? AMBER : '#05060f'} opacity={lampOn ? 0.6 : 1} />))}
          <path d={`M${0.95 * PPM} ${-1.85 * PPM} L${1.55 * PPM} ${-1.35 * PPM} L${0.95 * PPM} ${-1.3 * PPM} Z`}
            fill={lampOn ? AMBER : '#05060f'} opacity={lampOn ? 0.6 : 1} />
          <rect x={-2.05 * PPM} y={-1.12 * PPM} width={4.15 * PPM} height="13" fill="rgba(255,214,130,0.4)" />
          {text && <text x={-0.75 * PPM} y={-0.72 * PPM} textAnchor="middle" fontFamily="Arial"
            fontWeight="800" fontSize="52" fill="rgba(255,240,210,0.8)">{text}</text>}
        </g>) : (<g>
          <path d={`M${0.32 * PPM} ${-1.62 * PPM} L${1.05 * PPM} ${-1.62 * PPM} L${1.45 * PPM} ${-1.18 * PPM} L${0.32 * PPM} ${-1.18 * PPM} Z`}
            fill={lampOn ? AMBER : '#05060f'} opacity={lampOn ? 0.55 : 1} />
          <path d={`M${-2.0 * PPM} ${-1.05 * PPM} V${-0.62 * PPM} M${-1.2 * PPM} ${-1.05 * PPM} V${-0.62 * PPM} M${-0.4 * PPM} ${-1.05 * PPM} V${-0.62 * PPM}`}
            stroke="#0a0d1e" strokeWidth="10" />
        </g>)}
      </g>)}
      <ellipse cx={2.02 * PPM} cy={-0.82 * PPM} rx="30" ry="20" fill="#ffd98a" opacity={lampOn ? 1 : 0.25} />
      {lampOn && <path d={`M${2.1 * PPM} ${-0.95 * PPM} L${3.6 * PPM} ${-0.75 * PPM} L${3.6 * PPM} ${-0.15 * PPM} L${2.1 * PPM} ${-0.65 * PPM} Z`}
        fill="rgba(255,205,110,0.10)" />}
      <rect x={-2.12 * PPM} y={-0.92 * PPM} width="20" height="34" rx="8" fill="#c22e2e" opacity="0.9" />
      <path d={`M${-1.9 * PPM} ${-0.52 * PPM} H${1.9 * PPM}`} stroke={RIM} strokeWidth="3" opacity="0.45" />
    </g>);
};

/* Becak 2,2 m: bak penumpang + atap lipat + sepeda belakang. */
export const Becak: React.FC<XY & {moving?: number; penumpang?: boolean; atap?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, moving = 0, penumpang, atap = 1}) => {
  const spin = moving * frame * 13;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(1.25 * PPM)}
      {roda(-0.72 * PPM, 0.33 * PPM, spin)}{roda(0.78 * PPM, 0.33 * PPM, spin)}
      <path d={`M${-1.15 * PPM} ${-0.62 * PPM} L${-1.05 * PPM} ${-1.18 * PPM} L${0.05 * PPM} ${-1.18 * PPM}
        L${0.18 * PPM} ${-0.62 * PPM} Q${-0.5 * PPM} ${-0.42 * PPM} ${-1.15 * PPM} ${-0.62 * PPM} Z`} fill="#1c2145" />
      <rect x={-1.02 * PPM} y={-1.3 * PPM} width={1.0 * PPM} height={0.16 * PPM} rx="12" fill="#0a0d1e" />
      {penumpang && <g fill={INK}><circle cx={-0.55 * PPM} cy={-1.52 * PPM} r={0.17 * PPM} />
        <path d={`M${-0.82 * PPM} ${-1.18 * PPM} q${0.27 * PPM} ${-0.42 * PPM} ${0.54 * PPM} 0 Z`} /></g>}
      {atap > 0 && <path d={`M${-1.22 * PPM} ${-1.28 * PPM} Q${-0.55 * PPM} ${-2.05 * PPM} ${0.16 * PPM} ${-1.5 * PPM}
        L${0.02 * PPM} ${-1.3 * PPM} Q${-0.55 * PPM} ${-1.78 * PPM} ${-1.08 * PPM} ${-1.18 * PPM} Z`}
        fill="#0a0d1e" opacity={0.35 + 0.65 * atap} />}
      <path d={`M${0.1 * PPM} ${-0.85 * PPM} L${0.78 * PPM} ${-0.33 * PPM} M${0.35 * PPM} ${-1.05 * PPM} L${0.62 * PPM} ${-0.55 * PPM}
        M${0.3 * PPM} ${-1.12 * PPM} h${0.42 * PPM}`} stroke={NEAR} strokeWidth="16" strokeLinecap="round" fill="none" />
      <ellipse cx={0.42 * PPM} cy={-1.16 * PPM} rx={0.24 * PPM} ry="17" fill={INK} />
      <circle cx={0.62 * PPM} cy={-0.55 * PPM} r="26" fill="none" stroke="#39406e" strokeWidth="9" />
      <ellipse cx={-1.12 * PPM} cy={-0.85 * PPM} rx="16" ry="24" fill="#ffd98a" opacity="0.9" />
    </g>);
};

/* Perahu kayu 4,5 m di air: lambung, tiang, layar/jaring, lentera haluan.
   y = garis air. ombak = amplitudo goyang. */
export const Perahu: React.FC<XY & {layar?: number; lentera?: boolean; ombak?: number; nelayan?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, layar = 0.6, lentera, ombak = 1, nelayan}) => {
  const t = frame / 30, bob = Math.sin(t * 1.4) * 9 * ombak, rot = Math.sin(t * 1.1) * 1.6 * ombak;
  return (
    <g transform={`${wrap(x, y + bob, s, flip)} rotate(${rot})`}>
      <path d={`M${-2.25 * PPM} ${-0.55 * PPM} Q${-1.6 * PPM} ${0.28 * PPM} 0 ${0.34 * PPM}
        Q${1.7 * PPM} ${0.28 * PPM} ${2.3 * PPM} ${-0.72 * PPM} L${1.95 * PPM} ${-0.78 * PPM}
        Q0 ${-0.42 * PPM} ${-1.9 * PPM} ${-0.72 * PPM} Z`} fill={MID} />
      <path d={`M${-2.25 * PPM} ${-0.55 * PPM} Q0 ${-0.18 * PPM} ${2.3 * PPM} ${-0.72 * PPM}`}
        stroke={RIM} strokeWidth="4" fill="none" opacity="0.7" />
      {[-1.4, -0.5, 0.4, 1.3].map((px) => (
        <path key={px} d={`M${px * PPM} ${-0.62 * PPM} q${0.1 * PPM} ${0.5 * PPM} ${0.02 * PPM} ${0.85 * PPM}`}
          stroke="#0a0d1e" strokeWidth="10" fill="none" />))}
      <path d={`M${-0.15 * PPM} ${-0.6 * PPM} V${-3.1 * PPM}`} stroke={NEAR} strokeWidth="17" strokeLinecap="round" />
      {layar > 0 && <path d={`M${-0.05 * PPM} ${-3.05 * PPM} Q${(0.4 + layar) * PPM} ${-2.1 * PPM} ${0.75 * PPM} ${-0.85 * PPM}
        L${-0.05 * PPM} ${-0.85 * PPM} Z`} fill="#1c2145" opacity={0.55 + 0.45 * layar} />}
      <path d={`M${-0.15 * PPM} ${-3.1 * PPM} L${-1.95 * PPM} ${-0.7 * PPM} M${-0.15 * PPM} ${-3.1 * PPM} L${2.05 * PPM} ${-0.8 * PPM}`}
        stroke="rgba(160,175,220,0.35)" strokeWidth="5" />
      {nelayan && <g fill={INK}><circle cx={-1.05 * PPM} cy={-1.28 * PPM} r={0.17 * PPM} />
        <path d={`M${-1.32 * PPM} ${-0.62 * PPM} q${0.05 * PPM} ${-0.55 * PPM} ${0.27 * PPM} ${-0.55 * PPM}
          q${0.22 * PPM} 0 ${0.27 * PPM} ${0.55 * PPM} Z`} />
        <path d={`M${-1.38 * PPM} ${-1.42 * PPM} h${0.66 * PPM} l${-0.14 * PPM} ${-0.14 * PPM} h${-0.38 * PPM} Z`} /></g>}
      {lentera && <g>
        <ellipse cx={2.05 * PPM} cy={-1.15 * PPM} rx="150" ry="130" fill="url(#glow)" opacity="0.8" />
        <path d={`M${2.05 * PPM} ${-0.78 * PPM} v${-0.3 * PPM}`} stroke={NEAR} strokeWidth="10" />
        <rect x={2.05 * PPM - 26} y={-1.38 * PPM} width="52" height="66" rx="12" fill={AMBER} opacity="0.95" />
      </g>}
    </g>);
};

/* Sepeda ontel 1,75 m. */
export const Sepeda: React.FC<XY & {moving?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, moving = 0}) => {
  const spin = moving * frame * 14;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(0.95 * PPM)}
      {roda(-0.58 * PPM, 0.35 * PPM, spin)}{roda(0.58 * PPM, 0.35 * PPM, spin)}
      <path d={`M${-0.58 * PPM} ${-0.35 * PPM} L${-0.12 * PPM} ${-0.42 * PPM} L${0.42 * PPM} ${-0.98 * PPM}
        L${0.58 * PPM} ${-0.35 * PPM} M${-0.12 * PPM} ${-0.42 * PPM} L${-0.3 * PPM} ${-1.02 * PPM}
        M${-0.3 * PPM} ${-1.02 * PPM} L${0.42 * PPM} ${-0.98 * PPM} M${-0.58 * PPM} ${-0.35 * PPM} L${-0.3 * PPM} ${-1.02 * PPM}`}
        stroke={NEAR} strokeWidth="15" fill="none" strokeLinecap="round" />
      <ellipse cx={-0.34 * PPM} cy={-1.08 * PPM} rx={0.17 * PPM} ry="15" fill={INK} />
      <path d={`M${0.42 * PPM} ${-0.98 * PPM} l${0.1 * PPM} ${-0.2 * PPM} M${0.34 * PPM} ${-1.2 * PPM} q${0.18 * PPM} ${-0.1 * PPM} ${0.34 * PPM} ${0.02 * PPM}`}
        stroke={INK} strokeWidth="14" fill="none" strokeLinecap="round" />
      <circle cx={-0.12 * PPM} cy={-0.42 * PPM} r="30" fill="none" stroke="#39406e" strokeWidth="9" />
      <path d={`M${0.62 * PPM} ${-0.95 * PPM} h${0.3 * PPM} l${-0.06 * PPM} ${0.34 * PPM} h${-0.2 * PPM} Z`} fill="#141830" />
    </g>);
};

/* ============ BANGUNAN ============ */
/* Rumah kampung panggung: tiang, tangga, serambi, atap limasan/ijuk. */
export const RumahKampung: React.FC<XY & {wM?: number; lit?: boolean; atap?: 'limasan' | 'ijuk' | 'joglo';
  dinding?: WallKind; panggung?: number}> =
({x, y = GROUND, s = 1, flip, wM = 5, lit = true, atap = 'limasan', dinding = 'papan', panggung = 0.9}) => {
  const W = wM * PPM, floor = -panggung * PPM, wallTop = floor - 2.5 * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(W * 0.55)}
      {[-0.42, -0.14, 0.14, 0.42].map((f) => (
        <rect key={f} x={f * W - 15} y={floor} width="30" height={-floor} fill="#0a0d1e" />))}
      <rect x={-W / 2} y={wallTop} width={W} height={floor - wallTop} fill={MID} />
      <WallPattern x={-W / 2} y={wallTop} w={W} h={floor - wallTop} kind={dinding} />
      {atap === 'ijuk'
        ? <path d={`M${-W / 2 - 70} ${wallTop + 30} L0 ${wallTop - 1.5 * PPM} L${W / 2 + 70} ${wallTop + 30}
            L${W / 2 + 30} ${wallTop + 80} L${-W / 2 - 30} ${wallTop + 80} Z`} fill="#090c1c" />
        : <path d={`M${-W / 2 - 64} ${wallTop} L${-W * (atap === 'joglo' ? 0.16 : 0.26)} ${wallTop - (atap === 'joglo' ? 1.15 : 0.85) * PPM}
            L${W * (atap === 'joglo' ? 0.16 : 0.26)} ${wallTop - (atap === 'joglo' ? 1.15 : 0.85) * PPM}
            L${W / 2 + 64} ${wallTop} L${W / 2 + 28} ${wallTop + 38} L${-W / 2 - 28} ${wallTop + 38} Z`} fill="#0a0d1e" />}
      <path d={`M${-W / 2 - 50} ${wallTop + 6} L0 ${wallTop - (atap === 'ijuk' ? 1.44 : 1.0) * PPM} L${W / 2 + 50} ${wallTop + 6}`}
        stroke="rgba(255,214,130,0.3)" strokeWidth="4" fill="none" />
      {/* serambi + tiang depan */}
      <rect x={-W / 2} y={floor - 0.08 * PPM} width={W} height={0.14 * PPM} fill="#0a0d1e" />
      {[-0.46, 0.46].map((f) => <rect key={f} x={f * W - 13} y={wallTop + 0.5 * PPM} width="26"
        height={floor - wallTop - 0.5 * PPM} fill={NEAR} />)}
      {/* pintu + jendela */}
      <rect x={-0.45 * PPM} y={floor - 2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#03040a" />
      {[-1.55, 1.05].map((wx) => (
        <g key={wx}>
          <rect x={wx * PPM} y={floor - 2.1 * PPM} width={0.95 * PPM} height={1.2 * PPM}
            fill={lit ? AMBER : '#05060f'} opacity={lit ? 0.85 : 1} />
          <path d={`M${(wx + 0.475) * PPM} ${floor - 2.1 * PPM} V${floor - 0.9 * PPM}
            M${wx * PPM} ${floor - 1.5 * PPM} H${(wx + 0.95) * PPM}`} stroke="#0a0d1e" strokeWidth="9" />
        </g>))}
      {/* tangga */}
      {Array.from({length: 5}, (_, i) => (
        <rect key={i} x={0.55 * PPM + i * 0.24 * PPM} y={floor + i * (panggung / 5) * PPM}
          width={0.3 * PPM} height="17" fill="#141830" />))}
    </g>);
};

/* Sekolah: gedung panjang, deret jendela kelas, tiang bendera, papan nama. */
export const Sekolah: React.FC<XY & {wM?: number; lit?: number; text?: string; bendera?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 7, lit = 0.4, text = 'SEKOLAH', bendera = 1}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(W * 0.55)}
      <rect x={-W / 2} y={-3.1 * PPM} width={W} height={3.1 * PPM} fill={MID} />
      <path d={`M${-W / 2 - 56} ${-3.1 * PPM} L0 ${-4.15 * PPM} L${W / 2 + 56} ${-3.1 * PPM}
        L${W / 2 + 24} ${-2.76 * PPM} L${-W / 2 - 24} ${-2.76 * PPM} Z`} fill="#0a0d1e" />
      {Array.from({length: Math.floor(wM / 1.5)}, (_, i) => {
        const wx = -W / 2 + (i + 0.5) * (W / Math.floor(wM / 1.5));
        return <g key={i}>
          <rect x={wx - 0.45 * PPM} y={-2.55 * PPM} width={0.9 * PPM} height={1.35 * PPM}
            fill={lit > 0 && i % 3 === 1 ? AMBER : '#05060f'} opacity={lit > 0 && i % 3 === 1 ? 0.35 + 0.55 * lit : 1} />
          <path d={`M${wx} ${-2.55 * PPM} V${-1.2 * PPM} M${wx - 0.45 * PPM} ${-1.88 * PPM} H${wx + 0.45 * PPM}`}
            stroke="#0a0d1e" strokeWidth="9" />
        </g>;
      })}
      <rect x={-0.55 * PPM} y={-2.15 * PPM} width={1.1 * PPM} height={2.15 * PPM} fill="#03040a" />
      <rect x={-1.3 * PPM} y={-3.02 * PPM} width={2.6 * PPM} height={0.52 * PPM} fill="#0a0d1e" />
      <text x="0" y={-2.66 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
        fontSize="58" letterSpacing="5" fill="rgba(255,240,210,0.85)">{text}</text>
      {/* tiang bendera */}
      <path d={`M${W / 2 + 0.7 * PPM} 0 V${-5.2 * PPM}`} stroke="#39406e" strokeWidth="11" />
      {bendera > 0 && <path d={`M${W / 2 + 0.72 * PPM} ${-5.18 * PPM}
        q${0.55 * PPM} ${Math.sin(t * 2.4) * 22} ${1.05 * PPM} ${0.1 * PPM}
        l0 ${0.62 * PPM} q${-0.5 * PPM} ${-0.08 * PPM + Math.cos(t * 2.4) * 18} ${-1.05 * PPM} ${-0.02 * PPM} Z`}
        fill="#7a2430" opacity="0.9" />}
    </g>);
};

/* Masjid/musala: kubah, menara, lengkung jendela, bulan sabit. */
export const Masjid: React.FC<XY & {wM?: number; lit?: number; menara?: boolean}> =
({x, y = GROUND, s = 1, flip, wM = 5.5, lit = 0.8, menara = true}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(W * 0.6)}
      <rect x={-W / 2} y={-2.9 * PPM} width={W} height={2.9 * PPM} fill={MID} />
      <path d={`M${-W / 2 - 30} ${-2.9 * PPM} H${W / 2 + 30} L${W / 2 + 10} ${-2.62 * PPM} H${-W / 2 - 10} Z`} fill="#0a0d1e" />
      {/* kubah */}
      <path d={`M${-1.35 * PPM} ${-2.9 * PPM} C${-1.35 * PPM} ${-4.1 * PPM} ${-0.55 * PPM} ${-4.55 * PPM} 0 ${-5.15 * PPM}
        C${0.55 * PPM} ${-4.55 * PPM} ${1.35 * PPM} ${-4.1 * PPM} ${1.35 * PPM} ${-2.9 * PPM} Z`} fill="#0d1126" />
      <path d={`M${-1.1 * PPM} ${-3.7 * PPM} Q0 ${-4.35 * PPM} ${1.1 * PPM} ${-3.7 * PPM}`}
        stroke={RIM} strokeWidth="4" fill="none" opacity="0.7" />
      <path d={`M0 ${-5.15 * PPM} v${-0.34 * PPM}`} stroke="#39406e" strokeWidth="9" />
      <path d={`M${0.16 * PPM} ${-5.78 * PPM} A${0.2 * PPM} ${0.2 * PPM} 0 1 0 ${0.16 * PPM} ${-5.38 * PPM}
        A${0.25 * PPM} ${0.25 * PPM} 0 1 1 ${0.16 * PPM} ${-5.78 * PPM} Z`} fill="#f3e2b8" />
      {/* jendela lengkung */}
      {[-1.85, -0.95, 0.95, 1.85].map((wx) => (
        <path key={wx} d={`M${(wx - 0.32) * PPM} ${-0.9 * PPM} V${-1.95 * PPM}
          Q${wx * PPM} ${-2.45 * PPM} ${(wx + 0.32) * PPM} ${-1.95 * PPM} V${-0.9 * PPM} Z`}
          fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.3 + 0.6 * lit : 1} />))}
      <path d={`M${-0.5 * PPM} 0 V${-1.9 * PPM} Q0 ${-2.45 * PPM} ${0.5 * PPM} ${-1.9 * PPM} V0 Z`} fill="#03040a" />
      {menara && (<g transform={`translate(${W / 2 + 0.85 * PPM} 0)`}>
        <rect x={-0.34 * PPM} y={-5.4 * PPM} width={0.68 * PPM} height={5.4 * PPM} fill={NEAR} />
        <rect x={-0.52 * PPM} y={-4.35 * PPM} width={1.04 * PPM} height={0.3 * PPM} fill="#0a0d1e" />
        <path d={`M${-0.5 * PPM} ${-5.4 * PPM} Q0 ${-6.35 * PPM} ${0.5 * PPM} ${-5.4 * PPM} Z`} fill="#0d1126" />
        <rect x={-0.16 * PPM} y={-5.15 * PPM} width={0.32 * PPM} height={0.55 * PPM} rx="20"
          fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.85 : 1} />
        <circle cx="0" cy={-6.42 * PPM} r="13" fill="#f3e2b8" />
      </g>)}
    </g>);
};

/* Pos ronda: bilik panggung kecil, atap, kentongan, lampu. */
export const PosRonda: React.FC<XY & {lit?: number; kentongan?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, lit = 1, kentongan = true}) => {
  const t = frame / 30, sway = Math.sin(t * 1.6) * 3;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(1.15 * PPM)}
      {[-0.85, 0.85].map((px) => <rect key={px} x={px * PPM - 14} y={-0.85 * PPM} width="28" height={0.85 * PPM} fill="#0a0d1e" />)}
      <rect x={-1.05 * PPM} y={-2.55 * PPM} width={2.1 * PPM} height={1.7 * PPM} fill={MID} />
      <WallPattern x={-1.05 * PPM} y={-2.55 * PPM} w={2.1 * PPM} h={1.7 * PPM} kind="anyaman" />
      <path d={`M${-1.3 * PPM} ${-2.55 * PPM} L0 ${-3.45 * PPM} L${1.3 * PPM} ${-2.55 * PPM}
        L${1.05 * PPM} ${-2.28 * PPM} L${-1.05 * PPM} ${-2.28 * PPM} Z`} fill="#090c1c" />
      <rect x={-0.72 * PPM} y={-2.3 * PPM} width={1.44 * PPM} height={0.95 * PPM}
        fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.35 + 0.55 * lit : 1} />
      <path d={`M0 ${-2.3 * PPM} V${-1.35 * PPM}`} stroke="#0a0d1e" strokeWidth="10" />
      <rect x={-1.05 * PPM} y={-0.98 * PPM} width={2.1 * PPM} height={0.16 * PPM} fill="#0a0d1e" />
      {kentongan && <g transform={`rotate(${sway} ${1.28 * PPM} ${-2.4 * PPM})`}>
        <path d={`M${1.28 * PPM} ${-2.4 * PPM} v${0.3 * PPM}`} stroke="#39406e" strokeWidth="7" />
        <path d={`M${1.13 * PPM} ${-2.1 * PPM} q${0.15 * PPM} ${-0.1 * PPM} ${0.3 * PPM} 0
          l${-0.04 * PPM} ${0.72 * PPM} q${-0.11 * PPM} ${0.12 * PPM} ${-0.22 * PPM} 0 Z`} fill="#141830" />
        <ellipse cx={1.28 * PPM} cy={-1.72 * PPM} rx="17" ry={0.2 * PPM} fill="#03040a" />
      </g>}
      <text x="0" y={-1.08 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
        fontSize="44" letterSpacing="6" fill="rgba(255,240,210,0.8)">POS RONDA</text>
    </g>);
};

/* Gerbang kampung: dua tiang + lengkung papan nama desa. */
export const GerbangKampung: React.FC<XY & {text: string; wM?: number; lit?: number}> =
({x, y = GROUND, s = 1, flip, text, wM = 4.6, lit = 0.7}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {[-W / 2, W / 2].map((px) => (
        <g key={px}>
          <rect x={px - 0.24 * PPM} y={-3.6 * PPM} width={0.48 * PPM} height={3.6 * PPM} fill={MID} />
          <WallPattern x={px - 0.24 * PPM} y={-3.6 * PPM} w={0.48 * PPM} h={3.6 * PPM} kind="bata" />
          <path d={`M${px - 0.36 * PPM} ${-3.6 * PPM} L${px} ${-4.05 * PPM} L${px + 0.36 * PPM} ${-3.6 * PPM} Z`} fill="#0a0d1e" />
          <ellipse cx={px} cy={-3.28 * PPM} rx="30" ry="18" fill={AMBER} opacity={lit} />
        </g>))}
      <path d={`M${-W / 2} ${-3.55 * PPM} Q0 ${-4.25 * PPM} ${W / 2} ${-3.55 * PPM}
        L${W / 2} ${-3.05 * PPM} Q0 ${-3.68 * PPM} ${-W / 2} ${-3.05 * PPM} Z`} fill="#0d1126" />
      <text x="0" y={-3.28 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
        fontSize="64" letterSpacing="4" fill={lit > 0 ? '#ffe9bd' : '#5a648f'}>{text}</text>
    </g>);
};

/* Jembatan: dek melengkung, pagar, tiang penyangga. wM bentang. */
export const Jembatan: React.FC<XY & {wM?: number; variant?: 'kayu' | 'beton' | 'gantung'}> =
({x, y = GROUND, s = 1, flip, wM = 6, variant = 'kayu'}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M${-W / 2} ${-1.15 * PPM} Q0 ${-1.75 * PPM} ${W / 2} ${-1.15 * PPM}
        L${W / 2} ${-0.82 * PPM} Q0 ${-1.38 * PPM} ${-W / 2} ${-0.82 * PPM} Z`} fill={MID} />
      {variant === 'gantung' ? (<g>
        {[-W / 2 + 20, W / 2 - 20].map((px) => (
          <rect key={px} x={px - 16} y={-3.3 * PPM} width="32" height={3.3 * PPM} fill={NEAR} />))}
        <path d={`M${-W / 2} ${-3.25 * PPM} Q0 ${-1.55 * PPM} ${W / 2} ${-3.25 * PPM}`}
          stroke="#39406e" strokeWidth="10" fill="none" />
        {Array.from({length: 9}, (_, i) => {
          const f = i / 8, px = -W / 2 + f * W;
          const top = -3.25 * PPM + Math.sin(f * Math.PI) * 1.62 * PPM;
          const bot = -1.18 * PPM - Math.sin(f * Math.PI) * 0.5 * PPM;
          return <path key={i} d={`M${px} ${top} V${bot}`} stroke="#39406e" strokeWidth="7" />;
        })}
      </g>) : (<g>
        <path d={`M${-W / 2} ${-1.95 * PPM} Q0 ${-2.5 * PPM} ${W / 2} ${-1.95 * PPM}`}
          stroke={NEAR} strokeWidth="17" fill="none" />
        {Array.from({length: Math.floor(wM / 0.55)}, (_, i) => {
          const f = (i + 0.5) / Math.floor(wM / 0.55), px = -W / 2 + f * W;
          const top = -1.98 * PPM - Math.sin(f * Math.PI) * 0.5 * PPM;
          const bot = -1.18 * PPM - Math.sin(f * Math.PI) * 0.5 * PPM;
          return <path key={i} d={`M${px} ${top} V${bot}`} stroke={NEAR} strokeWidth="12" />;
        })}
        {variant === 'beton'
          ? [-0.3, 0.3].map((f) => <rect key={f} x={f * W - 0.22 * PPM} y={-1.25 * PPM}
              width={0.44 * PPM} height={1.25 * PPM} fill="#0a0d1e" />)
          : [-0.34, 0, 0.34].map((f) => (
            <path key={f} d={`M${f * W - 0.3 * PPM} 0 L${f * W} ${-1.3 * PPM} L${f * W + 0.3 * PPM} 0`}
              stroke="#0a0d1e" strokeWidth="20" fill="none" />))}
      </g>)}
      <path d={`M${-W / 2} ${-1.15 * PPM} Q0 ${-1.75 * PPM} ${W / 2} ${-1.15 * PPM}`}
        stroke={RIM} strokeWidth="4" fill="none" opacity="0.6" />
    </g>);
};

/* ============ ALAM ============ */
/* Beringin besar akar gantung menjuntai, tajuk lebar. hM tinggi. */
export const Beringin: React.FC<XY & {hM?: number}> = ({x, y = GROUND, s = 1, frame = 0, flip, hM = 7}) => {
  const t = frame / 30, H = hM * PPM, sway = Math.sin(t * 0.8 + x) * 1.4;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(1.7 * PPM)}
      <path d={`M${-0.55 * PPM} 0 C${-0.4 * PPM} ${-H * 0.4} ${-0.3 * PPM} ${-H * 0.62} ${-0.12 * PPM} ${-H * 0.78}
        L${0.22 * PPM} ${-H * 0.78} C${0.34 * PPM} ${-H * 0.55} ${0.44 * PPM} ${-H * 0.3} ${0.62 * PPM} 0
        Q0 ${-0.22 * PPM} ${-0.55 * PPM} 0 Z`} fill="#0a0d1e" />
      {[-0.9, -0.5, 0.55, 0.95].map((f) => (
        <path key={f} d={`M${f * 0.3 * PPM} ${-H * 0.72} Q${f * 1.5 * PPM} ${-H * 0.8} ${f * 2.0 * PPM} ${-H * 0.62}`}
          stroke="#0a0d1e" strokeWidth="34" fill="none" strokeLinecap="round" />))}
      <g transform={`rotate(${sway} 0 ${-H * 0.8})`} fill="#0d1126">
        <ellipse cx={-1.45 * PPM} cy={-H * 0.88} rx={1.55 * PPM} ry={H * 0.17} />
        <ellipse cx={1.45 * PPM} cy={-H * 0.9} rx={1.6 * PPM} ry={H * 0.18} />
        <ellipse cx="0" cy={-H * 1.0} rx={1.7 * PPM} ry={H * 0.19} />
      </g>
      {/* akar gantung */}
      {[-1.9, -1.35, -0.8, 0.85, 1.4, 1.95].map((f, i) => {
        const top = -H * (0.82 + (i % 3) * 0.05), len = H * (0.34 + (i % 4) * 0.09);
        const bend = Math.sin(t * 1.1 + i * 1.7) * 16;
        return <path key={f} d={`M${f * PPM} ${top} q${bend} ${len * 0.55} ${bend * 1.6} ${len}`}
          stroke="#0d1126" strokeWidth="13" fill="none" strokeLinecap="round" />;
      })}
    </g>);
};

/* Sawah berteras: petak air memantulkan bulan, pematang, padi bergoyang. */
export const Sawah: React.FC<XY & {wM?: number; teras?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 6, teras = 3}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {Array.from({length: teras}, (_, i) => {
        const yy = -i * 0.52 * PPM, inset = i * 0.34 * PPM;
        return <g key={i}>
          <path d={`M${-W / 2 + inset} ${yy} L${W / 2 - inset * 0.4} ${yy - 0.2 * PPM}
            L${W / 2 - inset * 0.4} ${yy + 0.34 * PPM} L${-W / 2 + inset} ${yy + 0.52 * PPM} Z`}
            fill={i % 2 ? '#131a38' : '#16203f'} />
          <path d={`M${-W / 2 + inset} ${yy + 0.52 * PPM} L${W / 2 - inset * 0.4} ${yy + 0.34 * PPM}`}
            stroke="#0a0d1e" strokeWidth="17" />
          <ellipse cx={W * 0.18} cy={yy + 0.16 * PPM} rx={0.5 * PPM} ry="13"
            fill="rgba(243,226,184,0.35)" />
          {Array.from({length: 14}, (_, j) => {
            const px = -W / 2 + inset + (j + 0.5) * ((W - inset * 1.4) / 14);
            const bend = Math.sin(t * 1.8 + j + i * 3) * 9;
            return <path key={j} d={`M${px} ${yy + 0.34 * PPM} q${bend} ${-0.3 * PPM} ${bend * 1.7} ${-0.52 * PPM}`}
              stroke="#1d2a4a" strokeWidth="8" fill="none" strokeLinecap="round" />;
          })}
        </g>;
      })}
    </g>);
};

/* Sungai: permukaan air beriak, pantulan bulan, tebing rumput. */
export const Sungai: React.FC<XY & {wM?: number; arus?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 6, arus = 1}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M${-W / 2} ${-0.34 * PPM} Q0 ${-0.52 * PPM} ${W / 2} ${-0.34 * PPM}
        L${W / 2} ${0.85 * PPM} L${-W / 2} ${0.85 * PPM} Z`} fill="#101a36" />
      {Array.from({length: 12}, (_, i) => {
        const px = ((i * 0.62 * PPM + t * 60 * arus) % (W + 200)) - W / 2 - 100;
        const py = -0.12 * PPM + (i % 4) * 0.2 * PPM;
        return <path key={i} d={`M${px} ${py} q${0.22 * PPM} ${-14} ${0.44 * PPM} 0`}
          stroke="rgba(160,185,230,0.4)" strokeWidth="7" fill="none" strokeLinecap="round" />;
      })}
      <ellipse cx={W * 0.16} cy={0.12 * PPM} rx={0.55 * PPM} ry="17" fill="rgba(243,226,184,0.4)" />
      <path d={`M${-W / 2} ${-0.34 * PPM} Q0 ${-0.52 * PPM} ${W / 2} ${-0.34 * PPM}`}
        stroke="#0a0d1e" strokeWidth="26" fill="none" />
      {Array.from({length: 10}, (_, i) => {
        const px = -W / 2 + (i + 0.5) * (W / 10), bend = Math.sin(t * 2 + i * 2.1) * 11;
        return <path key={i} d={`M${px} ${-0.4 * PPM} q${bend} ${-0.34 * PPM} ${bend * 1.8} ${-0.58 * PPM}`}
          stroke="#101426" strokeWidth="9" fill="none" strokeLinecap="round" />;
      })}
    </g>);
};

/* Kebun teh: baris semak teh melengkung mengikuti bukit. */
export const KebunTeh: React.FC<XY & {wM?: number; baris?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 6, baris = 4}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {Array.from({length: baris}, (_, i) => {
        const yy = -i * 0.58 * PPM, sc = 1 - i * 0.13;
        return <g key={i}>
          {Array.from({length: 7}, (_, j) => {
            const px = -W / 2 * sc + (j + 0.5) * (W * sc / 7);
            const py = yy - Math.sin((j + 0.5) / 7 * Math.PI) * 0.34 * PPM * sc;
            const sway = Math.sin(t * 1.5 + j + i * 2) * 4;
            return <ellipse key={j} cx={px + sway} cy={py} rx={0.52 * PPM * sc} ry={0.3 * PPM * sc}
              fill={i % 2 ? '#101830' : '#0d142c'} />;
          })}
        </g>;
      })}
    </g>);
};

/* Pantai: pasir, ombak berbusa bergerak, kelapa miring. */
export const Pantai: React.FC<XY & {wM?: number; kelapa?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 6, kelapa = true}) => {
  const W = wM * PPM, t = frame / 30, ombak = (Math.sin(t * 0.9) * 0.5 + 0.5) * 0.4 * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M${-W / 2} ${0.9 * PPM} L${-W / 2} ${-0.1 * PPM} Q0 ${-0.42 * PPM} ${W / 2} ${-0.16 * PPM}
        L${W / 2} ${0.9 * PPM} Z`} fill="#141a33" />
      <path d={`M${-W / 2} ${-0.1 * PPM + ombak} Q0 ${-0.42 * PPM + ombak} ${W / 2} ${-0.16 * PPM + ombak}`}
        stroke="rgba(220,235,255,0.55)" strokeWidth="13" fill="none" />
      <path d={`M${-W / 2} ${0.22 * PPM + ombak} Q0 ${-0.05 * PPM + ombak} ${W / 2} ${0.16 * PPM + ombak}`}
        stroke="rgba(220,235,255,0.3)" strokeWidth="9" fill="none" />
      {kelapa && <g>
        <path d={`M${-W * 0.32} ${0.5 * PPM} C${-W * 0.36} ${-0.9 * PPM} ${-W * 0.3} ${-2.1 * PPM} ${-W * 0.16} ${-2.95 * PPM}`}
          stroke="#0a0d1e" strokeWidth="34" fill="none" strokeLinecap="round" />
        {[-150, -105, -60, -15, 30].map((a) => (
          <path key={a} transform={`rotate(${a + Math.sin(t * 1.3 + a) * 2.5} ${-W * 0.16} ${-2.95 * PPM})`}
            d={`M${-W * 0.16} ${-2.95 * PPM} C${-W * 0.16 + 0.7 * PPM} ${-3.25 * PPM} ${-W * 0.16 + 1.35 * PPM} ${-3.15 * PPM} ${-W * 0.16 + 1.75 * PPM} ${-2.7 * PPM}
              C${-W * 0.16 + 1.2 * PPM} ${-2.82 * PPM} ${-W * 0.16 + 0.6 * PPM} ${-2.8 * PPM} ${-W * 0.16} ${-2.95 * PPM} Z`}
            fill="#0d1126" />))}
        <circle cx={-W * 0.16 + 26} cy={-2.82 * PPM} r="30" fill="#0a0d1e" />
        <circle cx={-W * 0.16 - 30} cy={-2.78 * PPM} r="26" fill="#0a0d1e" />
      </g>}
    </g>);
};

/* ============ INTERIOR ============ */
/* Dapur: tungku kayu api hidup, panci, rak bumbu, jendela kecil. */
export const Dapur: React.FC<XY & {api?: number; panci?: boolean}> =
({x, y = GROUND, s = 1, frame = 0, flip, api = 1, panci = true}) => {
  const t = frame / 30, fl = api * (0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 4.3));
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(1.15 * PPM)}
      <path d={`M${-0.85 * PPM} 0 L${-0.72 * PPM} ${-0.95 * PPM} L${0.72 * PPM} ${-0.95 * PPM} L${0.85 * PPM} 0 Z`} fill="#141830" />
      <ellipse cx="0" cy={-0.42 * PPM} rx={0.42 * PPM} ry={0.34 * PPM} fill="#03040a" />
      {api > 0 && <g>
        <ellipse cx="0" cy={-0.42 * PPM} rx={0.5 * PPM} ry={0.42 * PPM} fill="url(#glow)" opacity={0.9 * fl} />
        <path d={`M${-0.3 * PPM} ${-0.2 * PPM} Q${-0.34 * PPM} ${-0.62 * PPM} ${-0.08 * PPM} ${-0.78 * PPM}
          Q0 ${-0.5 * PPM} ${0.14 * PPM} ${-0.84 * PPM} Q${0.36 * PPM} ${-0.55 * PPM} ${0.3 * PPM} ${-0.2 * PPM} Z`}
          fill="#ff9a3a" opacity={0.9 * fl} />
        <path d={`M${-0.16 * PPM} ${-0.2 * PPM} Q0 ${-0.62 * PPM} ${0.16 * PPM} ${-0.2 * PPM} Z`}
          fill="#ffd98a" opacity={fl} />
      </g>}
      <path d={`M${-0.55 * PPM} ${-0.14 * PPM} l${0.5 * PPM} ${-0.1 * PPM} M${0.55 * PPM} ${-0.14 * PPM} l${-0.5 * PPM} ${-0.1 * PPM}`}
        stroke="#0a0d1e" strokeWidth="26" strokeLinecap="round" />
      {panci && <g>
        <path d={`M${-0.52 * PPM} ${-1.32 * PPM} L${0.52 * PPM} ${-1.32 * PPM} L${0.42 * PPM} ${-0.95 * PPM} L${-0.42 * PPM} ${-0.95 * PPM} Z`} fill={NEAR} />
        <ellipse cx="0" cy={-1.32 * PPM} rx={0.52 * PPM} ry="20" fill="#1c2145" />
        <path d={`M${-0.2 * PPM} ${-1.42 * PPM} q${0.2 * PPM} ${-0.16 * PPM} ${0.4 * PPM} 0`}
          stroke={NEAR} strokeWidth="13" fill="none" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${(-0.24 + i * 0.24) * PPM} ${-1.5 * PPM}
            q${Math.sin(t * 2.2 + i * 2) * 22} ${-0.3 * PPM} ${Math.cos(t * 1.8 + i) * 26} ${-0.62 * PPM}`}
            stroke="rgba(200,210,235,0.4)" strokeWidth="11" fill="none" strokeLinecap="round" />))}
      </g>}
      {/* rak + botol bumbu */}
      <rect x={0.95 * PPM} y={-1.95 * PPM} width={0.95 * PPM} height="15" fill={NEAR} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={(1.04 + i * 0.23) * PPM} y={(-2.28 - (i % 2) * 0.12) * PPM} width={0.15 * PPM}
            height={(0.33 + (i % 2) * 0.12) * PPM} rx="9" fill="#1c2145" />
          <rect x={(1.08 + i * 0.23) * PPM} y={(-2.38 - (i % 2) * 0.12) * PPM} width={0.07 * PPM} height={0.1 * PPM} fill={NEAR} />
        </g>))}
    </g>);
};

/* Loteng: atap miring balok kayu, jendela bulat, peti + sarang laba-laba. */
export const Loteng: React.FC<XY & {wM?: number; lit?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 5, lit = 0.5}) => {
  const W = wM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M${-W / 2} 0 L${-W / 2} ${-1.1 * PPM} L0 ${-3.1 * PPM} L${W / 2} ${-1.1 * PPM} L${W / 2} 0 Z`} fill="#0e1229" />
      {[-0.72, -0.36, 0, 0.36, 0.72].map((f) => (
        <path key={f} d={`M${f * W} ${-1.1 * PPM - (1 - Math.abs(f)) * 1.85 * PPM} V0`}
          stroke="#0a0d1e" strokeWidth="24" />))}
      <path d={`M${-W / 2} ${-1.1 * PPM} L0 ${-3.1 * PPM} L${W / 2} ${-1.1 * PPM}`}
        stroke="#05070f" strokeWidth="34" fill="none" />
      <circle cx="0" cy={-2.25 * PPM} r={0.42 * PPM} fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.3 + 0.6 * lit : 1} />
      <circle cx="0" cy={-2.25 * PPM} r={0.42 * PPM} fill="none" stroke="#0a0d1e" strokeWidth="15" />
      <path d={`M${-0.42 * PPM} ${-2.25 * PPM} H${0.42 * PPM} M0 ${-2.67 * PPM} V${-1.83 * PPM}`}
        stroke="#0a0d1e" strokeWidth="11" />
      {/* peti + barang lama */}
      <rect x={-W * 0.38} y={-0.72 * PPM} width={1.15 * PPM} height={0.72 * PPM} fill="#141830" />
      <path d={`M${-W * 0.38} ${-0.72 * PPM} q${0.57 * PPM} ${-0.3 * PPM} ${1.15 * PPM} 0`} fill="#1a1e38" />
      <rect x={W * 0.2} y={-0.55 * PPM} width={0.8 * PPM} height={0.55 * PPM} fill="#10142c" transform={`rotate(-4 ${W * 0.6} 0)`} />
      {/* sarang laba-laba sudut */}
      <g stroke="rgba(200,210,235,0.35)" strokeWidth="4" fill="none">
        {[0.3, 0.55, 0.8].map((r) => (
          <path key={r} d={`M${-W / 2 + 8} ${-1.1 * PPM - r * 0.4 * PPM} Q${-W / 2 + r * 0.55 * PPM} ${-1.35 * PPM - r * 0.25 * PPM} ${-W / 2 + r * PPM} ${-1.72 * PPM - r * 0.12 * PPM}`} />))}
        <path d={`M${-W / 2 + 8} ${-1.18 * PPM} L${-W / 2 + 0.85 * PPM} ${-1.82 * PPM} M${-W / 2 + 8} ${-1.42 * PPM} L${-W / 2 + 0.6 * PPM} ${-1.95 * PPM}`} />
      </g>
    </g>);
};

/* Tangga kayu: anak tangga + pegangan. langkah = jumlah, arah flip. */
export const Tangga: React.FC<XY & {langkah?: number}> = ({x, y = GROUND, s = 1, flip, langkah = 8}) => {
  const rise = 0.19 * PPM, run = 0.26 * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(langkah * run * 0.55)}
      {Array.from({length: langkah}, (_, i) => (
        <g key={i}>
          <rect x={i * run} y={-(i + 1) * rise} width={run + 26} height="17" fill="#141830" />
          <rect x={i * run} y={-(i + 1) * rise + 17} width="15" height={rise} fill="#0d1126" />
        </g>))}
      <path d={`M0 ${-0.95 * PPM} L${langkah * run} ${-(langkah * rise) - 0.95 * PPM}`}
        stroke={NEAR} strokeWidth="17" strokeLinecap="round" />
      {Array.from({length: Math.ceil(langkah / 2)}, (_, i) => (
        <path key={i} d={`M${i * 2 * run + 10} ${-(i * 2 + 1) * rise} V${-(i * 2) * rise - 0.95 * PPM}`}
          stroke={NEAR} strokeWidth="12" />))}
      <circle cx="0" cy={-0.98 * PPM} r="24" fill={NEAR} />
    </g>);
};

/* Jendela berterali besi, siluet di balik opsional. */
export const JendelaTerali: React.FC<XY & {lit?: number; sosok?: number; wM?: number; hM?: number}> =
({x, y = GROUND, s = 1, flip, lit = 0.7, sosok = 0, wM = 1.1, hM = 1.5}) => {
  const W = wM * PPM, H = hM * PPM, bot = -0.85 * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <rect x={-W / 2 - 16} y={bot - H - 16} width={W + 32} height={H + 32} fill="#0a0d1e" />
      <rect x={-W / 2} y={bot - H} width={W} height={H}
        fill={lit > 0 ? AMBER : '#05060f'} opacity={lit > 0 ? 0.28 + 0.62 * lit : 1} />
      {sosok > 0 && <g fill="rgba(5,4,2,0.92)" opacity={sosok}>
        <circle cx={0.08 * PPM} cy={bot - H * 0.62} r={0.2 * PPM} />
        <path d={`M${-0.3 * PPM} ${bot} q${0.08 * PPM} ${-H * 0.42} ${0.38 * PPM} ${-H * 0.42}
          q${0.3 * PPM} 0 ${0.36 * PPM} ${H * 0.42} Z`} />
      </g>}
      {Array.from({length: 5}, (_, i) => (
        <path key={i} d={`M${-W / 2 + (i + 0.5) * (W / 5)} ${bot - H} V${bot}`}
          stroke="#05070f" strokeWidth="13" />))}
      {[0.33, 0.66].map((f) => (
        <path key={f} d={`M${-W / 2} ${bot - H * f} H${W / 2}`} stroke="#05070f" strokeWidth="13" />))}
      <rect x={-W / 2 - 26} y={bot} width={W + 52} height="20" fill="#141830" />
    </g>);
};

/* Cermin besar berbingkai ukir: pantulan sosok opsional (twist). */
export const CerminBesar: React.FC<XY & {pantulan?: number; retak?: number}> =
({x, y = GROUND, s = 1, flip, pantulan = 0, retak = 0}) => (
  <g transform={wrap(x, y, s, flip)}>
    {shadow(0.62 * PPM)}
    <path d={`M${-0.52 * PPM} 0 V${-1.55 * PPM} Q${-0.52 * PPM} ${-2.15 * PPM} 0 ${-2.2 * PPM}
      Q${0.52 * PPM} ${-2.15 * PPM} ${0.52 * PPM} ${-1.55 * PPM} V0 Z`} fill="#0a0d1e" />
    <path d={`M${-0.4 * PPM} ${-0.1 * PPM} V${-1.52 * PPM} Q${-0.4 * PPM} ${-2.02 * PPM} 0 ${-2.06 * PPM}
      Q${0.4 * PPM} ${-2.02 * PPM} ${0.4 * PPM} ${-1.52 * PPM} V${-0.1 * PPM} Z`} fill="#232c52" />
    <path d={`M${-0.3 * PPM} ${-1.9 * PPM} L${0.12 * PPM} ${-0.35 * PPM} L${0.3 * PPM} ${-0.35 * PPM} L${-0.08 * PPM} ${-1.9 * PPM} Z`}
      fill="rgba(200,215,245,0.16)" />
    {pantulan > 0 && <g fill="rgba(3,3,8,0.95)" opacity={pantulan}>
      <circle cx={0.05 * PPM} cy={-1.52 * PPM} r={0.19 * PPM} />
      <path d={`M${-0.28 * PPM} ${-0.12 * PPM} q${0.06 * PPM} ${-0.95 * PPM} ${0.33 * PPM} ${-0.98 * PPM}
        q${0.27 * PPM} 0 ${0.33 * PPM} ${0.98 * PPM} Z`} />
      <circle cx={-0.02 * PPM} cy={-1.54 * PPM} r="7" fill="#e03a2e" />
      <circle cx={0.13 * PPM} cy={-1.54 * PPM} r="7" fill="#e03a2e" />
    </g>}
    {retak > 0 && <g stroke="rgba(220,232,255,0.7)" strokeWidth="4" opacity={retak}>
      <path d={`M${0.18 * PPM} ${-1.7 * PPM} L${-0.1 * PPM} ${-1.25 * PPM} L${0.05 * PPM} ${-0.8 * PPM}
        M${0.18 * PPM} ${-1.7 * PPM} L${0.36 * PPM} ${-1.3 * PPM} M${0.18 * PPM} ${-1.7 * PPM} L${-0.28 * PPM} ${-1.85 * PPM}`} />
    </g>}
    <circle cx="0" cy={-2.26 * PPM} r="26" fill="#141830" />
    {[-0.42, 0.42].map((px) => <path key={px} d={`M${px * PPM} 0 l${px < 0 ? -0.14 : 0.14} ${0} ${0} 0`}
      stroke={NEAR} strokeWidth="16" />)}
  </g>);

/* Lemari pakaian dua pintu, satu pintu terbuka opsional. */
export const Lemari: React.FC<XY & {buka?: number; lit?: number}> =
({x, y = GROUND, s = 1, flip, buka = 0, lit = 0.4}) => (
  <g transform={wrap(x, y, s, flip)}>
    {shadow(0.85 * PPM)}
    <rect x={-0.75 * PPM} y={-2.15 * PPM} width={1.5 * PPM} height={2.15 * PPM} fill={MID} />
    <path d={`M${-0.85 * PPM} ${-2.15 * PPM} H${0.85 * PPM} L${0.72 * PPM} ${-2.32 * PPM} H${-0.72 * PPM} Z`} fill="#0a0d1e" />
    <rect x={-0.66 * PPM} y={-2.02 * PPM} width={0.62 * PPM} height={1.9 * PPM} fill="#10142c" />
    <rect x={-0.56 * PPM} y={-1.9 * PPM} width={0.42 * PPM} height={0.8 * PPM} fill="none" stroke="#232847" strokeWidth="8" />
    <rect x={-0.56 * PPM} y={-0.95 * PPM} width={0.42 * PPM} height={0.7 * PPM} fill="none" stroke="#232847" strokeWidth="8" />
    {/* pintu kanan terbuka */}
    <rect x={0.04 * PPM} y={-2.02 * PPM} width={0.62 * PPM} height={1.9 * PPM} fill="#03040a" />
    {buka > 0 && <g>
      <rect x={0.04 * PPM} y={-2.02 * PPM} width={0.62 * PPM} height={1.9 * PPM}
        fill={AMBER} opacity={0.14 * lit * buka + 0.05} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${(0.16 + i * 0.18) * PPM} ${-1.78 * PPM} l${-0.09 * PPM} ${0.34 * PPM}
          q${0.09 * PPM} ${0.1 * PPM} ${0.18 * PPM} 0 Z`} fill="#0d1126" />))}
      <path d={`M${0.66 * PPM} ${-2.02 * PPM} L${0.66 * PPM + buka * 0.52 * PPM} ${-1.88 * PPM}
        L${0.66 * PPM + buka * 0.52 * PPM} ${-0.28 * PPM} L${0.66 * PPM} ${-0.12 * PPM} Z`} fill="#151936" />
    </g>}
    {buka === 0 && <g>
      <rect x={0.04 * PPM} y={-2.02 * PPM} width={0.62 * PPM} height={1.9 * PPM} fill="#10142c" />
      <rect x={0.14 * PPM} y={-1.9 * PPM} width={0.42 * PPM} height={0.8 * PPM} fill="none" stroke="#232847" strokeWidth="8" />
    </g>}
    <circle cx={-0.1 * PPM} cy={-1.05 * PPM} r="11" fill={AMBER} opacity="0.8" />
    <circle cx={0.1 * PPM} cy={-1.05 * PPM} r="11" fill={AMBER} opacity="0.8" />
  </g>);

/* ============ PROPERTI (origin titik genggam/tengah) ============ */
/* Payung terbuka diameter 1,1 m, gagang J. buka 0..1, tetes hujan opsional. */
export const Payung: React.FC<XY & {buka?: number; hujan?: boolean}> =
({x, y = 1100, s = 1, frame = 0, flip, buka = 1, hujan}) => {
  const t = frame / 30, R = 0.55 * PPM * (0.25 + 0.75 * buka);
  return (
    <g transform={wrap(x, y, s, flip)}>
      <path d={`M0 ${-0.62 * PPM} V${0.34 * PPM} q0 ${0.16 * PPM} ${-0.14 * PPM} ${0.16 * PPM}`}
        stroke={NEAR} strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d={`M${-R} ${-0.28 * PPM} Q0 ${-0.28 * PPM - R * 0.95} ${R} ${-0.28 * PPM}
        ${Array.from({length: 6}, (_, i) => {
          const fx = R - (i + 1) * (2 * R / 6);
          return `Q${fx + R / 6} ${-0.28 * PPM - R * 0.16} ${fx} ${-0.28 * PPM}`;
        }).join(' ')} Z`} fill={MID} />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((f) => (
        <path key={f} d={`M0 ${-0.28 * PPM - R * 0.92} Q${f * R * 0.8} ${-0.28 * PPM - R * 0.62} ${f * R} ${-0.28 * PPM}`}
          stroke="#0a0d1e" strokeWidth="7" fill="none" />))}
      <path d={`M${-R} ${-0.28 * PPM} Q0 ${-0.28 * PPM - R * 0.95} ${R} ${-0.28 * PPM}`}
        stroke={RIM} strokeWidth="4" fill="none" opacity="0.7" />
      <path d={`M0 ${-0.28 * PPM - R * 0.92} v${-0.14 * PPM}`} stroke={NEAR} strokeWidth="9" strokeLinecap="round" />
      {hujan && Array.from({length: 8}, (_, i) => {
        const px = -R + (i + 0.5) * (2 * R / 8);
        const py = -0.2 * PPM + ((t * 260 + i * 47) % 150);
        return <path key={i} d={`M${px} ${py} v26`} stroke="rgba(170,195,235,0.55)" strokeWidth="6" strokeLinecap="round" />;
      })}
    </g>);
};

/* Karcis kereta/kertas kecil di tangan: teks + stempel. Origin tengah. */
export const Karcis: React.FC<XY & {text?: string; sub?: string; stempel?: boolean; rot?: number}> =
({x, y = 1150, s = 1, flip, text = 'MANGGARAI', sub = '23.57', stempel, rot = -6}) => (
  <g transform={`${wrap(x, y, s, flip)} rotate(${rot})`}>
    <rect x={-0.34 * PPM} y={-0.2 * PPM} width={0.68 * PPM} height={0.4 * PPM} rx="12" fill="#e8dcc0" />
    <path d={`M${0.12 * PPM} ${-0.2 * PPM} V${0.2 * PPM}`} stroke="#b8a888" strokeWidth="5" strokeDasharray="9 8" />
    <text x={-0.11 * PPM} y={-0.02 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="800"
      fontSize={Math.min(34, 230 / Math.max(6, text.length))} fill="#2a2118">{text}</text>
    <text x={-0.11 * PPM} y={0.13 * PPM} textAnchor="middle" fontFamily="Arial" fontWeight="700"
      fontSize="30" fill="#5a4a34">{sub}</text>
    {stempel && <g transform={`rotate(-14 ${0.22 * PPM} 0)`}>
      <circle cx={0.22 * PPM} cy="0" r={0.13 * PPM} fill="none" stroke="#a02828" strokeWidth="7" opacity="0.85" />
      <text x={0.22 * PPM} y="14" textAnchor="middle" fontFamily="Arial" fontWeight="800"
        fontSize="34" fill="#a02828" opacity="0.9">SAH</text>
    </g>}
  </g>);

/* Keris bilah luk, gagang ukir. Origin gagang. kilau 0..1. */
export const Keris: React.FC<XY & {kilau?: number; rot?: number}> =
({x, y = 1150, s = 1, frame = 0, flip, kilau = 0.5, rot = 0}) => (
  <g transform={`${wrap(x, y, s, flip)} rotate(${rot})`}>
    <path d={`M0 0 C${0.1 * PPM} ${-0.14 * PPM} ${-0.08 * PPM} ${-0.26 * PPM} ${0.06 * PPM} ${-0.4 * PPM}
      C${-0.06 * PPM} ${-0.54 * PPM} ${0.1 * PPM} ${-0.66 * PPM} 0 ${-0.88 * PPM}
      C${-0.12 * PPM} ${-0.66 * PPM} ${0.02 * PPM} ${-0.54 * PPM} ${-0.1 * PPM} ${-0.4 * PPM}
      C${0.04 * PPM} ${-0.26 * PPM} ${-0.12 * PPM} ${-0.14 * PPM} ${-0.04 * PPM} 0 Z`} fill="#39406e" />
    <path d={`M0 ${-0.06 * PPM} C${0.05 * PPM} ${-0.3 * PPM} ${-0.04 * PPM} ${-0.55 * PPM} 0 ${-0.82 * PPM}`}
      stroke="rgba(220,232,255,0.75)" strokeWidth="5" fill="none" opacity={kilau} />
    <ellipse cx={-0.02 * PPM} cy={0.02 * PPM} rx={0.17 * PPM} ry="17" fill="#141830" />
    <path d={`M${-0.02 * PPM} ${0.03 * PPM} q${0.16 * PPM} ${0.1 * PPM} ${0.1 * PPM} ${0.26 * PPM}
      q${-0.04 * PPM} ${0.12 * PPM} ${-0.16 * PPM} ${0.1 * PPM} q${-0.1 * PPM} ${-0.18 * PPM} ${0.06 * PPM} ${-0.36 * PPM} Z`} fill={INK} />
    {kilau > 0.6 && <path d={`M${0.12 * PPM} ${-0.7 * PPM} l14 30 M${0.26 * PPM} ${-0.56 * PPM} l-30 8`}
      stroke="#ffe9bd" strokeWidth="6" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(frame / 30 * 5)} />}
  </g>);

/* Topeng kayu: variant seram (mata bolong) / halus. Origin tengah. */
export const Topeng: React.FC<XY & {variant?: 'seram' | 'halus'; rot?: number}> =
({x, y = 1050, s = 1, flip, variant = 'seram', rot = 0}) => (
  <g transform={`${wrap(x, y, s, flip)} rotate(${rot})`}>
    <path d={`M0 ${-0.42 * PPM} C${0.3 * PPM} ${-0.42 * PPM} ${0.38 * PPM} ${-0.1 * PPM} ${0.34 * PPM} ${0.18 * PPM}
      C${0.3 * PPM} ${0.42 * PPM} ${0.14 * PPM} ${0.52 * PPM} 0 ${0.52 * PPM}
      C${-0.14 * PPM} ${0.52 * PPM} ${-0.3 * PPM} ${0.42 * PPM} ${-0.34 * PPM} ${0.18 * PPM}
      C${-0.38 * PPM} ${-0.1 * PPM} ${-0.3 * PPM} ${-0.42 * PPM} 0 ${-0.42 * PPM} Z`} fill="#1c2145" />
    {variant === 'seram' ? (<g>
      <ellipse cx={-0.15 * PPM} cy={-0.1 * PPM} rx={0.09 * PPM} ry={0.13 * PPM} fill="#000" />
      <ellipse cx={0.15 * PPM} cy={-0.1 * PPM} rx={0.09 * PPM} ry={0.13 * PPM} fill="#000" />
      <circle cx={-0.15 * PPM} cy={-0.1 * PPM} r="8" fill="#e03a2e" />
      <circle cx={0.15 * PPM} cy={-0.1 * PPM} r="8" fill="#e03a2e" />
      <path d={`M${-0.2 * PPM} ${0.26 * PPM} Q0 ${0.42 * PPM} ${0.2 * PPM} ${0.26 * PPM}
        L${0.14 * PPM} ${0.38 * PPM} L${0.05 * PPM} ${0.3 * PPM} L${-0.05 * PPM} ${0.38 * PPM} L${-0.14 * PPM} ${0.3 * PPM} Z`} fill="#000" />
      <path d={`M${-0.3 * PPM} ${-0.3 * PPM} q${0.3 * PPM} ${-0.18 * PPM} ${0.6 * PPM} 0`}
        stroke="#a02828" strokeWidth="10" fill="none" opacity="0.8" />
    </g>) : (<g stroke="#0a0d1e" strokeWidth="9" fill="none" strokeLinecap="round">
      <path d={`M${-0.24 * PPM} ${-0.1 * PPM} q${0.09 * PPM} ${-0.08 * PPM} ${0.18 * PPM} 0`} />
      <path d={`M${0.06 * PPM} ${-0.1 * PPM} q${0.09 * PPM} ${-0.08 * PPM} ${0.18 * PPM} 0`} />
      <path d={`M${-0.11 * PPM} ${0.28 * PPM} q${0.11 * PPM} ${0.09 * PPM} ${0.22 * PPM} 0`} />
    </g>)}
    <path d={`M${-0.3 * PPM} ${-0.34 * PPM} Q0 ${-0.5 * PPM} ${0.3 * PPM} ${-0.34 * PPM}`}
      stroke={RIM} strokeWidth="4" fill="none" opacity="0.6" />
  </g>);

/* Boneka kain duduk 0,45 m, kepala miring opsional (seram). */
export const Boneka: React.FC<XY & {miring?: number; mata?: 'kancing' | 'merah'}> =
({x, y = GROUND, s = 1, flip, miring = 0, mata = 'kancing'}) => (
  <g transform={wrap(x, y, s, flip)}>
    {shadow(0.34 * PPM)}
    <path d={`M${-0.2 * PPM} 0 L${-0.13 * PPM} ${-0.34 * PPM} L${0.13 * PPM} ${-0.34 * PPM} L${0.2 * PPM} 0 Z`} fill="#1c2145" />
    <path d={`M${-0.13 * PPM} ${-0.3 * PPM} q${-0.2 * PPM} ${0.08 * PPM} ${-0.24 * PPM} ${0.26 * PPM}
      M${0.13 * PPM} ${-0.3 * PPM} q${0.2 * PPM} ${0.08 * PPM} ${0.24 * PPM} ${0.26 * PPM}`}
      stroke="#141830" strokeWidth="26" fill="none" strokeLinecap="round" />
    {[-0.14, 0.14].map((px) => (
      <path key={px} d={`M${px * PPM} ${-0.04 * PPM} l${px < 0 ? -0.16 : 0.16} ${0.04 * PPM}`}
        stroke="#141830" strokeWidth="24" strokeLinecap="round" />))}
    <g transform={`rotate(${miring} 0 ${-0.4 * PPM})`}>
      <circle cx="0" cy={-0.52 * PPM} r={0.17 * PPM} fill="#232c52" />
      <path d={`M${-0.17 * PPM} ${-0.56 * PPM} q${0.17 * PPM} ${-0.2 * PPM} ${0.34 * PPM} 0
        l${-0.05 * PPM} ${0.16 * PPM} q${-0.12 * PPM} ${-0.1 * PPM} ${-0.24 * PPM} 0 Z`} fill="#0a0d1e" />
      <circle cx={-0.07 * PPM} cy={-0.52 * PPM} r="10" fill={mata === 'merah' ? '#e03a2e' : '#000'} />
      <circle cx={0.07 * PPM} cy={-0.52 * PPM} r="10" fill={mata === 'merah' ? '#e03a2e' : '#000'} />
      <path d={`M${-0.07 * PPM} ${-0.4 * PPM} q${0.07 * PPM} ${0.05 * PPM} ${0.14 * PPM} 0`}
        stroke="#0a0d1e" strokeWidth="7" fill="none" strokeDasharray="8 6" />
    </g>
  </g>);

/* Telepon kabel meja, gagang terangkat opsional, dering getar. */
export const TeleponKabel: React.FC<XY & {dering?: boolean; gagangNaik?: number}> =
({x, y = 1200, s = 1, frame = 0, flip, dering, gagangNaik = 0}) => {
  const vib = dering ? Math.sin(frame / 30 * 40) * 3 : 0;
  return (
    <g transform={wrap(x + vib, y, s, flip)}>
      <path d={`M${-0.34 * PPM} ${0.18 * PPM} L${-0.26 * PPM} ${-0.14 * PPM} L${0.26 * PPM} ${-0.14 * PPM}
        L${0.34 * PPM} ${0.18 * PPM} Z`} fill={NEAR} />
      <circle cx="0" cy={0.02 * PPM} r={0.13 * PPM} fill="#232c52" />
      <circle cx="0" cy={0.02 * PPM} r={0.06 * PPM} fill="#0a0d1e" />
      <g transform={`translate(${gagangNaik * 0.3 * PPM} ${-gagangNaik * 0.34 * PPM}) rotate(${-gagangNaik * 18})`}>
        <path d={`M${-0.3 * PPM} ${-0.2 * PPM} Q0 ${-0.34 * PPM} ${0.3 * PPM} ${-0.2 * PPM}`}
          stroke={INK} strokeWidth="26" fill="none" strokeLinecap="round" />
        <rect x={-0.38 * PPM} y={-0.3 * PPM} width={0.15 * PPM} height={0.2 * PPM} rx="14" fill={INK} />
        <rect x={0.23 * PPM} y={-0.3 * PPM} width={0.15 * PPM} height={0.2 * PPM} rx="14" fill={INK} />
      </g>
      <path d={`M${0.3 * PPM} ${-0.1 * PPM} q${0.24 * PPM} ${0.16 * PPM} ${0.1 * PPM} ${0.34 * PPM}
        q${-0.12 * PPM} ${0.16 * PPM} ${0.06 * PPM} ${0.3 * PPM}`}
        stroke="#39406e" strokeWidth="7" fill="none" />
      {dering && <g stroke={AMBER} strokeWidth="7" fill="none" opacity={0.5 + 0.5 * Math.sin(frame / 30 * 9)}>
        <path d={`M${-0.48 * PPM} ${-0.34 * PPM} q${-0.12 * PPM} ${0.14 * PPM} 0 ${0.3 * PPM}`} />
        <path d={`M${0.48 * PPM} ${-0.34 * PPM} q${0.12 * PPM} ${0.14 * PPM} 0 ${0.3 * PPM}`} />
      </g>}
    </g>);
};

/* Kendi tanah liat 0,35 m. */
export const Kendi: React.FC<XY & {retak?: number}> = ({x, y = GROUND, s = 1, flip, retak = 0}) => (
  <g transform={wrap(x, y, s, flip)}>
    {shadow(0.24 * PPM)}
    <path d={`M${-0.09 * PPM} ${-0.35 * PPM} L${0.09 * PPM} ${-0.35 * PPM} L${0.07 * PPM} ${-0.27 * PPM}
      C${0.22 * PPM} ${-0.2 * PPM} ${0.24 * PPM} ${-0.06 * PPM} ${0.14 * PPM} 0 L${-0.14 * PPM} 0
      C${-0.24 * PPM} ${-0.06 * PPM} ${-0.22 * PPM} ${-0.2 * PPM} ${-0.07 * PPM} ${-0.27 * PPM} Z`} fill="#1c2145" />
    <ellipse cx="0" cy={-0.35 * PPM} rx={0.09 * PPM} ry="13" fill="#03040a" />
    <path d={`M${-0.18 * PPM} ${-0.18 * PPM} Q0 ${-0.1 * PPM} ${0.18 * PPM} ${-0.18 * PPM}`}
      stroke={RIM} strokeWidth="4" fill="none" opacity="0.55" />
    {retak > 0 && <path d={`M${0.05 * PPM} ${-0.3 * PPM} l${-0.07 * PPM} ${0.12 * PPM} l${0.09 * PPM} ${0.08 * PPM} l${-0.05 * PPM} ${0.1 * PPM}`}
      stroke="#05070f" strokeWidth="6" fill="none" opacity={retak} />}
  </g>);

/* Sapu lidi: gagang + lidi menyebar. Origin gagang atas. */
export const SapuLidi: React.FC<XY & {rot?: number}> = ({x, y = 1050, s = 1, flip, rot = 12}) => (
  <g transform={`${wrap(x, y, s, flip)} rotate(${rot})`}>
    <path d={`M0 0 V${0.85 * PPM}`} stroke="#141830" strokeWidth="17" strokeLinecap="round" />
    <rect x={-0.07 * PPM} y={0.8 * PPM} width={0.14 * PPM} height={0.14 * PPM} fill="#39406e" />
    {Array.from({length: 11}, (_, i) => {
      const a = -32 + i * 6.4;
      return <path key={i} transform={`rotate(${a} 0 ${0.92 * PPM})`}
        d={`M0 ${0.9 * PPM} V${1.55 * PPM}`} stroke="#1c2145" strokeWidth="8" strokeLinecap="round" />;
    })}
  </g>);

/* Cangkul: gagang panjang + mata besi. Origin gagang atas. */
export const Cangkul: React.FC<XY & {rot?: number}> = ({x, y = 1000, s = 1, flip, rot = 18}) => (
  <g transform={`${wrap(x, y, s, flip)} rotate(${rot})`}>
    <path d={`M0 0 V${1.25 * PPM}`} stroke="#141830" strokeWidth="19" strokeLinecap="round" />
    <path d={`M${-0.05 * PPM} ${1.22 * PPM} L${0.42 * PPM} ${1.3 * PPM} L${0.46 * PPM} ${1.52 * PPM}
      L${0.02 * PPM} ${1.44 * PPM} Z`} fill="#39406e" />
    <path d={`M${0.02 * PPM} ${1.44 * PPM} L${0.46 * PPM} ${1.52 * PPM}`} stroke="rgba(220,232,255,0.6)" strokeWidth="5" />
  </g>);

/* ============ FOREGROUND (parallax dekat kamera) ============ */
/* Pilar besar foreground buram-gelap untuk kamera menembus. */
export const PilarForeground: React.FC<XY & {hM?: number; blur?: number}> =
({x, y = GROUND, s = 1, flip, hM = 4.2, blur = 0}) => (
  <g transform={wrap(x, y, s, flip)} style={blur > 0 ? {filter: `blur(${blur}px)`} : undefined} opacity="0.96">
    <rect x={-0.34 * PPM} y={-hM * PPM} width={0.68 * PPM} height={hM * PPM} fill="#05070f" />
    <rect x={-0.46 * PPM} y={-hM * PPM} width={0.92 * PPM} height={0.3 * PPM} fill="#05070f" />
    <rect x={-0.46 * PPM} y={-0.34 * PPM} width={0.92 * PPM} height={0.34 * PPM} fill="#05070f" />
    <path d={`M${0.3 * PPM} ${-hM * PPM} V0`} stroke="rgba(255,214,130,0.4)" strokeWidth="5" />
  </g>);

/* Daun pisang foreground menjuntai dari atas/samping. */
export const DaunPisangForeground: React.FC<XY & {blur?: number; n?: number}> =
({x, y = 240, s = 1, frame = 0, flip, blur = 3, n = 4}) => {
  const t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)} style={{filter: `blur(${blur}px)`}} opacity="0.92" fill="#05070f">
      {Array.from({length: n}, (_, i) => {
        const a = -38 + i * 26 + Math.sin(t * 1.2 + i * 1.8) * 3;
        const len = (2.1 - i * 0.22) * PPM;
        return <path key={i} transform={`rotate(${a})`}
          d={`M0 0 C${len * 0.4} ${-len * 0.14} ${len * 0.82} ${-len * 0.06} ${len} ${len * 0.16}
            C${len * 0.7} ${len * 0.2} ${len * 0.32} ${len * 0.16} 0 0 Z`} />;
      })}
    </g>);
};

/* Tiang listrik + kabel melengkung + isolator. kabelKe = arah bentang. */
export const TiangListrik: React.FC<XY & {hM?: number; kabelM?: number}> =
({x, y = GROUND, s = 1, flip, hM = 7, kabelM = 5}) => {
  const H = hM * PPM, K = kabelM * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      {shadow(70)}
      <rect x="-19" y={-H} width="38" height={H} fill={NEAR} />
      <rect x={-0.85 * PPM} y={-H + 0.32 * PPM} width={1.7 * PPM} height="24" fill={NEAR} />
      <rect x={-0.62 * PPM} y={-H + 0.85 * PPM} width={1.24 * PPM} height="20" fill={NEAR} />
      {[-0.78, -0.28, 0.28, 0.78].map((f) => (
        <g key={f}><rect x={f * PPM - 11} y={-H + 0.1 * PPM} width="22" height={0.24 * PPM} rx="9" fill="#232c52" /></g>))}
      {[0.14, 0.68].map((off) => (
        <path key={off} d={`M${-0.78 * PPM} ${-H + off * PPM} Q${K * 0.5} ${-H + (off + 0.85) * PPM} ${K} ${-H + off * PPM}
          M${0.78 * PPM} ${-H + off * PPM} Q${K * 0.55} ${-H + (off + 0.8) * PPM} ${K} ${-H + off * PPM}`}
          stroke="rgba(10,12,28,0.9)" strokeWidth="8" fill="none" />))}
      <path d={`M19 ${-H} V0`} stroke="rgba(255,214,130,0.35)" strokeWidth="4" />
    </g>);
};

/* Semak foreground gelap bergoyang. */
export const SemakForeground: React.FC<XY & {wM?: number; blur?: number}> =
({x, y = GROUND, s = 1, frame = 0, flip, wM = 2.4, blur = 2}) => {
  const W = wM * PPM, t = frame / 30;
  return (
    <g transform={wrap(x, y, s, flip)} style={{filter: `blur(${blur}px)`}} opacity="0.95" fill="#05070f">
      {Array.from({length: 9}, (_, i) => {
        const px = -W / 2 + (i + 0.5) * (W / 9) + Math.sin(t * 1.6 + i * 2.2) * 7;
        const h = (0.55 + (i % 4) * 0.22) * PPM;
        return <path key={i} d={`M${px - 0.2 * PPM} 0 Q${px - 0.24 * PPM} ${-h} ${px} ${-h - 0.18 * PPM}
          Q${px + 0.24 * PPM} ${-h} ${px + 0.2 * PPM} 0 Z`} />;
      })}
    </g>);
};
