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