"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Icons } from "@/components/common/icons"
import { Skeleton } from "@/components/ui/skeleton"

interface ThemeChangerProps {
  variant?: "toggle" | "dropdown"
}

export function ThemeChanger({ variant = "toggle" }: ThemeChangerProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    if (variant === "dropdown") {
      // Skeleton loader for dropdown
      return (
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-6 w-16" />
        </div>
      )
    }
    // Fallback for toggle
    return (
      <Button variant="outline" size="icon" className="h-9 w-9" disabled>
        <Icons.sun className="h-4 w-4" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  // Toggle variant - cycles through light → dark → light
  if (variant === "toggle") {
    const toggleTheme = () => {
      if (theme === "light") {
        setTheme("dark")
      } else {
        setTheme("light")
      }
    }

    const getIcon = () => {
      return theme === "dark" ? <Icons.moon className="h-4 w-4" /> : <Icons.sun className="h-4 w-4" />
    }

    return (
      <Button
        variant="outline"
        size="icon"
        className="h-9 w-9"
        onClick={toggleTheme}
      >
        {getIcon()}
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  // Dropdown variant - show Light, Dark, System
  const items = [
    { label: "Light", value: "light", icon: <Icons.sun /> },
    { label: "Dark", value: "dark", icon: <Icons.moon /> },
    { label: "System", value: "system", icon: <Icons.system /> },
  ]
  // Show the resolved theme label if system is selected
  const current =
    items.find(i => theme === i.value) ||
    (theme === "system"
      ? items.find(i => i.value === resolvedTheme)
      : items[0])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <span className="[&>svg]:w-4 [&>svg]:h-4">{current?.icon}</span>
          <span className="capitalize">{current?.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.value}
            onClick={() => setTheme(item.value)}
            className="flex items-center gap-2"
          >
            <span className="[&>svg]:w-4 [&>svg]:h-4">{item.icon}</span>
            <span>{item.label}</span>
            {theme === item.value && (
              <span className="ml-auto text-xs text-muted-foreground">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 