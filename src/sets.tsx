import React from 'react';

/* ---------------- set bersama: LILIN YANG MENJAGA BABI ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460 (DIKUNCI, R06).
   Layout DIKUNCI: pintu utama x=390-690 y=560-1460; BASKOM AIR + LILIN
   tengah lantai x=440-640 y=1300-1460; LAMPU MINYAK sudut kanan x=880;
   PINTU KAMAR SEBELAH (Joko) kiri x=40-300 y=700-1460; tikar tengah
   x=190-890 y=1460-1620; rumah Pak RT (gang) x=40-420.
   R65: SEMUA glow/kabut = radial gradient memudar — JANGAN elips fill
   seragam bertepi keras. Babi TIDAK PERNAH figur utuh: hanya jejak
   lumpur, siluet rendah dalam gelap, bayangan berkepala babi. */

/* Bayangan kontak lembut di tanah (HTML div, radial-gradient). */
export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1460, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

/* Kartu judul / penutup — teks amber, tengah frame. */
export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number; size?: number; top?: string}> = ({frame, lines, small, show = 1, size = 92, top = '30%'}) => {
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: show, pointerEvents: 'none'}}>
      {small && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 8, color: 'rgba(255,225,160,0.75)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 26}}>{small}</div>}
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: 4, color: `rgba(255,214,90,${shimmer})`, textShadow: '0 4px 0 #000, 0 0 34px rgba(255,190,80,0.45), 0 0 12px rgba(0,0,0,0.9)'}}>{ln}</div>
      ))}
    </div>
  );
};

/* Kabut di lantai — radial gradient memudar (R65). */
export const FogBank: React.FC<{frame: number; x?: number; y?: number; w?: number; h?: number; opacity?: number}> = ({frame, x = 540, y = 1500, w = 900, h = 260, opacity = 0.5}) => {
  const drift = Math.sin(frame * 0.008) * 24;
  return (
    <div style={{position: 'absolute', left: x - w / 2 + drift, top: y - h / 2, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,215,230,0.16) 0%, rgba(200,215,230,0) 70%)', opacity, filter: 'blur(14px)', pointerEvents: 'none'}} />
  );
};

/* ---------------- LAMPU MINYAK (sudut kanan ruangan, x=880) ----------------
   Meja kecil + lampu + api + glow RADIAL (R65). lit 0..1 (0 = padam).
   Meja: papan x=820-940, permukaan y=1240, kaki sampai lantai 1460.
   Api di y~1150 — tangan Yuni (grip) mencapai dasar lampu. */
export const LampuMinyak: React.FC<{frame: number; x?: number; y?: number; lit?: number; scale?: number}> = ({frame, x = 880, y = 1240, lit = 0, scale = 1}) => {
  const flick = 0.9 + 0.1 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3);
  const flame = 0.85 + 0.15 * Math.sin(frame * 2.3);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="lm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* meja kecil */}
        <path d="M-62 0 L62 0 L62 14 L-62 14 Z" fill="#2e2010" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <path d="M-52 14 L-48 220 M52 14 L48 220" stroke="#241708" strokeWidth="9" strokeLinecap="round" />
        {/* glow radial saat menyala */}
        {lit > 0.02 && (
          <g opacity={lit * flick}>
            <circle cx="0" cy="-90" r="330" fill="url(#lm-glow)" />
            <ellipse cx="0" cy="222" rx="190" ry="30" fill="rgba(255,200,100,0.14)" />
          </g>
        )}
        {/* badan lampu minyak */}
        <ellipse cx="0" cy="-14" rx="30" ry="20" fill="#0d0a06" stroke="rgba(255,214,130,0.65)" strokeWidth="2.5" />
        <rect x="-8" y="-40" width="26" height="18" rx="4" fill="#0d0a06" stroke="rgba(255,214,130,0.55)" strokeWidth="2" />
        <path d="M-26 -10 A15 15 0 0 1 -26 6" stroke="#0d0a06" strokeWidth="7" fill="none" />
        {/* api */}
        {lit > 0.02 && (
          <g opacity={lit * flick}>
            <ellipse cx="5" cy={-52 * flame} rx="8" ry={14 * flame} fill="#ffe9a8" opacity="0.95" />
            <ellipse cx="5" cy={-50 * flame} rx="4" ry={7 * flame} fill="#fffbe8" opacity="0.95" />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------------- RUANG TENGAH RUMAH DARNO-YUNI ----------------
   Geometri DIKUNCI: lantai y=1460, pintu utama x=390-690 y=560-1460,
   pintu kamar sebelah x=40-300 y=700-1460, tikar x=190-890 y=1460-1620,
   jendela kanan x=800-1020 y=520-920, lampu minyak x=880.
   doorOpen 0..1 = pintu utama terbuka (panel mengecil ke engsel kiri,
   tumpahan cahaya bulan di lantai); kamarOpen 0..1 = pintu kamar
   terbuka (panel mengecil ke engsel kanan). */
export const RuangTengahSet: React.FC<{
  frame: number; doorOpen?: number; kamarOpen?: number; lampLit?: number; moonShow?: number; fog?: number;
}> = ({frame, doorOpen = 0, kamarOpen = 0, lampLit = 0, moonShow = 0.5, fog = 0.4}) => {
  const doorW = 300 * (1 - doorOpen * 0.85);
  const kamarW = 260 * (1 - kamarOpen * 0.75);
  return (
    <>
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="rt-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.5)" />
          <stop offset="55%" stopColor="rgba(125,17,9,0.16)" />
          <stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
        <radialGradient id="rt-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.5)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.18)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      {/* dinding anyaman gelap */}
      <rect x="0" y="0" width="1080" height="1460" fill="#1c1206" />
      <g stroke="rgba(0,0,0,0.35)" strokeWidth="3">
        {Array.from({length: 15}, (_, i) => (
          <path key={i} d={`M0 ${100 + i * 95} L1080 ${100 + i * 95}`} />
        ))}
      </g>
      <g stroke="rgba(255,214,130,0.07)" strokeWidth="3">
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M${140 + i * 130} 0 L${140 + i * 130} 1460`} />
        ))}
      </g>
      {/* jendela kanan — bulan merah gelap TERLIHAT lewat jendela
          (kaca digambar dulu, bulan di atasnya, lalu jeruji) */}
      <rect x="800" y="520" width="220" height="400" fill="#0a0805" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
      <g opacity={moonShow}>
        <circle cx="910" cy="640" r="150" fill="url(#rt-moonglow)" />
        <circle cx="910" cy="640" r="58" fill="#7d1109" />
        <circle cx="892" cy="622" r="9" fill="rgba(0,0,0,0.35)" />
        <circle cx="928" cy="658" r="7" fill="rgba(0,0,0,0.3)" />
      </g>
      <path d="M910 520 L910 920 M800 720 L1020 720" stroke="#1a1206" strokeWidth="10" />
      {/* PINTU KAMAR SEBELAH (Joko) x=40-300 y=700-1460 */}
      <rect x="40" y="700" width="260" height="760" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <rect x={300 - kamarW} y="700" width={kamarW} height="760" fill="#2e2010" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
      <path d={`M${300 - kamarW + 14} 720 L${300 - kamarW + 14} 1440`} stroke="rgba(255,214,130,0.2)" strokeWidth="2" />
      {kamarW > 10 && <circle cx={300 - kamarW + 22} cy="1100" r="7" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />}
      {/* PINTU UTAMA x=390-690 y=560-1460 */}
      <rect x="390" y="560" width="300" height="900" fill="#0a1220" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
      {/* bulan samar di luar pintu */}
      <circle cx="540" cy="700" r="90" fill="url(#rt-moonglow)" opacity={0.7 + doorOpen * 0.3} />
      <rect x="390" y="560" width={doorW} height="900" fill="#2e2010" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
      <g stroke="rgba(255,214,130,0.2)" strokeWidth="2">
        <path d={`M${390 + doorW * 0.33} 580 L${390 + doorW * 0.33} 1440`} />
        <path d={`M${390 + doorW * 0.66} 580 L${390 + doorW * 0.66} 1440`} />
      </g>
      {doorW > 10 && <circle cx={390 + doorW - 24} cy="1010" r="9" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />}
      {/* tumpahan cahaya bulan di lantai saat pintu terbuka */}
      {doorOpen > 0.02 && (
        <polygon points="390,1460 690,1460 830,1920 250,1920" fill="rgba(180,200,230,0.10)" opacity={doorOpen} />
      )}
      {/* tikar x=190-890 y=1460-1620 */}
      <rect x="190" y="1460" width="700" height="160" fill="#3a2a12" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
      <g stroke="rgba(0,0,0,0.35)" strokeWidth="2">
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M190 ${1478 + i * 18} L890 ${1478 + i * 18}`} />
        ))}
      </g>
      {/* lantai rumah */}
      <rect x="0" y="1620" width="1080" height="300" fill="#17100a" />
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.22)" />
      {/* kabut tipis di lantai (R65) */}
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="80" fill="rgba(200,215,230,0.09)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1720" rx="560" ry="100" fill="rgba(190,205,225,0.07)" />
        </g>
      )}
      {/* cahaya lampu minyak (saat menyala) — glow radial di dinding kanan */}
      {lampLit > 0.02 && <circle cx="880" cy="1150" r="420" fill="url(#rt-lampglow)" opacity={lampLit * (0.9 + 0.1 * Math.sin(frame * 0.55))} />}
    </svg>
    {/* badan lampu minyak di sudut kanan (meja + lampu + api) */}
    <LampuMinyak frame={frame} lit={lampLit} />
    </>
  );
};

/* ---------------- GANG KAMPUNG ----------------
   Geometri DIKUNCI: jalan tanah y=1460, rumah Pak RT x=40-420 (dinding +
   pagar bambu), bulan merah gelap di langit. */
export const GangKampungSet: React.FC<{
  frame: number; fog?: number; moonShow?: number; houseWarm?: number;
}> = ({frame, fog = 0.5, moonShow = 0.5, houseWarm = 0}) => {
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="gk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04060e" /><stop offset="55%" stopColor="#070a1c" /><stop offset="100%" stopColor="#0d0f1e" />
        </linearGradient>
        <radialGradient id="gk-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.55)" /><stop offset="55%" stopColor="rgba(125,17,9,0.18)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
        <radialGradient id="gk-warmglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,190,90,0.5)" /><stop offset="50%" stopColor="rgba(255,170,60,0.15)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      {/* langit malam */}
      <rect x="0" y="0" width="1080" height="1460" fill="url(#gk-sky)" />
      {/* bulan merah gelap */}
      {moonShow > 0 && (
        <g opacity={moonShow}>
          <circle cx="850" cy="220" r="170" fill="url(#gk-moonglow)" />
          <circle cx="850" cy="220" r="72" fill="#7d1109" />
          <circle cx="828" cy="200" r="12" fill="rgba(0,0,0,0.35)" />
          <circle cx="872" cy="238" r="9" fill="rgba(0,0,0,0.3)" />
        </g>
      )}
      {/* kabel listrik di atas gang */}
      <g stroke="rgba(0,0,0,0.6)" strokeWidth="4" fill="none">
        <path d="M0 300 Q270 340 540 310 Q810 280 1080 320" />
        <path d="M0 340 Q270 380 540 350 Q810 320 1080 360" />
      </g>
      {/* rumah-rumah gelap kiri-kanan */}
      <rect x="0" y="0" width="180" height="1460" fill="#241708" />
      <rect x="900" y="0" width="180" height="1460" fill="#241708" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="2.5">
        {Array.from({length: 10}, (_, i) => (
          <path key={i} d={`M0 ${140 + i * 140} L180 ${140 + i * 140} M900 ${140 + i * 140} L1080 ${140 + i * 140}`} />
        ))}
      </g>
      {/* RUMAH PAK RT (x=40-420): dinding + atap + pintu + jendela + pagar bambu */}
      <g>
        <path d="M20 700 L230 560 L440 700 Z" fill="#1a1206" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <rect x="40" y="700" width="380" height="760" fill="#2e2010" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <rect x="90" y="820" width="110" height="140" fill="#1a1206" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
        {houseWarm > 0 && (
          <>
            <circle cx="145" cy="890" r="110" fill="url(#gk-warmglow)" opacity={houseWarm} />
            <rect x="90" y="820" width="110" height="140" fill="rgba(255,190,90,0.85)" opacity={houseWarm} />
            <path d="M145 820 L145 960 M90 890 L200 890" stroke="#1a1206" strokeWidth="8" opacity={houseWarm} />
          </>
        )}
        <rect x="250" y="1000" width="110" height="460" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        <circle cx="340" cy="1230" r="8" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        {/* pagar bambu di depan rumah Pak RT */}
        <g stroke="#3a2a12" strokeWidth="10" strokeLinecap="round">
          {Array.from({length: 9}, (_, i) => (
            <path key={i} d={`M${60 + i * 44} 1330 L${60 + i * 44} 1460`} />
          ))}
        </g>
        <path d="M50 1340 L420 1340 M50 1410 L420 1410" stroke="#3a2a12" strokeWidth="8" />
      </g>
      {/* rumah kanan (gelap, jendela gelap) */}
      <g opacity="0.95">
        <rect x="780" y="700" width="260" height="760" fill="#2e2010" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
        <rect x="830" y="820" width="100" height="130" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        <rect x="860" y="1060" width="100" height="400" fill="#241708" stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" />
      </g>
      {/* jalan tanah */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1c1206" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M0 ${1500 + i * 52} L1080 ${1500 + i * 52}`} />
        ))}
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.25)" />
      {/* kabut tipis di jalan (R65) */}
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.10)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1700" rx="560" ry="110" fill="rgba(190,205,225,0.08)" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- BASKOM AIR + LILIN (set piece utama) ----------------
   Posisi DIKUNCI: baskom x=440-640, lantai y=1460. Api = titik paling
   terang di frame; glow RADIAL (R65). flame 0..1 (0 = padam -> asap
   tipis), sway = amplitudo goyangan api (derajat). */
export const BaskomLilin: React.FC<{frame: number; flame?: number; sway?: number; x?: number; y?: number; scale?: number}> = ({frame, flame = 1, sway = 3, x = 540, y = 1412, scale = 1}) => {
  const flick = 0.9 + 0.1 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1.3);
  const swayDeg = Math.sin(frame * 0.45) * sway + Math.sin(frame * 1.3) * sway * 0.3;
  const flameH = 1 + 0.12 * Math.sin(frame * 2.3);
  const refl = 0.5 + 0.2 * Math.sin(frame * 0.9);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="bl-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.65)" />
          <stop offset="40%" stopColor="rgba(255,180,70,0.28)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* glow radial api di lantai + dinding */}
        {flame > 0.02 && (
          <g opacity={flame * flick}>
            <circle cx="0" cy="-70" r="330" fill="url(#bl-glow)" />
            <ellipse cx="0" cy="48" rx="220" ry="34" fill="rgba(255,200,100,0.16)" />
          </g>
        )}
        {/* baskom tanah liat */}
        <ellipse cx="0" cy="18" rx="112" ry="36" fill="#2a1c08" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
        <ellipse cx="0" cy="10" rx="98" ry="28" fill="#0d1a24" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        {/* permukaan air + pantulan api */}
        {flame > 0.02 && (
          <g opacity={flame * refl}>
            <ellipse cx={Math.sin(frame * 0.9) * 6} cy="12" rx="14" ry={26 * flameH} fill="rgba(255,190,90,0.75)" />
            <ellipse cx={Math.sin(frame * 0.9 + 1) * 8} cy="16" rx="22" ry="5" fill="rgba(255,180,70,0.35)" />
          </g>
        )}
        <path d="M-70 10 Q0 22 70 10" stroke="rgba(255,225,160,0.25)" strokeWidth="2" fill="none" />
        {/* lilin di atas air */}
        {flame > 0.02 && (
          <g transform={`rotate(${swayDeg} 0 -30)`}>
            <rect x="-7" y="-52" width="14" height="52" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
            <path d="M0 -52 L0 -60" stroke="#3a2a12" strokeWidth="3" />
            <ellipse cx="0" cy={-78 * flameH} rx="9" ry={16 * flameH} fill="#ffe9a8" opacity="0.95" />
            <ellipse cx="0" cy={-76 * flameH} rx="4.5" ry={8 * flameH} fill="#fffbe8" opacity="0.95" />
          </g>
        )}
        {/* asap tipis saat padam */}
        {flame <= 0.02 && (
          <g opacity={0.5 + 0.2 * Math.sin(frame * 0.3)}>
            <path d={`M0 -52 C${8 * Math.sin(frame * 0.2)} -90 ${-8 * Math.sin(frame * 0.17)} -120 0 -150`} stroke="rgba(200,205,215,0.5)" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------------- KAIN HITAM (properti ritual 1) ----------------
   open=0: kain terlipat (di tangan Darno Shot 05); open=1: kain
   terhampar terbuka. x,y = posisi genggaman. R77: SATU kain per shot. */
export const KainHitam: React.FC<{frame: number; x: number; y: number; scale?: number; open?: number}> = ({frame, x, y, scale = 1, open = 0}) => {
  const sway = Math.sin(frame * 0.08) * 2.2 + Math.sin(frame * 0.07 + 1.1) * 4;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <g transform={`translate(${x} ${y + sway}) scale(${scale})`}>
        {open < 0.5 ? (
          <>
            {/* kain terlipat: gumpalan kain lembut — SATU garis lipatan +
                tepi bawah bergelombang, BUKAN kotak berkisi */}
            <path d="M-62 -30 C-40 -38 40 -38 62 -30 L58 28 C40 36 -40 36 -58 28 Z" fill="#0a0805" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
            <path d="M-58 -8 C-20 -14 20 -14 58 -8" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" fill="none" />
            <path d="M-58 28 C-30 36 30 36 58 28" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" fill="none" />
            <path d="M-62 -30 C-40 -38 40 -38 62 -30" stroke="rgba(255,214,130,0.6)" strokeWidth="3" fill="none" />
          </>
        ) : (
          <>
            <path d="M-110 -40 L110 -40 L92 40 L-92 40 Z" fill="#0a0805" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
            <path d="M-110 -40 L-92 40 M-36 -40 L-30 40 M36 -40 L30 40 M110 -40 L92 40" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
            <path d="M-110 -40 L110 -40" stroke="rgba(255,214,130,0.6)" strokeWidth="3" fill="none" />
          </>
        )}
      </g>
    </svg>
  );
};

/* ---------------- UANG & PERHIASAN CURIAN (properti ritual 3) ----------------
   Tumpukan koin + uang kertas + perhiasan emas — HANYA di dalam kain
   saat dibuka (Shot 22). x,y = tengah tumpukan. Kilau emas berkedip. */
export const UangPerhiasan: React.FC<{frame: number; x: number; y: number; scale?: number}> = ({frame, x, y, scale = 1}) => {
  const glint = 0.5 + 0.5 * Math.sin(frame * 0.25);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* uang kertas */}
        <rect x="-70" y="-18" width="86" height="40" rx="4" fill="#c9b896" stroke="rgba(255,214,130,0.7)" strokeWidth="2" transform="rotate(-8)" />
        <rect x="-20" y="-26" width="86" height="40" rx="4" fill="#d8cba8" stroke="rgba(255,214,130,0.7)" strokeWidth="2" transform="rotate(6)" />
        <circle cx="-28" cy="2" r="9" fill="rgba(120,90,40,0.5)" />
        <circle cx="22" cy="-6" r="9" fill="rgba(120,90,40,0.5)" />
        {/* koin emas menumpuk */}
        <g fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5">
          <circle cx="-48" cy="18" r="13" />
          <circle cx="-20" cy="24" r="13" />
          <circle cx="8" cy="20" r="13" />
          <circle cx="36" cy="26" r="12" />
          <circle cx="-34" cy="2" r="12" />
          <circle cx="-6" cy="6" r="12" />
          <circle cx="22" cy="4" r="12" />
        </g>
        <g fill="rgba(255,244,200,0.9)">
          <circle cx="-48" cy="18" r="4" />
          <circle cx="8" cy="20" r="4" />
          <circle cx="-6" cy="6" r="4" />
        </g>
        {/* perhiasan: kalung + cincin */}
        <path d="M-52 34 Q0 62 52 30" stroke="#FFD666" strokeWidth="5" fill="none" />
        <circle cx="0" cy="52" r="8" fill="#e84f4f" stroke="rgba(255,214,130,0.8)" strokeWidth="2" />
        <circle cx="52" cy="-30" r="11" fill="none" stroke="#FFD666" strokeWidth="4" />
        <circle cx="66" cy="-18" r="8" fill="none" stroke="#FFD666" strokeWidth="3" />
        {/* kilau */}
        <g opacity={glint} fill="rgba(255,255,255,0.9)">
          <path d="M-48 6 L-44 18 L-40 6 L-44 -6 Z" />
          <path d="M22 -8 L26 4 L30 -8 L26 -20 Z" />
        </g>
      </g>
    </svg>
  );
};

/* ---------------- BAYANGAN BERKEPALA BABI (PAYOFF — Shot 23, R76) ----------------
   Bayangan Darno di dinding — BESAR (setengah dinding) + JELAS.
   reveal 0..1 = crossfade kepala manusia -> kepala babi (30 frame saat
   kata "berkepala", f3788). x = tengah bayangan, scale = ukuran. */
export const BayanganBabi: React.FC<{frame: number; reveal?: number; x?: number; y?: number; scale?: number}> = ({frame, reveal = 0, x = 540, y = 0, scale = 1}) => {
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <filter id="bb-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {/* skala berjangkar di lantai (y=1460) supaya bayangan tetap
          menapak lantai saat diperbesar. Geometri: kepala di y=800
          (r=115) — cahaya rendah (lilin/lampu) melempar bayangan ke ATAS
          dinding, jadi kepala bayangan lebih tinggi dari kepala orangnya,
          tapi tidak sampai ke langit-langit. */}
      <g transform={`translate(${x} ${1460 + y}) scale(${scale}) translate(0 -1460)`} filter="url(#bb-blur)" opacity="0.6">
        {/* torso + bahu bayangan */}
        <path d="M-160 1460 L-160 1010 C-160 920 -90 880 0 880 C90 880 160 920 160 1010 L160 1460 Z" fill="#000" />
        {/* leher */}
        <path d="M-28 890 L28 890 L24 950 L-24 950 Z" fill="#000" />
        {/* kepala MANUSIA (sebelum reveal) */}
        <g opacity={1 - reveal}>
          <circle cx="0" cy="800" r="115" fill="#000" />
        </g>
        {/* kepala BABI (setelah reveal): moncong + telinga runcing */}
        <g opacity={reveal}>
          <circle cx="0" cy="800" r="115" fill="#000" />
          {/* telinga runcing */}
          <path d="M-88 730 L-118 620 L-48 705 Z" fill="#000" />
          <path d="M88 730 L118 620 L48 705 Z" fill="#000" />
          {/* moncong menonjol ke kanan (arah hadap) */}
          <ellipse cx="95" cy="830" rx="62" ry="42" fill="#000" />
          <ellipse cx="140" cy="830" rx="16" ry="12" fill="#000" />
          <circle cx="134" cy="824" r="5" fill="#1a1a1a" />
          <circle cx="134" cy="838" r="5" fill="#1a1a1a" />
          {/* taring kecil */}
          <path d="M104 866 L112 886 L120 866 Z" fill="#000" />
        </g>
      </g>
    </svg>
  );
};

/* ---------------- SILUET BABI RENDAH DALAM GELAP (Shot 09) ----------------
   Bentuk rendah berkaki empat menggesek dinding — hanya punggung +
   moncong + telinga runcing, cahaya bulan samar. rub 0..1 = gerak
   gesek maju-mundur. x,y = tengah badan. */
export const BabiSiluet: React.FC<{frame: number; x?: number; y?: number; scale?: number; rub?: number}> = ({frame, x = 540, y = 1300, scale = 1, rub = 1}) => {
  const shift = Math.sin(frame * 0.3) * 14 * rub;
  const ear = Math.sin(frame * 0.5) * 4;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <g transform={`translate(${x + shift} ${y}) scale(${scale})`}>
        {/* rim light tipis di punggung (bulan samar) */}
        <path d="M-150 -30 C-100 -62 -40 -66 20 -58 C80 -52 130 -40 150 -18" stroke="rgba(255,205,110,0.4)" strokeWidth="4" fill="none" />
        {/* badan rendah */}
        <ellipse cx="0" cy="0" rx="155" ry="58" fill="#04060a" />
        {/* punggung berbulu: duri-duri kecil */}
        <g fill="#04060a">
          <path d="M-110 -48 L-100 -72 L-88 -46 Z" />
          <path d="M-60 -56 L-50 -80 L-38 -54 Z" />
          <path d="M-10 -58 L0 -82 L12 -56 Z" />
          <path d="M40 -56 L50 -78 L62 -54 Z" />
          <path d="M90 -48 L100 -68 L110 -46 Z" />
        </g>
        {/* kepala + moncong ke kiri (menghadap dinding) */}
        <circle cx="-152" cy="-6" r="46" fill="#04060a" />
        <ellipse cx="-196" cy="4" rx="26" ry="18" fill="#04060a" />
        <circle cx="-214" cy="0" r="5" fill="rgba(255,214,130,0.5)" />
        {/* telinga runcing */}
        <path d={`M-168 -42 L-182 ${-72 + ear} L-146 -52 Z`} fill="#04060a" stroke="rgba(255,205,110,0.35)" strokeWidth="2" />
        <path d={`M-138 -48 L-140 ${-76 - ear} L-118 -52 Z`} fill="#04060a" stroke="rgba(255,205,110,0.35)" strokeWidth="2" />
        {/* 4 kaki pendek */}
        <g fill="#04060a">
          <rect x="-120" y="40" width="22" height="52" rx="6" />
          <rect x="-70" y="44" width="22" height="48" rx="6" />
          <rect x="50" y="44" width="22" height="48" rx="6" />
          <rect x="100" y="40" width="22" height="52" rx="6" />
        </g>
        {/* ekor melingkar */}
        <path d="M152 -10 C176 -18 182 2 164 8" stroke="#04060a" strokeWidth="9" fill="none" strokeLinecap="round" />
        {/* lumpur jatuh dari dinding */}
        <circle cx="-210" cy="70" r="5" fill="#4a3220" opacity="0.8" />
        <circle cx="-196" cy="84" r="4" fill="#4a3220" opacity="0.7" />
      </g>
    </svg>
  );
};

/* ---------------- OBOR (set prop — sumber cahaya samping, Shot 04) ----------------
   Tongkat + api + glow radial jingga. x,y = genggaman (pangkal api). */
export const Obor: React.FC<{frame: number; x: number; y: number; scale?: number}> = ({frame, x, y, scale = 1}) => {
  const flick = 0.9 + 0.1 * Math.sin(frame * 1.7) * Math.sin(frame * 0.53);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="ob-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,180,70,0.6)" />
          <stop offset="45%" stopColor="rgba(255,160,50,0.22)" />
          <stop offset="100%" stopColor="rgba(255,150,40,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={flick}>
        <circle cx="0" cy="-34" r="170" fill="url(#ob-glow)" />
        <path d="M-2 -6 L-14 130" stroke="#4a2c10" strokeWidth="12" strokeLinecap="round" />
        <path d="M-14 -32 L14 -32 L12 -6 L-12 -6 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <ellipse cx="0" cy={-48 * (0.85 + 0.15 * Math.sin(frame * 2.1))} rx="12" ry={22 * (0.85 + 0.15 * Math.sin(frame * 2.1))} fill="#ffb347" opacity="0.95" />
        <ellipse cx="0" cy={-46 * (0.85 + 0.15 * Math.sin(frame * 2.1))} rx="6" ry={11 * (0.85 + 0.15 * Math.sin(frame * 2.1))} fill="#fffbe8" opacity="0.95" />
      </g>
    </svg>
  );
};

/* ---------------- JEJAK LUMPUR DI DINDING (Shot 03-04) ----------------
   Jejak kaki babi + gesekan lumpur — WAJIB terbaca sebagai jejak kaki
   hewan + lumpur (R73). x,y = tengah area jejak. */
export const JejakLumpur: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 540, y = 800, scale = 1}) => {
  const drip = (frame % 90) / 90;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* gesekan lumpur vertikal di dinding — tepi bergelombang organik */}
        <path d="M-90 -180 C-70 -150 -100 -110 -80 -60 C-60 -10 -100 60 -80 140 L-40 140 C-60 60 -30 -10 -50 -70 C-70 -130 -40 -150 -50 -180 Z" fill="#4a3220" opacity="0.85" />
        <path d="M30 -160 C50 -120 20 -60 40 0 C60 60 30 100 40 150 L80 150 C60 80 90 0 70 -70 C50 -130 80 -140 70 -160 Z" fill="#3a2818" opacity="0.85" />
        <path d="M-90 -180 C-70 -90 -100 20 -80 140" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
        {/* jejak kaki babi (tapak BELAH DUA — dua tetesan runcing
            mengarah berlawanan, bukan dua oval sejajar) — 4 tapak menurun */}
        {[
          {dx: -60, dy: -120, r: -12},
          {dx: 10, dy: -40, r: 8},
          {dx: -50, dy: 40, r: -10},
          {dx: 20, dy: 120, r: 10},
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.dx} ${p.dy}) rotate(${p.r}) scale(1.4)`}>
            {/* dua belah tapak terpisah jelas (celah di tengah) + cipratan */}
            <path d="M-8 -17 C-18 -8 -18 10 -8 17 C-2 19 0 10 0 0 C0 -8 0 -15 -8 -17 Z" fill="#4a3220" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
            <path d="M8 -17 C18 -8 18 10 8 17 C2 19 0 10 0 0 C0 -8 0 -15 8 -17 Z" fill="#4a3220" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
            <circle cx="-17" cy="20" r="3" fill="#4a3220" />
            <circle cx="15" cy="-20" r="2.5" fill="#4a3220" />
            <circle cx="19" cy="14" r="2" fill="#4a3220" />
          </g>
        ))}
        {/* lumpur menetes */}
        <circle cx="-60" cy={150 + drip * 60} r={6 - drip * 2} fill="#4a3220" opacity={0.9 - drip * 0.5} />
      </g>
    </svg>
  );
};

/* ---------------- JOKO TIDUR (kamar sebelah, Shot 25) ----------------
   Figur kecil di bawah selimut — BUKAN rig Figure. Hanya kepala +
   selimut, wajah tidak jelas, napas naik-turun pelan. x,y = sudut kiri
   dipan (terlihat lewat pintu kamar yang terbuka sedikit). */
export const JokoTidur: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 60, y = 1360, scale = 1}) => {
  const breath = Math.sin(frame * 0.1) * 2.5;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* dipan */}
        <rect x="0" y="60" width="150" height="26" rx="6" fill="#2e2010" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        <path d="M8 86 L6 100 M142 86 L144 100" stroke="#241708" strokeWidth="7" strokeLinecap="round" />
        {/* selimut menutupi badan — napas naik-turun */}
        <g transform={`translate(0 ${breath})`}>
          <path d="M30 62 C40 30 80 22 110 34 C130 42 142 52 148 62 L30 62 Z" fill="#241a10" stroke="rgba(255,214,130,0.55)" strokeWidth="2.5" />
          <path d="M45 44 C65 36 95 36 120 46" stroke="rgba(255,214,130,0.4)" strokeWidth="2" fill="none" />
        </g>
        {/* kepala kecil (menghadap dinding, wajah tidak jelas) */}
        <circle cx="22" cy="48" r="15" fill="#04060a" />
        <path d="M10 40 C14 32 24 30 30 36" stroke="rgba(255,214,130,0.55)" strokeWidth="2" fill="none" />
        <circle cx="22" cy="48" r="15" fill="none" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
      </g>
    </svg>
  );
};
