import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "primary" | "success" | "warning" | "error" | "info" | "outline";

const variants: Record<BadgeVariant, string> = {
  default: "bg-background text-muted-foreground border-border",
  primary: "bg-primary-light text-primary border-transparent",
  success: "bg-success-light text-success border-transparent",
  warning: "bg-warning-light text-warning border-transparent",
  error: "bg-error-light text-error border-transparent",
  info: "bg-info-light text-info border-transparent",
  outline: "bg-transparent text-foreground border-border",
};

export function Badge({
  className,
  variant = "default",
  children,
}: {
  className?: string;
  variant?: BadgeVariant;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
