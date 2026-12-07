// Shared map-zone layout constants (4K canvas px). No React imports — safe for geometry modules.
/** Left edge of the map-side focal zone (right of the persistent ladder, which occupies x 192..1032). */
export const MAP_ZONE_LEFT = 1060; // 530 design px
/** Left inset for map callout boxes so they never touch the ladder's active plate (which reaches x ~1026). */
export const CALLOUT_ZONE_LEFT = 1100; // 550 design px
