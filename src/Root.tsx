import React from 'react';
import {Composition} from 'remotion';
import {KelasNazaSample} from './KelasNazaSample';

export const Root: React.FC = () => (
  <Composition
    id="KelasNazaSample"
    component={KelasNazaSample}
    durationInFrames={240}
    fps={30}
    width={720}
    height={1280}
    defaultProps={{
      eyebrow: 'JEBAKAN KELCI',
      problem: '1/2 + 1/3 = ?',
      wrongAnswer: 'Bukan 2/5!',
      answer: '5/6',
      explanation: 'Samakan penyebutnya dulu: 3/6 + 2/6 = 5/6.',
    }}
  />
);
