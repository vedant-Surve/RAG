import { useRef } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";

export default function Sidebar({ documents, selected, uploading, error, onSelect, onUpload, onDelete, onDismissError }) {
  const inputRef = useRef(null);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-ink-200 bg-ink-50">
      <div className="px-5 pb-4 pt-5">
        <h1 className="text-lg font-semibold tracking-tight">DocuMind</h1>
        <p className="mt-0.5 text-sm text-ink-500">Ask questions about your PDFs</p>
      </div>

      <div className="px-4">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => {
            onUpload(Array.from(e.target.files));
            e.target.value = "";
          }}
        />
        <button
          onClick={() => inputRef.current.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-accent-700 disabled:opacity-60"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? "Indexing PDF…" : "Upload PDF"}
        </button>
        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
            {error}
            <button onClick={onDismissError} className="ml-2 underline">Dismiss</button>
          </div>
        )}
      </div>

      <div className="mt-5 flex-1 overflow-y-auto px-2 pb-4">
        <p className="px-3 pb-1 text-xs font-medium text-ink-500">Your documents</p>
        {documents.length === 0 ? (
          <p className="px-3 py-2 text-sm text-ink-500">No PDFs yet. Upload one to begin.</p>
        ) : (
          <ul className="space-y-0.5">
            {documents.map((d) => (
              <li key={d.filename}>
                <div
                  className={`group flex items-center gap-2 rounded-lg px-3 py-2 ${
                    selected === d.filename ? "bg-accent-100" : "hover:bg-ink-100"
                  }`}
                >
                  <button
                    onClick={() => onSelect(d.filename)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    title={d.filename}
                  >
                    <FileText size={16} className="shrink-0 text-accent-700" />
                    <span className="truncate text-sm">{d.filename}</span>
                  </button>
                  <button
                    onClick={() => onDelete(d.filename)}
                    aria-label={`Delete ${d.filename}`}
                    className="rounded p-1 text-ink-500 hover:bg-white hover:text-red-600 focus:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
