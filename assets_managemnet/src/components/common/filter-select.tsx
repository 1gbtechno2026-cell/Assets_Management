"use client";

import type { LucideIcon } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  icon: LucideIcon;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
}

/**
 * A labeled filter dropdown: always shows "<Label>: <current value>" so it's
 * clear what the filter does even after a selection is made (base-ui's
 * SelectValue only shows the raw selected value by default, not its label).
 */
export function FilterSelect({ icon: Icon, label, value, onChange, options }: FilterSelectProps) {
  const selectedLabel = options.find((o) => o.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? options[0]?.value ?? "")}>
      <SelectTrigger className="w-auto min-w-36 gap-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <SelectValue>
          {() => (
            <span className="flex min-w-0 items-baseline gap-1">
              <span className="shrink-0 text-muted-foreground">{label}:</span>
              <span className="truncate font-medium">{selectedLabel}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
