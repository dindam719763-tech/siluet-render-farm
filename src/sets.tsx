import React from 'react';

/* ---------------- set bersama: pendapa wayang kulit, Solo ----------------
   Koordinat SVG 1080x1920, garis lantai (tikar pendapa) y=1460.
   Layout DIKUNCI: kelir x=200-800 (layar y=560-1460), Sastro duduk di
   x=760 (di samping kelir), kotak wayang di kiri x=30-250, jendela di
   dinding kiri x=100 y=650. Waktu cerita: malam (gelap + blencong) ->
   pagi kebiruan (s6). R65: SEMUA glow/kabut = radial gradient memudar
   ke transparan di tepi — JANGAN PERNAH elips/bidang fill seragam
   bertepi keras. Semua deterministik (seed dari sin, tanpa Math.random).
   Ancaman TIDAK PERNAH tampil jelas: hanya bayang wayang yang bergerak
   sendiri di kelir, gapit bergetar, tali tak kelihatan. */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export type PendapaTime = 'malam' | 'pagi';

const SKY: Record<PendapaTime, [string, string, string, string]> = {
  malam: ['#04060e', '#070a1c', '#0d0f1e', '#0a0a12'],
  pagi: ['#5a6e80', '#8fa0ac', '#bcc4c6', '#d8d5c6'],
};

/* Bayangan kontak lembut di tanah (HTML div, radial-gradient). */
export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1460, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

/* Kartu judul / penutup — teks amber gaya kelir, tengah frame. */
export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number}> = ({frame, lines, small, show = 1}) => {
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: '34%', textAlign: 'center', opacity: show, pointerEvents: 'none'}}>
      {small && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 8, color: 'rgba(255,225,160,0.75)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 26}}>{small}</div>}
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 92, lineHeight: 1.12, letterSpacing: 4, color: `rgba(255,214,90,${shimmer})`, textShadow: '0 4px 0 #000, 0 0 34px rgba(255,190,80,0.45), 0 0 12px rgba(0,0,0,0.9)'}}>{ln}</div>
      ))}
    </div>
  );
};

/* ---------------- BAYANG WAYANG DI KELIR ----------------
   Wayang kulit = BAYANG HITAM di layar amber (bukan figur berdiri).
   Arjuna: tinggi ramping, mahkota runcing, hidung mancung, kain panjang.
   Semar: pendek, perut bulat, jambul kecil. Keduanya menghadap ke tengah
   layar (saling berhadapan). dance 0..1 = amplitudo gerak (goyang +
   angguk + geser); bow 0..1 = menunduk memberi hormat. Rod (gapit)
   turun dari tangan ke bawah layar. */
const WayangShadow: React.FC<{kind: 'arjuna' | 'semar' | 'sastro'; frame: number; x: number; feetY: number; scale?: number; dance?: number; bow?: number; opacity?: number}> = ({kind, frame, x, feetY, scale = 1, dance = 0, bow = 0, opacity = 1}) => {
  const bob = dance * Math.sin(frame * 0.09 + (kind === 'semar' ? 1.4 : 0)) * 10;
  const sway = dance * Math.sin(frame * 0.045 + (kind === 'semar' ? 0.6 : 0)) * 4;
  const nod = dance * (0.5 + 0.5 * Math.sin(frame * 0.07 + 2.0)) * 3;
  const bowRot = bow * 14;
  const INK = '#05070a';
  const rim = 'rgba(255,214,130,0.55)';
  return (
    <g transform={`translate(${x} ${feetY + bob}) scale(${scale}) rotate(${sway + bowRot} 0 0)`} opacity={opacity}>
      {kind === 'arjuna' ? (
        <>
          {/* mahkota runcing tinggi */}
          <path d="M-22 -470 L0 -560 L22 -470 L12 -440 L-12 -440 Z" fill={INK} />
          <path d="M-14 -500 L0 -540 L14 -500" stroke={rim} strokeWidth="3" fill="none" />
          <circle cx="0" cy="-560" r="6" fill={INK} stroke={rim} strokeWidth="2" />
          {/* kepala profil menghadap kanan + hidung mancung */}
          <circle cx="0" cy="-430" r="34" fill={INK} />
          <path d="M28 -438 L52 -420 L28 -410 Z" fill={INK} />
          {/* rim light tepi kepala (sisi lampu) */}
          <path d="M-24 -452 A34 34 0 0 1 -30 -400" stroke={rim} strokeWidth="3.5" fill="none" />
          {/* badan ramping */}
          <path d="M-30 -396 L30 -396 L24 -240 L-24 -240 Z" fill={INK} />
          <path d="M-30 -396 L-24 -240" stroke={rim} strokeWidth="3" fill="none" />
          {/* lengan depan terangkat memegang gapit */}
          <path d="M22 -380 L58 -330 L52 -280" stroke={INK} strokeWidth="16" strokeLinecap="round" fill="none" />
          {/* lengan belakang turun */}
          <path d="M-22 -380 L-48 -300 L-44 -250" stroke={INK} strokeWidth="14" strokeLinecap="round" fill="none" />
          {/* kain panjang meruncing ke bawah */}
          <path d="M-24 -240 L24 -240 L10 0 L-10 0 Z" fill={INK} />
          <path d="M-24 -240 L-10 0" stroke={rim} strokeWidth="2.5" fill="none" />
          {/* gapit: batang dari tangan ke bawah layar */}
          <path d="M52 -280 L58 60" stroke="#6b4a22" strokeWidth="6" strokeLinecap="round" />
        </>
      ) : kind === 'semar' ? (
        <>
          {/* jambul kecil */}
          <circle cx="0" cy="-268" r="10" fill={INK} stroke={rim} strokeWidth="2" />
          {/* kepala botak bulat */}
          <circle cx="0" cy="-238" r="30" fill={INK} />
          <path d="M-26 -244 L-44 -232 L-26 -224 Z" fill={INK} />
          <path d="M-22 -260 A30 30 0 0 1 -28 -214" stroke={rim} strokeWidth="3" fill="none" />
          {/* perut bulat besar */}
          <ellipse cx="0" cy="-140" rx="62" ry="78" fill={INK} />
          <path d="M-58 -170 A62 78 0 0 1 -40 -210" stroke={rim} strokeWidth="3" fill="none" />
          {/* lengan pendek */}
          <path d="M48 -170 L76 -140 L70 -110" stroke={INK} strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M-48 -170 L-72 -140" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
          {/* kaki pendek */}
          <path d="M-30 -66 L-34 0 M30 -66 L34 0" stroke={INK} strokeWidth="20" strokeLinecap="round" />
          {/* gapit */}
          <path d="M70 -110 L76 60" stroke="#6b4a22" strokeWidth="6" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* WAYANG SASTRO: dalang kecil — blangkon + beskap + gapit.
              Dipakai sebagai bayang di kelir (baris 15-16) dan sebagai
              wayang baru di kotak (pagi). WAJIB terbaca sebagai Sastro:
              blangkon runcing + lurik + gapit. */}
          <path d="M-20 -380 L0 -428 L20 -380 L12 -360 L-12 -360 Z" fill={INK} />
          <path d="M-12 -400 L0 -420 L12 -400" stroke={rim} strokeWidth="2.5" fill="none" />
          <circle cx="0" cy="-344" r="28" fill={INK} />
          <path d="M22 -350 L40 -336 L22 -328 Z" fill={INK} />
          <path d="M-20 -362 A28 28 0 0 1 -24 -322" stroke={rim} strokeWidth="3" fill="none" />
          <path d="M-26 -316 L26 -316 L20 -200 L-20 -200 Z" fill={INK} />
          <path d="M-26 -316 L-20 -200" stroke={rim} strokeWidth="2.5" fill="none" />
          {/* kancing beskap */}
          <circle cx="0" cy="-280" r="3" fill={rim} />
          <circle cx="0" cy="-250" r="3" fill={rim} />
          <path d="M18 -300 L48 -260 L44 -220" stroke={INK} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M-18 -300 L-44 -240" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M-20 -200 L20 -200 L8 0 L-8 0 Z" fill={INK} />
          <path d="M44 -220 L50 60" stroke="#6b4a22" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {/* bayang di layar: sedikit glow amber di belakang figur */}
      <ellipse cx="0" cy={-260 * scale} rx="90" ry="300" fill="rgba(255,190,90,0.10)" />
    </g>
  );
};

/* ---------------- KOTAK WAYANG + WAYANG TERGANTUNG (pagi) ----------------
   Kotak kayu di kiri pendapa. Saat boxOpen=1, tiga wayang tergantung di
   batang di atas kotak: Arjuna — wayang Sastro (tengah) — Semar.
   Gapit wayang Sastro DIPEGANG oleh Arjuna dan Semar (twist visual). */
export const WayangBox: React.FC<{frame: number; x?: number; y?: number; open?: number; sastroPuppet?: number}> = ({frame, x = 30, y = 1340, open = 0, sastroPuppet = 0}) => {
  const sway = Math.sin(frame * 0.03) * 3;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* batang gantungan di atas kotak */}
      <path d="M10 -170 L230 -170" stroke="#241708" strokeWidth="10" strokeLinecap="round" />
      {/* wayang tergantung (hanya saat kotak terbuka) */}
      <g opacity={open}>
        <g transform={`translate(55 -168) rotate(${sway} 0 0) scale(0.42)`}>
          <WayangShadow kind="arjuna" frame={frame} x={0} feetY={0} scale={1} dance={0} opacity={1} />
        </g>
        <g transform={`translate(120 -168) rotate(${-sway} 0 0) scale(0.42)`} opacity={sastroPuppet}>
          <WayangShadow kind="sastro" frame={frame} x={0} feetY={0} scale={1} dance={0} opacity={1} />
        </g>
        <g transform={`translate(185 -168) rotate(${sway * 0.7} 0 0) scale(0.42)`}>
          <WayangShadow kind="semar" frame={frame} x={0} feetY={0} scale={1} dance={0} opacity={1} />
        </g>
        {/* gapit wayang Sastro dipegang Arjuna + Semar: dua batang miring
            dari tangan Arjuna/Semar ke tangan wayang Sastro */}
        <g opacity={sastroPuppet} stroke="#6b4a22" strokeWidth="4" strokeLinecap="round">
          <path d="M78 -120 L118 -96" />
          <path d="M162 -120 L122 -96" />
        </g>
      </g>
      {/* kotak kayu */}
      <path d="M0 0 L240 0 L230 120 L10 120 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
      <path d="M0 0 L240 0" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
      <g stroke="rgba(255,214,130,0.3)" strokeWidth="2" fill="none">
        <path d="M20 20 L220 20 M16 60 L224 60 M12 100 L228 100" />
      </g>
      {/* tutup kotak bersandar */}
      <g transform={`translate(248 10) rotate(18)`} opacity={0.9}>
        <rect x="0" y="0" width="18" height="130" rx="4" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
      </g>
    </g>
  );
};

/* ---------------- PENDAPA + KELIR (semua adegan) ----------------
   frame, time, fog, kelirGlow 0..1 (cahaya layar), lampDim 0..1,
   dance 0..1 (wayang bergerak), littleDalang 0..1 (bayang dalang kecil
   di tengah kelir), bow 0..1 (Arjuna+Semar menunduk hormat),
   boxOpen/sastroPuppet (kotak pagi), kelirSway 0..1 (kelir bergoyang). */
export const PendapaSet: React.FC<{
  frame: number; time?: PendapaTime; fog?: number;
  kelirGlow?: number; lampDim?: number; dance?: number; littleDalang?: number;
  bow?: number; boxOpen?: number; sastroPuppet?: number; kelirSway?: number;
  shadows?: number; // 1 = bayang wayang di layar; 0 = layar kosong (pagi, wayang sudah di kotak)
}> = ({frame, time = 'malam', fog = 0.5, kelirGlow = 1, lampDim = 0, dance = 0, littleDalang = 0, bow = 0, boxOpen = 0, sastroPuppet = 0, kelirSway = 0, shadows = 1}) => {
  const [c0, c1, c2, c3] = SKY[time];
  const flick = (0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37)) * (1 - lampDim * 0.7);
  const glow = kelirGlow * flick;
  const swayX = kelirSway > 0 ? Math.sin(frame * 0.35) * 6 * kelirSway : 0;
  const drift = Math.sin(frame * 0.008) * 20;
  const flame = 0.85 + 0.15 * Math.sin(frame * 2.3);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="pd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} />
          <stop offset="45%" stopColor={c1} />
          <stop offset="75%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id="pd-kelirglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.85)" />
          <stop offset="55%" stopColor="rgba(255,180,70,0.35)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="pd-screen" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#ffe9b0" />
          <stop offset="55%" stopColor="#f7c95e" />
          <stop offset="100%" stopColor="#c98a2e" />
        </radialGradient>
        <radialGradient id="pd-fogfar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' ? 'rgba(220,228,236,0.30)' : 'rgba(200,212,228,0.22)'} />
          <stop offset="60%" stopColor={time === 'pagi' ? 'rgba(220,228,236,0.12)' : 'rgba(200,212,228,0.08)'} />
          <stop offset="100%" stopColor="rgba(200,212,228,0)" />
        </radialGradient>
        <radialGradient id="pd-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.6)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.22)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <linearGradient id="pd-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={time === 'pagi' ? '#8a7a5c' : '#3a2c18'} />
          <stop offset="100%" stopColor={time === 'pagi' ? '#6a5a40' : '#241c10'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#pd-sky)" />
      {/* bintang malam */}
      {time === 'malam' && Array.from({length: 26}, (_, i) => (
        <circle key={i} cx={(sr(i, 11) * 1080).toFixed(0)} cy={(sr(i, 23) * 420).toFixed(0)} r={1 + sr(i, 5) * 1.6} fill="rgba(255,255,255,0.7)" opacity={0.35 + 0.45 * Math.abs(Math.sin(frame * 0.02 + i))} />
      ))}
      {/* atap joglo pendapa: dua tingkat */}
      <g>
        <path d="M-40 420 L540 120 L1120 420 Z" fill={time === 'pagi' ? '#3a2c1c' : '#080503'} />
        <path d="M180 120 L540 -60 L900 120 Z" fill={time === 'pagi' ? '#2e2416' : '#060402'} />
        <path d="M-40 420 L540 120 L1120 420" stroke="rgba(255,214,130,0.3)" strokeWidth="4" fill="none" />
        <path d="M180 120 L540 -60 L900 120" stroke="rgba(255,214,130,0.28)" strokeWidth="3" fill="none" />
      </g>
      {/* tiang pendapa */}
      <g fill={time === 'pagi' ? '#4a3420' : '#1c1206'} stroke="rgba(255,214,130,0.22)" strokeWidth="2">
        <rect x="52" y="420" width="26" height="1040" />
        <rect x="1002" y="420" width="26" height="1040" />
      </g>
      {/* jendela dinding kiri — shot jendela untuk transisi waktu */}
      <g>
        <rect x="96" y="650" width="130" height="190" fill={time === 'pagi' ? 'rgba(200,220,235,0.75)' : 'rgba(20,26,40,0.9)'} stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <path d="M161 650 L161 840 M96 745 L226 745" stroke="rgba(0,0,0,0.55)" strokeWidth="4" />
        {time === 'pagi' && <rect x="96" y="650" width="130" height="190" fill="url(#pd-fogfar)" opacity="0.5" />}
      </g>
      {/* lantai tikar */}
      <rect x="0" y="1460" width="1080" height="460" fill="url(#pd-floor)" />
      <g stroke={time === 'pagi' ? 'rgba(60,50,30,0.35)' : 'rgba(255,225,160,0.08)'} strokeWidth="2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M0 ${1500 + i * 52} L1080 ${1500 + i * 52}`} fill="none" />
        ))}
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M${bx} 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
      {/* cahaya blencong di belakang kelir — R65 radial memudar */}
      <g opacity={glow}>
        <ellipse cx="500" cy="1000" rx="520" ry="560" fill="url(#pd-kelirglow)" />
      </g>
      {/* kabut di pendapa — R65 radial, bergerak pelan */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1080" rx="560" ry="52" fill="url(#pd-fogfar)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1300" rx="600" ry="58" fill="url(#pd-fogfar)" />
      </g>
      {/* KELIR — layar wayang kulit, bingkai kayu, bergoyang pelan */}
      <g transform={`translate(${swayX} 0)`}>
        {/* bingkai kayu */}
        <rect x="196" y="556" width="608" height="908" fill="none" stroke={time === 'pagi' ? '#4a3420' : '#241708'} strokeWidth="18" />
        <rect x="196" y="556" width="608" height="908" fill="none" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
        {/* layar bercahaya amber */}
        <rect x="212" y="572" width="576" height="876" fill="url(#pd-screen)" opacity={0.25 + glow * 0.75} />
        {/* bayang wayang di layar (shadows=0 di pagi: layar kosong,
            wayang sudah di kotak) */}
        <g opacity={glow * shadows}>
          <WayangShadow kind="arjuna" frame={frame} x={360} feetY={1430} scale={0.92} dance={dance} bow={bow} />
          <WayangShadow kind="semar" frame={frame} x={620} feetY={1430} scale={0.92} dance={dance} bow={bow} />
          {/* bayang dalang kecil — hanya saat lakon tentang dalang */}
          <g opacity={littleDalang}>
            <WayangShadow kind="sastro" frame={frame} x={500} feetY={1430} scale={0.55} dance={dance * 0.7} bow={bow} />
          </g>
        </g>
        {/* lipatan kain kelir di tepi layar */}
        <path d="M212 572 L212 1448 M788 572 L788 1448" stroke="rgba(120,70,20,0.35)" strokeWidth="6" fill="none" />
      </g>
      {/* lampu blencong menggantung di atas kelir */}
      <g opacity={flick} transform={`translate(500 470)`}>
        <path d="M0 -90 L0 -40" stroke="#0a0805" strokeWidth="5" />
        <circle cx="0" cy="60" r="130" fill="url(#pd-lampglow)" />
        <ellipse cx="0" cy="0" rx="24" ry="16" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <rect x="-6" y="-20" width="22" height="14" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <ellipse cx="4" cy={-28 * flame} rx="6" ry={11 * flame} fill="#ffe9a8" opacity="0.95" />
        <ellipse cx="4" cy={-26 * flame} rx="3" ry={5.5 * flame} fill="#fffbe8" opacity="0.95" />
      </g>
      {/* kotak wayang di kiri pendapa */}
      <WayangBox frame={frame} x={30} y={1340} open={boxOpen} sastroPuppet={sastroPuppet} />
      {/* pohon di luar pendapa (parallax jauh, kiri-kanan) */}
      <g transform={`translate(${drift * 0.4} 0)`} fill={time === 'pagi' ? '#3a4a30' : '#0e1a0c'}>
        <path d="M-20 1250 C-40 1100 10 1000 70 950 C40 1050 60 1150 90 1250 Z" opacity="0.7" />
      </g>
    </svg>
  );
};

/* ---------------- KABUT/HALIMUN BERGERAK (ancaman) ----------------
   Kabut di depan kelir menebal saat lakon memuncak — BUKAN sosok.
   R65: radial gradient memudar. */
export const FogBank: React.FC<{frame: number; x?: number; y?: number; w?: number; h?: number; opacity?: number; vibrate?: number}> = ({frame, x = 540, y = 1150, w = 700, h = 320, opacity = 0.8, vibrate = 0}) => {
  const vib = vibrate > 0 ? Math.sin(frame * 1.9) * 5 * vibrate : 0;
  const drift = Math.sin(frame * 0.01) * 30;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="fb-fogfar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(205,216,232,0.22)" />
          <stop offset="60%" stopColor="rgba(205,216,232,0.08)" />
          <stop offset="100%" stopColor="rgba(205,216,232,0)" />
        </radialGradient>
        <radialGradient id="fb-fognear" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(210,220,235,0.18)" />
          <stop offset="60%" stopColor="rgba(210,220,235,0.07)" />
          <stop offset="100%" stopColor="rgba(210,220,235,0)" />
        </radialGradient>
      </defs>
      <g opacity={opacity} transform={`translate(${x + drift + vib} ${y + vib * 0.4})`}>
        <ellipse cx="0" cy="0" rx={w / 2} ry={h / 2} fill="url(#fb-fogfar)" />
        <ellipse cx={-w * 0.18} cy={h * 0.14} rx={w * 0.32} ry={h * 0.3} fill="url(#fb-fognear)" />
        <ellipse cx={w * 0.2} cy={-h * 0.12} rx={w * 0.3} ry={h * 0.28} fill="url(#fb-fognear)" />
      </g>
    </svg>
  );
};

/* ---------------- CLOSE-UP WAYANG BARU DI KOTAK (s6, payoff) ----------------
   Tiga wayang tergantung besar di tengah frame: Arjuna — wayang Sastro —
   Semar. Gapit wayang Sastro dipegang Arjuna + Semar. Latar pendapa pagi
   redup di belakang. Ini gambar twist yang kebaca tanpa suara. */
export const WayangTrioClose: React.FC<{frame: number; show?: number}> = ({frame, show = 1}) => {
  const sway = Math.sin(frame * 0.03) * 4;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="wt-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.35)" />
          <stop offset="55%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      <g opacity={show}>
        <ellipse cx="540" cy="900" rx="480" ry="520" fill="url(#wt-glow)" />
        {/* batang gantungan */}
        <path d="M180 420 L900 420" stroke="#241708" strokeWidth="14" strokeLinecap="round" />
        {/* WayangShadow menggambar ke ATAS dari kaki (feetY) — kaki di
            y=1100 supaya figur (tinggi ~560*1,15) terbaca penuh 456-1100
            dan tidak terpotong tepi atas frame (cacat frame-check 1). */}
        <g transform={`translate(300 1100) rotate(${sway} 0 0)`}>
          <WayangShadow kind="arjuna" frame={frame} x={0} feetY={0} scale={1.15} dance={0} opacity={1} />
        </g>
        <g transform={`translate(540 1100) rotate(${-sway} 0 0)`}>
          <WayangShadow kind="sastro" frame={frame} x={0} feetY={0} scale={1.15} dance={0} opacity={1} />
        </g>
        <g transform={`translate(780 1100) rotate(${sway * 0.7} 0 0)`}>
          <WayangShadow kind="semar" frame={frame} x={0} feetY={0} scale={1.15} dance={0} opacity={1} />
        </g>
        {/* gapit wayang Sastro dipegang Arjuna + Semar: garis dari tangan
            Arjuna (360,778) dan Semar (860,974) ke tangan wayang Sastro
            (591,847) — posisi tangan hasil hitung dari bentuk wayang. */}
        <g stroke="#6b4a22" strokeWidth="7" strokeLinecap="round">
          <path d="M360 778 L591 847" />
          <path d="M860 974 L591 847" />
        </g>
        {/* bayang lembut di bawah trio */}
        <ellipse cx="540" cy="1180" rx="180" ry="26" fill="rgba(0,0,0,0.4)" />
      </g>
    </svg>
  );
};
