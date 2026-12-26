import {
  ICON_STROKE_WIDTH,
  iconPath,
} from '@plone-collective/techevent/helpers/iconPaths';

export interface TechEventIconProps {
  /** The key of the icon, such as `clock`. */
  name: string;
  /** The width and the height, in pixels. */
  size?: number;
  /** What the icon says, when no text beside it does. */
  title?: string;
}

/**
 * An icon of the add-on, in the color of the text. The Volto add-on draws the
 * same ones, from `@plone-collective/techevent/helpers/iconPaths`.
 */
export function TechEventIcon({ name, size = 24, title }: TechEventIconProps) {
  return (
    <svg
      className="techeventIcon"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={ICON_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...(title ? { role: 'img' } : { 'aria-hidden': true })}
    >
      {title && <title>{title}</title>}
      <path d={iconPath(name)} />
    </svg>
  );
}

export default TechEventIcon;
