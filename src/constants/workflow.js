export const STAGES = [
  "Submission",
  "Review",
  "Copyediting",
  "Production",
  "Publication",
];

export const SUBMISSION_STATUSES = [
  "Tunggu Turnitin",
  "Tunggu Preliminary",
  "Tunggu Revisi",
  "Lanjut Tahap Review",
  "Ditolak",
];

export const REVIEW_STATUSES = [
  "Tunggu Reviewer",
  "Tunggu Revisi",
  "Lanjut Round berikutnya",
  "Lanjut Tahap Copyediting",
  "Ditolak",
];

export const REVIEWER_STATUSES = [
  "Belum Respon",
  "Sudah Respon",
  "Sudah Review",
];

export const DEFAULT_JOURNALS = ["VOICE", "JESSI", "INTEC"];

export const createEmptyRound = () => ({
  tanggalMasukRound: "",
  tanggalKirimAuthor: "",
  status: "Tunggu Reviewer",
  reviewer1: { status: "Belum Respon" },
  reviewer2: { status: "Belum Respon" },
});

export const createEmptyArticle = (defaultJournal = "") => ({
  articleId: "",
  journal: defaultJournal,
  editors: [],
  editorName: "",
  stage: "Submission",
  submission: {
    tanggalMasuk: new Date().toISOString().split("T")[0],
    tanggalSelesaiPrelim: "",
    status: "Tunggu Turnitin",
  },
  review: {
    activeRound: 1,
    rounds: {
      1: createEmptyRound(),
      2: createEmptyRound(),
      3: createEmptyRound(),
    },
  },
});

export function getArticleEditors(article) {
  if (Array.isArray(article?.editors) && article.editors.length > 0) {
    return article.editors;
  }
  if (article?.editorName && article.editorName.trim()) {
    return article.editorName
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function canUserEditArticle(article, user) {
  if (!user) return false;
  if (user.role === "admin") return true;
  const editors = getArticleEditors(article);
  const currentName = user.name?.trim().toLowerCase();
  return editors.some((ed) => ed.trim().toLowerCase() === currentName);
}
