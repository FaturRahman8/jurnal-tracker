import { useState } from "react";
import { Plus, Trash2, Edit3, Check, X, BookOpen, Users } from "lucide-react";

export default function AdminPanel({
  journals,
  users,
  onAddJournal,
  onUpdateJournal,
  onDeleteJournal,
  onAddEditor,
  onDeleteEditor,
}) {
  const [newJournal, setNewJournal] = useState("");
  const [editingJournalId, setEditingJournalId] = useState(null);
  const [editingJournalName, setEditingJournalName] = useState("");

  const [editorName, setEditorName] = useState("");
  const [editorEmail, setEditorEmail] = useState("");
  const [editorPassword, setEditorPassword] = useState("");
  const [editorMsg, setEditorMsg] = useState({ type: "", text: "" });
  const [creatingEditor, setCreatingEditor] = useState(false);

  const handleCreateJournal = async (e) => {
    e.preventDefault();
    if (!newJournal.trim()) return;
    await onAddJournal(newJournal);
    setNewJournal("");
  };

  const handleCreateEditor = async (e) => {
    e.preventDefault();
    setEditorMsg({ type: "", text: "" });

    if (editorPassword.length < 6) {
      setEditorMsg({
        type: "error",
        text: "Password minimal harus terdiri dari 6 karakter.",
      });
      return;
    }

    setCreatingEditor(true);
    try {
      await onAddEditor({
        name: editorName,
        email: editorEmail,
        password: editorPassword,
      });
      setEditorName("");
      setEditorEmail("");
      setEditorPassword("");
      setEditorMsg({
        type: "success",
        text: "Akun Editor berhasil dibuat dan siap digunakan login.",
      });
    } catch (err) {
      const code = err?.code || "";
      const text = code.includes("auth/email-already-in-use")
        ? "Email tersebut sudah terdaftar pada akun lain."
        : "Gagal membuat akun Editor. Periksa format email dan koneksi Anda.";
      setEditorMsg({ type: "error", text });
    } finally {
      setCreatingEditor(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Manajemen Daftar Jurnal */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold">Kelola Daftar Jurnal</h2>
        </div>

        <form onSubmit={handleCreateJournal} className="flex gap-2">
          <input
            type="text"
            required
            placeholder="Nama jurnal baru, misal: JESSI"
            value={newJournal}
            onChange={(e) => setNewJournal(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {journals.length === 0 ? (
            <p className="p-4 text-xs text-slate-400 text-center">
              Belum ada jurnal terdaftar.
            </p>
          ) : (
            journals.map((j) => (
              <div
                key={j.id}
                className="p-3 flex items-center justify-between gap-2 text-sm"
              >
                {editingJournalId === j.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={editingJournalName}
                      onChange={(e) => setEditingJournalName(e.target.value)}
                      className="flex-1 px-2.5 py-1 text-sm border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateJournal(j.id, editingJournalName);
                        setEditingJournalId(null);
                      }}
                      className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingJournalId(null)}
                      className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-medium text-slate-700">{j.name}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJournalId(j.id);
                          setEditingJournalName(j.name);
                        }}
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded"
                        title="Ubah Nama Jurnal"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Hapus jurnal "${j.name}"?`)) {
                            onDeleteJournal(j.id);
                          }
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        title="Hapus Jurnal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Manajemen Akun Tim */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <Users className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold">Kelola Akun Tim</h2>
        </div>

        <form onSubmit={handleCreateEditor} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Nama Lengkap"
              value={editorName}
              onChange={(e) => setEditorName(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="email"
              required
              placeholder="Email Editor"
              value={editorEmail}
              onChange={(e) => setEditorEmail(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password min. 6 karakter"
              value={editorPassword}
              onChange={(e) => setEditorPassword(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          {editorMsg.text && (
            <p
              className={`text-xs font-medium ${
                editorMsg.type === "error" ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {editorMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={creatingEditor}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{creatingEditor ? "Mendaftarkan..." : "Tambah Editor"}</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-3 flex items-center justify-between gap-2 text-sm"
            >
              <div>
                <div className="font-semibold text-slate-800 flex items-center gap-2">
                  <span>{u.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      u.role === "admin"
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{u.email}</div>
              </div>

              {u.role !== "admin" && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        `Nonaktifkan dan hapus akses Editor "${u.name}" dari sistem?`
                      )
                    ) {
                      onDeleteEditor(u.id);
                    }
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  title="Hapus Akses Editor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
