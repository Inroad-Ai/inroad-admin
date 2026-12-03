import {
  MONOGRAM_FACE,
  MONOGRAM_SIZES,
  monogramFill,
  TILE_RADIUS,
  type MonogramSize,
} from "./monogram";

/** A company's initial on its own monogram colour. Decorative: the domain is
 * always beside it. Logos are third-party images, which the CSP blocks. */
export function Tile({ name, size = "sm" }: { name: string; size?: MonogramSize }) {
  return (
    <span
      aria-hidden
      className={`${MONOGRAM_FACE} ${TILE_RADIUS[size]} ${monogramFill(name)} ${MONOGRAM_SIZES[size]}`}
    >
      <span className="relative">{name.charAt(0).toUpperCase() || "?"}</span>
    </span>
  );
}
