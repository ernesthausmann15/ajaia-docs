"use client";

import { useEditorState, type Editor } from "@tiptap/react";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl+";
const alt = isMac ? "⌥" : "Alt+";

type Level = 1 | 2 | 3;

function ToolButton({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      title={shortcut ? `${label} (${shortcut})` : label}
      disabled={disabled}
      // Keep the text selection in the editor when clicking a button.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded px-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "bg-blue-600 text-white hover:bg-blue-700"
          : "text-gray-700 hover:bg-gray-200 hover:text-gray-900 active:bg-gray-300"
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />;

export function Toolbar({ editor, children }: { editor: Editor; children?: React.ReactNode }) {
  // Re-render only when the bits the toolbar shows change.
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      level: ([1, 2, 3] as Level[]).find((l) => e.isActive("heading", { level: l })) ?? 0,
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  function setBlock(value: string) {
    const level = Number(value);
    const chain = editor.chain().focus();
    if (level === 0) chain.setParagraph().run();
    else chain.setHeading({ level: level as Level }).run();
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5">
      <ToolButton label="Undo" shortcut={`${mod}Z`} disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M8 5V2L3 7l5 5V9h4a3 3 0 0 1 0 6H7v2h5a5 5 0 0 0 0-10H8z" /></svg>
      </ToolButton>
      <ToolButton label="Redo" shortcut={`${mod}Shift+Z`} disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M12 5V2l5 5-5 5V9H8a3 3 0 0 0 0 6h5v2H8A5 5 0 0 1 8 7h4z" /></svg>
      </ToolButton>
      <Divider />
      <label htmlFor="block-type" className="sr-only">Text style</label>
      <select
        id="block-type"
        value={s.level}
        onChange={(e) => setBlock(e.target.value)}
        title={`Text style (${mod}${alt}1..3 for headings, ${mod}${alt}0 for normal text)`}
        className="h-8 rounded border border-gray-300 bg-white px-2 text-sm text-gray-700 hover:border-gray-400 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <option value={0}>Normal text</option>
        <option value={1}>Heading 1</option>
        <option value={2}>Heading 2</option>
        <option value={3}>Heading 3</option>
      </select>
      <Divider />
      <ToolButton label="Bold" shortcut={`${mod}B`} active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <span className="font-bold">B</span>
      </ToolButton>
      <ToolButton label="Italic" shortcut={`${mod}I`} active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <span className="font-serif italic">I</span>
      </ToolButton>
      <ToolButton label="Underline" shortcut={`${mod}U`} active={s.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <span className="underline">U</span>
      </ToolButton>
      <Divider />
      <ToolButton label="Bulleted list" shortcut={`${mod}Shift+8`} active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M3 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3m0 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3m0 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M7 5h11v2H7zm0 4h11v2H7zm0 4h11v2H7z" /></svg>
      </ToolButton>
      <ToolButton label="Numbered list" shortcut={`${mod}Shift+7`} active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M2 4h2v4H3V5H2zm0 6h3v1H3.2L5 13v1H2v-1l1.8-2H2zm5-5h11v2H7zm0 4h11v2H7zm0 4h11v2H7z" /></svg>
      </ToolButton>
      {children}
    </div>
  );
}
