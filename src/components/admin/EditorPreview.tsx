"use client";

import { Markdown } from "@/components/Markdown";

/**
 * Renders the editor's current Markdown output through the same pipeline
 * the public pages use, so the admin sees an accurate preview.
 */
export function EditorPreview({ markdown }: { markdown: string }) {
  if (!markdown.trim()) {
    return (
      <div className="ax-editor-preview-empty">
        <p>Nothing to preview yet. Start writing in the editor.</p>
      </div>
    );
  }

  return (
    <div className="ax-editor-preview">
      <Markdown content={markdown} />
    </div>
  );
}
