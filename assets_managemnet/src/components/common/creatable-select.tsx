"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface Option {
  id: string;
  name: string;
}

interface CreatableSelectProps {
  options: Option[];
  value: string | null;
  onChange: (id: string) => void;
  onCreate: (name: string) => Promise<Option>;
  placeholder?: string;
  disabled?: boolean;
  /** Show a clear (x) button once a value is selected — for optional fields. */
  clearable?: boolean;
  onClear?: () => void;
}

/** Single-select combobox that lets the user add a brand-new option inline. */
export function CreatableSelect({
  options,
  value,
  onChange,
  onCreate,
  placeholder = "Select...",
  disabled,
  clearable,
  onClear,
}: CreatableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = options.find((o) => o.id === value);
  const exactMatch = options.some((o) => o.name.toLowerCase() === search.trim().toLowerCase());
  const canCreate = search.trim().length > 0 && !exactMatch;

  async function handleCreate() {
    const name = search.trim();
    if (!name) return;
    setCreating(true);
    try {
      const created = await onCreate(name);
      onChange(created.id);
      setSearch("");
      setOpen(false);
    } finally {
      setCreating(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="w-full justify-between font-normal"
          />
        }
      >
        {selected ? selected.name : <span className="text-muted-foreground">{placeholder}</span>}
        {clearable && selected ? (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onClear?.();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                onClear?.();
              }
            }}
            className="ml-auto rounded-full p-0.5 text-muted-foreground hover:bg-muted-foreground/20 hover:text-foreground"
            aria-label={`Clear ${placeholder}`}
          >
            <X className="h-3.5 w-3.5" />
          </span>
        ) : (
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        )}
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput
            placeholder="Search or add new..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {canCreate ? (
                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={creating}
                  className="flex w-full items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent"
                >
                  <Plus className="h-4 w-4" />
                  Add &quot;{search.trim()}&quot;
                </button>
              ) : (
                "No results."
              )}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.name}
                  onSelect={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn("mr-2 h-4 w-4", value === option.id ? "opacity-100" : "opacity-0")}
                  />
                  {option.name}
                </CommandItem>
              ))}
              {canCreate && options.length > 0 && (
                <CommandItem value={`__create__${search}`} onSelect={handleCreate} disabled={creating}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add &quot;{search.trim()}&quot;
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
