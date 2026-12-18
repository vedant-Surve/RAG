import { useState } from "react";
import { SendHorizontal } from "lucide-react";

export default function ChatInput({ disabled, onSend }) {
  const [text, setText] = useState("");

  const submit = () => {
    const q = text.trim();
    if (!q || disabled) return;
    onSend(q);
    setText("");
  };

  return (
    <div className="border-t border-ink-200 bg-white p-4">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Ask a question about this PDF…"
          className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl border border-ink-300 px-3.5 py-2.5 text-sm outline-none focus:border-accent-600 focus:ring-1 focus:ring-accent-600"
          style={{ fieldSizing: "content" }}
        />
        <button
          onClick={submit}
          disabled={disabled || !text.trim()}
          aria-label="Send"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-600 text-white hover:bg-accent-700 disabled:opacity-40"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
    </div>
  );
}
