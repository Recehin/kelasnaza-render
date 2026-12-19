import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type KelasNazaSampleProps = {
  eyebrow: string;
  problem: string;
  wrongAnswer: string;
  answer: string;
  explanation: string;
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const KelasNazaSample: React.FC<KelasNazaSampleProps> = ({
  eyebrow,
  problem,
  wrongAnswer,
  answer,
  explanation,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardScale = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 130, mass: 0.8},
  });
  const wrongOpacity = interpolate(frame, [35, 55], [0, 1], clamp);
  const wrongY = interpolate(frame, [35, 55], [36, 0], clamp);
  const answerOpacity = interpolate(frame, [120, 145], [0, 1], clamp);
  const answerScale = spring({
    frame: frame - 120,
    fps,
    config: {damping: 13, stiffness: 150, mass: 0.75},
  });
  const explanationOpacity = interpolate(frame, [155, 180], [0, 1], clamp);
  const progress = interpolate(frame, [0, 239], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(160deg, #fff8e7 0%, #e8f7ff 58%, #d9f3ec 100%)',
        color: '#17324f',
        fontFamily:
          'Arial Rounded MT Bold, Nunito, Arial, Helvetica, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 430,
          height: 430,
          borderRadius: '50%',
          background: 'rgba(255, 190, 92, 0.28)',
          right: -170,
          top: -130,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'rgba(45, 190, 178, 0.20)',
          left: -160,
          bottom: 90,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: 2,
        }}
      >
        <div
          style={{
            background: '#0f766e',
            color: 'white',
            borderRadius: 999,
            padding: '14px 24px',
          }}
        >
          {eyebrow}
        </div>
        <div style={{color: '#0f766e'}}>Kelas Naza</div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 245,
          left: 54,
          right: 54,
          background: 'rgba(255,255,255,0.94)',
          border: '6px solid #17324f',
          borderRadius: 44,
          boxShadow: '0 24px 0 rgba(23,50,79,0.12)',
          padding: '58px 34px 52px',
          textAlign: 'center',
          transform: `scale(${0.92 + cardScale * 0.08})`,
        }}
      >
        <div style={{fontSize: 34, fontWeight: 800, color: '#64748b'}}>
          Teman Kelci, hati-hati ya!
        </div>
        <div
          style={{
            marginTop: 34,
            fontSize: 92,
            lineHeight: 1.05,
            fontWeight: 900,
            letterSpacing: -2,
          }}
        >
          {problem}
        </div>
        <div
          style={{
            marginTop: 38,
            fontSize: 58,
            fontWeight: 900,
            color: '#e11d48',
            opacity: wrongOpacity,
            transform: `translateY(${wrongY}px) rotate(-2deg)`,
          }}
        >
          {wrongAnswer}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 760,
          textAlign: 'center',
          opacity: answerOpacity,
          transform: `scale(${0.82 + answerScale * 0.18})`,
        }}
      >
        <div style={{fontSize: 34, fontWeight: 900, color: '#0f766e'}}>
          Jawaban yang benar
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 132,
            lineHeight: 1,
            fontWeight: 900,
            color: '#17324f',
          }}
        >
          {answer}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          bottom: 118,
          background: '#17324f',
          color: 'white',
          borderRadius: 30,
          padding: '28px 34px',
          textAlign: 'center',
          fontSize: 36,
          lineHeight: 1.28,
          fontWeight: 800,
          opacity: explanationOpacity,
        }}
      >
        {explanation}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 16,
          background: 'rgba(23,50,79,0.14)',
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            background: '#f97316',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
