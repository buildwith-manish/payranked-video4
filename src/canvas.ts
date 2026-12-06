// The one canvas. The kit's format presets have no 4K/60 entry (`long` is 1920x1080 at 30 fps) and the kit pin is fixed, so the
// film states its own canvas here and every consumer reads it: the composition, the scene timeline, the voice plan, the theme,
// the guardrail script, the mix script and the preview/clip workflows. Nothing may hard-code fps, width or height.
export const CANVAS = {fps: 60, width: 3840, height: 2160} as const;

/** Seconds to whole frames on the film's own clock. */
export const toFrames = (seconds: number): number => Math.round(seconds * CANVAS.fps);
