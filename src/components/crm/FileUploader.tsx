"use client";

import { UploadCloud, FileText } from "lucide-react";

interface FileUploaderProps {
  label: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
  helperText?: string;
  progress?: number | null;
}

export function FileUploader({
  label,
  accept,
  file,
  onChange,
  helperText,
  progress = null
}: FileUploaderProps) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080b13] px-4 py-5 text-center transition-colors hover:border-[#ff641c]/50">
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div className="flex items-center gap-2 text-xs font-medium text-[#f8fafc]">
          <FileText className="h-4 w-4 text-[#ff641c]" />
          <span className="max-w-[220px] truncate">{file.name}</span>
        </div>
      ) : (
        <>
          <UploadCloud className="h-6 w-6 text-[#ff641c]" />
          <span className="mt-2 text-xs font-semibold text-[#f8fafc]">{label}</span>
          {helperText && <span className="mt-0.5 text-[11px] text-[#9aa4b7]">{helperText}</span>}
        </>
      )}
      {progress !== null && progress > 0 && (
        <div className="mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[#ff641c] transition-all"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      )}
    </label>
  );
}
