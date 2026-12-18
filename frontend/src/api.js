import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

// Turn any axios failure into a message that can be shown to the user.
export function errorMessage(err) {
  if (err.response) {
    const detail = err.response.data?.detail;
    if (typeof detail === "string") return detail;
    return `Request failed (${err.response.status}).`;
  }
  return "Cannot reach the backend. Is it running on port 8000?";
}

export const listDocuments = () => api.get("/documents").then((r) => r.data);
export const uploadPdf = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/upload", form).then((r) => r.data);
};
export const deleteDocument = (filename) =>
  api.delete(`/documents/${encodeURIComponent(filename)}`).then((r) => r.data);
export const askQuestion = (question, filename) =>
  api.post("/chat", { question, filename }).then((r) => r.data);
