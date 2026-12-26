// Solid · home · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 21.25 V17.5 a2.5 2.5 0 0 1 5 0 V21.25\" fill=\"none\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.95 4.1 Q12 2.5 14.05 4.1 L19.2 8.15 Q21.25 9.75 21.25 12.35 L21.25 17.25 Q21.25 21.25 17.25 21.25 L6.75 21.25 Q2.75 21.25 2.75 17.25 L2.75 12.35 Q2.75 9.75 4.8 8.15 Z\" stroke=\"none\"></path><path d=\"M9.95 4.1 Q12 2.5 14.05 4.1 L19.2 8.15 Q21.25 9.75 21.25 12.35 L21.25 17.25 Q21.25 21.25 17.25 21.25 L6.75 21.25 Q2.75 21.25 2.75 17.25 L2.75 12.35 Q2.75 9.75 4.8 8.15 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidHomeIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidHomeIcon({ size = 24, title, ...props }: SolidHomeIconProps) {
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
