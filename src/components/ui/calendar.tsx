"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/app/[locale]/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { enUS } from "date-fns/locale";

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={enUS}
      className={cn(
        "rounded-md border bg-card p-3 font-hind-siliguri",
        className
      )}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar } 