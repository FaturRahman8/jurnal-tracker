import { BookOpen, LayoutDashboard, LogOut, Settings, Plus } from "lucide-react";

export default function Navbar({ user, activeView, setActiveView, onNewArticle, onLogout }) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-tight">
              Journal Tracker
            </h1>
            <span className="text-xs text-slate-500">
              {user.name} ({user.role === "admin" ? "Admin" : "Editor"})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView("dashboard")}
            className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 ${
              activeView === "dashboard"
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          {user.role === "admin" && (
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
              className="px-3 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5"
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