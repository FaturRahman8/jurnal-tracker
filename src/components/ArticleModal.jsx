import { useState } from "react";
import { X, ArrowRight, AlertTriangle, Plus } from "lucide-react";
import {
  STAGES,
  SUBMISSION_STATUSES,
  REVIEW_STATUSES,
  REVIEWER_STATUSES,
  createEmptyArticle,
  createEmptyRound,
  getArticleEditors,
} from "../constants/workflow";
import {
  formatDateID,
  getPrelimRevisionSchedule,
  getReviewerDeadline,
  getReviewRevisionSchedule,
} from "../utils/dateHelper";

export default function ArticleModal({
  article,
  journals,
  users = [],
  currentUser,
  onClose,
  onSave,
}) {
  const isEditorRole = currentUser?.role === "editor";

  const [form, setForm] = useState(() => {
    if (!article) {
      const initial = createEmptyArticle(journals[0]?.name || "");
      if (isEditorRole && currentUser?.name) {
        initial.editors = [currentUser.name];
        initial.editorName = currentUser.name;
      }
      return initial;
    }

    const existingEditors = getArticleEditors(article);
    return {
      ...createEmptyArticle(journals[0]?.name || ""),
      ...article,
      editors: existingEditors,
      editorName: existingEditors.join(", "),
      review: {
        activeRound: article.review?.activeRound || 1,
        rounds: {
          1: { ...createEmptyRound(), ...(article.review?.rounds?.[1] || {}) },
          2: { ...createEmptyRound(), ...(article.review?.rounds?.[2] || {}) },
          3: { ...createEmptyRound(), ...(article.review?.rounds?.[3] || {}) },
        },
      },
    };
  });

  const [manualEditorInput, setManualEditorInput] = useState("");
  const [editorWarning, setEditorWarning] = useState("");
  const [selectedRoundTab, setSelectedRoundTab] = useState(
    form.review?.activeRound || 1
  );
  const [saving, setSaving] = useState(false);

  const registeredEditors = users.filter((u) => u.role === "editor");

  const addEditorName = (rawName) => {
    const clean = rawName.trim();
    if (!clean) return;
    setEditorWarning("");

    const exists = form.editors.some(
      (ed) => ed.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      const updated = [...form.editors, clean];
      setForm((prev) => ({
        ...prev,
        editors: updated,
        editorName: updated.join(", "),
      }));
    }
    setManualEditorInput("");
  };

  const removeEditorName = (nameToRemove) => {
    if (
      isEditorRole &&
      nameToRemove.trim().toLowerCase() ===
        currentUser?.name?.trim().toLowerCase()
    ) {
      setEditorWarning(
        "Anda tidak dapat menghapus nama Anda sendiri dari artikel yang sedang Anda tangani."
      );
      return;
    }

    const updated = form.editors.filter((ed) => ed !== nameToRemove);
    setForm((prev) => ({
      ...prev,
      editors: updated,
      editorName: updated.join(", "),
    }));
  };

  const updateSubmission = (field, value) => {
    setForm((prev) => ({
      ...prev,
      submission: { ...prev.submission, [field]: value },
    }));
  };

  const updateRound = (rNum, field, value) => {
    setForm((prev) => ({
      ...prev,
      review: {
        ...prev.review,
        rounds: {
          ...prev.review.rounds,
          [rNum]: { ...prev.review.rounds[rNum], [field]: value },
        },
      },
    }));
  };

  const updateReviewer = (rNum, revKey, status) => {
    setForm((prev) => ({
      ...prev,
      review: {
        ...prev.review,
        rounds: {
          ...prev.review.rounds,
          [rNum]: {
            ...prev.review.rounds[rNum],
            [revKey]: { status },
          },
        },
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.editors.length === 0) {
      setEditorWarning("Minimal harus memilih atau mengisi 1 nama editor.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        editorName: form.editors.join(", "),
      };
      await onSave(payload, article?.id || null);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const prelimSched =
    form.submission.status === "Tunggu Revisi"
      ? getPrelimRevisionSchedule(form.submission.tanggalSelesaiPrelim)
      : null;

  const currentRound = form.review.rounds[selectedRoundTab];
  const reviewSched =
    currentRound.status === "Tunggu Revisi"
      ? getReviewRevisionSchedule(currentRound.tanggalKirimAuthor)
      : null;

  const stageIdx = STAGES.indexOf(form.stage);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            {article
              ? `Edit Artikel: ${article.articleId}`
              : "Tambah Artikel Baru"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* ID & Jurnal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                ID Artikel *
              </label>
              <input
                type="text"
                required
                placeholder="001/VOICE"
                value={form.articleId}
                onChange={(e) =>
                  setForm({ ...form, articleId: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Jurnal *
              </label>
              <select
                required
                value={form.journal}
                onChange={(e) => setForm({ ...form, journal: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">-- Pilih Jurnal --</option>
                {journals.map((j) => (
                  <option key={j.id} value={j.name}>
                    {j.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-Editor */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Editor Penanggung Jawab * (Bisa lebih dari 1)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value=""
                onChange={(e) => addEditorName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">+ Pilih dari akun Editor...</option>
                {registeredEditors.map((ed) => (
                  <option key={ed.id} value={ed.name}>
                    {ed.name} (@{ed.username})
                  </option>
                ))}
              </select>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Atau ketik nama editor..."
                  value={manualEditorInput}
                  onChange={(e) => setManualEditorInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addEditorName(manualEditorInput);
                    }
                  }}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
                <button
                  type="button"
                  onClick={() => addEditorName(manualEditorInput)}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah
                </button>
              </div>
            </div>

            {form.editors.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {form.editors.map((edName) => (
                  <span
                    key={edName}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700"
                  >
                    <span>{edName}</span>
                    <button
                      type="button"
                      onClick={() => removeEditorName(edName)}
                      title="Hapus editor ini"
                      className="hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Belum ada editor yang dipilih.
              </p>
            )}

            {editorWarning && (
              <p className="text-xs text-red-600 font-medium">{editorWarning}</p>
            )}
          </div>

          {/* Pemilih Tahap */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Tahap Saat Ini
            </label>
            <div className="flex flex-wrap gap-2">
              {STAGES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm({ ...form, stage: st })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    form.stage === st
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* DETAIL TAHAP SUBMISSION */}
          {form.stage === "Submission" && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-slate-800">
                Detail Tahap Submission (Prelim)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tanggal Artikel Masuk
                  </label>
                  <input
                    type="date"
                    value={form.submission.tanggalMasuk}
                    onChange={(e) =>
                      updateSubmission("tanggalMasuk", e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tgl Selesai Preliminary
                  </label>
                  <input
                    type="date"
                    value={form.submission.tanggalSelesaiPrelim}
                    onChange={(e) =>
                      updateSubmission("tanggalSelesaiPrelim", e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Status Submission
                  </label>
                  <select
                    value={form.submission.status}
                    onChange={(e) => updateSubmission("status", e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {SUBMISSION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {form.submission.status === "Lanjut Tahap Review" && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, stage: "Review" })}
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  Pindahkan langsung ke Tahap Review{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {prelimSched && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Jadwal Pengingat Revisi Preliminary</span>
                    <span
                      className={
                        prelimSched.severity === "escalation"
                          ? "text-red-600 flex items-center gap-1"
                          : "text-indigo-600"
                      }
                    >
                      {prelimSched.severity === "escalation" && (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {prelimSched.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-slate-600">
                    <div>
                      Batas Awal: <b>{formatDateID(prelimSched.batasAwal)}</b>
                    </div>
                    <div>
                      Pengingat 1: <b>{formatDateID(prelimSched.pengingat1)}</b>
                    </div>
                    <div>
                      Pengingat 2: <b>{formatDateID(prelimSched.pengingat2)}</b>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DETAIL TAHAP REVIEW (3 ROUND) */}
          {form.stage === "Review" && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setSelectedRoundTab(r);
                        setForm((prev) => ({
                          ...prev,
                          review: { ...prev.review, activeRound: r },
                        }));
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        selectedRoundTab === r
                          ? "bg-indigo-600 text-white"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      Round {r}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500">
                  Round Aktif: <b>Round {form.review.activeRound}</b>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tgl Masuk Round {selectedRoundTab}
                  </label>
                  <input
                    type="date"
                    value={currentRound.tanggalMasukRound}
                    onChange={(e) =>
                      updateRound(
                        selectedRoundTab,
                        "tanggalMasukRound",
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tgl Hasil Review Dikirim
                  </label>
                  <input
                    type="date"
                    value={currentRound.tanggalKirimAuthor}
                    onChange={(e) =>
                      updateRound(
                        selectedRoundTab,
                        "tanggalKirimAuthor",
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Status Round {selectedRoundTab}
                  </label>
                  <select
                    value={currentRound.status}
                    onChange={(e) =>
                      updateRound(selectedRoundTab, "status", e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {REVIEW_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {["reviewer1", "reviewer2"].map((key, idx) => {
                  const status = currentRound[key]?.status || "Belum Respon";
                  const dl = getReviewerDeadline(
                    currentRound.tanggalMasukRound,
                    status
                  );
                  return (
                    <div
                      key={key}
                      className="p-3 rounded-lg bg-white border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Reviewer {idx + 1}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            dl.severity === "overdue"
                              ? "text-red-600"
                              : dl.severity === "approaching"
                              ? "text-amber-600"
                              : "text-slate-500"
                          }`}
                        >
                          {dl.deadline
                            ? `${formatDateID(dl.deadline)} (${dl.label})`
                            : dl.label}
                        </span>
                      </div>
                      <select
                        value={status}
                        onChange={(e) =>
                          updateReviewer(selectedRoundTab, key, e.target.value)
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        {REVIEWER_STATUSES.map((rs) => (
                          <option key={rs} value={rs}>
                            {rs}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              {currentRound.status === "Lanjut Tahap Copyediting" && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, stage: "Copyediting" })}
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  Pindahkan langsung ke Tahap Copyediting{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {reviewSched && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Jadwal Pengingat Revisi Round {selectedRoundTab}</span>
                    <span
                      className={
                        reviewSched.severity === "escalation"
                          ? "text-red-600 flex items-center gap-1"
                          : "text-indigo-600"
                      }
                    >
                      {reviewSched.severity === "escalation" && (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {reviewSched.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-slate-600">
                    <div>
                      Batas Awal: <b>{formatDateID(reviewSched.batasAwal)}</b>
                    </div>
                    <div>
                      Pengingat 1: <b>{formatDateID(reviewSched.pengingat1)}</b>
                    </div>
                    <div>
                      Pengingat 2: <b>{formatDateID(reviewSched.pengingat2)}</b>
                    </div>
                    <div>
                      Pengingat 3: <b>{formatDateID(reviewSched.pengingat3)}</b>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAHAP COPYEDITING, PRODUCTION, PUBLICATION */}
          {["Copyediting", "Production", "Publication"].includes(form.stage) && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-emerald-900">
                  Artikel berada di tahap {form.stage}
                </h3>
                <p className="text-xs text-emerald-700">
                  Tidak ada kolom tambahan pada tahap ini.
                </p>
              </div>
              {stageIdx < STAGES.length - 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, stage: STAGES[stageIdx + 1] })
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  Lanjut ke {STAGES[stageIdx + 1]}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Artikel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
