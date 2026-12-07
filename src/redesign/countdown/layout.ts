// Pure screen geometry for the countdown-world set piece (canvas px, all authored in design px through w.px / safe rect).
// One hero slab ~half the frame height on the left; one figure column in the hero zone; one ranking rail on the right.
import type {World} from '../tokens';
import type {CountdownCity} from './data';

/** Structurally identical to the kit's `Rect` (transitions/types) without depending on a root-barrel type name. */
export interface BoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
}

export type PeelKey = 'rent' | 'daycare' | 'tax';

export interface SliceRect extends BoxRect {
  key: PeelKey | 'left';
}

export interface RailRowBox {
  city: CountdownCity;
  /** Row centre y (canvas px). */
  cy: number;
  label: BoxRect;
  value: BoxRect;
  track: BoxRect;
  /** Destination of the carried remainder object: the filled green bar itself. */
  bar: Required<BoxRect>;
}

export interface StageLayout {
  brand: {x: number; y: number};
  title: {x: number; y: number};
  location: {x: number; y: number};
  slab: {
    x: number;
    top: number;
    bottom: number;
    width: number;
    height: number;
    radius: number;
    /** Floor contact point under the remainder. */
    floorY: number;
    /** Soft key-light pool behind + under the slab (also gives the core real light to refract). */
    pool: {cx: number; cy: number; rx: number; ry: number};
  };
  figure: {
    x: number;
    y: number;
    maxWidth: number;
    heroSize: number;
    lossSize: number;
    captionY: number;
    beatY: number;
  };
  deltaPill: {x: number; y: number; maxWidth: number; height: number};
  callout: {x: number; y: number; maxWidth: number};
  rail: {
    panel: Required<BoxRect>;
    header: {x: number; y: number};
    rows: RailRowBox[];
  };
}

export const stageLayout = (w: World, cities: readonly CountdownCity[]): StageLayout => {
  const safeRight = w.safe.left + w.safe.width;
  const safeBottom = w.safe.top + w.safe.height;
  const px = w.px;

  // Ranking rail: clears the top rail strip (design y 54..118) and stays inside title-safe right/bottom.
  const railW = px(468);
  const railX = safeRight - railW;
  const railY = Math.max(w.safe.top + px(78), px(132));
  const railH = Math.min(px(842), safeBottom - railY - px(24));
  const padX = px(22);
  const headerH = px(52);
  const rowPitch = (railH - headerH - px(20)) / cities.length;
  const trackW = railW - padX * 2;
  const barH = px(14);
  const textH = px(38);

  const valueW = px(108); // '$1,965' at 30 dpx tabular; leaves full width for '#6 Los Angeles' without ellipsis
  const rows: RailRowBox[] = cities.map((city, idx) => {
    const cy = railY + headerH + rowPitch * (idx + 0.5);
    const labelY = cy - px(23);
    const trackY = cy + px(13);
    return {
      city,
      cy,
      label: {x: railX + padX, y: labelY, width: trackW - valueW - px(8), height: textH},
      value: {x: railX + padX + trackW - valueW, y: labelY, width: valueW, height: textH},
      track: {x: railX + padX, y: trackY, width: trackW, height: barH, radius: barH / 2},
      bar: {x: railX + padX, y: trackY, width: Math.max(barH, trackW * city.railShare), height: barH, radius: barH / 2},
    };
  });

  // Hero monolith: ~half the frame height (520 design px), identical for every city.
  const slabH = px(520);
  const slabW = px(264);
  const slabX = w.safe.left + px(44);
  const slabBottom = Math.min(w.H * 0.8, safeBottom - px(104));

  const figX = slabX + slabW + px(72);
  const figMaxW = railX - px(48) - figX;
  const figY = slabBottom - slabH * 0.46;

  return {
    brand: {x: w.safe.left, y: w.safe.top + px(18)},
    title: {x: w.safe.left, y: w.safe.top + px(78)},
    location: {x: w.safe.left, y: w.safe.top + px(124)},
    slab: {
      x: slabX,
      top: slabBottom - slabH,
      bottom: slabBottom,
      width: slabW,
      height: slabH,
      radius: px(22),
      floorY: slabBottom,
      pool: {cx: slabX + slabW * 0.42, cy: slabBottom - slabH * 0.38, rx: slabW * 1.75, ry: slabH * 0.85},
    },
    figure: {
      x: figX,
      y: figY,
      maxWidth: figMaxW,
      heroSize: px(152),
      lossSize: px(80),
      captionY: figY + px(104),
      beatY: figY + px(168),
    },
    deltaPill: {x: figX, y: figY + px(162), maxWidth: figMaxW, height: px(52)},
    callout: {x: slabX, y: Math.min(safeBottom - px(46), slabBottom + px(50)), maxWidth: railX - px(40) - slabX},
    rail: {
      panel: {x: railX, y: railY, width: railW, height: railH, radius: px(24)},
      header: {x: railX + padX, y: railY + px(26)},
      rows,
    },
  };
};

export interface SlabShares {
  rent: number;
  daycare: number;
  tax: number;
  left: number;
}

/** Pure share blend for in-place city-to-city monolith morphs (never normalised away: inputs each sum to 1). */
export const mixShares = (a: SlabShares, b: SlabShares, k: number): SlabShares => {
  const u = Math.min(1, Math.max(0, k));
  return {
    rent: a.rent + (b.rent - a.rent) * u,
    daycare: a.daycare + (b.daycare - a.daycare) * u,
    tax: a.tax + (b.tax - a.tax) * u,
    left: a.left + (b.left - a.left) * u,
  };
};

/** Bottom-up monolith from explicit shares: green remainder sits on the floor; tax, daycare, rent stack above it. */
export const sliceRectsFromShares = (w: World, lay: StageLayout, shares: SlabShares): Record<PeelKey | 'left', SliceRect> => {
  const {x, top, width, height, radius} = lay.slab;
  const hr = height * shares.rent;
  const hd = height * shares.daycare;
  const ht = height * shares.tax;
  const hl = Math.max(w.px(10), height - hr - hd - ht);
  return {
    rent: {key: 'rent', x, y: top, width, height: hr, radius},
    daycare: {key: 'daycare', x, y: top + hr, width, height: hd, radius: w.px(8)},
    tax: {key: 'tax', x, y: top + hr + hd, width, height: ht, radius: w.px(8)},
    left: {
      key: 'left',
      x,
      y: top + hr + hd + ht,
      width,
      height: hl,
      radius: Math.min(radius, hl * 0.45),
    },
  };
};

/** Bottom-up monolith: green remainder sits on the floor; tax, daycare, rent stack above it so rent peels first, then daycare, then tax. */
export const sliceRects = (w: World, lay: StageLayout, city: CountdownCity): Record<PeelKey | 'left', SliceRect> =>
  sliceRectsFromShares(w, lay, city.share);

export const railRowFor = (lay: StageLayout, scene: string): RailRowBox => {
  const row = lay.rail.rows.find((r) => r.city.scene === scene);
  if (!row) throw new Error(`countdown-world layout: no rail row for ${scene}`);
  return row;
};
