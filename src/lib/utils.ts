import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const currencyOptions = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  VND: "Đ",
};

export type TCurrencyKey = keyof typeof currencyOptions;
