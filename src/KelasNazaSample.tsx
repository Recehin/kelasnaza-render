import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {POSES} from './poses';
import {FREDOKA, NUNITO} from './fonts';

// Proof standar Kelas Naza (bukan flagship bernomor baru, tidak untuk diposting):
// Kelas 5, 1/2 + 1/3 = ? Bukan 2/5!
// GitHub Actions merender visual senyap (withAudio=false) karena VO baru tidak
// dimasukkan ke repo publik; proof lokal dirender dengan withAudio=true.
export type KelasNazaSampleProps = {
  withAudio?: boolean;
  // Props lama workflow diterima agar run manual lama tidak gagal.
  eyebrow?: string;
  problem?: string;
  wrongAnswer?: string;
  answer?: string;
  explanation?: string;
};

const NAVY = '#16324F';
const CREAM = '#FFF7E6';
const CORAL = '#FF6B6B';
const TEAL = '#0E7C7B';
const YELLOW = '#FFC93C';
const PURPLE = '#7C5CBF';
const CRUST = '#E8A15C';
const PALE = '#FFE3B3';

const css = `
@font-face{font-family:Fredoka;src:url(${FREDOKA}) format('woff2');font-weight:300 700}
@font-face{font-family:Nunito;src:url(${NUNITO}) format('woff2');font-weight:200 1000}`;

// Durasi VO terukur (frame @30fps), Kak Naza voice 6, segmen per kalimat.
export const VO_FRAMES = [141, 86, 86, 96, 84, 89, 122, 81, 123, 138, 132];
const GAP = 5;
const COUNTDOWN = 90; // 3 detik penuh
export const STARTS: number[] = [];
{
  let t = 0;
  VO_FRAMES.forEach((d, i) => {
    STARTS.push(t);
    t += d + (i === 9 ? COUNTDOWN : GAP);
  });
}
export const TOTAL_FRAMES = STARTS[10] + VO_FRAMES[10] + 6;
const S = STARTS;

const SUBS = [
  'Teman Kelci, setengah tambah sepertiga. Bukan dua perlima!',
  'Kelci hampir menambah atas dan bawahnya.',
  'Padahal potongannya belum sama besar.',
  'Kita ubah dua-duanya jadi per enam.',
  'Setengah sama dengan tiga per enam.',
  'Sepertiga sama dengan dua per enam.',
  'Sekarang potongannya sama. Tiga tambah dua, lima.',
  'Jadi jawabannya lima per enam.',
  'Ingat: samakan penyebut dulu, baru tambah pembilang.',
  'Giliranmu, Teman Kelci: sepertiga tambah seperempat berapa?',
  'Sudah dapat? Sebutkan jawabanmu, lalu tulis di komentar, ya!',
];

const cl = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const mv = (f: number, a: number, b: number, x: number, y: number) =>
  interpolate(f, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Frac: React.FC<{n: number; d: number; size?: number; color?: string}> = ({
  n,
  d,
  size = 82,
  color = NAVY,
}) => (
  <span
    style={{
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      verticalAlign: 'middle',
      margin: '0 6px',
      lineHeight: 1,
      color,
    }}
  >
    <span style={{fontSize: size, padding: '0 10px'}}>{n}</span>
    <span
      style={{
        height: Math.max(5, size / 11),
        width: '100%',
        background: color,
        borderRadius: 6,
        margin: '4px 0',
      }}
    />
    <span style={{fontSize: size, padding: '0 10px'}}>{d}</span>
  </span>
);

const pt = (c: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [c + r * Math.cos(a), c + r * Math.sin(a)];
};
const sector = (c: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(c, r, a0);
  const [x1, y1] = pt(c, r, a1);
  return `M ${c} ${c} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};

const Cake: React.FC<{
  size: number;
  div: number;
  colors: (string | null)[];
  opacities?: number[];
  lineOp?: number[];
  labels?: (string | null)[];
  labelScale?: number[];
  dim?: number;
  explode?: number;
}> = ({size, div, colors, opacities, lineOp, labels, labelScale, dim = 0, explode = 0}) => {
  const c = size / 2;
  const r = size / 2 - 10;
  const step = 360 / div;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        overflow: 'visible',
        filter: dim ? `saturate(${1 - dim * 0.7}) opacity(${1 - dim * 0.35})` : 'none',
      }}
    >
      <circle cx={c} cy={c + 8} r={r} fill="#00000018" />
      <circle cx={c} cy={c} r={r} fill={CRUST} stroke={NAVY} strokeWidth={5} />
      <circle cx={c} cy={c} r={r - 16} fill={PALE} />
      {colors.map((col, i) => {
        if (!col) return null;
        const mid = i * step + step / 2;
        const [ex, ey] = pt(0, explode, mid);
        return (
          <g key={i} transform={`translate(${ex} ${ey})`} opacity={opacities?.[i] ?? 1}>
            <path
              d={sector(c, r - 16, i * step, (i + 1) * step)}
              fill={col}
              stroke="#FFF7E6"
              strokeWidth={3}
            />
            {[0, 1, 2].map((k) => {
              const [sx, sy] = pt(c, (r - 16) * (0.45 + k * 0.18), i * step + step * (0.3 + k * 0.2));
              return <circle key={k} cx={sx} cy={sy} r={6} fill="#FFFFFFAA" />;
            })}
          </g>
        );
      })}
      {Array.from({length: div}).map((_, i) => {
        const [x, y] = pt(c, r - 4, i * step);
        return (
          <line
            key={i}
            x1={c}
            y1={c}
            x2={x}
            y2={y}
            stroke={NAVY}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={lineOp?.[i] ?? 1}
          />
        );
      })}
      <circle cx={c} cy={c} r={13} fill="#FFF7E6" stroke={NAVY} strokeWidth={4} />
      {labels?.map((l, i) => {
        if (!l) return null;
        const [x, y] = pt(c, (r - 16) * 0.64, i * step + step / 2);
        const sc = labelScale?.[i] ?? 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={25} fill={YELLOW} stroke={NAVY} strokeWidth={4} />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="Fredoka"
              fontWeight={700}
              fontSize={32}
              fill={NAVY}
            >
              {l}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const Chrome: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: CREAM, fontFamily: 'Nunito', overflow: 'hidden'}}>
    <style>{css}</style>
    <div
      style={{
        position: 'absolute',
        left: -170,
        top: 1060,
        width: 520,
        height: 360,
        borderRadius: '50%',
        background: '#D6F2DC',
      }}
    />
    <div
      style={{
        position: 'absolute',
        right: -200,
        top: -140,
        width: 420,
        height: 320,
        borderRadius: '50%',
        background: '#DDF1FA',
      }}
    />
    <div style={{position: 'absolute', inset: 0, border: `20px solid ${TEAL}`, boxSizing: 'border-box'}} />
    <div
      style={{
        position: 'absolute',
        left: 38,
        top: 34,
        padding: '8px 30px',
        borderRadius: 40,
        background: TEAL,
        border: `3px solid ${NAVY}`,
        fontFamily: 'Fredoka',
        fontWeight: 700,
        fontSize: 42,
        color: '#fff',
      }}
    >
      KELAS 5
    </div>
    <div
      style={{
        position: 'absolute',
        right: 38,
        top: 36,
        padding: '10px 22px',
        borderRadius: 40,
        background: YELLOW,
        border: `4px solid ${NAVY}`,
        fontFamily: 'Fredoka',
        fontWeight: 700,
        fontSize: 27,
        color: NAVY,
      }}
    >
      Jebakan Kelci
    </div>
    <div
      style={{
        position: 'absolute',
        left: 44,
        bottom: 38,
        fontFamily: 'Fredoka',
        fontWeight: 700,
        fontSize: 30,
        color: TEAL,
      }}
    >
      KELAS NAZA
    </div>
    {children}
  </AbsoluteFill>
);

const Eq: React.FC<{children: React.ReactNode; top?: number; scale?: number}> = ({
  children,
  top = 104,
  scale = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      fontFamily: 'Fredoka',
      fontWeight: 700,
      fontSize: 86,
      color: NAVY,
      transform: `scale(${scale})`,
    }}
  >
    {children}
  </div>
);

const Chip: React.FC<{
  x: number;
  y: number;
  bg: string;
  color?: string;
  scale: number;
  children: React.ReactNode;
  size?: number;
}> = ({x, y, bg, color = '#fff', scale, children, size = 40}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translateX(-50%) scale(${scale})`,
      background: bg,
      color,
      fontFamily: 'Fredoka',
      fontWeight: 700,
      fontSize: size,
      padding: '8px 20px',
      borderRadius: 44,
      border: `4px solid ${NAVY}`,
      whiteSpace: 'nowrap',
      zIndex: 5,
    }}
  >
    {children}
  </div>
);

const Crossed: React.FC<{n: number; d: number; size?: number; progress: number}> = ({
  n,
  d,
  size = 56,
  progress,
}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <Frac n={n} d={d} size={size} color="#C0392B" />
    <svg
      width={size * 1.7}
      height={size * 2.5}
      style={{position: 'absolute', left: -size * 0.25, top: -size * 0.1, overflow: 'visible'}}
    >
      <line
        x1={0}
        y1={size * 2.2}
        x2={size * 1.5 * progress}
        y2={size * 2.2 - size * 2.1 * progress}
        stroke="#E03131"
        strokeWidth={11}
        strokeLinecap="round"
      />
    </svg>
  </span>
);

const Character: React.FC<{
  pose: string;
  x: number;
  y: number;
  height: number;
  since: number;
  hop?: boolean;
}> = ({pose, x, y, height, since, hop = false}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = 0.82 + 0.18 * spring({frame: f - since, fps, config: {damping: 9, stiffness: 170, mass: 0.7}});
  const bob = hop ? -Math.abs(Math.sin((f - since) / 6)) * 14 : Math.sin(f / 10 + x) * 4;
  return (
    <Img
      src={POSES[pose]}
      style={{
        position: 'absolute',
        left: x,
        top: y + bob,
        height,
        transform: `scale(${pop})`,
        transformOrigin: '50% 100%',
        zIndex: 4,
      }}
    />
  );
};

export const KelasNazaSample: React.FC<KelasNazaSampleProps> = ({withAudio = false}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = (start: number, damping = 10) =>
    spring({frame: f - start, fps, config: {damping, stiffness: 170, mass: 0.7}});
  const seg = Math.max(
    0,
    S.findIndex((s, i) => f >= s && (i === 10 || f < S[i + 1])),
  );
  const inCountdown = f >= S[9] + VO_FRAMES[9] && f < S[10];

  const six = f >= S[3];
  const newLine = (idx: number, base: number) => cl(f, S[3] + base + idx * 10, S[3] + base + idx * 10 + 12);
  const lineL = six ? [1, newLine(0, 6), newLine(1, 6), 1, newLine(2, 6), newLine(3, 6)] : undefined;
  const lineR = six ? [1, newLine(0, 34), 1, newLine(1, 34), 1, newLine(2, 34)] : undefined;
  const countOp = (start: number, i: number) => 0.25 + 0.75 * cl(f, start + i * 22, start + i * 22 + 10);
  const leftActive = f >= S[4] && f < S[5];
  const rightActive = f >= S[5] && f < S[6];
  const colorsL = six ? [CORAL, CORAL, CORAL, null, null, null] : [CORAL, null];
  const colorsR = six ? [TEAL, TEAL, null, null, null, null] : [TEAL, null, null];
  const opL = six
    ? [0, 1, 2].map((i) => (f >= S[4] ? countOp(S[4] + 14, i) : 1)).concat([1, 1, 1])
    : undefined;
  const opR = six
    ? [0, 1].map((i) => (f >= S[5] ? countOp(S[5] + 14, i) : 1)).concat([1, 1, 1, 1])
    : undefined;
  const labelsL = f >= S[4] && f < S[6] ? ['1', '2', '3', null, null, null] : undefined;
  const labelsR = f >= S[5] && f < S[6] ? ['1', '2', null, null, null, null] : undefined;
  const lsL = [0, 1, 2].map((i) => sp(S[4] + 14 + i * 22, 8)).concat([1, 1, 1]);
  const lsR = [0, 1].map((i) => sp(S[5] + 14 + i * 22, 8)).concat([1, 1, 1, 1]);
  const explode = f >= S[2] && f < S[3] ? 16 * cl(f, S[2] + 8, S[2] + 28) * (1 - cl(f, S[3] - 12, S[3])) : 0;
  const cakesVisible = f < S[6] + 68;
  const cakeY = 356;
  const leftX = mv(f, S[6] + 38, S[6] + 66, 30, 195);
  const rightX = mv(f, S[6] + 38, S[6] + 66, 378, 215);
  const cakeOp = 1 - cl(f, S[6] + 56, S[6] + 68);
  const pulse = (a: number, b: number) => (f >= a && f < b ? 1 + 0.035 * Math.sin((f - a) / 5) : 1);

  const mergedVisible = f >= S[6] + 44 && f < S[9];
  const sliceAt = [0, 1, 2, 3, 4].map((i) => S[6] + 66 + i * 12);
  const mergedColors = [CORAL, CORAL, CORAL, TEAL, TEAL, null];
  const mergedOp = sliceAt.map((a) => cl(f, a, a + 8)).concat([1]);
  const mergedLabels = f < S[8] ? ['1', '2', '3', '4', '5', null] : undefined;
  const mergedLs = sliceAt.map((a) => sp(a, 8)).concat([1]);
  const mSize = mv(f, S[8], S[8] + 22, 420, 238);
  const mX = mv(f, S[8], S[8] + 22, 150, 241);
  const mY = mv(f, S[8], S[8] + 22, 312, 272);

  const eq = (() => {
    if (f < S[4])
      return (
        <>
          <Frac n={1} d={2} />
          <span>+</span>
          <Frac n={1} d={3} />
          <span>=</span>
          <span style={{color: CORAL}}>?</span>
        </>
      );
    if (f < S[5])
      return (
        <>
          <Frac n={1} d={2} />
          <span>=</span>
          {f >= S[4] + 52 ? (
            <span style={{display: 'inline-block', transform: `scale(${sp(S[4] + 52, 8)})`}}>
              <Frac n={3} d={6} color={CORAL} />
            </span>
          ) : (
            <span style={{color: CORAL}}>?</span>
          )}
        </>
      );
    if (f < S[6])
      return (
        <>
          <Frac n={1} d={3} />
          <span>=</span>
          {f >= S[5] + 44 ? (
            <span style={{display: 'inline-block', transform: `scale(${sp(S[5] + 44, 8)})`}}>
              <Frac n={2} d={6} color={TEAL} />
            </span>
          ) : (
            <span style={{color: TEAL}}>?</span>
          )}
        </>
      );
    if (f < S[7])
      return (
        <>
          <Frac n={3} d={6} color={CORAL} />
          <span>+</span>
          <Frac n={2} d={6} color={TEAL} />
          <span>=</span>
          <span style={{color: PURPLE}}>?</span>
        </>
      );
    if (f < S[8])
      return (
        <>
          <Frac n={3} d={6} size={64} color={CORAL} />
          <span>+</span>
          <Frac n={2} d={6} size={64} color={TEAL} />
          <span>=</span>
          <span style={{display: 'inline-block', transform: `scale(${sp(S[7] + 16, 7)})`}}>
            <Frac n={5} d={6} size={84} color={PURPLE} />
          </span>
        </>
      );
    if (f < S[9]) return <span style={{fontSize: 70}}>Simpan kartunya!</span>;
    return (
      <>
        <Frac n={1} d={3} />
        <span>+</span>
        <Frac n={1} d={4} />
        <span>=</span>
        <span style={{color: CORAL, display: 'inline-block', transform: `scale(${1 + 0.08 * Math.sin(f / 6)})`}}>
          ?
        </span>
      </>
    );
  })();

  const cd = inCountdown ? 3 - Math.floor((f - (S[9] + VO_FRAMES[9])) / 30) : 0;
  const cdFrac = inCountdown ? ((f - (S[9] + VO_FRAMES[9])) % 30) / 30 : 0;

  // Pose per fase: Kelci aktor jebakan, Kak Naza menjelaskan.
  const kelciPose =
    f < S[1] ? 'kelci-kaget' : f < S[3] ? 'kelci-mikir' : f < S[7] ? 'kelci-menunjuk' : f < S[9] ? 'kelci-senang' : 'kelci-cta';
  const kelciSince = f < S[1] ? 0 : f < S[3] ? S[1] : f < S[7] ? S[3] : f < S[9] ? S[7] : S[9];
  const kakPose = f < S[2] ? 'kak-naza-bereaksi' : f < S[7] ? 'kak-naza-menunjuk' : 'kak-naza-senang';
  const kakSince = f < S[2] ? 0 : f < S[7] ? S[2] : S[7];

  const sfxPops = [
    S[3] + 6,
    S[3] + 34,
    S[4] + 14,
    S[4] + 36,
    S[4] + 58,
    S[5] + 14,
    S[5] + 36,
    ...sliceAt,
    S[8] + 26,
    S[8] + 52,
    S[8] + 78,
  ];

  return (
    <Chrome>
      <Eq scale={0.92 + 0.08 * sp(S[Math.max(0, seg)])}>{eq}</Eq>

      {/* Frame 0: jawaban jebakan sudah terlihat dicoret, jawaban benar belum bocor. */}
      {f < S[1] && (
        <div
          style={{
            position: 'absolute',
            top: 262,
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            fontFamily: 'Fredoka',
            fontWeight: 700,
            fontSize: 58,
            color: '#C0392B',
          }}
        >
          <span>Bukan</span>
          <Crossed n={2} d={5} size={44} progress={0.85 + 0.15 * cl(f, 0, 24)} />
          <span>!</span>
        </div>
      )}

      {cakesVisible && (
        <>
          <div
            style={{
              position: 'absolute',
              left: leftX,
              top: cakeY,
              opacity: cakeOp,
              transform: `scale(${pulse(S[2], S[3]) * pulse(S[4], S[5])})`,
            }}
          >
            <Cake
              size={314}
              div={six ? 6 : 2}
              colors={colorsL}
              opacities={opL}
              lineOp={lineL}
              labels={labelsL}
              labelScale={lsL}
              dim={rightActive ? 0.7 : 0}
              explode={explode}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              left: rightX,
              top: cakeY,
              opacity: cakeOp,
              transform: `scale(${pulse(S[2] + 10, S[3]) * pulse(S[5], S[6])})`,
            }}
          >
            <Cake
              size={314}
              div={six ? 6 : 3}
              colors={colorsR}
              opacities={opR}
              lineOp={lineR}
              labels={labelsR}
              labelScale={lsR}
              dim={leftActive ? 0.7 : 0}
              explode={explode}
            />
          </div>
          {f < S[6] + 38 && (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: 188,
                  top: 672,
                  transform: 'translateX(-50%)',
                  fontFamily: 'Fredoka',
                  fontWeight: 700,
                }}
              >
                {f >= S[4] + 52 ? <Frac n={3} d={6} size={40} color={CORAL} /> : <Frac n={1} d={2} size={40} color={CORAL} />}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 534,
                  top: 672,
                  transform: 'translateX(-50%)',
                  fontFamily: 'Fredoka',
                  fontWeight: 700,
                }}
              >
                {f >= S[5] + 44 ? <Frac n={2} d={6} size={40} color={TEAL} /> : <Frac n={1} d={3} size={40} color={TEAL} />}
              </div>
            </>
          )}
        </>
      )}

      {f >= S[1] && f < S[2] && (
        <>
          {f >= S[1] + 10 && (
            <Chip x={230} y={796} bg={CORAL} scale={sp(S[1] + 10, 8)}>
              atas: 1 + 1
            </Chip>
          )}
          {f >= S[1] + 42 && (
            <Chip x={500} y={796} bg={PURPLE} scale={sp(S[1] + 42, 8)}>
              bawah: 2 + 3
            </Chip>
          )}
        </>
      )}
      {f >= S[2] && f < S[3] && (
        <>
          {f >= S[2] + 20 && (
            <Chip x={220} y={796} bg={CORAL} scale={sp(S[2] + 20, 8)}>
              potongan besar
            </Chip>
          )}
          {f >= S[2] + 48 && (
            <Chip x={510} y={796} bg={TEAL} scale={sp(S[2] + 48, 8)}>
              lebih kecil
            </Chip>
          )}
        </>
      )}
      {f >= S[3] + 58 && f < S[4] && (
        <Chip x={360} y={796} bg={NAVY} scale={sp(S[3] + 58, 8)} size={36}>
          sekarang sama-sama per 6
        </Chip>
      )}
      {f >= S[6] + 12 && f < S[6] + 66 && (
        <Chip x={360} y={796} bg={TEAL} scale={sp(S[6] + 12, 8)} size={36}>
          potongannya sama besar ✓
        </Chip>
      )}

      {mergedVisible && (
        <div
          style={{
            position: 'absolute',
            left: mX,
            top: mY,
            transform: `scale(${f < S[8] ? 0.9 + 0.1 * sp(S[6] + 44) : 1})`,
          }}
        >
          <Cake size={mSize} div={6} colors={mergedColors} opacities={mergedOp} labels={mergedLabels} labelScale={mergedLs} />
        </div>
      )}

      {f >= S[7] + 16 && f < S[8] &&
        Array.from({length: 40}).map((_, i) => {
          const t = (f - (S[7] + 16)) / fps;
          const x = 360 + (random(`x${i}`) - 0.5) * 880 * t;
          const y = 340 - (random(`v${i}`) * 400 + 170) * t + 600 * t * t;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 16,
                height: 10,
                background: [CORAL, TEAL, YELLOW, PURPLE][i % 4],
                borderRadius: 3,
                transform: `rotate(${f * 9 + i * 40}deg)`,
                opacity: 1 - cl(f, S[8] - 18, S[8]),
              }}
            />
          );
        })}
      {f >= S[7] + 30 && f < S[8] && (
        <Chip x={360} y={796} bg={PURPLE} scale={sp(S[7] + 30, 8)} size={46}>
          5 dari 6 potongan
        </Chip>
      )}

      {f >= S[8] + 16 && f < S[9] && (
        <div
          style={{
            position: 'absolute',
            left: 84,
            top: 536,
            width: 552,
            background: '#fff',
            border: `5px solid ${NAVY}`,
            borderRadius: 36,
            padding: '26px 34px',
            boxSizing: 'border-box',
            boxShadow: '0 12px 0 #16324F22',
            zIndex: 3,
          }}
        >
          {(
            [
              [S[8] + 26, '1', 'Samakan penyebut', TEAL],
              [S[8] + 52, '2', 'Tambah pembilang', CORAL],
            ] as [number, string, string, string][]
          ).map(
            ([a, n, t, c]) =>
              f >= a && (
                <div
                  key={n}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    marginBottom: 18,
                    transform: `scale(${sp(a, 10)})`,
                    transformOrigin: '0 50%',
                  }}
                >
                  <span
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      background: c,
                      color: '#fff',
                      fontFamily: 'Fredoka',
                      fontWeight: 700,
                      fontSize: 34,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `3px solid ${NAVY}`,
                      flexShrink: 0,
                    }}
                  >
                    {n}
                  </span>
                  <span style={{fontWeight: 900, fontSize: 39, color: NAVY, whiteSpace: 'nowrap'}}>{t}</span>
                </div>
              ),
          )}
          {f >= S[8] + 78 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                transform: `scale(${sp(S[8] + 78, 10)})`,
                transformOrigin: '0 50%',
              }}
            >
              <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 48, color: NAVY}}>
                3/6 + 2/6 = <span style={{color: PURPLE}}>5/6</span>
              </span>
              <span style={{fontFamily: 'Fredoka', fontWeight: 700}}>
                <Crossed n={2} d={5} size={30} progress={1} />
              </span>
            </div>
          )}
        </div>
      )}

      {f >= S[9] && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 30,
              top: 356,
              transform: `scale(${sp(S[9] + 2, 9) * pulse(S[9] + VO_FRAMES[9], S[10])})`,
            }}
          >
            <Cake size={314} div={3} colors={[TEAL, null, null]} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 378,
              top: 356,
              transform: `scale(${sp(S[9] + 16, 9) * pulse(S[9] + VO_FRAMES[9] + 6, S[10])})`,
            }}
          >
            <Cake size={314} div={4} colors={[PURPLE, null, null, null]} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 188,
              top: 672,
              transform: 'translateX(-50%)',
              fontFamily: 'Fredoka',
              fontWeight: 700,
            }}
          >
            <Frac n={1} d={3} size={40} color={TEAL} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 534,
              top: 672,
              transform: 'translateX(-50%)',
              fontFamily: 'Fredoka',
              fontWeight: 700,
            }}
          >
            <Frac n={1} d={4} size={40} color={PURPLE} />
          </div>
          {inCountdown && (
            <div
              style={{
                position: 'absolute',
                left: 360,
                top: 756,
                transform: `translateX(-50%) scale(${0.8 + 0.2 * sp(S[9] + VO_FRAMES[9] + (3 - cd) * 30, 7)})`,
                width: 128,
                height: 128,
                zIndex: 6,
              }}
            >
              <svg width={128} height={128}>
                <circle cx={64} cy={64} r={60} fill={YELLOW} stroke={NAVY} strokeWidth={5} />
                <circle
                  cx={64}
                  cy={64}
                  r={52}
                  fill="none"
                  stroke={CORAL}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * cdFrac}
                  transform="rotate(-90 64 64)"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Fredoka',
                  fontWeight: 700,
                  fontSize: 70,
                  color: NAVY,
                }}
              >
                {cd}
              </div>
            </div>
          )}
          {f >= S[10] + 8 && (
            <Chip x={360} y={796} bg={NAVY} scale={sp(S[10] + 8, 8)} size={42}>
              tulis di komentar!
            </Chip>
          )}
        </>
      )}

      {/* Karakter di sisi bawah panggung, tidak menutupi matematika. */}
      <Character pose={kelciPose} x={22} y={700} height={188} since={kelciSince} hop={f >= S[7] && f < S[9]} />
      <Character pose={kakPose} x={556} y={664} height={224} since={kakSince} />

      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: 900,
          minHeight: 108,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          zIndex: 6,
        }}
      >
        <span
          style={{
            background: '#16324FE8',
            color: '#fff',
            fontWeight: 900,
            fontSize: SUBS[Math.max(0, seg)].length > 46 ? 32 : 38,
            lineHeight: 1.18,
            padding: '14px 28px',
            borderRadius: 28,
          }}
        >
          {inCountdown ? 'Pikirkan dulu…' : SUBS[Math.max(0, seg)]}
        </span>
      </div>

      {withAudio && (
        <>
          {S.map((s, i) => (
            <Sequence key={i} from={s}>
              <Audio src={staticFile(`local-audio/vo${String(i + 1).padStart(2, '0')}.mp3`)} />
            </Sequence>
          ))}
          {sfxPops.map((s, i) => (
            <Sequence key={`p${i}`} from={Math.round(s)}>
              <Audio src={staticFile('local-audio/pop.wav')} volume={0.4} />
            </Sequence>
          ))}
          <Sequence from={30}>
            <Audio src={staticFile('local-audio/buzz.wav')} volume={0.55} />
          </Sequence>
          <Sequence from={S[7] + 16}>
            <Audio src={staticFile('local-audio/ding.wav')} volume={0.7} />
          </Sequence>
          {[0, 1, 2].map((i) => (
            <Sequence key={`t${i}`} from={S[9] + VO_FRAMES[9] + i * 30}>
              <Audio src={staticFile('local-audio/tick.wav')} volume={0.8} />
            </Sequence>
          ))}
        </>
      )}
    </Chrome>
  );
};
