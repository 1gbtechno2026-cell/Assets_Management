"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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
import type { Option } from "@/components/common/creatable-select";

interface CreatableMultiSelectProps {
  options: Option[];
  value: string[];
  onChange: (ids: string[]) => void;
  onCreate: (name: string) => Promise<Option>;
  placeholder?: string;
  disabled?: boolean;
}

/** Multi-select combobox (tag picker) that lets the user add a brand-new option inline. */
export function CreatableMultiSelect({
  options,
  value,
  onChange,
  onCreate,
  placeholder = "Select...",
  disabled,
}: CreatableMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = options.filter((o) => value.includes(o.id));
  const exactMatch = options.some((o) => o.name.toLowerCase() === search.trim().toLowerCase());
  const canCreate = search.trim().length > 0 && !exactMatch;

  function toggle(optionId: string) {
    onChange(
      value.includes(optionId) ? value.filter((v) => v !== optionId) : [...value, optionId]
    );
  }

  function remove(optionId: string) {
    onChange(value.filter((v) => v !== optionId));
  }

  async function handleCreate() {
    const name = search.trim();
    if (!name) return;
    setCreating(true);
    try {
      const created = await onCreate(name);
      onChange([...value, created.id]);
      setSearch("");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-2">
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
          {selected.length > 0 ? `${selected.length} selected` : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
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
                    onSelect={() => toggle(option.id)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value.includes(option.id) ? "opacity-100" : "opacity-0"
                      )}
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
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((option) => (
            <Badge key={option.id} variant="secondary" className="gap-1 pr-1">
              {option.name}
              <button
                type="button"
                onClick={() => remove(option.id)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20"
                aria-label={`Remove ${option.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
