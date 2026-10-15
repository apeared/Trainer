import { Config } from '@remotion/cli/config';
// Playwright's chrome-headless-shell (the regular Chrome binary dropped old headless mode).
Config.setBrowserExecutable(process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(2);
