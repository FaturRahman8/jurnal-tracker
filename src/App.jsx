import { useMemo, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useFirestoreData } from "./hooks/useFirestoreData";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import StatsCards from "./components/StatsCards";
import FilterBar from "./components/FilterBar";
import ArticleTable from "./components/ArticleTable";
import ArticleModal from "./components/ArticleModal";
import AdminPanel from "./components/AdminPanel";

function MainApp() {
  const { user, logout } = useAuth();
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
  } = useFirestoreData(!!user);

  const [activeView, setActiveView] = useState("dashboard");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    journal: "",
    stage: "",
    status: "",
  });

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      const q = filters.search.trim().toLowerCase();
      const matchSearch =
        !q ||
        art.articleId?.toLowerCase().includes(q) ||
        art.editorName?.toLowerCase().includes(q);

      const matchJournal = !filters.journal || art.journal === filters.journal;
      const matchStage = !filters.stage || art.stage === filters.stage;

      let currentStatus = "";
      if (art.stage === "Submission") currentStatus = art.submission?.status || "";
      else if (art.stage === "Review") {
        const r = art.review?.activeRound || 1;
        currentStatus = art.review?.rounds?.[r]?.status || "";
      }
      const matchStatus = !filters.status || currentStatus === filters.status;

      return matchSearch && matchJournal && matchStage && matchStatus;
    });
  }, [articles, filters]);

  if (!user) return <Login />;

  const handleQuickAdvance = async (article, nextStage) => {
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
        ) : activeView === "admin" && user.role === "admin" ? (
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
            <StatsCards articles={articles} />
            <FilterBar
              filters={filters}
              setFilters={setFilters}
              journals={journals}
            />
            <ArticleTable
              articles={filteredArticles}
              isAdmin={user.role === "admin"}
              onEdit={(art) => {
                setEditingArticle(art);
                setModalOpen(true);
              }}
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
          onClose={() => setModalOpen(false)}
          onSave={saveArticle}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}