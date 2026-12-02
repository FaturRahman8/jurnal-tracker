import { ArrowRight, Edit3, Trash2, AlertTriangle, Lock } from "lucide-react";
import {
  STAGES,
  canUserEditArticle,
  getArticleEditors,
} from "../constants/workflow";
import {
  evaluateArticleAlert,
  formatDateID,
  getCurrentStatusLabel,
} from "../utils/dateHelper";

const BADGE_STYLE = {
  escalation: "bg-red-600 text-white font-semibold animate-pulse",
  overdue: "bg-amber-100 text-amber-800 border border-amber-300",
  approaching: "bg-sky-100 text-sky-800 border border-sky-300",
  normal: "bg-slate-100 text-slate-600",
};

const STAGE_COLOR = {
  Submission: "bg-slate-100 text-slate-700",
  Review: "bg-indigo-100 text-indigo-700",
  Copyediting: "bg-purple-100 text-purple-700",
  Production: "bg-amber-100 text-amber-700",
  Publication: "bg-emerald-100 text-emerald-700",
};

export default function ArticleTable({
  articles,
  currentUser,
  onEdit,
  onDelete,
  onQuickAdvance,
}) {
  const isAdmin = currentUser?.role === "admin";

  if (articles.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
        Belum ada artikel yang cocok dengan filter saat ini.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
            <th className="py-3 px-4">ID & Jurnal</th>
            <th className="py-3 px-4">Editor</th>
            <th className="py-3 px-4">Tahap</th>
            <th className="py-3 px-4">Status Saat Ini</th>
            <th className="py-3 px-4">Pengingat / Tenggat</th>
            <th className="py-3 px-4 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {articles.map((art) => {
            const alert = evaluateArticleAlert(art);
            const editors = getArticleEditors(art);
            const canEdit = canUserEditArticle(art, currentUser);
            const stageIdx = STAGES.indexOf(art.stage);
            const canQuickNext =
              canEdit &&
              ["Copyediting", "Production"].includes(art.stage) &&
              stageIdx < STAGES.length - 1;

            return (
              <tr
                key={art.id}
                className={`hover:bg-slate-50 transition ${
                  alert.severity === "escalation" ? "bg-red-50/60" : ""
                }`}
              >
                <td className="py-3 px-4">
                  <div className="font-semibold text-slate-800">
                    {art.articleId}
                  </div>
                  <div className="text-xs text-slate-500">
                    {art.journal} • Masuk:{" "}
                    {formatDateID(art.submission?.tanggalMasuk)}
                  </div>
                </td>

                <td className="py-3 px-4">
                  {editors.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {editors.map((edName) => {
                        const isMe =
                          edName.trim().toLowerCase() ===
                          currentUser?.name?.trim().toLowerCase();
                        return (
                          <span
                            key={edName}
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              isMe
                                ? "bg-emerald-100 text-emerald-700 font-semibold"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {edName}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </td>

                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      STAGE_COLOR[art.stage] || "bg-slate-100"
                    }`}
                  >
                    {art.stage}
                  </span>
                </td>

                <td className="py-3 px-4 text-slate-700 font-medium">
                  {getCurrentStatusLabel(art)}
                </td>

                <td className="py-3 px-4">
                  {alert.badges.length === 0 ? (
                    <span className="text-xs text-slate-400">Aman</span>
                  ) : (
                    <div className="flex flex-col gap-1 items-start">
                      {alert.badges.map((b, i) => (
                        <span
                          key={i}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${
                            BADGE_STYLE[b.severity]
                          }`}
                        >
                          {b.severity === "escalation" && (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          {b.text}
                        </span>
                      ))}
                    </div>
                  )}
                </td>

                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1.5">
                    {canQuickNext && (
                      <button
                        onClick={() => onQuickAdvance(art, STAGES[stageIdx + 1])}
                        title={`Lanjut ke ${STAGES[stageIdx + 1]}`}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-medium flex items-center gap-1"
                      >
                        <span>{STAGES[stageIdx + 1]}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {canEdit ? (
                      <button
                        onClick={() => onEdit(art)}
                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                        title="Edit / Update Tahap"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span
                        title="Hanya Admin dan Editor artikel ini yang dapat mengedit"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs bg-slate-100 text-slate-400"
                      >
                        <Lock className="w-3 h-3" /> Hanya Lihat
                      </span>
                    )}

                    {isAdmin && (
                      <button
                        onClick={() => onDelete(art.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Hapus Artikel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
