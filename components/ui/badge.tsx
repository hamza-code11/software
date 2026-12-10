
import * as React from "react";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "warning"
  | "success"
  | "link";

interface BadgeProps extends React.ComponentProps<"span"> {
  variant?: BadgeVariant;
  asChild?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  destructive: "bg-destructive/10 text-destructive",
  outline: "border border-border text-foreground",
  ghost: "bg-transparent text-foreground hover:bg-muted",
  warning: "bg-transparent text-foreground hover:bg-muted",
  success: "bg-transparent text-foreground hover:bg-muted",
  link: "bg-transparent text-primary underline-offset-4 hover:underline",
};

function Badge({
  className = "",
  variant = "default",
  asChild = false,
  ...props
}: BadgeProps) {
  if (asChild) {
    console.warn("Badge: asChild is not supported in this implementation.");
  }

  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={[
        "inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1",
        "whitespace-nowrap rounded-full border border-transparent px-2 py-0.5",
        "text-xs font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

export { Badge };
