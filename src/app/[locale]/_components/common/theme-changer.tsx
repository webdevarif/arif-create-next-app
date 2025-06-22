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
import { IconSun, IconMoon, IconDeviceDesktop } from "@tabler/icons-react"

export function ThemeChanger() {
  const { setTheme, theme } = useTheme()

  const themes = [
    {
      value: "light",
      label: "Light",
      icon: IconSun,
    },
    {
      value: "dark",
      label: "Dark",
      icon: IconMoon,
    },
    {
      value: "system",
      label: "System",
      icon: IconDeviceDesktop,
    },
  ]

  const currentTheme = themes.find(t => t.value === theme) || themes[2]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <currentTheme.icon className="h-4 w-4" />
          <span>{currentTheme.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {themes.map((themeOption) => (
          <DropdownMenuItem
            key={themeOption.value}
            onClick={() => setTheme(themeOption.value)}
            className="flex items-center gap-2 w-full cursor-pointer"
          >
            <themeOption.icon className="h-4 w-4" />
            <span>{themeOption.label}</span>
            {theme === themeOption.value && (
              <span className="ml-auto text-xs text-muted-foreground">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 