import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
    return twMerge(clsx(inputs))
}

export function fuzzyMatch(text, keywords) {
    const normalize = (str) => str.toLowerCase().replace(/[^a-z0-9\s]/g, "");
    const normalizedText = normalize(text);
    return keywords.some((keyword) => normalizedText.includes(normalize(keyword)));
}
