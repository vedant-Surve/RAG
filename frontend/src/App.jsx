import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import { askQuestion, deleteDocument, errorMessage, listDocuments, uploadPdf } from "./api.js";

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [chats, setChats] = useState({}); // filename -> messages, so each PDF keeps its own chat
  const [pending, setPending] = useState({}); // filename -> true while waiting for an answer
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const refresh = () => listDocuments().then(setDocuments);

  useEffect(() => {
    refresh().catch((e) => setError(errorMessage(e)));
  }, []);

  const addMessage = (filename, message) =>
    setChats((c) => ({ ...c, [filename]: [...(c[filename] || []), message] }));

  const handleUpload = async (files) => {
    setUploading(true);
    setError("");
    for (const file of files) {
      try {
        const result = await uploadPdf(file);
        await refresh();
        setSelected(result.filename);
      } catch (e) {
        setError(`${file.name}: ${errorMessage(e)}`);
      }
    }
    setUploading(false);
  };

  const handleDelete = async (filename) => {
    if (!window.confirm(`Delete "${filename}"? This removes the PDF and its index.`)) return;
    try {
      await deleteDocument(filename);
      setChats(({ [filename]: _removed, ...rest }) => rest);
      if (selected === filename) setSelected(null);
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const handleSend = async (question) => {
    const filename = selected;
    addMessage(filename, { role: "user", content: question });
    setPending((p) => ({ ...p, [filename]: true }));
    try {
      const data = await askQuestion(question, filename);
      addMessage(filename, { role: "assistant", content: data.answer, sources: data.sources });
    } catch (e) {
      addMessage(filename, { role: "assistant", content: errorMessage(e), error: true });
    } finally {
      setPending((p) => ({ ...p, [filename]: false }));
    }
  };

  return (
    <div className="flex h-full">
      <Sidebar
        documents={documents}
        selected={selected}
        uploading={uploading}
        error={error}
        onSelect={setSelected}
        onUpload={handleUpload}
        onDelete={handleDelete}
        onDismissError={() => setError("")}
      />
      <ChatWindow
        selected={selected}
        messages={chats[selected] || []}
        loading={!!pending[selected]}
        onSend={handleSend}
      />
    </div>
  );
}
