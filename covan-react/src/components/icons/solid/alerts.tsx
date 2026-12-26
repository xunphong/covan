// Solid · alerts · beUI Icons
import type { SVGProps } from "react";

const DRAWING = "<defs></defs><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.75 10.5 a5.25 5.25 0 0 1 10.5 0 v2.6 c0 1.4 .6 2.7 1.6 3.6 l.15 .15 c.7 .65 .25 1.85 -.7 1.85 H5.7 c-.95 0 -1.4 -1.2 -.7 -1.85 l.15 -.15 c1 -.9 1.6 -2.2 1.6 -3.6 Z\" stroke=\"none\"></path><path d=\"M6.75 10.5 a5.25 5.25 0 0 1 10.5 0 v2.6 c0 1.4 .6 2.7 1.6 3.6 l.15 .15 c.7 .65 .25 1.85 -.7 1.85 H5.7 c-.95 0 -1.4 -1.2 -.7 -1.85 l.15 -.15 c1 -.9 1.6 -2.2 1.6 -3.6 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 21 c.55 .45 1.25 .7 2 .7 s1.45 -.25 2 -.7\" fill=\"none\" stroke-width=\"2\"></path></g></g><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2.5 V5.25\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

export type SolidAlertsIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidAlertsIcon({ size = 24, title, ...props }: SolidAlertsIconProps) {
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
      <g dangerouslySetInnerHTML={{ __html: DRAWING }} />
    </svg>
  );
}
