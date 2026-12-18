import type { CSSProperties, ReactNode } from "react";

type ClientAreaRegulerSectionContainerProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function ClientAreaRegulerSectionContainer({
  children,
  className = "",
  style,
}: ClientAreaRegulerSectionContainerProps) {
  return (
    <div
      className={`mx-auto px-4 sm:px-6 lg:px-10 ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}