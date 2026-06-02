import type { ButtonHTMLAttributes } from "react";

type Props =
  ButtonHTMLAttributes<HTMLButtonElement>;

export default function Button({
  children,
  className = "",
  ...props
}: Props) {
  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}