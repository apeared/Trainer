import { Composition } from 'remotion';
import { Reel, ReelGuide, DURATION } from './Reel';
import { FPS, W, H } from './theme';

export const Root = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="ReelGuide" component={ReelGuide} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  </>
);
