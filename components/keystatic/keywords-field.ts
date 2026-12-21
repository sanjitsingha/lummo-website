import { createElement } from "react";
import type { BasicFormField, FormFieldStoredValue } from "@keystatic/core";
import { KeywordsInput } from "./KeywordsInput";

/**
 * A Keystatic field for a list of keywords, typed as chips (see KeywordsInput). Saved in the post as a YAML list,
 * and left out when empty.
 *
 * This file is also loaded on the server, where the site reads posts; the input itself only runs in the editor.
 */
export function keywordsField({ label, description }: { label: string; description?: string }): BasicFormField<string[]> {
  const parse = (value: FormFieldStoredValue): string[] => {
    if (value === undefined) return [];
    // saved before keywords were chips: one line of text, separated by commas; the next save makes it a list
    if (typeof value === "string") return value.split(",").map((part) => part.trim()).filter(Boolean);
    if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value as string[];
    throw new Error("Must be a list of keywords");
  };

  return {
    kind: "form",
    label,
    Input: (props) => createElement(KeywordsInput, { ...props, label, description }),
    defaultValue: () => [],
    parse,
    serialize: (value) => ({ value: value.length > 0 ? value : undefined }),
    validate: (value) => value,
    reader: { parse },
  };
}
