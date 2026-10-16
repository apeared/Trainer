import { Composition, Still } from 'remotion';
import { Reel, ReelGuide, DURATION } from './Reel';
import { Cover, CoverGrid } from './Cover';
import { FPS, W, H } from './theme';

export const Root = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="ReelGuide" component={ReelGuide} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Still id="Cover" component={Cover} width={W} height={H} />
    <Still id="CoverGrid" component={CoverGrid} width={W} height={H} />
  </>
);
