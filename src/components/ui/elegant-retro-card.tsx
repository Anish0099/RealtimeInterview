import * as React from "react";
import { cn } from "@/lib/utils";

const RetroCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "default" | "yellow" | "blue" | "green" | "red";
  }
>(({ className, variant = "default", ...props }, ref) => {
  const variants = {
    default: "bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000]",
    yellow: "bg-yellow-100 border-4 border-black shadow-[8px_8px_0px_0px_#000]",
    blue: "bg-blue-100 border-4 border-black shadow-[8px_8px_0px_0px_#000]",
    green: "bg-green-100 border-4 border-black shadow-[8px_8px_0px_0px_#000]",
    red: "bg-red-100 border-4 border-black shadow-[8px_8px_0px_0px_#000]",
  };

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[6px_6px_0px_0px_#000]",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});
RetroCard.displayName = "RetroCard";

const RetroCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-2 p-6 pb-4", className)}
    {...props}
  />
));
RetroCardHeader.displayName = "RetroCardHeader";

const RetroCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "font-bold text-2xl tracking-wide text-black uppercase",
      className
    )}
    {...props}
  />
));
RetroCardTitle.displayName = "RetroCardTitle";

const RetroCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-base text-black font-medium", className)}
    {...props}
  />
));
RetroCardDescription.displayName = "RetroCardDescription";

const RetroCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
RetroCardContent.displayName = "RetroCardContent";

const RetroCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
RetroCardFooter.displayName = "RetroCardFooter";

// Terminal component for status displays
const RetroTerminal = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "bg-black text-green-400 border-4 border-black shadow-[8px_8px_0px_0px_#000] p-4",
      "font-mono text-sm relative overflow-hidden",
      className
    )}
    {...props}
  >
    {/* Terminal header */}
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-green-400/30">
      <div className="flex gap-1">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
      </div>
      <div className="text-xs text-green-400/80 uppercase tracking-wider">SYSTEM TERMINAL</div>
    </div>
    {children}
  </div>
));
RetroTerminal.displayName = "RetroTerminal";

export {
  RetroCard,
  RetroCardHeader,
  RetroCardFooter,
  RetroCardTitle,
  RetroCardDescription,
  RetroCardContent,
  RetroTerminal,
};