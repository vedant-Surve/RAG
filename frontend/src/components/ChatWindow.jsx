import { useEffect, useRef } from "react";
import { FileText, Loader2 } from "lucide-react";
import MessageBubble from "./MessageBubble.jsx";
import ChatInput from "./ChatInput.jsx";

export default function ChatWindow({ selected, messages, loading, onSend }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, selected]);

  if (!selected) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-semibold tracking-tight">Welcome to DocuMind</h2>
          <p className="mt-3 text-ink-500">
            Upload a PDF from the sidebar, select it, and ask questions. Answers come only from the
            document you choose, with the page numbers they were found on.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-2 border-b border-ink-200 px-6 py-3">
        <FileText size={18} className="text-accent-700" />
        <h2 className="truncate text-sm font-medium">{selected}</h2>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 && (
            <p className="py-10 text-center text-ink-500">
              Ask anything about <span className="font-medium text-ink-700">{selected}</span>.
            </p>
          )}
          {messages.map((m, i) => (
            <MessageBubble key={i} message={m} />
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-ink-500">
              <Loader2 size={16} className="animate-spin" /> Searching the document…
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <ChatInput disabled={loading} onSend={onSend} />
    </main>
  );
}
