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
import { Sun, Moon, Laptop } from "lucide-react"

interface ThemeToggleProps {
  variant?: "toggle" | "dropdown"
}

export function ThemeToggle({ variant = "toggle" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" className="h-9 w-9">
        <Icons.sun className="h-4 w-4" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  // Toggle variant - cycles through light → dark → system → light
  if (variant === "toggle") {
    const toggleTheme = () => {
      if (theme === "light") {
        setTheme("dark")
      } else if (theme === "dark") {
        setTheme("system")
      } else {
        setTheme("light")
      }
    }

    const getIcon = () => {
      const currentTheme = theme === "system" ? resolvedTheme : theme
      return currentTheme === "dark" ? <Icons.moon className="h-4 w-4" /> : <Icons.sun className="h-4 w-4" />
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

  // Dropdown variant - shows all options with labels
  const items = [
    { label: "Light", value: "light", icon: <Sun className="h-4 w-4" /> },
    { label: "Dark", value: "dark", icon: <Moon className="h-4 w-4" /> },
    { label: "System", value: "system", icon: <Laptop className="h-4 w-4" /> },
  ]

  const current = items.find(i => (theme === "system" ? resolvedTheme : theme) === i.value) || items[2]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          {current.icon}
          <span className="capitalize">{current.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.value}
            onClick={() => setTheme(item.value)}
            className="flex items-center gap-2"
          >
            {item.icon}
            <span>{item.label}</span>
            {((theme === item.value) || (theme === "system" && item.value === resolvedTheme)) && (
              <span className="ml-auto text-xs text-muted-foreground">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 