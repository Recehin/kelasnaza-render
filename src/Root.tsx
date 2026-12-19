import React from 'react';
import {Composition} from 'remotion';
import {KelasNazaSample, TOTAL_FRAMES} from './KelasNazaSample';

export const Root: React.FC = () => (
  <Composition
    id="KelasNazaSample"
    component={KelasNazaSample}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={720}
    height={1280}
    defaultProps={{withAudio: false}}
  />
);
