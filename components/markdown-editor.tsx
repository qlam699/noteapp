"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

export function MarkdownEditor({
  value,
  onChange,
  height = 420,
  preview = "edit",
}: {
  value: string;
  onChange: (v: string) => void;
  height?: number;
  preview?: "edit" | "preview" | "live";
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div data-color-mode={mounted ? (resolvedTheme === "dark" ? "dark" : "light") : "light"}>
      <MDEditor
        value={value}
        onChange={(v) => onChange(v ?? "")}
        height={height}
        preview={preview}
        visibleDragbar={false}
      />
    </div>
  );
}
