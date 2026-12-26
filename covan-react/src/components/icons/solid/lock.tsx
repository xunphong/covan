// Solid · lock · beUI Icons
import { type SVGProps, useId } from "react";

const DRAWING = "<defs><mask id=\"__ID__-0\" maskUnits=\"userSpaceOnUse\" x=\"-1\" y=\"-1\" width=\"26\" height=\"26\"><rect x=\"-1\" y=\"-1\" width=\"26\" height=\"26\" fill=\"#fff\"></rect><g fill=\"#000\" stroke=\"#000\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 14.75 V16.75\" fill=\"none\"></path></g></mask></defs><g mask=\"url(#__ID__-0)\"><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.25 10 H15.75 C18.54 10 20.25 11.71 20.25 14.5 V17 C20.25 19.79 18.54 21.5 15.75 21.5 H8.25 C5.46 21.5 3.75 19.79 3.75 17 V14.5 C3.75 11.71 5.46 10 8.25 10 Z\" stroke=\"none\"></path><path d=\"M8.25 10 H15.75 C18.54 10 20.25 11.71 20.25 14.5 V17 C20.25 19.79 18.54 21.5 15.75 21.5 H8.25 C5.46 21.5 3.75 19.79 3.75 17 V14.5 C3.75 11.71 5.46 10 8.25 10 Z\" fill=\"none\" stroke-width=\"2\"></path></g></g><g><g fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7.5 10 V7.5 a4.5 4.5 0 0 1 9 0 V10\" fill=\"none\" stroke-width=\"2\"></path></g></g>";

/** The drawing with this icon's own ids. */
const drawing = (id: string) => DRAWING.split("__ID__").join(id);

export type SolidLockIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Width and height in pixels, or any CSS length. */
  size?: number | string;
  /** Accessible label; leave empty when the icon is decorative. */
  title?: string;
};

export function SolidLockIcon({ size = 24, title, ...props }: SolidLockIconProps) {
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
