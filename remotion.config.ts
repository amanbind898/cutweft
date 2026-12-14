import { Config } from "@remotion/cli/config";
import os from "node:os";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// Parallel Chrome tabs while rendering. Each tab needs ~0.5–0.8 GB (our glass blur + shadows are heavy), so RAM —
// not cores — is the limit: 8 GB → 3, 16 GB+ → 4. Override for one render: --concurrency=<n>.
const ramGb = os.totalmem() / 1024 ** 3;
Config.setConcurrency(Math.max(1, Math.min(4, os.cpus().length - 2, Math.floor((ramGb - 3) / 1.5))));

// GPU for Chrome's drawing (blur, shadows, gradients) — helps on a laptop with an NVIDIA card.
// Opt in per machine: set REMOTION_GL=angle in the shell (if a render shows black frames, unset it).
if (process.env.REMOTION_GL === "angle") Config.setChromiumOpenGlRenderer("angle");
