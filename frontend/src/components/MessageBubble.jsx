import ReactMarkdown from "react-markdown";

export default function MessageBubble({ message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent-600 px-4 py-2.5 text-sm text-white">
          {message.content}
        </div>
      </div>
    );
  }

  const pages = (message.sources || []).map((s) => s.page).filter(Boolean);

  return (
    <div className="flex justify-start">
      <div
        className={`max-w-[90%] rounded-2xl rounded-bl-md border px-4 py-3 ${
          message.error ? "border-red-200 bg-red-50 text-red-800" : "border-ink-200 bg-white"
        }`}
      >
        {message.error ? (
          <p className="text-sm">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-pre:bg-ink-900 prose-pre:text-ink-100">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
        {pages.length > 0 && (
          <p className="mt-2 border-t border-ink-100 pt-2 text-xs text-ink-500">
            Sources: {pages.length === 1 ? "page" : "pages"} {pages.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
