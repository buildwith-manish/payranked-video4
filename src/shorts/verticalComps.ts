// Which shorts render NATIVELY at 1080x1920 (ShortFilmVertical, layout="vertical") instead of the stacked band (ShortFilm). A short can move
// here once every one of its scenes has a vertical layout. Composition ids do not change.
import type {ShortSpec} from './config';

const NATIVE_VERTICAL: readonly string[] = ['left-316', 'nine-of-ten', 'map-countdown'];
export const isNativeVertical = (spec: ShortSpec): boolean => NATIVE_VERTICAL.includes(spec.id);
