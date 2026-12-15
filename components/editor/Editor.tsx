"use client";

import { EditorContent, useEditor, type Editor as TipTapEditor } from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import { useEffect } from "react";
import { editorExtensions } from "@/lib/editor-schema";

/**
 * The TipTap editor on a centered "page". Uses the shared extension list from
 * lib/editor-schema.ts, the same one the server uses for import and export.
 */
export function useDocEditor(content: object, onChange: () => void) {
  return useEditor({
    // Placeholder only adds a visual hint; it does not change the document schema.
    extensions: [...editorExtensions, Placeholder.configure({ placeholder: "Start typing…" })],
    content,
    immediatelyRender: false, // avoid SSR hydration mismatches
    editorProps: {
      attributes: {
        class: "doc-content focus:outline-none",
        "aria-label": "Document content",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: () => onChange(),
  });
}

export function EditorPage({ editor }: { editor: TipTapEditor | null }) {
  // Focus the editor right away on a new, empty document.
  useEffect(() => {
    if (editor && editor.isEmpty) editor.commands.focus("end");
  }, [editor]);

  return (
    <div
      className="mx-auto min-h-[1056px] w-full max-w-[816px] cursor-text bg-white px-6 py-10 shadow-[0_1px_3px_rgba(60,64,67,.3),0_4px_8px_3px_rgba(60,64,67,.15)] sm:px-[72px] sm:py-[72px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) editor?.commands.focus("end");
      }}
    >
      {editor ? <EditorContent editor={editor} /> : <EditorSkeleton />}
    </div>
  );
}

function EditorSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-hidden="true">
      <div className="h-7 w-1/2 rounded bg-gray-200" />
      <div className="h-4 w-full rounded bg-gray-100" />
      <div className="h-4 w-5/6 rounded bg-gray-100" />
      <div className="h-4 w-2/3 rounded bg-gray-100" />
    </div>
  );
}
