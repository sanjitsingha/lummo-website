"use client";

import { useState } from "react";
import { VStack } from "@keystar/ui/layout";
import { Item, TagGroup } from "@keystar/ui/tag";
import { TextField } from "@keystar/ui/text-field";

type Props = {
  label: string;
  description?: string;
  value: string[];
  onChange(value: string[]): void;
  autoFocus: boolean;
};

/**
 * The blog editor's keyword box, built from Keystatic's own text field and tags. Enter or a comma turns what was
 * typed into a chip, and pasting "a, b, c" makes three. Each chip has a remove button, and Backspace in the empty
 * box removes the last one.
 */
export function KeywordsInput({ label, description, value, onChange, autoFocus }: Props) {
  const [text, setText] = useState("");

  /** Adds each comma-separated keyword in `typed` that is not a chip yet, ignoring case. */
  const add = (typed: string) => {
    const next = [...value];
    for (const keyword of typed.split(",").map((part) => part.trim())) {
      if (keyword && !next.some((chip) => chip.toLowerCase() === keyword.toLowerCase())) next.push(keyword);
    }
    if (next.length !== value.length) onChange(next);
  };

  return (
    <VStack gap="regular">
      <TextField
        label={label}
        description={description}
        autoFocus={autoFocus}
        value={text}
        onChange={(typed) => {
          // a comma ends a keyword; what follows the last one is still being typed
          const comma = typed.lastIndexOf(",");
          if (comma === -1) return setText(typed);
          add(typed.slice(0, comma));
          setText(typed.slice(comma + 1).trimStart());
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault(); // not a save of the whole post
            add(text);
            setText("");
          } else if (event.key === "Backspace" && text === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          } else {
            event.continuePropagation();
          }
        }}
        onBlur={() => {
          add(text);
          setText("");
        }}
      />
      {value.length > 0 && (
        <TagGroup aria-label={label} onRemove={(keys) => onChange(value.filter((chip) => !keys.has(chip)))}>
          {value.map((chip) => (
            <Item key={chip}>{chip}</Item>
          ))}
        </TagGroup>
      )}
    </VStack>
  );
}
