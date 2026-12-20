import { BRAND_ICONS } from "@/content/icon-paths";

type Props = {
  id: string;
  className?: string;
  /** When true the icon is exposed to assistive tech with its brand name. */
  labelled?: boolean;
};

/** Renders an official brand glyph (Simple Icons path, 24×24 grid) with currentColor. */
export default function BrandIcon({ id, className, labelled = false }: Props) {
  const icon = BRAND_ICONS[id];
  if (!icon) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? icon.title : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
    >
      <path d={icon.path} fill="currentColor" />
    </svg>
  );
}
