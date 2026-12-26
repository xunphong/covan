// Solid · download · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 V14.5\" fill=\"none\" stroke-width=\"3.7\"></path><path d=\"M7.5 10.5 L11 14 c.55 .55 1.45 .55 2 0 L16.5 10.5\" fill=\"none\" stroke-width=\"3.7\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.25 13.5 v3.25 c0 2.35 1.9 4.25 4.25 4.25 h9 c2.35 0 4.25 -1.9 4.25 -4.25 V13.5 Z\" stroke=\"none\"></path><path d=\"M3.25 15.5 v1.25 c0 2.35 1.9 4.25 4.25 4.25 h9 c2.35 0 4.25 -1.9 4.25 -4.25 V15.5\" fill=\"none\" stroke-width=\"2\"></path></g></g><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 V14.5\" fill=\"none\" stroke-width=\"2\"></path></g></g><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7.5 10.5 L11 14 c.55 .55 1.45 .55 2 0 L16.5 10.5\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidDownloadIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidDownloadIcon({ size = 24, title, ...props }: SolidDownloadIconProps) {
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
