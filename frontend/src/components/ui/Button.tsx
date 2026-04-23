import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center px-6 py-3 text-sm font-medium tracking-wide uppercase transition-all rounded-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
          "bg-orange-brand text-white-text hover:opacity-90 shadow-lg shadow-orange-brand/20",
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }