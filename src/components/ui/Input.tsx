import {
  forwardRef,
  type InputHTMLAttributes,
} from "react";

type Props =
  InputHTMLAttributes<HTMLInputElement>;

const Input = forwardRef<
  HTMLInputElement,
  Props
>(({ className = "", ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={`w-full border rounded-lg px-3 py-2 ${className}`}
      {...props}
    />
  );
});

Input.displayName = "Input";

export default Input;