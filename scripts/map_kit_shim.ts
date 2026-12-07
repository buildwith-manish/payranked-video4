// Leaf-only re-exports of ios-motion-kit for headless esbuild scripts (kit gap M7).
// The kit barrel `kit/src/kit/index.ts` transitively imports PascalCase `.tsx` files via lowercase specifiers
// (`./thumbLab`, `./segmentBar`, `./callout`, `./appScreen`, `./revealStack`, `./dotGrid`), which fails esbuild's
// case-sensitive resolver on Linux CI. Webpack/tsc tolerate it; esbuild scripts alias `ios-motion-kit` here instead.
// Nothing under `kit/` is modified.
export {OUTLINE_H, OUTLINE_W, fitUsOutline} from '../kit/src/kit/map/projection';
export {fitScale, planePoint, smoothZoomPath} from '../kit/src/kit/map/mapCamera';
export {cameraMotionDelta} from '../kit/src/kit/camera/sample';
export {resolveEase, sampleCamera} from '../kit/src/kit/camera/keyframes';
export type {CameraKeyframe, CameraState} from '../kit/src/kit/camera/types';
export {flightOrientationAt, flightOrientationPlan} from '../kit/src/kit/map/flightOrientation';
export type {FlightOrientationSegment} from '../kit/src/kit/map/flightOrientation';
export type {Canvas} from '../kit/src/kit/tokens/types';
export {BAKED_CITIES} from '../kit/src/kit/scenes/regionData';
export type {BakedCityId} from '../kit/src/kit/scenes/regionData';
export {pinDropAt} from '../kit/src/kit/map/mapPinMotion';
