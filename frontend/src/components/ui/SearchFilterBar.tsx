"use client";

import { Button, Input, Select, SelectItem } from "@heroui/react";
import { RotateCcw, Search } from "lucide-react";
import { ReactNode } from "react";

export interface FilterOption {
  label: string;
  value: string;
}

export interface SelectFilterConfig {
  key: string;
  label: string;
  placeholder?: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
}

interface SearchFilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: SelectFilterConfig[];
  onReset?: () => void;
  hasActiveFilters?: boolean;
  actions?: ReactNode;
}

export function SearchFilterBar({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search records...",
  filters = [],
  onReset,
  hasActiveFilters,
  actions,
}: SearchFilterBarProps) {
  const showReset =
    Boolean(onReset) &&
    (hasActiveFilters ??
      (Boolean(searchValue.trim()) || filters.some((f) => Boolean(f.value))));

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {onSearchChange && (
          <Input
            value={searchValue}
            onValueChange={onSearchChange}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            variant="bordered"
            size="sm"
            isClearable
            onClear={() => onSearchChange("")}
            startContent={<Search className="h-4 w-4 text-slate-400" />}
            className="w-full sm:max-w-xs"
          />
        )}

        {filters.map((filter) => (
          <Select
            key={filter.key}
            aria-label={filter.label}
            label={filter.label}
            placeholder={filter.placeholder ?? `All ${filter.label}`}
            variant="bordered"
            size="sm"
            selectedKeys={filter.value ? [filter.value] : []}
            onSelectionChange={(keys) => {
              const first = Array.from(keys)[0];
              filter.onChange(first ? String(first) : "");
            }}
            className={filter.className ?? "w-full sm:w-44"}
          >
            {filter.options.map((option) => (
              <SelectItem key={option.value}>{option.label}</SelectItem>
            ))}
          </Select>
        ))}

        {showReset && onReset && (
          <Button
            size="sm"
            variant="light"
            color="default"
            startContent={<RotateCcw className="h-3.5 w-3.5" />}
            onPress={onReset}
          >
            Reset
          </Button>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
