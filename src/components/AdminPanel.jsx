import { useState } from "react";
import { BookMarked, Check, Edit2, Plus, Trash2, UserPlus, Users, X } from "lucide-react";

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

  const [editorForm, setEditorForm] = useState({
    name: "",
    username: "",
    password: "",
  });
  const [editorError, setEditorError] = useState("");

  const handleAddJournal = async (e) => {
    e.preventDefault();
    if (!newJournal.trim()) return;
    await onAddJournal(newJournal);
    setNewJournal("");
  };

  const handleSaveEditJournal = async (id) => {
    if (!editingJournalName.trim()) return;
    await onUpdateJournal(id, editingJournalName);
    setEditingJournalId(null);
  };

  const handleAddEditor = async (e) => {
    e.preventDefault();
    setEditorError("");
    try {
      await onAddEditor(editorForm);
      setEditorForm({ name: "", username: "", password: "" });
    } catch (err) {
      setEditorError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* MANAJEMEN JURNAL DINAMIS */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <BookMarked className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold">Manajemen Daftar Jurnal</h2>
        </div>

        <form onSubmit={handleAddJournal} className="flex gap-2">
          <input
            type="text"
            value={newJournal}
            onChange={(e) => setNewJournal(e.target.value)}
            placeholder="Nama jurnal baru (misal: JTI)"
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </form>

        <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {journals.map((j) => (
            <li
              key={j.id}
              className="px-3 py-2.5 flex items-center justify-between gap-2 text-sm"
            >
              {editingJournalId === j.id ? (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={editingJournalName}
                    onChange={(e) => setEditingJournalName(e.target.value)}
                    className="flex-1 px-2 py-1 border border-indigo-400 rounded text-sm"
                  />
                  <button
                    onClick={() => handleSaveEditJournal(j.id)}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingJournalId(null)}
                    className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="font-semibold text-slate-700">{j.name}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingJournalId(j.id);
                        setEditingJournalName(j.name);
                      }}
                      className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Hapus jurnal ${j.name}?`)) onDeleteJournal(j.id);
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* MANAJEMEN AKUN EDITOR */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 text-slate-800">
          <Users className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold">Manajemen Akun Editor</h2>
        </div>

        {editorError && (
          <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs">
            {editorError}
          </div>
        )}

        <form onSubmit={handleAddEditor} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            required
            placeholder="Nama Lengkap"
            value={editorForm.name}
            onChange={(e) => setEditorForm({ ...editorForm, name: e.target.value })}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            required
            placeholder="Username"
            value={editorForm.username}
            onChange={(e) => setEditorForm({ ...editorForm, username: e.target.value })}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={editorForm.password}
            onChange={(e) => setEditorForm({ ...editorForm, password: e.target.value })}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            className="sm:col-span-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> Tambah Akun Editor
          </button>
        </form>

        <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {users.map((u) => (
            <li
              key={u.id}
              className="px-3 py-2.5 flex items-center justify-between text-sm"
            >
              <div>
                <div className="font-semibold text-slate-800">{u.name}</div>
                <div className="text-xs text-slate-500">
                  @{u.username} •{" "}
                  <span className="uppercase font-medium text-indigo-600">
                    {u.role}
                  </span>
                </div>
              </div>
              {u.role !== "admin" && (
                <button
                  onClick={() => {
                    if (confirm(`Hapus akun editor ${u.name}?`)) onDeleteEditor(u.id);
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}