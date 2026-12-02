import { BookOpen, LayoutDashboard, LogOut, Settings, Plus } from "lucide-react";

export default function Navbar({
  user,
  activeView,
  setActiveView,
  onNewArticle,
  onLogout,
}) {
  const isAdmin = user.role === "admin";

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg text-white flex items-center justify-center ${
              isAdmin ? "bg-indigo-600" : "bg-emerald-600"
            }`}
          >
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-slate-800 leading-tight">
                Journal Tracker
              </h1>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  isAdmin
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {isAdmin ? "Admin" : "Editor"}
              </span>
            </div>
            <span className="text-xs text-slate-500">{user.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView("dashboard")}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 ${
              activeView === "dashboard"
                ? isAdmin
                  ? "bg-indigo-50 text-indigo-700"
                  : "bg-emerald-50 text-emerald-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isAdmin ? "Dashboard Utama" : "Ruang Kerja"}
            </span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveView("admin")}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 ${
                activeView === "admin"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Kelola Jurnal & Tim</span>
            </button>
          )}

          {activeView === "dashboard" && (
            <button
              onClick={onNewArticle}
              className={`px-3 py-2 rounded-lg text-sm font-medium text-white flex items-center gap-1.5 ${
                isAdmin
                  ? "bg-indigo-600 hover:bg-indigo-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Artikel Baru</span>
            </button>
          )}

          <button
            onClick={onLogout}
            title="Keluar"
            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
