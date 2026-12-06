"use client";

import { FiMinus, FiPlus } from "react-icons/fi";

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export default function QuantityStepper({ value, onChange, min = 1, max = 99, disabled }: Props) {
  return (
    <div className="inline-flex items-center rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        className="grid h-9 w-9 place-items-center text-gray-600 hover:text-green-600 disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        <FiMinus />
      </button>
      <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        className="grid h-9 w-9 place-items-center text-gray-600 hover:text-green-600 disabled:opacity-40"
        aria-label="Increase quantity"
      >
        <FiPlus />
      </button>
    </div>
  );
}
