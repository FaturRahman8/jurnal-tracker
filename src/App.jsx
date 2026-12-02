import { useMemo, useState } from "react";
import { ShieldCheck, UserCheck } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useFirestoreData } from "./hooks/useFirestoreData";
import {
  canUserEditArticle,
  getArticleEditors,
} from "./constants/workflow";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import StatsCards from "./components/StatsCards";
import EditorSummary from "./components/EditorSummary";
import FilterBar from "./components/FilterBar";
import ArticleTable from "./components/ArticleTable";
import ArticleModal from "./components/ArticleModal";
import AdminPanel from "./components/AdminPanel";

function AuthenticatedApp({ user, logout }) {
  const isAdmin = user.role === "admin";
  const {
    articles,
    journals,
    users,
    loading,
    saveArticle,
    deleteArticle,
    addJournal,
    updateJournal,
    deleteJournal,
    addEditor,
    deleteEditor,
  } = useFirestoreData(true);

  const [activeView, setActiveView] = useState("dashboard");
  const [editorScope, setEditorScope] = useState(isAdmin ? "all" : "mine");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    journal: "",
    stage: "",
    status: "",
  });

  const scopedArticles = useMemo(() => {
    if (isAdmin || editorScope === "all") return articles;
    const myName = user.name?.trim().toLowerCase();
    return articles.filter((art) =>
      getArticleEditors(art).some((ed) => ed.trim().toLowerCase() === myName)
    );
  }, [articles, isAdmin, editorScope, user.name]);

  const filteredArticles = useMemo(() => {
    return scopedArticles.filter((art) => {
      const q = filters.search.trim().toLowerCase();
      const editors = getArticleEditors(art);
      const matchSearch =
        !q ||
        art.articleId?.toLowerCase().includes(q) ||
        editors.some((ed) => ed.toLowerCase().includes(q));

      const matchJournal = !filters.journal || art.journal === filters.journal;
      const matchStage = !filters.stage || art.stage === filters.stage;

      let currentStatus = "";
      if (art.stage === "Submission")
        currentStatus = art.submission?.status || "";
      else if (art.stage === "Review") {
        const r = art.review?.activeRound || 1;
        currentStatus = art.review?.rounds?.[r]?.status || "";
      }
      const matchStatus = !filters.status || currentStatus === filters.status;

      return matchSearch && matchJournal && matchStage && matchStatus;
    });
  }, [scopedArticles, filters]);

  const handleOpenEdit = (art) => {
    if (!canUserEditArticle(art, user)) return;
    setEditingArticle(art);
    setModalOpen(true);
  };

  const handleQuickAdvance = async (article, nextStage) => {
    if (!canUserEditArticle(article, user)) return;
    await saveArticle({ ...article, stage: nextStage }, article.id);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar
        user={user}
        activeView={activeView}
        setActiveView={setActiveView}
        onNewArticle={() => {
          setEditingArticle(null);
          setModalOpen(true);
        }}
        onLogout={logout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Menyinkronkan data real-time...
          </div>
        ) : activeView === "admin" && isAdmin ? (
          <AdminPanel
            journals={journals}
            users={users}
            onAddJournal={addJournal}
            onUpdateJournal={updateJournal}
            onDeleteJournal={deleteJournal}
            onAddEditor={addEditor}
            onDeleteEditor={deleteEditor}
          />
        ) : (
          <>
            {isAdmin ? (
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center gap-3 text-indigo-900">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <div>
                  <h2 className="text-sm font-bold">Panel Pengawasan Admin</h2>
                  <p className="text-xs text-indigo-700">
                    Menampilkan seluruh artikel dari semua jurnal dan anggota tim.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-emerald-900">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h2 className="text-sm font-bold">
                      Ruang Kerja Editor: {user.name}
                    </h2>
                    <p className="text-xs text-emerald-700">
                      {editorScope === "mine"
                        ? "Menampilkan artikel di mana Anda terdaftar sebagai Editor."
                        : "Menampilkan seluruh artikel tim (artikel editor lain bersifat hanya lihat)."}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-emerald-200">
                  <button
                    type="button"
                    onClick={() => setEditorScope("mine")}
                    className={`px-3 py-1 rounded text-xs font-semibold transition ${
                      editorScope === "mine"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Artikel Saya
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorScope("all")}
                    className={`px-3 py-1 rounded text-xs font-semibold transition ${
                      editorScope === "all"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Semua Artikel Tim
                  </button>
                </div>
              </div>
            )}

            <StatsCards articles={scopedArticles} />

            {isAdmin && (
              <EditorSummary
                articles={articles}
                users={users}
                selectedEditor={filters.search}
                onSelectEditor={(name) =>
                  setFilters({ ...filters, search: name })
                }
              />
            )}

            <FilterBar
              filters={filters}
              setFilters={setFilters}
              journals={journals}
            />

            <ArticleTable
              articles={filteredArticles}
              currentUser={user}
              onEdit={handleOpenEdit}
              onDelete={(id) => {
                if (confirm("Hapus artikel ini secara permanen?")) {
                  deleteArticle(id);
                }
              }}
              onQuickAdvance={handleQuickAdvance}
            />
          </>
        )}
      </main>

      {modalOpen && (
        <ArticleModal
          article={editingArticle}
          journals={journals}
          users={users}
          currentUser={user}
          onClose={() => setModalOpen(false)}
          onSave={saveArticle}
        />
      )}
    </div>
  );
}

function MainApp() {
  const { user, logout } = useAuth();
  if (!user) return <Login />;
  return <AuthenticatedApp user={user} logout={logout} />;
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
