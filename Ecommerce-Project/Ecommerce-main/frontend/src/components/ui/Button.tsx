import { cn } from "@/lib/utils";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  disabled = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-semibold tracking-wide transition-colors duration-150",
        "focus:outline-none focus:ring-2 focus:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",

        variant === "primary" &&
          "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] focus:ring-[var(--primary)]",

        variant === "secondary" &&
          "bg-[#141413] text-white hover:bg-[#2a2926] focus:ring-[#141413]",

        variant === "outline" &&
          "border border-[var(--border)] bg-white text-[var(--foreground)] hover:border-[var(--border-strong)] hover:bg-[var(--secondary)] focus:ring-[var(--border-strong)]",

        variant === "ghost" &&
          "bg-transparent text-[var(--foreground)] hover:bg-[var(--secondary)] focus:ring-[var(--border-strong)]",

        size === "sm" && "px-3.5 py-2 text-xs",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3 text-sm",

        className
      )}
    >
      {children}
    </button>
  );
}
