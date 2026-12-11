import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {STARTS, DURS, EVENTS, TOTAL_FRAMES} from './timing';

/* KEMBANG — JANGAN BELI KEMBANG DARI LAPAK YANG SUDAH TUTUP — TAMAT
   28 baris, 4770 frame. R82 mewah 2,5D pasar malam: parallax lapak/tiang/
   komedi putar, bohlam volumetrik, pantulan tanah basah, partikel/serangga,
   asap jajanan + kabut multi-kedalaman, grade biru malam + multicolor.
   Kepala sinematik bersih, rig IK tangan nempel kantong/uang/timbangan.
   Penggaris kembang kering cokelat -> mekar -> menetes -> paling putih di
   makam nisan BAYU. Bookend lapak ramai (shot 4) <-> kosong padam (20).
   R77: satu kantong, satu uang, satu timbangan per shot. */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], CL);
const srand = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
};
const mod = (v: number, m: number) => ((v % m) + m) % m;
const mixc = (c1: number[], c2: number[], t: number) =>
  `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;

type Pt = [number, number];
const ik = (s: Pt, h: Pt, l1: number, l2: number, bend: 1 | -1): Pt => {
  let dx = h[0] - s[0], dy = h[1] - s[1];
  let d = Math.hypot(dx, dy) || 1;
  const maxD = l1 + l2 - 2;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d;
  return [s[0] + ux * a + bend * -uy * hgt, s[1] + uy * a + bend * ux * hgt];
};
const limb = (a: Pt, b: Pt, wa: number, wb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  return `M ${a[0] + nx * wa} ${a[1] + ny * wa} L ${b[0] + nx * wb} ${b[1] + ny * wb} ` +
    `Q ${b[0] + (dx / d) * wb * 0.9} ${b[1] + (dy / d) * wb * 0.9} ${b[0] - nx * wb} ${b[1] - ny * wb} ` +
    `L ${a[0] - nx * wa} ${a[1] - ny * wa} Q ${a[0] - (dx / d) * wa * 0.7} ${a[1] - (dy / d) * wa * 0.7} ${a[0] + nx * wa} ${a[1] + ny * wa} Z`;
};

/* ---------- kepala sinematik bersih (R82) ---------- */
const HEAD_PATH =
  'M 14 -10 C 20 -28 22 -52 16 -70 C 10 -83 -4 -88 -15 -84 ' +
  'C -24 -81 -28 -74 -28 -66 C -28 -61 -30 -58 -29 -53 ' +
  'C -28 -48 -34 -43 -38 -38 C -39 -34 -35 -31 -29 -31 ' +
  'C -31 -28 -30 -25 -27 -24 C -29 -21 -29 -17 -26 -14 ' +
  'C -24 -9 -16 -6 -7 -6 C 2 -6 9 -8 14 -10 Z';
type Who = 'bayu' | 'mbok' | 'dirman';
const Head: React.FC<{who: Who; dir: 1 | -1; talk?: number; nod?: number; scale?: number; rim?: string}> =
({who, dir, talk = 0, nod = 0, scale = 1.34, rim = '#f2c979'}) => {
  const sx = who === 'bayu' ? 1.14 : who === 'mbok' ? 1.06 : 1.2;
  const sy = who === 'dirman' ? 0.96 : 1.0;
  const fill = '#06080d';
  return (
    <g transform={`scale(${dir * scale} ${scale}) rotate(${nod})`}>
      <g transform={`scale(${-sx} ${sy})`}>
        <path fill={fill} d={HEAD_PATH} />
        {who === 'bayu' && (
          <g>
            {/* rambut cepak belah kiri: cap rambut pendek + garis belah */}
            <path fill={fill} d="M 16 -34 C 21 -52 20 -68 13 -79 C 5 -89 -10 -90 -19 -83 C -25 -78 -28 -72 -28 -66 C -18 -74 -2 -76 7 -71 C 14 -67 16 -54 14 -40 L 17 -32 Z" />
            <path d="M -14 -82 C -2 -86 8 -82 13 -72" fill="none" stroke="#5a6a86" strokeWidth={2.4} opacity={0.75} strokeLinecap="round" />
            <path d="M -20 -76 C -8 -81 4 -79 10 -71" fill="none" stroke="#39465e" strokeWidth={2} opacity={0.6} strokeLinecap="round" />
          </g>
        )}
        {who === 'mbok' && (
          <g>
            {/* rambut ditarik sanggul tinggi kecil + tusuk konde miring */}
            <path fill={fill} d="M 15 -30 C 20 -48 20 -66 13 -78 C 5 -88 -10 -89 -19 -82 C -25 -77 -28 -71 -28 -65 C -16 -73 2 -74 9 -68 C 15 -63 16 -50 13 -36 Z" />
            <circle cx={17} cy={-80} r={11.5} fill={fill} />
            <path d="M 8 -86 Q 17 -93 26 -85" fill="none" stroke="#5a6a86" strokeWidth={2.2} opacity={0.7} strokeLinecap="round" />
            <line x1={6} y1={-70} x2={34} y2={-96} stroke="#c9a45c" strokeWidth={3.4} strokeLinecap="round" />
            <circle cx={35} cy={-97} r={4.2} fill="#c9a45c" />
          </g>
        )}
        {who === 'dirman' && (
          <g>
            {/* topi pet: kubah + lidah menonjol ke arah hadap; kumis bentuk siluet */}
            <path fill="#0d1420" d="M 19 -52 C 22 -72 12 -90 -4 -92 C -20 -94 -30 -82 -30 -66 L -58 -58 Q -64 -52 -56 -49 L -28 -54 C -10 -58 8 -56 19 -52 Z" />
            <path d="M -28 -66 C -12 -74 8 -72 18 -60" fill="none" stroke="#93a7cc" strokeWidth={2.2} opacity={0.55} strokeLinecap="round" />
            <path fill={fill} d="M -31 -29 Q -38 -27 -39 -23 Q -34 -19 -27 -21 Q -24 -26 -31 -29 Z" />
          </g>
        )}
        {/* facial planes sinematik (amendemen R82): bayangan halus + tepi rim,
            TANPA titik mata/kurva telinga kartun/mulut putih/coretan alis */}
        <path d="M -24 -62 Q -12 -66 -4 -58 Q -6 -44 -14 -36 Q -24 -40 -26 -52 Z" fill="#1c2942" opacity={0.42} />
        <ellipse cx={-17} cy={-51} rx={7.5} ry={5} fill="#000" opacity={0.5} transform="rotate(-8 -17 -51)" />
        <path d="M -26 -59 Q -17 -63 -8 -60" fill="none" stroke={rim} strokeWidth={1.9} strokeLinecap="round" opacity={0.55} />
        <path d="M -25 -57 Q -30 -47 -35 -40" fill="none" stroke={rim} strokeWidth={1.7} strokeLinecap="round" opacity={0.5} />
        <path d="M -21 -38 Q -10 -36 -5 -27 Q -12 -16 -22 -15 Q -27 -26 -21 -38 Z" fill="#16223a" opacity={0.46} />
        <path d="M -28 -22.5 Q -24 -21 -20.5 -21.5" fill="none" stroke="#000" strokeWidth={2.1} strokeLinecap="round" opacity={0.85} />
        <path d="M -26 -18.5 Q -22 -17.5 -19 -18.5" fill="none" stroke={rim} strokeWidth={1.5} strokeLinecap="round" opacity={0.4} />
        <path d="M -23 -11 Q -10 -4.5 4 -8" fill="none" stroke={rim} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
        <path d="M -2 -50 Q 5 -46 4 -38 Q 2 -32 -3 -31 Q 1 -40 -2 -50 Z" fill="#000" opacity={0.42} />
        <path d="M -2 -50 Q 5 -46 4 -38" fill="none" stroke={rim} strokeWidth={1.6} strokeLinecap="round" opacity={0.42} />
        <path d="M -14 -80 Q -2 -84 8 -78 M -18 -73 Q -5 -78 6 -72" fill="none" stroke="#46587a" strokeWidth={1.7} strokeLinecap="round" opacity={0.55} />
        <path d="M -20 -34 Q -8 -30 -2 -18 Q -10 -9 -20 -12 Q -25 -22 -20 -34 Z" fill="#000" opacity={0.22} />
        {talk > 0.04 && (
          <path d={`M -27.5 -25 Q -22 ${-24.5 - talk * 1.2} -20.5 -22.5 Q -22 ${-18.5 + talk * 2.4} -26.5 -17.5 Q -28.5 -21 -27.5 -25 Z`}
            fill="#000" opacity={0.95} />
        )}
        <path d="M 16 -70 C 21 -52 20 -30 15 -14" fill="none" stroke="#7f9cc9" strokeWidth={2.1} strokeLinecap="round" opacity={0.45} />
        <path d="M -27 -68 C -29 -58 -28 -52 -37 -39 C -38 -35 -34 -32 -29 -31" fill="none" stroke={rim} strokeWidth={2.3} strokeLinecap="round" opacity={0.72} />
      </g>
    </g>
  );
};

/* ---------- kembang kamboja: kering cokelat -> mekar putih ---------- */
const Flower: React.FC<{x: number; y: number; s: number; bloom: number; rot?: number; glow?: number}> =
({x, y, s, bloom, rot = 0, glow = 0}) => {
  const petal = mixc([122, 84, 48], [252, 250, 240], bloom);
  const petal2 = mixc([96, 62, 36], [240, 232, 210], bloom);
  const open = lerp(0.32, 1, bloom);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {glow > 0 && <circle cx={0} cy={0} r={46} fill="url(#whiteGlow)" opacity={glow} />}
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a + (1 - bloom) * 26})`}>
          <path d={`M 0 0 Q ${17 * open} ${-14 * open - 4} ${5 * open} ${-30 * open - 6} Q ${-12 * open} ${-16 * open} 0 0 Z`}
            fill={i % 2 ? petal2 : petal} stroke={mixc([70, 44, 24], [214, 200, 160], bloom)} strokeWidth={1.4} />
        </g>
      ))}
      <circle cx={0} cy={0} r={lerp(3.4, 6.4, bloom)} fill={mixc([110, 76, 40], [246, 196, 84], bloom)} />
    </g>
  );
};
const Cluster: React.FC<{x: number; y: number; s?: number; bloom: number; glow?: number}> =
({x, y, s = 1, bloom, glow = 0}) => (
  <g>
    <Flower x={x - 34 * s} y={y + 8 * s} s={0.82 * s} bloom={Math.max(0, bloom - 0.12)} rot={-24} glow={glow * 0.7} />
    <Flower x={x + 36 * s} y={y + 10 * s} s={0.78 * s} bloom={Math.max(0, bloom - 0.2)} rot={30} glow={glow * 0.7} />
    <Flower x={x} y={y - 12 * s} s={1.05 * s} bloom={bloom} rot={8} glow={glow} />
    <Flower x={x - 8 * s} y={y + 22 * s} s={0.66 * s} bloom={Math.max(0, bloom - 0.3)} rot={64} />
    <Flower x={x + 20 * s} y={y - 26 * s} s={0.6 * s} bloom={Math.max(0, bloom - 0.06)} rot={-52} glow={glow * 0.5} />
  </g>
);
/* kantong plastik: gagang di titik genggaman (0,0), badan menjuntai */
const Kantong: React.FC<{x: number; y: number; s?: number; bloom: number; frame: number; drip?: boolean; glow?: number}> =
({x, y, s = 1, bloom, frame, drip = false, glow = 0}) => {
  const sway = Math.sin(frame / 30 * 1.9) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <circle cx={sway} cy={86} r={104} fill="url(#whiteGlow)" opacity={glow} />}
      <path d={`M -16 0 Q ${sway} 26 16 0`} fill="none" stroke="#dfe8ee" strokeWidth={5} opacity={0.75} strokeLinecap="round" />
      <path d={`M -17 2 Q -58 44 ${-52 + sway} 108 Q ${-44 + sway} 152 ${sway} 154 Q ${46 + sway} 152 ${54 + sway} 104 Q 58 44 17 2 Q 0 16 -17 2 Z`}
        fill="#cfe0ea" opacity={0.34} stroke="#e8f2f8" strokeWidth={3} />
      <Cluster x={sway} y={94} s={0.76} bloom={bloom} glow={glow * 0.8} />
      <path d={`M -30 30 Q ${-38 + sway} 84 ${-28 + sway} 132`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.4} strokeLinecap="round" />
      {drip && [0, 1, 2].map(i => {
        const ph = mod(frame * 0.045 + i * 0.37, 1);
        return <g key={i}>
          <circle cx={sway + (i - 1) * 18} cy={156 + ph * 128} r={4.6 - ph * 1.6} fill="#cfe6f4" opacity={0.9 - ph * 0.4} />
        </g>;
      })}
    </g>
  );
};
const Uang: React.FC<{x: number; y: number; dir: number; s?: number; rot?: number; sy?: number}> =
({x, y, dir, s = 1, rot, sy = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot ?? dir * -9}) scale(${s} ${s * sy})`}>
    <rect x={-40} y={-18} width={80} height={36} rx={3} fill="#ddd5ba" stroke="#8a7f5c" strokeWidth={2.4} />
    <circle cx={0} cy={0} r={10} fill="none" stroke="#8a7f5c" strokeWidth={2.2} />
    <line x1={-32} y1={-9} x2={-14} y2={-9} stroke="#8a7f5c" strokeWidth={2.4} />
    <line x1={14} y1={9} x2={32} y2={9} stroke="#8a7f5c" strokeWidth={2.4} />
  </g>
);

/* ---------- figur: berdiri / jalan walkPhase / duduk ---------- */
const Figure: React.FC<{
  who: Who; x: number; ground: number; scale?: number; dir?: 1 | -1; frame: number;
  talk?: number; walkPhase?: number; walkAmt?: number; arm?: string; nod?: number;
  sitting?: boolean; freeze?: boolean; bag?: number; bagDrip?: boolean; money?: boolean; shadow?: boolean;
  rim?: string; handNear?: Pt; handFar?: Pt; bagOffset?: Pt; grip?: boolean; hideNearArm?: boolean;
}> = ({who, x, ground, scale = 1, dir = 1, frame, talk = 0, walkPhase = 0, walkAmt = 0,
      arm = 'idle', nod = 0, sitting = false, freeze = false, bag = -1, bagDrip = false,
      money = false, shadow = false, rim = '#f2c979', handNear, handFar, bagOffset = [0, 0], grip = false, hideNearArm = false}) => {
  const t = frame / 30;
  const breath = freeze ? 0 : Math.sin(t * 1.7 + x * 0.01) * 3;
  const bob = Math.abs(Math.sin(walkPhase)) * -10 * walkAmt;
  const lean = who === 'mbok' ? dir * 30 : dir * 6;
  const hipY = sitting ? -302 : -330 + bob + breath * 0.4;
  const shY = (sitting ? -492 : -512) + bob + breath;
  const hip: Pt = [0, hipY];
  const shoulder: Pt = [lean, shY];
  const fill = shadow ? '#0d2038' : '#06080d';
  const cloth = shadow ? '#0d2038' : who === 'bayu' ? '#16202f' : who === 'mbok' ? '#1d1628' : '#151e17';
  const clothDark = '#05070b';
  const tw = who === 'dirman' ? 78 : who === 'mbok' ? 62 : 66; // lebar torso

  const leg = (ph: number, far: boolean) => {
    const swing = Math.sin(ph) * 0.47 * walkAmt;
    const lift = Math.max(0, Math.cos(ph)) * 46 * walkAmt;
    const foot: Pt = [dir * (Math.sin(swing) * 252 + (far ? -15 : 17) * (1 - walkAmt)), (far ? -2 : 0) - lift];
    // ATURAN KAKI MANUSIA (Paduka 2026-12-12): lutut menekuk ke DEPAN.
    // bend IK: dir=1 (hadap kanan) -> -1; segmen 164/164 agar berdiri
    // nyaris lurus (offset lutut ~25px), bukan hock hewan.
    const knee = ik([hip[0] + (far ? -8 : 8), hipY + 6], foot, 164, 164, dir === 1 ? -1 : 1);
    return {foot, knee};
  };
  const legFar = leg(walkPhase + Math.PI, true);
  const legNear = leg(walkPhase, false);

  const handTarget = (far: boolean): Pt => {
    if (far && handFar) return handFar;
    if (!far && handNear) return handNear;
    const s = far ? -1 : 1;
    switch (arm) {
      case 'point': return far ? [dir * -32, shY + 158] : [dir * 168, shY + 26 + Math.sin(t * 2.2) * 6];
      case 'gesture': return far ? [dir * -44, shY + 164]
        : [dir * 106, shY + 134 + Math.sin(t * 3.1) * 12];
      case 'holdbag': return far ? [dir * -32, shY + 162] : [dir * 92, shY + 208];
      case 'liftbag': return far ? [dir * -32, shY + 162] : [dir * 152, shY + 104];
      case 'sniff': return far ? [dir * -32, shY + 162] : [dir * 104, shY + 48];
      case 'weigh': return far ? [dir * 138, shY + 88] : [dir * 188, shY + 60];
      case 'bagging': return far ? [dir * 66, shY + 196] : [dir * 96, shY + 208];
      case 'pay': return far ? [dir * -32, shY + 162] : [dir * 178, shY + 116];
      case 'call': return far ? [dir * -32, shY + 162] : [dir * 88, shY - 34];
      case 'hold': return far ? [dir * 14, shY + 172] : [dir * 80, shY + 148];
      case 'arrange': return far ? [dir * 70, shY + 188] : [dir * 128, shY + 168 + Math.sin(t * 1.6) * 10];
      default: return [dir * (far ? -54 : 30) + Math.sin(t * 1.7 + s) * 5 * (1 - walkAmt)
                        + dir * Math.sin(walkPhase + (far ? 0 : Math.PI)) * 52 * walkAmt, shY + 196];
    }
  };
  const armDraw = (far: boolean) => {
    const sh: Pt = [shoulder[0] + (far ? -dir * 15 : dir * 11), shY + (far ? 9 : 0)];
    const hand = handTarget(far);
    const elbow = ik(sh, hand, 118, 112, far ? (dir === 1 ? -1 : 1) : (dir === 1 ? 1 : -1));
    const sleeveEnd: Pt = [lerp(sh[0], elbow[0], who === 'mbok' ? 0.78 : 0.6), lerp(sh[1], elbow[1], who === 'mbok' ? 0.78 : 0.6)];
    return (
      <g key={far ? 'f' : 'n'}>
        <path fill={far ? clothDark : cloth} d={limb(sh, sleeveEnd, 25, 19)} />
        {who === 'bayu' && !far && (
          <path d={`M ${lerp(sh[0], elbow[0], 0.34)} ${lerp(sh[1], elbow[1], 0.34) - 15} L ${lerp(sh[0], elbow[0], 0.46)} ${lerp(sh[1], elbow[1], 0.46) + 13}`}
            stroke="#cfd6c8" strokeWidth={9} opacity={0.85} strokeLinecap="round" />
        )}
        <path fill={fill} d={limb(sleeveEnd, elbow, 16, 13)} />
        <path fill={fill} d={limb(elbow, hand, 13, 9.5)} />
        <circle cx={hand[0]} cy={hand[1]} r={12.5} fill={fill} />
        <path d={`M ${hand[0] - 10} ${hand[1] - 8} Q ${hand[0]} ${hand[1] - 14} ${hand[0] + 10} ${hand[1] - 7}`}
          fill="none" stroke={rim} strokeWidth={2.2} opacity={0.55} strokeLinecap="round" />
      </g>
    );
  };
  const nearHand = handTarget(false);
  const sway = Math.sin(t * 1.35 + x) * 5 + walkAmt * Math.sin(walkPhase) * 7;
  const shoe = (foot: Pt, far: boolean) => (
    <path fill={fill} d={`M ${foot[0] - 10} ${foot[1] - 13} L ${foot[0] + dir * 40} ${foot[1] - 9}
      L ${foot[0] + dir * 42} ${foot[1] + 2} L ${foot[0] - 10} ${foot[1] + 2} Z`} opacity={far ? 0.85 : 1} />
  );

  return (
    <g transform={`translate(${x} ${ground}) scale(${scale})`}>
      <ellipse cx={0} cy={7} rx={100} ry={14} fill="#000" opacity={0.46} />
      <ellipse cx={dir * 26} cy={16} rx={118} ry={10} fill="#7f9cc9" opacity={0.1} />
      {sitting && (
        <g>
          {/* bangku pos: pantat nempel, kaki menapak */}
          <rect x={-dir * 108} y={-312} width={216} height={22} rx={7} fill="#131a26" />
          <rect x={-dir * 108} y={-320} width={216} height={12} rx={6} fill="#1e2a3e" />
          <rect x={-88} y={-292} width={17} height={292} fill="#0b1018" />
          <rect x={72} y={-292} width={17} height={292} fill="#0b1018" />
          <rect x={-88} y={-96} width={177} height={13} fill="#0b1018" />
        </g>
      )}
      {/* kaki jauh */}
      {who !== 'mbok' && !sitting && (
        <g>
          <path fill={clothDark} d={limb([hip[0] - 8, hipY + 8], legFar.knee, 36, 26)} />
          <path fill={who === 'dirman' ? fill : clothDark} d={limb(legFar.knee, legFar.foot, 24, 16)} />
          {shoe(legFar.foot, true)}
        </g>
      )}
      {/* selendang Mbok Warti (gerakan sekunder, di belakang torso) */}
      {who === 'mbok' && (
        <path d={`M ${shoulder[0] - dir * 34} ${shY + 2} Q ${shoulder[0] - dir * 78} ${shY + 150} ${shoulder[0] - dir * 68 + sway} ${hipY + 158}
                   Q ${shoulder[0] - dir * 40 + sway} ${hipY + 172} ${shoulder[0] - dir * 28} ${hipY + 52}
                   Q ${shoulder[0] - dir * 20} ${shY + 70} ${shoulder[0] - dir * 34} ${shY + 2} Z`}
          fill="#4a1620" opacity={0.92} />
      )}
      {armDraw(true)}
      {/* torso */}
      <path fill={cloth} d={`M ${hip[0] - dir * tw} ${hipY + 28} C ${hip[0] - dir * (tw + 6)} ${hipY - 92} ${shoulder[0] - dir * (tw - 8)} ${shY + 28} ${shoulder[0] - dir * 22} ${shY - 8}
        C ${shoulder[0] + dir * 16} ${shY - 20} ${shoulder[0] + dir * (tw - 8)} ${shY + 2} ${shoulder[0] + dir * tw} ${shY + 54}
        C ${shoulder[0] + dir * (tw + 3)} ${hipY - 58} ${hip[0] + dir * (tw - 4)} ${hipY + 10} ${hip[0] + dir * (tw - 10)} ${hipY + 32}
        Q ${hip[0]} ${hipY + 50} ${hip[0] - dir * tw} ${hipY + 28} Z`} />
      <path d={`M ${shoulder[0] - dir * (tw - 12)} ${shY + 62} Q ${shoulder[0] + dir * 6} ${shY + 94} ${shoulder[0] + dir * (tw - 10)} ${shY + 68}
                 L ${shoulder[0] + dir * (tw - 8)} ${shY + 100} Q ${shoulder[0]} ${shY + 126} ${shoulder[0] - dir * (tw - 12)} ${shY + 96} Z`}
        fill="#000" opacity={0.38} />
      {who === 'bayu' && !shadow && (
        <g>
          {/* strip reflektor melintang dada + tas selempang */}
          <path d={`M ${shoulder[0] - dir * (tw - 4)} ${shY + 74} L ${shoulder[0] + dir * (tw - 2)} ${shY + 66} L ${shoulder[0] + dir * (tw - 1)} ${shY + 82} L ${shoulder[0] - dir * (tw - 5)} ${shY + 90} Z`}
            fill="#cfd6c8" opacity={0.72} />
          <line x1={shoulder[0] + dir * 28} y1={shY + 4} x2={hip[0] - dir * 34} y2={hipY + 14}
            stroke="#05070b" strokeWidth={14} strokeLinecap="round" />
          <rect x={dir === 1 ? hip[0] - 92 : hip[0] + 30} y={hipY - 6} width={62} height={72} rx={12} fill="#0b1018" />
          <path d={`M ${hip[0] - dir * 88} ${hipY + 8} L ${hip[0] - dir * 34} ${hipY + 8}`} stroke="#39465e" strokeWidth={4} />
        </g>
      )}
      {who === 'mbok' && !shadow && (
        <g>
          {/* celemek kantong di depan */}
          <path d={`M ${shoulder[0] + dir * 8} ${shY + 96} L ${shoulder[0] + dir * (tw - 4)} ${shY + 104}
                     L ${hip[0] + dir * (tw - 2)} ${hipY + 96} Q ${hip[0] + dir * 26} ${hipY + 112} ${hip[0] + dir * 4} ${hipY + 100} Z`}
            fill="#332845" opacity={0.96} />
          <rect x={dir === 1 ? hip[0] + 14 : hip[0] - 46} y={hipY + 38} width={32} height={38} rx={4}
            fill="none" stroke="#8b7fa3" strokeWidth={3.4} opacity={0.8} />
        </g>
      )}
      {who === 'dirman' && !shadow && (
        <g>
          {/* rompi parkir strip vertikal + peluit di leher */}
          <path d={`M ${shoulder[0] + dir * 20} ${shY + 8} L ${shoulder[0] + dir * 34} ${shY + 10} L ${hip[0] + dir * 38} ${hipY + 30} L ${hip[0] + dir * 22} ${hipY + 30} Z`}
            fill="#cfd6c8" opacity={0.55} />
          <path d={`M ${shoulder[0] - dir * 34} ${shY + 10} L ${shoulder[0] - dir * 22} ${shY + 8} L ${hip[0] - dir * 18} ${hipY + 30} L ${hip[0] - dir * 32} ${hipY + 30} Z`}
            fill="#cfd6c8" opacity={0.45} />
          <path d={`M ${shoulder[0] - dir * 8} ${shY - 2} Q ${shoulder[0] + dir * 32} ${shY + 48} ${shoulder[0] + dir * 38} ${shY + 84}`}
            fill="none" stroke="#05070b" strokeWidth={5} />
          <g transform={`translate(${shoulder[0] + dir * 40} ${shY + 94})`}>
            <circle cx={0} cy={0} r={11} fill="#c9a45c" />
            <rect x={dir === 1 ? 6 : -26} y={-6} width={20} height={10} rx={4} fill="#c9a45c" />
          </g>
        </g>
      )}
      {/* kaki dekat / jarik / duduk */}
      {sitting ? (
        <g>
          <path fill={clothDark} d={limb([hip[0] - 6, hipY + 18], [dir * 128, hipY + 16], 27, 21)} />
          <path fill={fill} d={limb([dir * 128, hipY + 16], [dir * 134, -16], 18, 12)} />
          {shoe([dir * 134, 0], true)}
          <path fill={who === 'dirman' ? '#10161f' : clothDark} d={limb([hip[0] + 10, hipY + 20], [dir * 152, hipY + 12], 34, 26)} />
          <path fill={fill} d={limb([dir * 152, hipY + 12], [dir * 158, -16], 20, 13)} />
          {shoe([dir * 158, 0], false)}
        </g>
      ) : who === 'mbok' ? (
        <g>
          <path fill="#12101c" d={`M ${hip[0] - dir * (tw - 2)} ${hipY + 20} L ${hip[0] + dir * (tw - 6)} ${hipY + 20}
            L ${dir * (62 + Math.sin(walkPhase) * 15 * walkAmt)} ${-30}
            Q 0 ${-18} ${-dir * (60 - Math.sin(walkPhase) * 15 * walkAmt)} ${-30} Z`} />
          <path d={`M ${dir * 8} ${hipY + 40} Q ${dir * 20} -160 ${dir * 30} -44`} fill="none" stroke="#000" strokeWidth={7} opacity={0.4} />
          <path fill={fill} d={limb([dir * 16, -42], legNear.foot, 16, 11)} />
          {shoe(legNear.foot, false)}
          <path fill={clothDark} d={limb([dir * -14, -42], legFar.foot, 11, 8)} />
          {shoe(legFar.foot, true)}
        </g>
      ) : (
        <g>
          <path fill={who === 'dirman' ? '#10161f' : '#0d1320'}
            d={limb([hip[0] + 8, hipY + 8], legNear.knee, who === 'dirman' ? 44 : 41, 30)} />
          <path fill={who === 'dirman' ? fill : '#0d1320'}
            d={limb(legNear.knee, [legNear.foot[0], legNear.foot[1] - 12], 28, 20)} />
          {shoe(legNear.foot, false)}
        </g>
      )}
      {/* kantong di tangan dekat (di bawah lengan dekat agar genggaman terbaca) */}
      {bag >= 0 && (
        <Kantong x={nearHand[0] + bagOffset[0]} y={nearHand[1] + 4 + bagOffset[1]} s={0.92} bloom={bag} frame={frame}
          drip={bagDrip} glow={bag > 0.55 ? 0.5 : 0.12} />
      )}
      {!hideNearArm && armDraw(false)}
      {grip && (
        /* jari melingkari gagang kantong: genggaman terbaca, bukan melayang */
        <g fill="none" strokeLinecap="round">
          {[-9, -3, 3, 9].map(dx => (
            <path key={dx} d={`M ${nearHand[0] + dx} ${nearHand[1] - 11} Q ${nearHand[0] + dx * 1.25} ${nearHand[1] + 3} ${nearHand[0] + dx * 0.8} ${nearHand[1] + 13}`}
              stroke="#06080d" strokeWidth={6.4} />
          ))}
          {[-9, -3, 3, 9].map(dx => (
            <path key={`r${dx}`} d={`M ${nearHand[0] + dx} ${nearHand[1] - 11} Q ${nearHand[0] + dx * 1.25} ${nearHand[1] + 3} ${nearHand[0] + dx * 0.8} ${nearHand[1] + 13}`}
              stroke={rim} strokeWidth={1.7} opacity={0.75} />
          ))}
          <path d={`M ${nearHand[0] - dir * 13} ${nearHand[1] - 4} Q ${nearHand[0] - dir * 4} ${nearHand[1] + 8} ${nearHand[0] + dir * 5} ${nearHand[1] + 11}`}
            stroke="#06080d" strokeWidth={7} />
        </g>
      )}
      {money && <Uang x={nearHand[0] + dir * 30} y={nearHand[1] - 6} dir={dir} />}
      {/* leher + kepala */}
      <path fill={fill} d={limb([shoulder[0], shY - 2], [shoulder[0] + dir * 9, shY - 38], 20, 17)} />
      <g transform={`translate(${shoulder[0] + dir * 11} ${shY - 34})`}>
        <Head who={who} dir={dir} talk={talk} nod={nod + (freeze ? 0 : Math.sin(t * 0.9) * 1.6)} rim={rim} />
      </g>
    </g>
  );
};

/* ---------- timbangan duduk ---------- */
const Timbangan: React.FC<{x: number; y: number; s?: number; needle?: number;
  pan?: 'dry' | 'bloom' | 'money' | null; bloom?: number; dark?: boolean}> =
({x, y, s = 1, needle = -18, pan = null, bloom = 0, dark = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={104} ry={15} fill="#000" opacity={0.45} />
    {/* piring di atas */}
    <line x1={0} y1={-196} x2={0} y2={-238} stroke="#39465e" strokeWidth={11} />
    <path d="M -118 -238 Q 0 -206 118 -238 Q 104 -268 0 -262 Q -104 -268 -118 -238 Z" fill="#2a3448" stroke="#7f9cc9" strokeWidth={3.4} />
    <path d="M -104 -246 Q 0 -222 104 -246" fill="none" stroke="#cfe0f4" strokeWidth={3.4} opacity={0.55} />
    {pan === 'dry' && <Cluster x={0} y={-268} s={0.95} bloom={0.04} />}
    {pan === 'bloom' && <Cluster x={0} y={-270} s={1.05} bloom={bloom} glow={0.55} />}
    {pan === 'money' && (
      /* uang TERGELETAK rata mengikuti cekungan piring (perspektif), ukuran wajar
         terhadap piring (lebar piring 236), bayangan kontak nempel di bawahnya */
      <g>
        <ellipse cx={2} cy={-234} rx={80} ry={10} fill="#000" opacity={0.4} />
        <path d="M -76 -252 L 58 -259 L 80 -239 L -54 -231 Z" fill="#ddd5ba" stroke="#8a7f5c" strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M -64 -248 L 52 -254 L 66 -242 L -46 -236 Z" fill="none" stroke="#a99a6e" strokeWidth={1.8} opacity={0.8} />
        <ellipse cx={2} cy={-245} rx={17} ry={6.4} fill="none" stroke="#8a7f5c" strokeWidth={2.2} />
        <line x1={-52} y1={-244} x2={-26} y2={-246} stroke="#8a7f5c" strokeWidth={2.4} />
        <line x1={30} y1={-243} x2={54} y2={-245} stroke="#8a7f5c" strokeWidth={2.4} />
        <path d="M -76 -252 L -54 -231" stroke="#fff6da" strokeWidth={2.4} opacity={0.65} strokeLinecap="round" />
      </g>
    )}
    {/* badan + dial */}
    <path d="M -58 0 L -44 -196 Q 0 -214 44 -196 L 58 0 Z" fill={dark ? '#101623' : '#1a2436'} stroke="#39465e" strokeWidth={3.4} />
    <circle cx={0} cy={-118} r={66} fill={dark ? '#8d94a4' : '#e9e2cc'} stroke="#39465e" strokeWidth={7} />
    {Array.from({length: 13}, (_, i) => {
      const a = (-210 + i * 20) * Math.PI / 180;
      return <line key={i} x1={Math.cos(a) * 50} y1={-118 + Math.sin(a) * 50}
        x2={Math.cos(a) * 60} y2={-118 + Math.sin(a) * 60} stroke="#39465e" strokeWidth={i % 3 === 0 ? 4.4 : 2.6} />;
    })}
    <g transform={`rotate(${needle} 0 -118)`}>
      <path d="M -5 -118 L 0 -172 L 5 -118 Z" fill="#a33b3b" />
    </g>
    <circle cx={0} cy={-118} r={9} fill="#39465e" />
    <path d="M -44 -196 Q 0 -214 44 -196" fill="none" stroke="#f2c979" strokeWidth={3.4} opacity={0.5} />
    <rect x={-72} y={-12} width={144} height={14} rx={6} fill="#0b1018" />
  </g>
);

/* meja lipat lapak kosong untuk ECU: permukaan meja tepat di dasar timbangan
   (y = garis duduk timbangan), kaki X lipat terlihat, tetes air di permukaan */
const MejaLipatECU: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 780}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* bundel terpal terlipat samar di belakang meja */}
    <path d={`M ${-w / 2 - 30} 6 L ${-w / 2 + 150} -118 L ${-w / 2 + 236} -84 L ${-w / 2 + 84} 6 Z`} fill="#12283f" opacity={0.9} />
    <path d={`M ${-w / 2 - 30} 6 L ${-w / 2 + 150} -118`} stroke="#7f9cc9" strokeWidth={3.4} opacity={0.35} strokeLinecap="round" />
    <ellipse cx={0} cy={252} rx={w * 0.52} ry={26} fill="#000" opacity={0.5} />
    {/* kaki X lipat */}
    <g stroke="#0b1018" strokeWidth={17} strokeLinecap="round">
      <line x1={-w / 2 + 70} y1={34} x2={-w / 2 + 168} y2={248} />
      <line x1={-w / 2 + 168} y1={34} x2={-w / 2 + 70} y2={248} />
      <line x1={w / 2 - 70} y1={34} x2={w / 2 - 168} y2={248} />
      <line x1={w / 2 - 168} y1={34} x2={w / 2 - 70} y2={248} />
    </g>
    <line x1={-w / 2 + 96} y1={196} x2={w / 2 - 96} y2={196} stroke="#0b1018" strokeWidth={11} strokeLinecap="round" />
    {/* papan meja: permukaan atas di y=0 persis tempat timbangan duduk */}
    <rect x={-w / 2} y={0} width={w} height={36} rx={9} fill="#1c2432" />
    <rect x={-w / 2} y={-9} width={w} height={15} rx={7} fill="#2b3850" />
    <line x1={-w / 2 + 8} y1={-8} x2={w / 2 - 8} y2={-8} stroke="#9fc4e8" strokeWidth={3.4} opacity={0.55} strokeLinecap="round" />
    {[-0.36, -0.2, 0.24, 0.38].map((fx, i) => (
      <ellipse key={i} cx={fx * w} cy={-3} rx={15 - i * 2} ry={3.4} fill="#cfe6f4" opacity={0.4} />
    ))}
  </g>
);

/* ---------- lapak kembang terpal biru (back/front agar Mbok di belakang meja) ---------- */
const LapakBack: React.FC<{x: number; ground: number; s?: number; lit: boolean; frame: number; folded?: boolean}> =
({x, ground, s = 1, lit, frame, folded = false}) => {
  const t = frame / 30;
  const flick = lit ? 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 4.7 + 1) : 0;
  return (
    <g transform={`translate(${x} ${ground}) scale(${s})`}>
      {lit && <ellipse cx={0} cy={-470} rx={430} ry={360} fill="url(#lampGlow)" opacity={0.5 * flick} />}
      {folded ? (
        <g>
          {/* tenda terlipat: bundel terpal miring + tiang roboh */}
          <path d="M -310 -286 L 210 -486 L 306 -420 L -180 -216 Q -296 -220 -310 -286 Z" fill="#16304f" />
          <path d="M -268 -300 L 222 -464 M -226 -252 L 272 -424 M -120 -330 L -96 -238 M 40 -392 L 66 -300 M 180 -448 L 204 -356" stroke="#0e2238" strokeWidth={9} opacity={0.7} fill="none" />
          <line x1={-290} y1={0} x2={-300} y2={-286} stroke="#0b1018" strokeWidth={15} strokeLinecap="round" />
          <line x1={300} y1={0} x2={276} y2={-448} stroke="#0b1018" strokeWidth={15} strokeLinecap="round" />
          <path d="M -310 -286 L 210 -486" stroke="#7f9cc9" strokeWidth={4} opacity={0.35} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <line x1={-318} y1={0} x2={-318} y2={-640} stroke="#0b1018" strokeWidth={16} strokeLinecap="round" />
          <line x1={318} y1={0} x2={318} y2={-640} stroke="#0b1018" strokeWidth={16} strokeLinecap="round" />
          {/* terpal biru berlipat */}
          <path d="M -386 -612 L 0 -716 L 386 -612 L 348 -548 Q 174 -596 0 -592 Q -174 -596 -348 -548 Z" fill="#1d4e7e" />
          <path d="M -386 -612 L 0 -716 L 386 -612 L 372 -578 L 0 -676 L -372 -578 Z" fill="#27639c" opacity={0.85} />
          {[-260, -130, 0, 130, 260].map(dx => (
            <path key={dx} d={`M ${dx} ${-612 - (1 - Math.abs(dx) / 386) * 92} Q ${dx * 0.92} -560 ${dx * 0.9} -560`}
              fill="none" stroke="#123a5e" strokeWidth={7} opacity={0.65} />
          ))}
          <path d="M -386 -612 L 0 -716 L 386 -612" fill="none" stroke="#9fc4e8" strokeWidth={4.4} opacity={0.55} strokeLinecap="round" />
          {/* dinding terpal belakang (layar bayangan) */}
          <rect x={-318} y={-560} width={636} height={330} fill="#173d63" opacity={0.88} />
          {[-212, -106, 0, 106, 212].map(dx => (
            <line key={dx} x1={dx} y1={-560} x2={dx} y2={-230} stroke="#0f2c4a" strokeWidth={6} opacity={0.6} />
          ))}
        </g>
      )}
      {/* bohlam gantung */}
      <line x1={0} y1={folded ? -520 : -640} x2={0} y2={-556} stroke="#0b1018" strokeWidth={5} />
      {lit && (
        <g>
          <path d="M 0 -548 L -330 -210 L 330 -210 Z" fill="url(#lampCone)" opacity={0.34 * flick} />
          <circle cx={0} cy={-548} r={118} fill="url(#lampGlow)" opacity={0.85 * flick} />
        </g>
      )}
      <circle cx={0} cy={-548} r={17} fill={lit ? '#ffe9b8' : '#232c3c'} stroke="#0b1018" strokeWidth={4} />
      {lit && Array.from({length: 9}, (_, i) => {
        const a = t * (1.6 + i * 0.23) + i * 2.4;
        const r = 34 + (i % 3) * 17;
        return <circle key={i} cx={Math.cos(a) * r} cy={-548 + Math.sin(a * 1.3) * r * 0.55}
          r={2.6} fill="#ffe9b8" opacity={0.75} />;
      })}
    </g>
  );
};
const LapakFront: React.FC<{x: number; ground: number; s?: number; lit: boolean; frame: number;
  pan?: 'dry' | 'bloom' | 'money' | null; bloom?: number; needle?: number; pile?: boolean}> =
({x, ground, s = 1, lit, frame, pan = null, bloom = 0, needle = -18, pile = true}) => (
  <g transform={`translate(${x} ${ground}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={350} ry={26} fill="#000" opacity={0.42} />
    {/* meja lipat */}
    <rect x={-330} y={-336} width={660} height={24} rx={8} fill={lit ? '#3a2e22' : '#1c2432'} />
    <rect x={-330} y={-344} width={660} height={12} rx={6} fill={lit ? '#5a4630' : '#27324a'} />
    <g stroke="#0b1018" strokeWidth={13} strokeLinecap="round">
      <line x1={-292} y1={-316} x2={-248} y2={0} /><line x1={-248} y1={-316} x2={-292} y2={0} />
      <line x1={292} y1={-316} x2={248} y2={0} /><line x1={248} y1={-316} x2={292} y2={0} />
    </g>
    {pile && (
      <g>
        {/* tumpukan kamboja kering cokelat di nampan */}
        <ellipse cx={-196} cy={-352} rx={132} ry={24} fill="#241a12" />
        {Array.from({length: 15}, (_, i) => {
          const r = srand(i * 7 + 3);
          return <Flower key={i} x={-292 + r() * 196} y={-366 - r() * 30} s={0.55 + r() * 0.4}
            bloom={0.03 + r() * 0.08} rot={r() * 160} />;
        })}
        <ellipse cx={196} cy={-352} rx={104} ry={20} fill="#241a12" />
        {Array.from({length: 9}, (_, i) => {
          const r = srand(i * 11 + 5);
          return <Flower key={i} x={124 + r() * 148} y={-362 - r() * 24} s={0.5 + r() * 0.34}
            bloom={0.04 + r() * 0.08} rot={r() * 160} />;
        })}
      </g>
    )}
    <Timbangan x={0} y={-344} s={0.62} needle={needle} pan={pan} bloom={bloom} dark={!lit} />
    {lit && <ellipse cx={0} cy={-330} rx={300} ry={40} fill="#f2c979" opacity={0.12} />}
    <text x={0} y={0} fontSize={1} fill="none">{frame}</text>
  </g>
);

/* ---------- motor parkiran ---------- */
const Motor: React.FC<{x: number; ground: number; s?: number; dir?: 1 | -1; color?: string}> =
({x, ground, s = 1, dir = 1, color = '#101623'}) => (
  <g transform={`translate(${x} ${ground}) scale(${dir * s} ${s})`}>
    <ellipse cx={0} cy={6} rx={190} ry={15} fill="#000" opacity={0.44} />
    <circle cx={-128} cy={-62} r={62} fill="none" stroke="#06080d" strokeWidth={17} />
    <circle cx={138} cy={-62} r={62} fill="none" stroke="#06080d" strokeWidth={17} />
    <circle cx={-128} cy={-62} r={12} fill="#39465e" /><circle cx={138} cy={-62} r={12} fill="#39465e" />
    <path d="M -128 -62 L -52 -176 Q 30 -206 92 -182 L 138 -62 L 104 -58 Q 84 -140 10 -148 L -66 -128 Z" fill={color} />
    <path d="M -108 -196 Q -30 -222 34 -204 L 26 -178 Q -44 -192 -96 -176 Z" fill="#06080d" />
    <line x1={92} y1={-182} x2={128} y2={-268} stroke="#06080d" strokeWidth={13} strokeLinecap="round" />
    <path d="M 128 -268 Q 162 -282 178 -258" fill="none" stroke="#06080d" strokeWidth={11} strokeLinecap="round" />
    <line x1={140} y1={-262} x2={168} y2={-316} stroke="#06080d" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={176} cy={-326} rx={21} ry={15} fill="#1a2436" stroke="#7f9cc9" strokeWidth={3.4} transform="rotate(-18 176 -326)" />
    <circle cx={118} cy={-196} r={19} fill="#2a3448" stroke="#7f9cc9" strokeWidth={3.4} />
    <path d="M -52 -176 Q 30 -206 92 -182" fill="none" stroke="#f2c979" strokeWidth={3.4} opacity={0.4} strokeLinecap="round" />
    <line x1={-30} y1={-110} x2={-52} y2={0} stroke="#06080d" strokeWidth={10} strokeLinecap="round" />
  </g>
);

/* ---------- komedi putar jauh ---------- */
const Ferris: React.FC<{x: number; y: number; r: number; frame: number; dim?: number}> =
({x, y, r, frame, dim = 1}) => {
  const a0 = frame * 0.14;
  const cols = ['#ff8fb2', '#7fd4ff', '#ffd968', '#b8ff9e', '#d3a6ff'];
  return (
    <g opacity={dim}>
      <circle cx={x} cy={y} r={r + 60} fill="url(#pinkGlow)" opacity={0.4} />
      <line x1={x} y1={y} x2={x - r * 0.62} y2={y + r * 1.5} stroke="#0d1626" strokeWidth={15} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + r * 0.62} y2={y + r * 1.5} stroke="#0d1626" strokeWidth={15} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#22334f" strokeWidth={9} />
      <circle cx={x} cy={y} r={r * 0.66} fill="none" stroke="#1a2a44" strokeWidth={6} />
      {Array.from({length: 10}, (_, i) => {
        const a = (a0 + i * 36) * Math.PI / 180;
        const gx = x + Math.cos(a) * r, gy = y + Math.sin(a) * r;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={gx} y2={gy} stroke="#22334f" strokeWidth={5} />
            <line x1={gx} y1={gy} x2={gx} y2={gy + 16} stroke="#22334f" strokeWidth={4} /><rect x={gx - 20} y={gy + 16} width={40} height={30} rx={9} fill="#101c30" stroke={cols[i % 5]} strokeWidth={2.2} opacity={0.92} />
            <circle cx={gx} cy={gy} r={7.5} fill={cols[i % 5]} />
          </g>
        );
      })}
      {Array.from({length: 24}, (_, i) => {
        const a = (a0 * 0.6 + i * 15) * Math.PI / 180;
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={5}
          fill={cols[i % 5]} opacity={0.9} />;
      })}
      <circle cx={x} cy={y} r={17} fill="#ffd968" />
    </g>
  );
};

/* deret bohlam gantung melengkung */
const StringLights: React.FC<{y: number; frame: number; on?: number; dim?: number; seed?: number}> =
({y, frame, on = 1, dim = 1, seed = 0}) => {
  const cols = ['#ffd968', '#ff8fb2', '#7fd4ff', '#ffb36b', '#b8ff9e'];
  return (
    <g opacity={dim}>
      <path d={`M -60 ${y} Q 540 ${y + 170} 1140 ${y - 20}`} fill="none" stroke="#0b1018" strokeWidth={5} />
      {Array.from({length: 15}, (_, i) => {
        const u = (i + 0.5) / 15;
        const bx = lerp(-60, 1140, u);
        const by = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + 170) + u * u * (y - 20);
        const lit = seg(on * 15, i, i + 1);
        const tw = 0.82 + 0.18 * Math.sin(frame / 30 * 3 + i * 1.7 + seed);
        return (
          <g key={i} opacity={0.16 + 0.84 * lit}>
            <line x1={bx} y1={by} x2={bx} y2={by + 20} stroke="#0b1018" strokeWidth={4} />
            <circle cx={bx} cy={by + 32} r={30} fill="url(#lampGlow)" opacity={0.55 * tw * lit} />
            <circle cx={bx} cy={by + 32} r={10.5} fill={cols[(i + seed) % 5]} opacity={tw} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- latar berlapis per set ---------- */
type SetKind = 'pasar' | 'gang' | 'lapak' | 'parkir' | 'kosong' | 'kuburan' | 'tarp' | 'ecu';
const Bg: React.FC<{set: SetKind; frame: number; scroll?: number; lightsOn?: number; dimFar?: number}> =
({set, frame, scroll = 0, lightsOn = 1, dimFar = 1}) => {
  const t = frame / 30;
  const senja = set === 'pasar';
  const tutup = set === 'kosong' || set === 'kuburan' || set === 'ecu';
  const sky1 = senja ? '#2b3f6e' : tutup ? '#0a1226' : '#101d3d';
  const sky2 = senja ? '#5a5a8e' : tutup ? '#16233f' : '#24365e';
  const ground = tutup ? '#101827' : '#16203a';
  const stallCols = ['#7e2f3e', '#1d4e7e', '#7a5a1e', '#274e3a', '#5a2e6e'];
  const stall = (x: number, i: number, s: number, base: number, dark: number) => (
    <g key={i} transform={`translate(${x} ${base}) scale(${s})`} opacity={dark}>
      <rect x={-150} y={-330} width={300} height={330} fill="#0e1830" />
      <path d="M -186 -318 L 0 -408 L 186 -318 L 158 -278 Q 0 -312 -158 -278 Z" fill={stallCols[mod(i, 5)]} />
      <rect x={-132} y={-262} width={264} height={150} fill="#f2c979" opacity={tutup ? 0.05 : 0.19} />
      {Array.from({length: 6}, (_, k) => (
        <rect key={k} x={-116 + k * 42} y={-196 - (k % 3) * 26} width={28} height={44} rx={5}
          fill={stallCols[mod(i + k + 2, 5)]} opacity={0.5} />
      ))}
      <rect x={-158} y={-118} width={316} height={20} fill="#0b1018" />
      {!tutup && <circle cx={0} cy={-292} r={66} fill="url(#lampGlow)" opacity={0.5} />}
      {!tutup && <circle cx={0} cy={-292} r={10} fill="#ffe9b8" />}
    </g>
  );
  const farOff = mod(scroll * 0.16, 430), midOff = mod(scroll * 0.45, 400);
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#skyG)" />
      <rect x={-400} y={-400} width={1880} height={2720} fill={sky1} opacity={0.001} />
      {Array.from({length: 46}, (_, i) => {
        const r = srand(i * 13 + 2);
        return <circle key={i} cx={r() * 1080} cy={r() * 560} r={1 + r() * 2.2} fill="#dfe8f8"
          opacity={(senja ? 0.35 : 0.7) * (0.5 + 0.5 * Math.sin(t * 1.4 + i))} />;
      })}
      <circle cx={168} cy={238} r={40} fill="#e9edf2" opacity={senja ? 0.55 : 0.9} />
      <circle cx={168} cy={238} r={96} fill="url(#whiteGlow)" opacity={0.3} />
      <circle cx={184} cy={226} r={36} fill={sky1} opacity={0.55} />
      {set !== 'tarp' && set !== 'ecu' && (
        <Ferris x={set === 'kuburan' ? 880 : 868} y={set === 'parkir' ? 470 : 520}
          r={set === 'kuburan' ? 170 : 238} frame={frame} dim={(tutup ? 0.5 : 0.92) * dimFar} />
      )}
      {/* pohon + atap jauh */}
      <g fill="#0c1730" opacity={0.95}>
        <path d="M -60 1080 L -60 880 L 120 806 L 300 880 L 300 1080 Z" />
        <circle cx={66} cy={796} r={104} /><circle cx={150} cy={846} r={76} />
        <rect x={58} y={860} width={17} height={220} />
      </g>
      {/* deret lapak jauh + tengah (parallax) */}
      {(set === 'pasar' || set === 'gang' || set === 'lapak' || set === 'parkir') && (
        <g>
          <g transform={`translate(${-farOff} 0)`}>
            {[0, 430, 860, 1290].map((x, i) => stall(x + 120, i, 0.72, 1246, 0.75))}
          </g>
          <ellipse cx={540 + Math.sin(t * 0.24) * 70} cy={1160} rx={780} ry={104} fill="#8fa8cc" opacity={0.13} filter="url(#soft14)" />
          <g transform={`translate(${-midOff} 0)`}>
            {[0, 400, 800, 1200].map((x, i) => stall(x + 60, i + 2, 0.98, 1330, 0.96))}
          </g>
        </g>
      )}
      {set === 'kosong' && (
        <g opacity={0.8}>
          {[110, 950].map((x, i) => stall(x, i + 1, 0.9, 1310, 0.62))}
          <ellipse cx={540} cy={1180} rx={760} ry={110} fill="#8fa8cc" opacity={0.16} filter="url(#soft14)" />
        </g>
      )}
      {set === 'kuburan' && (
        <g>
          {/* nisan-nisan samar jauh + pohon kamboja kecil gelap (bukan pohon besar) */}
          {Array.from({length: 9}, (_, i) => {
            const r = srand(i * 17 + 4);
            const gx = 40 + i * 122 + r() * 40, gh = 74 + r() * 66;
            return <path key={i} d={`M ${gx} 1330 L ${gx} ${1330 - gh} Q ${gx + 26} ${1312 - gh} ${gx + 52} ${1330 - gh} L ${gx + 52} 1330 Z`}
              fill="#131e33" opacity={0.9} />;
          })}
          <g stroke="#0c1424" strokeWidth={13} strokeLinecap="round" fill="none">
            <path d="M 120 1330 Q 128 1160 96 1050" /><path d="M 104 1120 Q 40 1040 -6 1026" />
            <path d="M 112 1090 Q 180 1010 244 1000" />
          </g>
          <ellipse cx={540 + Math.sin(t * 0.2) * 60} cy={1246} rx={780} ry={96} fill="#8fa8cc" opacity={0.17} filter="url(#soft14)" />
        </g>
      )}
      {/* tanah lapangan basah + pantulan lampu */}
      <rect x={-400} y={1286} width={1880} height={1034} fill={ground} />
      <rect x={-400} y={1286} width={1880} height={10} fill="#7f9cc9" opacity={0.16} />
      {Array.from({length: 34}, (_, i) => {
        const r = srand(i * 19 + 6);
        const cols = ['#ffd968', '#ff8fb2', '#7fd4ff', '#f2c979'];
        return <rect key={i} x={mod(r() * 1160 - scroll * 0.9, 1160) - 40} y={1316 + r() * 380}
          width={60 + r() * 150} height={4} rx={2} fill={cols[i % 4]}
          opacity={(tutup ? 0.07 : 0.17) * (0.5 + r() * 0.8) * dimFar} />;
      })}
      {[220, 560, 880].map((x, i) => (
        <ellipse key={i} cx={x + Math.sin(t * 0.7 + i * 2) * 8} cy={1470 + i * 96} rx={190} ry={24}
          fill="#9fc4e8" opacity={0.09} />
      ))}
      {/* tiang lampu foreground parallax */}
      {(set === 'pasar' || set === 'gang') && (
        <g transform={`translate(${-mod(scroll * 1.05, 760)} 0)`}>
          {[180, 940, 1700].map((x, i) => (
            <g key={i} transform={`translate(${x} 0)`}>
              <rect x={-11} y={430} width={22} height={970} fill="#0a1120" />
              <line x1={0} y1={470} x2={84} y2={516} stroke="#0a1120" strokeWidth={11} strokeLinecap="round" />
              <circle cx={94} cy={532} r={96} fill="url(#lampGlow)" opacity={0.7 * lightsOn} />
              <circle cx={94} cy={532} r={15} fill="#ffe9b8" opacity={0.3 + 0.7 * lightsOn} />
              <rect x={88} y={1400} width={13} height={210} fill="#ffd968" opacity={0.2 * lightsOn} />
            </g>
          ))}
        </g>
      )}
      {set !== 'tarp' && set !== 'ecu' && (
        <g>
          <StringLights y={330} frame={frame} on={lightsOn} dim={tutup ? 0.4 * dimFar : 1} seed={1} />
          <StringLights y={520} frame={frame} on={lightsOn} dim={tutup ? 0.3 * dimFar : 0.85} seed={3} />
        </g>
      )}
      {/* partikel debu + kabut tengah */}
      {Array.from({length: 40}, (_, i) => {
        const r = srand(i * 23 + 8);
        return <circle key={i} cx={mod(r() * 1180 - scroll * (0.3 + r() * 0.5) + Math.sin(t * 0.6 + i) * 20, 1180) - 50}
          cy={380 + r() * 1020 + Math.sin(t * 0.8 + i * 2) * 15} r={1.6 + r() * 3.2}
          fill="#ffe9b8" opacity={0.12 + r() * 0.34} />;
      })}
      <ellipse cx={300 + Math.sin(t * 0.3 + 2) * 90} cy={1336} rx={640} ry={80} fill="#8fa8cc" opacity={0.13} filter="url(#soft14)" />
      <rect x={0} y={0} width={1080} height={1920} fill="none" />
      <text x={0} y={0} fontSize={1} fill="none">{sky2}</text>
    </g>
  );
};

/* gerbang besi kuburan */
const Gate: React.FC<{x: number; ground: number; s?: number; opacity?: number}> =
({x, ground, s = 1, opacity = 1}) => (
  <g transform={`translate(${x} ${ground}) scale(${s})`} opacity={opacity}>
    {[-330, 330].map(px => (
      <g key={px}>
        <rect x={px - 34} y={-760} width={68} height={760} fill="#131e33" />
        <rect x={px - 46} y={-792} width={92} height={38} rx={8} fill="#1a2947" />
        <circle cx={px} cy={-816} r={21} fill="#1a2947" />
      </g>
    ))}
    <rect x={-330} y={-742} width={660} height={20} fill="#0d1626" />
    {Array.from({length: 15}, (_, i) => {
      const bx = -294 + i * 42;
      if (Math.abs(bx) < 108) return null; // celah pintu terbuka di tengah
      return (
        <g key={i}>
          <rect x={bx - 6} y={-742} width={12} height={742} fill="#0d1626" />
          <path d={`M ${bx - 11} -742 L ${bx} -782 L ${bx + 11} -742 Z`} fill="#0d1626" />
        </g>
      );
    })}
    <rect x={-330} y={-392} width={222} height={15} fill="#0d1626" />
    <rect x={108} y={-392} width={222} height={15} fill="#0d1626" />
    {/* daun pintu terbuka miring */}
    <g transform="translate(-108 0) skewY(4)" opacity={0.9}>
      {Array.from({length: 5}, (_, i) => (
        <rect key={i} x={-96 + i * 24} y={-700} width={10} height={700} fill="#0a1220" />
      ))}
      <rect x={-104} y={-700} width={116} height={14} fill="#0a1220" />
      <rect x={-104} y={-380} width={116} height={14} fill="#0a1220" />
    </g>
    <path d="M -330 -742 L 330 -742" stroke="#7f9cc9" strokeWidth={3.4} opacity={0.4} />
  </g>
);

/* makam baru + nisan kayu BAYU */
const Makam: React.FC<{x: number; ground: number; s?: number; textOn?: number; bloom?: number}> =
({x, ground, s = 1, textOn = 0, bloom = 1}) => (
  <g transform={`translate(${x} ${ground}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={330} ry={30} fill="#000" opacity={0.5} />
    {/* gundukan tanah basah */}
    <path d="M -320 0 Q -200 -96 0 -104 Q 210 -100 320 0 Q 160 26 0 24 Q -180 26 -320 0 Z" fill="#1c1712" />
    <path d="M -320 0 Q -200 -96 0 -104 Q 210 -100 320 0" fill="none" stroke="#5a4a36" strokeWidth={5} opacity={0.7} />
    {Array.from({length: 26}, (_, i) => {
      const r = srand(i * 29 + 3);
      return <circle key={i} cx={-280 + r() * 560} cy={-12 - r() * 74} r={3 + r() * 7} fill="#2e241a" opacity={0.9} />;
    })}
    {Array.from({length: 14}, (_, i) => {
      const r = srand(i * 31 + 9);
      return <rect key={i} x={-260 + r() * 520} y={-16 - r() * 60} width={26 + r() * 44} height={4.4} rx={2}
        fill="#9fc4e8" opacity={0.16 + r() * 0.2} />;
    })}
    {/* nisan kayu baru */}
    <g transform="translate(0 -96)">
      <path d="M -86 0 L -86 -330 Q -86 -404 0 -408 Q 86 -404 86 -330 L 86 0 Z" fill="#3a2c1e" stroke="#191008" strokeWidth={6} />
      {[-52, -18, 20, 54].map(dx => (
        <path key={dx} d={`M ${dx} -8 Q ${dx + 8} -180 ${dx - 4} -356`} fill="none" stroke="#241809" strokeWidth={5} opacity={0.65} />
      ))}
      <path d="M -86 -330 Q -86 -404 0 -408 Q 86 -404 86 -330" fill="none" stroke="#c9a45c" strokeWidth={4.4} opacity={0.55} />
      <rect x={-86} y={-292} width={172} height={13} fill="#241809" opacity={0.8} />
      <text x={0} y={-196} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold"
        fontSize={37} letterSpacing={4} fill="#f4ead2" opacity={textOn}
        style={{textShadow: '0 0 18px rgba(255,233,184,0.8)'}}>BAYU</text>
      <line x1={-52} y1={-162} x2={52} y2={-162} stroke="#f4ead2" strokeWidth={4} opacity={textOn * 0.7} />
    </g>
    {/* kembang mekar paling putih di makam */}
    <Cluster x={-118} y={-52} s={1.15} bloom={bloom} glow={0.75} />
    <Cluster x={128} y={-40} s={0.9} bloom={bloom} glow={0.6} />
    <ellipse cx={0} cy={30} rx={240} ry={20} fill="#fff8e8" opacity={0.1} />
  </g>
);

/* pengunjung foreground blur lewat */
const Visitor: React.FC<{x: number; ground: number; s: number; dir: 1 | -1; frame: number}> =
({x, ground, s, dir, frame}) => {
  const ph = x / 54;
  const sw = Math.sin(ph) * 120;
  const fill = '#0a101d';
  return (
    <g filter="url(#soft6)" opacity={0.9} transform={`translate(${x} ${ground}) scale(${s})`}>
      <path fill={fill} d={limb([0, -320], [dir * sw, -8], 34, 20)} />
      <path fill={fill} d={limb([0, -320], [-dir * sw, -8], 30, 18)} />
      <path fill={fill} d={`M -56 -330 C -62 -450 -48 -512 -18 -528 C 22 -540 52 -512 56 -440 C 58 -380 52 -330 44 -318 Q 0 -300 -56 -330 Z`} />
      <path fill={fill} d={limb([dir * 26, -500], [dir * (60 - sw * 0.4), -300], 20, 13)} />
      <path fill={fill} d={limb([-dir * 26, -500], [-dir * (52 - sw * 0.4), -306], 18, 12)} />
      <g transform={`translate(${dir * 8} -540)`}><Head who="dirman" dir={dir} scale={1.15} rim="#5a6a86" /></g>
      <text x={0} y={0} fontSize={1} fill="none">{frame}</text>
    </g>
  );
};

/* ---------- shot plan ---------- */
const SPEAKER: Record<number, string> = {5:'BAYU',6:'MBOK WARTI',7:'BAYU',8:'MBOK WARTI',11:'BAYU',12:'MBOK WARTI',15:'BAYU',16:'PAK DIRMAN',18:'BAYU',19:'PAK DIRMAN',23:'BAYU',27:'BAYU'};
const shotStart = (ln: number) => (ln === 1 ? 0 : STARTS[ln] - 12);
const shotEnd = (ln: number) => (ln === 28 ? TOTAL_FRAMES : STARTS[ln + 1] - 12);
const CAM: Record<number, [number, number, number]> = {
  1:[1.0,540,1040], 2:[1.08,540,1060], 3:[1.1,540,1060], 4:[1.02,560,1060],
  5:[1.14,560,1080], 6:[1.3,580,980], 7:[1.3,500,980], 8:[1.04,540,1040],
  9:[1.16,580,1060], 10:[1.12,540,1020], 11:[1.3,500,980], 12:[1.14,560,1080],
  13:[1.08,540,1060], 14:[0.98,540,1120], 15:[1.12,550,1080], 16:[1.3,560,980],
  17:[1.04,560,1040], 18:[1.14,550,1080], 19:[1.16,560,1060], 20:[1.02,560,1060],
  21:[1.12,540,1020], 22:[1.1,540,1040], 23:[1.12,560,1060], 24:[1.1,540,1000],
  25:[1.08,540,1060], 26:[1.1,560,1060], 27:[1.06,540,1040], 28:[0.98,540,1060],
};
const SETOF: Record<number, SetKind> = {
  1:'pasar',2:'pasar',3:'gang',4:'lapak',5:'lapak',6:'lapak',7:'lapak',8:'tarp',
  9:'lapak',10:'ecu',11:'lapak',12:'lapak',13:'gang',14:'parkir',15:'parkir',
  16:'parkir',17:'parkir',18:'parkir',19:'parkir',20:'kosong',21:'ecu',22:'kosong',
  23:'kosong',24:'ecu',25:'kuburan',26:'kuburan',27:'kuburan',28:'kuburan',
};

const Shot: React.FC<{ln: number; g: number}> = ({ln, g}) => {
  const local = g - shotStart(ln);
  const dur = shotEnd(ln) - shotStart(ln);
  const u = seg(local, 0, dur);
  const [camS, ox, oy] = CAM[ln];
  const push = 1 + u * (ln === 1 || ln === 27 ? 0.012 : 0.055);
  const speaking = g >= STARTS[ln] && g <= STARTS[ln] + DURS[ln];
  const talk = speaking && SPEAKER[ln] ? 0.45 + 0.55 * Math.abs(Math.sin(g * 0.55)) : 0;
  const talkOf = (name: string) => (SPEAKER[ln] === name ? talk : 0);
  const scroll = ln === 2 ? local * 7 : ln === 3 ? local * 9.5 : ln === 13 ? Math.max(0, local - 152) * 8 : ln === 25 ? local * 6 : 0;
  const G = 1400;

  const lapakScene = (opts: {lit?: boolean; folded?: boolean; pan?: 'dry'|'bloom'|'money'|null;
    bloom?: number; needle?: number; pile?: boolean; x?: number; s?: number} = {}) => (
    <g>
      <LapakBack x={opts.x ?? 620} ground={G} s={opts.s ?? 0.92} lit={opts.lit ?? true} frame={g} folded={opts.folded} />
    </g>
  );
  const lapakFront = (opts: {lit?: boolean; pan?: 'dry'|'bloom'|'money'|null; bloom?: number;
    needle?: number; pile?: boolean; x?: number; s?: number} = {}) => (
    <LapakFront x={opts.x ?? 620} ground={G} s={opts.s ?? 0.92} lit={opts.lit ?? true} frame={g}
      pan={opts.pan ?? null} bloom={opts.bloom ?? 0} needle={opts.needle ?? -18} pile={opts.pile ?? true} />
  );
  const motors = (back = true) => (
    <g>
      {back && <g opacity={0.85}>
        <Motor x={150} ground={1310} s={0.72} dir={1} color="#0d1524" />
        <Motor x={880} ground={1304} s={0.7} dir={-1} color="#0d1524" />
        <Motor x={560} ground={1296} s={0.62} dir={1} color="#0b1220" />
      </g>}
      {!back && <g>
        <Motor x={96} ground={1560} s={1.12} dir={1} />
        <Motor x={990} ground={1546} s={1.08} dir={-1} color="#131c2c" />
      </g>}
    </g>
  );

  /* lengan Mbok menjangkau DI ATAS meja + kantong di sisi pelanggan:
     digambar sesudah LapakFront agar genggaman tidak tertutup meja/tumpukan */
  const mbokArmOverlay = (shoulder: Pt, elbow: Pt, hand: Pt, bagAt: Pt | null) => (
    <g>
      {bagAt && <Kantong x={bagAt[0]} y={bagAt[1] + 4} s={0.89} bloom={0.88} frame={g} glow={0.5} />}
      <path fill="#1d1628" d={limb(shoulder, elbow, 24, 18)} />
      <path fill="#06080d" d={limb(elbow, hand, 14, 10)} />
      <circle cx={hand[0]} cy={hand[1]} r={13} fill="#06080d" />
      {bagAt && (
        <g fill="none" strokeLinecap="round">
          {[-9, -3, 3, 9].map(dx => (
            <path key={dx} d={`M ${hand[0] + dx} ${hand[1] - 11} Q ${hand[0] + dx * 1.25} ${hand[1] + 3} ${hand[0] + dx * 0.8} ${hand[1] + 13}`}
              stroke="#06080d" strokeWidth={6.4} />
          ))}
          {[-9, -3, 3, 9].map(dx => (
            <path key={`r${dx}`} d={`M ${hand[0] + dx} ${hand[1] - 11} Q ${hand[0] + dx * 1.25} ${hand[1] + 3} ${hand[0] + dx * 0.8} ${hand[1] + 13}`}
              stroke="#f2c979" strokeWidth={1.7} opacity={0.75} />
          ))}
        </g>
      )}
    </g>
  );
  let content: React.ReactNode = null;
  switch (ln) {
    case 1: {
      const bx = lerp(140, 330, seg(local, 0, dur * 0.85));
      content = (<g>
        {lapakScene({x: 770, s: 0.68})}
        <Figure who="mbok" x={862} ground={G} scale={0.64} dir={-1} frame={g} arm="arrange" />
        {lapakFront({x: 770, s: 0.68})}
        <Figure who="bayu" x={bx} ground={G + 26} scale={0.82} dir={1} frame={g}
          walkPhase={(bx - 140) / 54} walkAmt={local < dur * 0.85 ? 1 : 0} />
      </g>); break;
    }
    case 2:
      content = (<g>
        <Figure who="bayu" x={500} ground={G + 20} scale={0.94} dir={1} frame={g}
          walkPhase={scroll / 54} walkAmt={1} nod={Math.sin(local * 0.05) * 5} />
        <Visitor x={mod(1300 - local * 13, 1500) - 200} ground={G + 130} s={1.12} dir={-1} frame={g} />
      </g>); break;
    case 3:
      content = (<g>
        {/* asap jajanan dua kedalaman */}
        {[0, 1, 2].map(i => (
          <ellipse key={i} cx={mod(200 + i * 420 - scroll * 0.7, 1300) - 100}
            cy={880 + i * 90 + Math.sin(g / 30 * 0.8 + i * 2) * 22} rx={230} ry={56}
            fill="#c8d4e4" opacity={0.14} filter="url(#soft14)" />
        ))}
        <Figure who="bayu" x={520} ground={G + 16} scale={0.96} dir={1} frame={g}
          walkPhase={scroll / 54} walkAmt={u > 0.72 ? 0.45 : 1} nod={u > 0.7 ? 7 : 0} />
        <Visitor x={mod(1250 - local * 15, 1600) - 240} ground={G + 150} s={1.22} dir={-1} frame={g} />
        <Visitor x={mod(local * 11 + 300, 1600) - 240} ground={G + 176} s={1.3} dir={1} frame={g} />
      </g>); break;
    case 4: {
      const bx = lerp(170, 352, seg(local, 0, dur * 0.78));
      content = (<g>
        {lapakScene()}
        <Figure who="mbok" x={806} ground={G} scale={0.94} dir={-1} frame={g} arm="arrange" />
        {lapakFront()}
        <Figure who="bayu" x={bx} ground={G + 18} scale={0.97} dir={1} frame={g}
          walkPhase={(bx - 170) / 54} walkAmt={local < dur * 0.78 ? 1 : 0} />
      </g>); break;
    }
    case 5:
      content = (<g>
        {lapakScene()}
        <Figure who="mbok" x={806} ground={G} scale={0.94} dir={-1} frame={g} arm="hold" nod={Math.sin(local * 0.06) * 3} />
        {lapakFront()}
        <Figure who="bayu" x={332} ground={G + 18} scale={0.97} dir={1} frame={g} arm="gesture" talk={talkOf('BAYU')} />
      </g>); break;
    case 6:
      content = (<g>
        {lapakScene({x: 640, s: 1.06})}
        {lapakFront({x: 640, s: 1.06})}
        <Figure who="mbok" x={580} ground={1650} scale={1.5} dir={-1} frame={g} arm="idle"
          talk={talkOf('MBOK WARTI')} nod={4} />
      </g>); break;
    case 7:
      content = (<g>
        {lapakScene({x: 700, s: 1.0})}
        {lapakFront({x: 700, s: 1.0})}
        <Figure who="bayu" x={470} ground={1650} scale={1.5} dir={1} frame={g} arm="gesture"
          talk={talkOf('BAYU')} nod={seg(local, dur * 0.35, dur * 0.6) * 9 - seg(local, dur * 0.75, dur) * 9} />
      </g>); break;
    case 8:
      content = (<g>
        {/* terpal biru sebagai layar kelir */}
        <rect x={-60} y={300} width={1200} height={1060} fill="#1a4470" />
        {[-300, -100, 100, 300].map(dx => (
          <line key={dx} x1={540 + dx} y1={300} x2={540 + dx * 1.08} y2={1360} stroke="#123356" strokeWidth={10} opacity={0.7} />
        ))}
        <path d="M -60 300 L 540 196 L 1140 300 L 1140 392 Q 540 300 -60 392 Z" fill="#27639c" />
        <circle cx={540} cy={430} r={210} fill="url(#lampGlow)" opacity={0.75} />
        <line x1={540} y1={300} x2={540} y2={404} stroke="#0b1018" strokeWidth={6} />
        <circle cx={540} cy={420} r={19} fill="#ffe9b8" stroke="#0b1018" strokeWidth={4} />
        {/* bayangan BESAR di terpal */}
        <g opacity={0.58} filter="url(#soft6)">
          <Figure who="bayu" x={330} ground={1420} scale={1.72} dir={1} frame={g} arm="hold" freeze={u > 0.4} shadow rim="transparent" />
          <Figure who="mbok" x={782} ground={1420} scale={1.66} dir={-1} frame={g} arm="gesture" talk={talkOf('MBOK WARTI')} shadow rim="transparent" />
        </g>
        <rect x={-60} y={300} width={1200} height={1060} fill="#0a1c38" opacity={0.22} />
        {/* tokoh asli kecil di bawah */}
        <Figure who="bayu" x={372} ground={1530} scale={0.52} dir={1} frame={g} arm="hold" freeze={u > 0.4} />
        <Figure who="mbok" x={712} ground={1530} scale={0.5} dir={-1} frame={g} arm="gesture" talk={talkOf('MBOK WARTI')} />
      </g>); break;
    case 9:
      content = (<g>
        {lapakScene()}
        <Figure who="mbok" x={792} ground={G} scale={0.94} dir={-1} frame={g} arm="weigh"
          nod={6 + Math.sin(local * 0.04) * 2} />
        {lapakFront({pan: 'dry', needle: lerp(-34, -8, seg(local, dur * 0.3, dur * 0.8))})}
        <Figure who="bayu" x={332} ground={G + 18} scale={0.97} dir={1} frame={g} arm="idle" nod={7} />
      </g>); break;
    case 10: {
      const bloom = seg(local, dur * 0.12, dur * 0.92);
      content = (<g>
        <ellipse cx={540} cy={760} rx={520} ry={430} fill="url(#lampGlow)" opacity={0.55} />
        <path d="M 540 240 L 150 1150 L 930 1150 Z" fill="url(#lampCone)" opacity={0.3} />
        <circle cx={540} cy={252} r={20} fill="#ffe9b8" stroke="#0b1018" strokeWidth={4} />
        <Timbangan x={540} y={1330} s={2.05} needle={lerp(-8, 14, bloom)} pan="bloom" bloom={bloom} />
        {/* tangan Mbok Warti diam tenang di tepi frame */}
        <path fill="#06080d" d={limb([1140, 980], [816, 856], 27, 19)} />
        <circle cx={804} cy={852} r={26} fill="#06080d" />
        <path d="M 782 838 Q 804 824 826 840" fill="none" stroke="#f2c979" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
      </g>); break;
    }
    case 11:
      content = (<g>
        {lapakScene({x: 700, s: 1.0})}
        {lapakFront({x: 700, s: 1.0, pan: 'bloom', bloom: 0.9})}
        <Figure who="bayu" x={470} ground={1650} scale={1.5} dir={1} frame={g} arm="gesture"
          talk={talkOf('BAYU')} nod={Math.sin(local * 0.16) * 4.5} />
      </g>); break;
    case 12: {
      /* QC fix: kantong diangkat DI ATAS papan meja (tangan dunia ±(716,1058),
         papan meja y≈1083) agar genggaman + jari terbaca; tangan jauh memasukkan
         kembang ke mulut kantong. Kantong tak pernah lepas dari tangan Mbok. */
      const bob12 = Math.sin(local * 0.09) * 4;
      const H12: Pt = [700, 1035 + bob12];
      content = (<g>
        {lapakScene()}
        <Figure who="mbok" x={806} ground={G} scale={0.94} dir={-1} frame={g} arm="bagging"
          talk={talkOf('MBOK WARTI')} nod={3} hideNearArm
          handFar={[-83 + Math.sin(local * 0.16) * 15, -429 + bob12 + Math.cos(local * 0.16) * 11]} />
        {lapakFront()}
        {mbokArmOverlay([768, 932], [762, 1008 + bob12], [H12[0] + 10, H12[1] - 2], H12)}
        <Figure who="bayu" x={332} ground={G + 18} scale={0.97} dir={1} frame={g} arm="hold" nod={6} />
      </g>); break;
    }
    case 13: {
      /* QC fix serah-terima frame-exact (R64), semua titik dalam koordinat dunia:
         uang: tangan Bayu (tepi kiri) -> kedua tangan di titik temu f52-62 ->
         tangan Mbok meletakkannya rata di piring timbangan f92 (pan='money').
         kantong: gagang H di tangan Mbok -> kedua tangan menggenggam gagang
         yang sama f118-138 -> Bayu membawa pergi. Tak ada frame melayang:
         prop selalu nempel minimal satu tangan, tukar pemilik di titik sama. */
      const lp = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      const walkAt = 152, swapAt = 130;
      const walking = local > walkAt;
      const bx = walking ? lerp(380, 860, seg(local, walkAt, dur)) : 380;
      // pusat uang
      const moneyC: Pt = local < 52 ? lp([475, 1005], [560, 982], seg(local, 8, 52))
        : local < 62 ? [560, 982]
        : lp([560, 982], [600, 954], seg(local, 62, 92));
      const flat = seg(local, 62, 92);
      // gagang kantong
      const H: Pt = local < 78 ? [702, 1040]
        : local < 118 ? lp([702, 1040], [565, 1020], seg(local, 78, 118))
        : local < swapAt ? [565, 1020]
        : lp([565, 1020], [472, 1118], seg(local, swapAt, walkAt));
      // tangan dekat Bayu (dunia)
      const bayuHand: Pt = local < 62 ? [moneyC[0] - 40, moneyC[1] + 8]
        : local < 82 ? lp([520, 990], [492, 1052], seg(local, 62, 82))
        : local < 118 ? lp([492, 1052], [551, 1018], seg(local, 82, 118))
        : local < swapAt ? [551, 1018]
        : [H[0] + lerp(-14, 0, seg(local, swapAt, walkAt)), H[1] + lerp(-2, 0, seg(local, swapAt, walkAt))];
      // tangan dekat Mbok (dunia): menggenggam gagang sampai f138, lalu lepas mundur
      const h138 = lp([565, 1020], [472, 1118], seg(138, swapAt, walkAt));
      const mbokHand: Pt = local < 138 ? [H[0] + 14, H[1] - 2]
        : lp([h138[0] + 14, h138[1] - 2], [690, 1062], seg(local, 138, 162));
      // tangan jauh Mbok (dunia): menerima uang lalu meletakkan di piring
      const mbokFar: Pt = local < 52 ? lp([742, 1082], [598, 990], seg(local, 14, 52))
        : local < 62 ? [598, 990]
        : local < 92 ? [moneyC[0] + 40, moneyC[1] + 8]
        : lp([640, 962], [742, 1082], seg(local, 92, 120));
      const toMbok = (p: Pt): Pt => [(p[0] - 760) / 0.92, (p[1] - G) / 0.92];
      const toBayu = (p: Pt): Pt => [(p[0] - 380) / 0.97, (p[1] - (G + 18)) / 0.97];
      content = (<g>
        {lapakScene({x: 600, s: 0.9})}
        <Figure who="mbok" x={760} ground={G} scale={0.92} dir={-1} frame={g} arm="hold"
          nod={4} hideNearArm handFar={toMbok(mbokFar)} />
        {lapakFront({x: 600, s: 0.9, pan: local >= 92 ? 'money' : null})}
        {mbokArmOverlay([722, 929], [728, 1006], mbokHand, local < swapAt ? H : null)}
        <Figure who="bayu" x={bx} ground={G + 18} scale={0.97} dir={1} frame={g} arm="holdbag"
          bag={local >= swapAt ? 0.88 : -1} grip={local >= 112 && !walking}
          handNear={walking ? undefined : toBayu(bayuHand)}
          bagOffset={walking ? [0, 0]
            : [(H[0] - bayuHand[0]) / 0.97, (H[1] - bayuHand[1]) / 0.97 - 4]}
          walkPhase={walking ? (bx - 380) / 54 : 0} walkAmt={walking ? 1 : 0} />
        {local < 92 && (
          <g>
            <Uang x={moneyC[0]} y={moneyC[1]} dir={1} s={lerp(1.02, 1.06, flat)}
              rot={lerp(-9, -2, flat)} sy={lerp(1, 0.42, flat)} />
            {/* jari di tepi uang yang sedang dipegang */}
            {local < 66 && [-7, 0, 7].map(dy => (
              <path key={`l${dy}`} d={`M ${moneyC[0] - 42} ${moneyC[1] + dy - 6} Q ${moneyC[0] - 33} ${moneyC[1] + dy} ${moneyC[0] - 41} ${moneyC[1] + dy + 7}`}
                fill="none" stroke="#06080d" strokeWidth={5.4} strokeLinecap="round" />
            ))}
            {local >= 48 && [-7, 0, 7].map(dy => (
              <path key={`r${dy}`} d={`M ${moneyC[0] + 42} ${moneyC[1] + dy - 6} Q ${moneyC[0] + 33} ${moneyC[1] + dy} ${moneyC[0] + 41} ${moneyC[1] + dy + 7}`}
                fill="none" stroke="#06080d" strokeWidth={5.4} strokeLinecap="round" />
            ))}
          </g>
        )}
      </g>); break;
    }
    case 14:
      content = (<g>
        {motors(true)}
        <Figure who="bayu" x={540} ground={G + 60} scale={0.86} dir={1} frame={g} arm="sniff" bag={0.92} nod={10} />
        {/* wangi menguat: lengkung tipis naik dari kantong */}
        {[0, 1, 2].map(i => (
          <path key={i} d={`M ${620 + i * 26} ${1120 - i * 8} Q ${596 + i * 30} ${1010 - i * 30} ${628 + i * 24} ${920 - i * 44}`}
            fill="none" stroke="#fff4d6" strokeWidth={4.4} opacity={0.34 - i * 0.08} strokeLinecap="round"
            strokeDasharray="3 17" strokeDashoffset={-g * 1.6} />
        ))}
        {motors(false)}
      </g>); break;
    case 15:
      content = (<g>
        {motors(true)}
        {/* pos parkir kecil */}
        <g transform="translate(896 0)">
          <rect x={-96} y={760} width={192} height={640} fill="#101a2c" />
          <path d="M -128 768 L 0 676 L 128 768 Z" fill="#1d4e7e" />
          <rect x={-64} y={830} width={128} height={150} fill="#f2c979" opacity={0.3} />
          <text x={0} y={740} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize={34} letterSpacing={4} fill="#e9e2cc">PARKIR</text>
        </g>
        <Figure who="dirman" x={742} ground={G + 22} scale={0.96} dir={-1} frame={g} sitting arm="hold"
          nod={Math.sin(local * 0.05) * 3} />
        <Figure who="bayu" x={336} ground={G + 22} scale={0.97} dir={1} frame={g} arm="holdbag"
          bag={0.92} talk={talkOf('BAYU')} />
        {motors(false)}
      </g>); break;
    case 16:
      content = (<g>
        {motors(true)}
        <Figure who="dirman" x={560} ground={1640} scale={1.48} dir={-1} frame={g} arm="gesture"
          talk={talkOf('PAK DIRMAN')} nod={Math.sin(local * 0.14) * 4} />
      </g>); break;
    case 17:
      content = (<g>
        {lapakScene({x: 836, s: 0.56})}
        {lapakFront({x: 836, s: 0.56})}
        {motors(true)}
        <Figure who="bayu" x={308} ground={G + 44} scale={1.04} dir={1} frame={g} arm="holdbag"
          bag={0.92} freeze={u > 0.25} nod={3} />
      </g>); break;
    case 18:
      content = (<g>
        {motors(true)}
        <Figure who="dirman" x={776} ground={G + 22} scale={0.96} dir={-1} frame={g} arm="hold"
          nod={8 - seg(local, dur * 0.55, dur) * 8} />
        <Figure who="bayu" x={336} ground={G + 22} scale={0.97} dir={1} frame={g} arm="liftbag"
          bag={0.94} talk={talkOf('BAYU')} />
        {motors(false)}
      </g>); break;
    case 19: {
      const bx = lerp(300, 238, seg(local, dur * 0.3, dur * 0.75));
      content = (<g>
        {motors(true)}
        <Figure who="bayu" x={bx} ground={G + 22} scale={0.94} dir={1} frame={g} arm="holdbag" bag={0.94}
          walkPhase={(300 - bx) / 54} walkAmt={local > dur * 0.3 && local < dur * 0.75 ? 0.7 : 0} />
        <Figure who="dirman" x={640} ground={G + 22} scale={1.0} dir={-1} frame={g} arm="point"
          talk={talkOf('PAK DIRMAN')} nod={Math.sin(local * 0.13) * 3.6} />
        {motors(false)}
      </g>); break;
    }
    case 20: {
      const bx = lerp(170, 352, seg(local, 0, dur * 0.72));
      content = (<g>
        {lapakScene({lit: false, folded: true})}
        {lapakFront({lit: false, pan: 'money', needle: 38, pile: false})}
        <Figure who="bayu" x={bx} ground={G + 18} scale={0.97} dir={1} frame={g} arm="holdbag" bag={0.96}
          walkPhase={(bx - 170) / 54} walkAmt={local < dur * 0.72 ? 1 : 0}
          freeze={local >= dur * 0.72} rim="#9fc4e8" />
      </g>); break;
    }
    case 21:
      content = (<g>
        <ellipse cx={540} cy={820} rx={500} ry={420} fill="url(#pinkGlow)" opacity={0.32} />
        <MejaLipatECU x={540} y={1340} w={800} />
        <Timbangan x={540} y={1340} s={2.1} needle={38} pan="money" dark />
        <Figure who="bayu" x={96} ground={G + 30} scale={0.9} dir={1} frame={g} arm="holdbag" bag={0.96}
          freeze rim="#9fc4e8" />
      </g>); break;
    case 22:
      content = (<g>
        <Gate x={872} ground={G} s={0.6} opacity={0.9} />
        <MejaLipatECU x={410} y={1346} w={820} />
        <Timbangan x={410} y={1346} s={2.25} needle={52} pan="money" dark />
        <Figure who="bayu" x={104} ground={G + 36} scale={0.92} dir={1} frame={g} arm="holdbag" bag={0.96}
          nod={seg(local, dur * 0.4, dur * 0.8) * 5} rim="#9fc4e8" />
      </g>); break;
    case 23:
      content = (<g>
        {lapakScene({x: 724, s: 0.88, lit: false, folded: true})}
        {lapakFront({x: 724, s: 0.88, lit: false, pan: 'money', needle: 38, pile: false})}
        <Figure who="bayu" x={400} ground={G + 22} scale={0.99} dir={1} frame={g}
          arm={u < 0.55 ? 'call' : 'holdbag'} bag={0.97} talk={talkOf('BAYU')}
          nod={seg(local, dur * 0.6, dur) * 11} rim="#9fc4e8" />
      </g>); break;
    case 24: {
      const rip = mod(g * 0.03, 1);
      content = (<g>
        <ellipse cx={540} cy={820} rx={480} ry={460} fill="url(#whiteGlow)" opacity={0.4} />
        <ellipse cx={540} cy={1306} rx={330} ry={52} fill="#9fc4e8" opacity={0.14} />
        {[0, 1].map(i => {
          const ph = mod(rip + i * 0.5, 1);
          return <ellipse key={i} cx={540} cy={1306} rx={40 + ph * 210} ry={8 + ph * 34}
            fill="none" stroke="#cfe6f4" strokeWidth={3.4} opacity={0.65 * (1 - ph)} />;
        })}
        <Kantong x={540} y={700} s={2.25} bloom={1} frame={g} drip glow={0.65} />
        <path fill="#16202f" d={limb([-40, 430], [300, 600], 44, 34)} /><path fill="#06080d" d={limb([300, 600], [496, 678], 25, 18)} />
        <circle cx={508} cy={684} r={29} fill="#06080d" />
        <path d="M 484 666 Q 508 652 532 668" fill="none" stroke="#f2c979" strokeWidth={4.4} opacity={0.6} strokeLinecap="round" />
        <Cluster x={540} y={1300} s={0.8} bloom={1} glow={0.35} />
      </g>); break;
    }
    case 25: {
      const gateX = lerp(820, 240, u);
      const slow = u > 0.78;
      content = (<g>
        <Makam x={920} ground={G - 30} s={0.5} textOn={0} bloom={0.9} />
        <Figure who="bayu" x={520} ground={G + 20} scale={0.97} dir={1} frame={g} arm="holdbag" bag={1}
          walkPhase={scroll / 54} walkAmt={slow ? 0.3 : 1} freeze={u > 0.94} rim="#cfe0f4" />
        <Gate x={gateX} ground={G + 90} s={1.18} opacity={0.96} />
      </g>); break;
    }
    case 26:
      content = (<g>
        <Gate x={150} ground={G} s={0.72} opacity={0.75} />
        <Makam x={752} ground={G + 16} s={0.98} textOn={0} bloom={1} />
        <Figure who="bayu" x={318} ground={G + 22} scale={0.98} dir={1} frame={g} arm="holdbag" bag={1}
          freeze={u > 0.3} nod={5} rim="#cfe0f4" />
      </g>); break;
    case 27:
      content = (<g>
        <Makam x={596} ground={1506} s={1.92} textOn={seg(g, EVENTS.reveal_27, EVENTS.reveal_27 + 42)} bloom={1} />
        <Figure who="bayu" x={104} ground={G + 40} scale={1.0} dir={1} frame={g} arm="holdbag" bag={1}
          freeze nod={6} rim="#cfe0f4" />
      </g>); break;
    case 28:
      content = (<g>
        <Gate x={170} ground={G} s={0.66} opacity={0.7} />
        <Makam x={716} ground={G + 14} s={0.84} textOn={1} bloom={1} />
        <Figure who="bayu" x={312} ground={G + 20} scale={0.88} dir={1} frame={g} arm="holdbag" bag={1}
          freeze nod={7} rim="#cfe0f4" />
      </g>); break;
    default:
      content = null;
  }

  const lightsOn = ln === 1 ? seg(local, 0, dur * 0.7) : ln === 2 ? seg(local, 0, dur * 0.85) : 1;
  const dimFar = ln === 28 ? lerp(1, 0.25, u) : ln === 27 ? 0.45 : ln === 26 ? 0.7 : 1;
  return (
    <AbsoluteFill style={{background: '#0a1226', overflow: 'hidden'}}>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ln <= 2 ? '#2b3f6e' : ln >= 20 ? '#0a1226' : '#101d3d'} />
            <stop offset="58%" stopColor={ln <= 2 ? '#5a5a8e' : ln >= 20 ? '#16233f' : '#24365e'} />
            <stop offset="100%" stopColor="#16203a" />
          </linearGradient>
          <radialGradient id="lampGlow">
            <stop offset="0%" stopColor="#ffe9b8" stopOpacity={0.92} />
            <stop offset="45%" stopColor="#f2c979" stopOpacity={0.32} />
            <stop offset="100%" stopColor="#f2c979" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="whiteGlow">
            <stop offset="0%" stopColor="#fff8e8" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#fff8e8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="pinkGlow">
            <stop offset="0%" stopColor="#ff8fb2" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#ff8fb2" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe9b8" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#ffe9b8" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="vig" cx="50%" cy="46%" r="78%">
            <stop offset="56%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.52} />
          </radialGradient>
          <filter id="soft6"><feGaussianBlur stdDeviation={6} /></filter>
          <filter id="soft14"><feGaussianBlur stdDeviation={14} /></filter>
        </defs>
        <g transform={`translate(${ox} ${oy}) scale(${camS * push}) translate(${-ox} ${-oy})`}>
          <Bg set={SETOF[ln]} frame={g} scroll={scroll} lightsOn={lightsOn} dimFar={dimFar} />
          {content}
          {/* kabut dekat melintas di depan tokoh */}
          <ellipse cx={760 - mod(g * 1.1, 1500) + 300} cy={1360} rx={520} ry={64}
            fill="#aebfd8" opacity={ln >= 20 ? 0.17 : 0.1} filter="url(#soft14)" />
          <ellipse cx={-260} cy={60} rx={300} ry={190} fill="#05070d" opacity={0.55} filter="url(#soft14)" />
          <ellipse cx={1340} cy={20} rx={260} ry={170} fill="#05070d" opacity={0.5} filter="url(#soft14)" />
        </g>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

const Subtitles: React.FC<{g: number}> = ({g}) => {
  const sub = SUBS.find(s => g >= s.from && g < s.from + s.duration);
  if (!sub) return null;
  const isDialog = sub.speaker !== 'NARATOR';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 118, display: 'flex',
                 flexDirection: 'column', alignItems: 'center', gap: 6, padding: '0 64px'}}>
      {isDialog && (
        <div style={{fontFamily: 'Georgia, serif', fontSize: 30, letterSpacing: 5, color: '#f2c979',
                     textShadow: '0 2px 10px #000'}}>{sub.speaker}</div>
      )}
      <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 47, lineHeight: 1.28,
                   textAlign: 'center', whiteSpace: 'pre-line',
                   color: isDialog ? '#ffd968' : '#f4efe2',
                   textShadow: '0 3px 0 #000, 0 0 22px rgba(0,0,0,0.9)'}}>{sub.text}</div>
    </div>
  );
};

export const KembangVideo: React.FC = () => {
  const g = useCurrentFrame();
  let ln = 28;
  for (let i = 1; i <= 28; i++) if (g >= shotStart(i) && g < shotEnd(i)) { ln = i; break; }
  const endcard = seg(g, EVENTS.endcard + 8, EVENTS.endcard + 34);
  return (
    <AbsoluteFill style={{background: '#0a1226'}}>
      <Shot ln={ln} g={g} />
      {endcard < 0.5 && (
        <div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
                     fontFamily: 'Georgia, serif', fontSize: ln === 1 ? 36 : 29, letterSpacing: 5,
                     color: 'rgba(244,239,226,0.9)', textShadow: '0 2px 12px #000', padding: '0 60px'}}>
          JANGAN BELI KEMBANG DARI LAPAK YANG SUDAH TUTUP
        </div>
      )}
      <Subtitles g={g} />
      {endcard > 0 && (
        <AbsoluteFill style={{background: `rgba(4,7,16,${endcard * 0.9})`, display: 'flex',
                              flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <ClusterSvg />
          <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 60, lineHeight: 1.32,
                       textAlign: 'center', color: '#f4efe2', padding: '0 90px'}}>
            JANGAN BELI KEMBANG<br />DARI LAPAK YANG SUDAH TUTUP
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 38, letterSpacing: 8, color: '#f2c979'}}>— TAMAT —</div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 36, color: '#cfd6e2', textAlign: 'center', padding: '0 90px'}}>
            Follow Siluet Malam Stories — satu video, satu larangan 🌑
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 32, color: '#93a7cc', textAlign: 'center', padding: '0 90px'}}>
            Kirim ke teman yang suka pulang lewat pasar malam.
          </div>
        </AbsoluteFill>
      )}
      <Audio src={staticFile('assets/mix.wav')} />
    </AbsoluteFill>
  );
};
const ClusterSvg: React.FC = () => (
  <svg viewBox="0 0 300 160" style={{width: 300, height: 160}}>
    <defs>
      <radialGradient id="whiteGlow">
        <stop offset="0%" stopColor="#fff8e8" stopOpacity={0.85} />
        <stop offset="100%" stopColor="#fff8e8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <Cluster x={150} y={86} s={1.5} bloom={1} glow={0.7} />
  </svg>
);
