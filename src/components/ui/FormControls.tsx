"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface BaseFieldProps {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
}

export interface InputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {
  leftAdornment?: React.ReactNode;
}

export function InputField({
  label,
  hideLabel = false,
  hint,
  error,
  id,
  className,
  leftAdornment,
  ...props
}: InputFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={fieldId}
        className={cn(
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-xs font-medium text-gray-700",
        )}
      >
        {label}
      </label>
      <div className="relative">
        {leftAdornment ? (
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            {leftAdornment}
          </div>
        ) : null}
        <input
          id={fieldId}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-[#9e1b32] focus:outline-none focus:ring-2 focus:ring-[#9e1b32]/15 disabled:bg-gray-50 disabled:text-gray-500",
            leftAdornment ? "pl-9" : "",
            error ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "",
            className,
          )}
          {...props}
        />
      </div>
      {hint && !error ? (
        <p id={hintId} className="mt-1 text-xs text-gray-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {
  options: Array<{ value: string; label: string }>;
}

export function SelectField({
  label,
  hideLabel = false,
  hint,
  error,
  id,
  options,
  className,
  ...props
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={fieldId}
        className={cn(
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-xs font-medium text-gray-700",
        )}
      >
        {label}
      </label>
      <select
        id={fieldId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 transition-colors focus:border-[#9e1b32] focus:outline-none focus:ring-2 focus:ring-[#9e1b32]/15 disabled:bg-gray-50",
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error ? (
        <p id={hintId} className="mt-1 text-xs text-gray-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface TextareaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {}

export function TextareaField({
  label,
  hideLabel = false,
  hint,
  error,
  id,
  className,
  ...props
}: TextareaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={fieldId}
        className={cn(
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-xs font-medium text-gray-700",
        )}
      >
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-describedby={hintId}
        className={cn(
          "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-[#9e1b32] focus:outline-none focus:ring-2 focus:ring-[#9e1b32]/15",
          className,
        )}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="mt-1 text-xs text-gray-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface SwitchFieldProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function SwitchField({
  label,
  description,
  checked,
  onChange,
}: SwitchFieldProps) {
  const labelId = useId();
  const descId = useId();

  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <span id={labelId} className="block text-sm font-medium text-gray-900">
          {label}
        </span>
        {description ? (
          <span id={descId} className="mt-0.5 block text-xs text-gray-500">
            {description}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descId : undefined}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32] focus-visible:ring-offset-2",
          checked
            ? "border-[#9e1b32] bg-[#9e1b32]"
            : "border-gray-300 bg-gray-200",
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform",
            checked ? "translate-x-4.5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
