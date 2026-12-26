// Solid · phone · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10.5 18 H13.5\" fill=\"none\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.75 2.5 H14.25 C16.73 2.5 18.25 4.02 18.25 6.5 V17.5 C18.25 19.98 16.73 21.5 14.25 21.5 H9.75 C7.27 21.5 5.75 19.98 5.75 17.5 V6.5 C5.75 4.02 7.27 2.5 9.75 2.5 Z\" stroke=\"none\"></path><path d=\"M9.75 2.5 H14.25 C16.73 2.5 18.25 4.02 18.25 6.5 V17.5 C18.25 19.98 16.73 21.5 14.25 21.5 H9.75 C7.27 21.5 5.75 19.98 5.75 17.5 V6.5 C5.75 4.02 7.27 2.5 9.75 2.5 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidPhoneIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidPhoneIcon({ size = 24, title, ...props }: SolidPhoneIconProps) {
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
