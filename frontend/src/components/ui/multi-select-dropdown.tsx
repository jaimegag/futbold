import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"

export interface MultiSelectDropdownProps {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  triggerClassName?: string;
  maxHeight?: number;
}

function getTriggerLabel(
  selected: string[],
  options: { value: string; label: string }[],
  placeholder: string
): string {
  if (selected.length === 0) return placeholder;
  if (selected.length === 1) return options.find(o => o.value === selected[0])?.label ?? placeholder;
  return `${selected.length} selected`;
}

export function MultiSelectDropdown({
  options,
  selected,
  onChange,
  placeholder = "Select one or more…",
  triggerClassName,
  maxHeight = 240,
}: MultiSelectDropdownProps) {
  const [open, setOpen] = React.useState(false);

  const triggerLabel = getTriggerLabel(selected, options, placeholder);
  const isPlaceholder = selected.length === 0;

  function toggleOption(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          className={cn(
            "border-input focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full items-center justify-between rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
            triggerClassName
          )}
        >
          <span
            className={cn(
              "flex-1 min-w-0 truncate text-left",
              isPlaceholder ? "text-muted-foreground" : "text-foreground"
            )}
          >
            {triggerLabel}
          </span>
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="p-0"
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        {/* Action bar */}
        <div className="flex items-center border-b border-border px-3 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-sm"
            onClick={() => onChange(options.map(o => o.value))}
          >
            Select all
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto text-sm"
            onClick={() => onChange([])}
          >
            Clear
          </Button>
        </div>

        {/* Option list */}
        <div
          role="listbox"
          style={{ maxHeight }}
          className="overflow-y-auto"
        >
          {options.map(option => {
            const checked = selected.includes(option.value);
            return (
              <div
                key={option.value}
                role="option"
                aria-selected={checked}
                className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-accent"
                onClick={() => toggleOption(option.value)}
              >
                <Checkbox
                  id={option.value}
                  checked={checked}
                  onCheckedChange={() => toggleOption(option.value)}
                  onClick={e => e.stopPropagation()}
                />
                <label
                  htmlFor={option.value}
                  className="cursor-pointer text-sm"
                  onClick={e => e.stopPropagation()}
                >
                  {option.label}
                </label>
              </div>
            );
          })}
        </div>

        {/* Footer — only when 2+ selected */}
        {selected.length > 1 && (
          <div className="border-t border-border px-3 py-2 text-center text-xs text-muted-foreground">
            {selected.length} selected
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
