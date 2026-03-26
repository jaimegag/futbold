import type React from 'react';
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const onFocusSelectAll = (e: React.FocusEvent<HTMLInputElement>) =>
  e.currentTarget.select();
