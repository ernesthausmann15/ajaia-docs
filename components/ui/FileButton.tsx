"use client";

import { useRef } from "react";

/** A button that opens the file picker and hands over the chosen file. */
export function FileButton({
  accept,
  onFile,
  disabled,
  className,
  title,
  children,
}: {
  accept: string;
  onFile: (file: File) => void;
  disabled?: boolean;
  className: string;
  title?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} disabled={disabled} title={title} onClick={() => ref.current?.click()}>
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow picking the same file again
          if (file) onFile(file);
        }}
      />
    </>
  );
}
