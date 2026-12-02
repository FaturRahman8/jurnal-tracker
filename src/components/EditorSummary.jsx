import { Users } from "lucide-react";
import { getArticleEditors } from "../constants/workflow";
import { evaluateArticleAlert } from "../utils/dateHelper";

export default function EditorSummary({
  articles,
  users,
  selectedEditor,
  onSelectEditor,
}) {
  const editorNames = new Set(
    users.filter((u) => u.role === "editor").map((u) => u.name)
  );
  articles.forEach((art) => {
    getArticleEditors(art).forEach((name) => editorNames.add(name));
  });

  const summaryList = Array.from(editorNames).map((name) => {
    const owned = articles.filter((a) =>
      getArticleEditors(a).some(
        (ed) => ed.trim().toLowerCase() === name.trim().toLowerCase()
      )
    );
    let active = 0;
    let published = 0;
    let alertCount = 0;

    owned.forEach((art) => {
      if (art.stage === "Publication") published++;
      else active++;

      const { severity } = evaluateArticleAlert(art);
      if (severity === "escalation" || severity === "overdue") alertCount++;
    });

    return { name, total: owned.length, active, published, alertCount };
  });

  if (summaryList.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-800">
          <Users className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-bold">
            Rekap Beban Kerja Editor (Klik untuk Filter)
          </h2>
        </div>
        {selectedEditor && (
          <button
            onClick={() => onSelectEditor("")}
            className="text-xs text-indigo-600 hover:underline font-medium"
          >
            Tampilkan Semua Editor
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {summaryList.map((item) => {
          const isSelected =
            selectedEditor?.trim().toLowerCase() ===
            item.name.trim().toLowerCase();

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onSelectEditor(isSelected ? "" : item.name)}
              className={`p-3 rounded-lg border text-left transition ${
                isSelected
                  ? "bg-indigo-50 border-indigo-600"
                  : "bg-slate-50 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <div className="font-semibold text-sm text-slate-800">
                {item.name}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Aktif: <b>{item.active}</b> • Terbit: <b>{item.published}</b>
                </span>
                {item.alertCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold">
                    {item.alertCount} Peringatan
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
