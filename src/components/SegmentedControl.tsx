import * as React from "react";
import { cn } from "@/lib/utils";

interface SegmentedControlProps {
    options: string[];
    value?: string;
    onChange: (value: string) => void;
    className?: string;
    disabled?: boolean;
}

export function SegmentedControl({
    options,
    value,
    onChange,
    className,
    disabled,
}: SegmentedControlProps) {
    return (
        <div
            className={cn(
                "flex p-1 rounded-lg bg-surface-container-low border border-outline-variant/30 text-on-surface-variant w-full overflow-hidden shadow-inner",
                className
            )}
        >
            {options.map((option) => {
                const isSelected = value === option;
                return (
                    <button
                        key={option}
                        type="button"
                        disabled={disabled}
                        onClick={() => onChange(option)}
                        className={cn(
                            "flex-1 py-1.5 text-[11px] sm:text-xs font-bold transition-all rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                            isSelected
                                ? "bg-white shadow-sm text-primary scale-[1.02]"
                                : "text-on-surface-variant/70 hover:bg-white/40 hover:text-on-surface",
                            disabled && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        {option}
                    </button>
                );
            })}
        </div>
    );
}
