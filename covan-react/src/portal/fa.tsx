import type { ComponentType } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

/** Icon Font Awesome (bộ solid miễn phí), cỡ tính bằng px. */
export function Fa({ icon, size = 16, className }: { icon: IconDefinition; size?: number; className?: string }) {
  return <FontAwesomeIcon icon={icon} className={className} style={{ width: size, height: size }} aria-hidden="true" />;
}

export type IconComponent = ComponentType<{ size?: number | string; className?: string }>;

/** Tạo component icon để truyền vào mảng menu, thẻ thống kê... */
export function faIcon(icon: IconDefinition): IconComponent {
  return function FaIcon({ size = 16, className }) {
    return <Fa icon={icon} size={typeof size === "number" ? size : 16} className={className} />;
  };
}
