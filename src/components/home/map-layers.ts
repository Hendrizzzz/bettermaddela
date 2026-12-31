// The pictures on the home map, coarse to fine. Each one is credited in the .attribution.txt
// file beside it. Bounds are [west, south, east, north] in degrees; `px` is the full width of
// the picture in pixels, which sets how far the map may zoom over it before it blurs.
export interface MapTile {
  file: string;
  b: [number, number, number, number];
}
export interface MapLayer {
  id: string;
  b: [number, number, number, number];
  px: number;
  /** Share of each edge that fades out, so a sharper picture blends into the one below it. */
  feather: number;
  /** Shown only over land, so the sea keeps the colour of the picture below. */
  land?: boolean;
  /** Loaded with the page; every other picture waits until the view needs it. */
  eager?: boolean;
  tiles: MapTile[];
}

const DIR = "/assets/images/map/";

export const MAP_LAYERS: MapLayer[] = [
  { id: "philippines", b: [116, 4.3, 127.2, 21.3], px: 1680, feather: 0.06, eager: true, tiles: [{ file: `${DIR}philippines.webp`, b: [116, 4.3, 127.2, 21.3] }] },
  {
    id: "luzon", b: [119.8, 14.8, 123, 18.7], px: 2000, feather: 0.02, land: true,
    tiles: [
      { file: `${DIR}luzon-a.webp`, b: [119.8, 16.746801, 123, 18.7] },
      { file: `${DIR}luzon-b.webp`, b: [119.8, 14.8, 123, 16.753199] },
    ],
  },
  { id: "region", b: [120.7, 15.71, 122.12, 16.82], px: 1500, feather: 0.05, land: true, tiles: [{ file: "/assets/images/satellite/region.webp", b: [120.7, 15.71, 122.12, 16.82] }] },
  {
    id: "maddela", b: [121.49, 16.215, 122.07, 16.53], px: 3222, feather: 0.03,
    tiles: [
      { file: `${DIR}maddela-a.webp`, b: [121.49, 16.215, 121.78036, 16.53] },
      { file: `${DIR}maddela-b.webp`, b: [121.77964, 16.215, 122.07, 16.53] },
    ],
  },
  {
    id: "town", b: [121.615, 16.232, 121.835, 16.458], px: 2444, feather: 0.05,
    tiles: [
      { file: `${DIR}town-a.webp`, b: [121.615, 16.344865, 121.835, 16.458] },
      { file: `${DIR}town-b.webp`, b: [121.615, 16.232, 121.835, 16.345225] },
    ],
  },
];
