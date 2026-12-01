import { AlertTriangle, Bell, CheckCircle2, FileText } from "lucide-react";
import { evaluateArticleAlert } from "../utils/dateHelper";

export default function StatsCards({ articles }) {
  let escalationCount = 0;
  let overdueCount = 0;
  let approachingCount = 0;
  let publishedCount = 0;

  articles.forEach((art) => {
    if (art.stage === "Publication") publishedCount++;
    const { severity } = evaluateArticleAlert(art);
    if (severity === "escalation") escalationCount++;
    else if (severity === "overdue") overdueCount++;
    else if (severity === "approaching") approachingCount++;
  });

  const cards = [
    {
      title: "Total Artikel",
      value: articles.length,
      icon: FileText,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      title: "Eskalasi ke Atasan",
      value: escalationCount,
      icon: AlertTriangle,
      color: "text-red-600 bg-red-50",
      highlight: escalationCount > 0 ? "ring-2 ring-red-400" : "",
    },
    {
      title: "Pengingat / Lewat Tenggat",
      value: overdueCount + approachingCount,
      icon: Bell,
      color: "text-amber-600 bg-amber-50",
    },
    {
      title: "Tahap Publication",
      value: publishedCount,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.title}
            className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3.5 ${c.highlight || ""}`}
          >
            <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${c.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{c.title}</p>
              <p className="text-2xl font-bold text-slate-800">{c.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}