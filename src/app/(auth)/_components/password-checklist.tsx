"use client";

import { Check, X } from "lucide-react";

export interface PasswordRule {
  label: string;
  test: boolean;
}

interface PasswordChecklistProps {
  rules: PasswordRule[];
  className?: string;
}

export function PasswordChecklist({
  rules,
  className = "",
}: PasswordChecklistProps) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
        Password requirements
      </p>
      <div className="flex flex-col gap-1.5">
        {rules.map((rule, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 text-xs sm:text-[13px]"
          >
            {rule.test ? (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                <Check size={11} strokeWidth={3} />
              </span>
            ) : (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <X size={11} strokeWidth={2.5} />
              </span>
            )}
            <span
              className={
                rule.test ? "font-medium text-neutral-900" : "text-neutral-500"
              }
            >
              {rule.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
