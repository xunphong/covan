// Solid · messages · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.9 11.25 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0 Z\" stroke-width=\"0.3\"></path><path d=\"M10.9 11.25 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0 Z\" stroke-width=\"0.3\"></path><path d=\"M14.9 11.25 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0 Z\" stroke-width=\"0.3\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 c5.1 0 9.25 3.7 9.25 8.25 S17.1 19.5 12 19.5 c-1.1 0 -2.2 -.2 -3.2 -.5 L4.6 20.9 c-.6 .2 -1.1 -.35 -.9 -.9 l1.1 -3.1 C3.6 15.4 2.75 13.4 2.75 11.25 2.75 6.7 6.9 3 12 3 Z\" stroke=\"none\"></path><path d=\"M12 3 c5.1 0 9.25 3.7 9.25 8.25 S17.1 19.5 12 19.5 c-1.1 0 -2.2 -.2 -3.2 -.5 L4.6 20.9 c-.6 .2 -1.1 -.35 -.9 -.9 l1.1 -3.1 C3.6 15.4 2.75 13.4 2.75 11.25 2.75 6.7 6.9 3 12 3 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidMessagesIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidMessagesIcon({ size = 24, title, ...props }: SolidMessagesIconProps) {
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
