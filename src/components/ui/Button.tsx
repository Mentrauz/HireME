import type { ComponentProps } from "react";
import { actionClass, type ActionVariant } from "./actions";

type ButtonProps = ComponentProps<"button"> & { variant?: ActionVariant | "field"; size?: "default" | "compact" | "field" };

/** Shared button for form actions and interactive controls. */
export function Button({ variant = "primary", size = "default", className = "", type = "button", ...props }: ButtonProps) {
  const appearance = variant === "field" ? "" : actionClass(variant);
  const sizing = size === "default" ? "px-4 py-2 text-sm" : size === "compact" ? "px-3 py-1.5 text-xs" : "";
  return <button type={type} className={`rounded-lg ${appearance} ${sizing} ${className}`} {...props} />;
}
