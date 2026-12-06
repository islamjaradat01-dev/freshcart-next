"use client";

import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

type Props = React.ComponentProps<"input"> & { hasError?: boolean };

/** Password input with a show/hide button. Works with react-hook-form's register() (ref is a prop in React 19). */
export default function PasswordField({ hasError, className = "", ...props }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`input pr-11 ${hasError ? "input-error" : ""} ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-gray-400 hover:text-gray-600"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  );
}
