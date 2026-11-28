import { cn } from "../../lib/utils";

const variants: Record<string, string> = {
  default: "bg-hud-panel text-hud-text",
  ghost: "text-hud-text",
  primary: "bg-hud-accent text-black hover:brightness-110",
  outline: "border border-hud-line text-hud-text hover:bg-hud-accent/20",
};

const sizes: Record<"sm" | "md" | "lg", string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export interface ButtonProps {
  variant?: keyof typeof variants;
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: React.ReactNode;
}

export function Button({ variant = "default", size = "md", className, children }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn("rounded-md transition-colors", variants[variant], sizes[size], className)}
    >
      {children}
    </button>
  );
}
