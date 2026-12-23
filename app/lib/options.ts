import type { Product } from "@/app/data/products";

/** Option id to chosen choice id, for example { size: "m" }. */
export type Choices = Record<string, string>;

export function choicesKey(product: Product, choices: Choices): string {
  return JSON.stringify({
    o: Object.fromEntries((product.options ?? []).map((o) => [o.id, choices[o.id] ?? ""])),
  });
}

export function parseChoices(optionsKey?: string): Choices {
  try {
    const parsed = JSON.parse(optionsKey || "{}") as { o?: unknown } | null;
    const raw = parsed?.o;
    if (!raw || typeof raw !== "object") return {};
    return Object.fromEntries(
      Object.entries(raw).filter((entry): entry is [string, string] => typeof entry[1] === "string")
    );
  } catch {
    return {};
  }
}

/** "Style: Home (white) · Size: M", or null while something is still unpicked. */
export function choicesNote(product: Product, choices: Choices): string | null {
  const parts: string[] = [];
  for (const option of product.options ?? []) {
    const choice = option.choices.find((c) => c.id === choices[option.id]);
    if (!choice) return null;
    parts.push(`${option.name}: ${choice.name}`);
  }
  return parts.join(" · ");
}
