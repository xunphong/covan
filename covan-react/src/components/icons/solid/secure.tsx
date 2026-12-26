// Solid · secure · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.75 12 L10.12 13.37 Q11 14.25 11.86 13.34 L15.25 9.75\" fill=\"none\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10.9 3.2 C8.9 4.35 6.9 5 4.75 5.25 c-.6 .07 -1 .55 -1 1.15 V11.75 c0 4.4 3.05 7.85 7.6 9.55 .42 .16 .88 .16 1.3 0 4.55 -1.7 7.6 -5.15 7.6 -9.55 V6.4 c0 -.6 -.4 -1.08 -1 -1.15 C17.1 5 15.1 4.35 13.1 3.2 c-.68 -.4 -1.52 -.4 -2.2 0 Z\" stroke=\"none\"></path><path d=\"M10.9 3.2 C8.9 4.35 6.9 5 4.75 5.25 c-.6 .07 -1 .55 -1 1.15 V11.75 c0 4.4 3.05 7.85 7.6 9.55 .42 .16 .88 .16 1.3 0 4.55 -1.7 7.6 -5.15 7.6 -9.55 V6.4 c0 -.6 -.4 -1.08 -1 -1.15 C17.1 5 15.1 4.35 13.1 3.2 c-.68 -.4 -1.52 -.4 -2.2 0 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidSecureIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidSecureIcon({ size = 24, title, ...props }: SolidSecureIconProps) {
  // Ids stay unique when the icon appears more than once on a page.
  const id = `bi${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g dangerouslySetInnerHTML={{ __html: drawing(id) }} />
    </svg>
  );
}
