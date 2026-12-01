export function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr, days) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const ny = date.getFullYear();
  const nm = String(date.getMonth() + 1).padStart(2, "0");
  const nd = String(date.getDate()).padStart(2, "0");
  return `${ny}-${nm}-${nd}`;
}

// Positif = sisa hari, 0 = hari ini, Negatif = lewat tenggat
export function diffDaysFromToday(targetDateStr) {
  if (!targetDateStr) return null;
  const [ty, tm, td] = targetDateStr.split("-").map(Number);
  const [cy, cm, cd] = getTodayStr().split("-").map(Number);
  const target = new Date(ty, tm - 1, td);
  const today = new Date(cy, cm - 1, cd);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatDateID(dateStr) {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

/**
 * Kalkulasi Pengingat Revisi Tahap SUBMISSION (Prelim):
 * - Batas Revisi Awal: +7 hari dari tanggal selesai prelim
 * - Pengingat 1 (3 hari): +3 hari setelah Batas Awal (+10 hari)
 * - Pengingat 2 (1 hari): +1 hari setelah Pengingat 1 (+11 hari)
 * - Eskalasi: lewat Pengingat 2 -> "Informasikan ke Atasan"
 */
export function getPrelimRevisionSchedule(tanggalSelesaiPrelim) {
  if (!tanggalSelesaiPrelim) return null;
  const batasAwal = addDays(tanggalSelesaiPrelim, 7);
  const pengingat1 = addDays(batasAwal, 3);
  const pengingat2 = addDays(pengingat1, 1);

  const today = getTodayStr();
  let state = { severity: "normal", label: "Masa Revisi Awal" };

  if (today > pengingat2) {
    state = { severity: "escalation", label: "Informasikan ke Atasan" };
  } else if (today >= pengingat2) {
    state = { severity: "overdue", label: "Pengingat 2 (1 Hari)" };
  } else if (today >= pengingat1) {
    state = { severity: "overdue", label: "Pengingat 1 (3 Hari)" };
  } else if (today >= batasAwal) {
    state = { severity: "overdue", label: "Jatuh Tempo Batas Awal" };
  } else if (diffDaysFromToday(batasAwal) <= 2) {
    state = { severity: "approaching", label: "Mendekati Batas Revisi" };
  }

  return { batasAwal, pengingat1, pengingat2, ...state };
}

/**
 * Kalkulasi Deadline Reviewer per Round:
 * - Belum Respon -> +3 hari dari tanggal masuk round
 * - Sudah Respon -> +10 hari dari tanggal masuk round
 * - Sudah Review -> tidak ada deadline
 */
export function getReviewerDeadline(tanggalMasukRound, status) {
  if (status === "Sudah Review") {
    return { deadline: null, severity: "normal", label: "Selesai" };
  }
  if (!tanggalMasukRound) {
    return { deadline: null, severity: "normal", label: "Isi Tgl Masuk Round" };
  }

  const days = status === "Belum Respon" ? 3 : 10;
  const deadline = addDays(tanggalMasukRound, days);
  const diff = diffDaysFromToday(deadline);

  if (diff < 0) {
    return {
      deadline,
      severity: "overdue",
      label: `Lewat ${Math.abs(diff)} hari`,
    };
  }
  if (diff <= 1) {
    return {
      deadline,
      severity: "approaching",
      label: diff === 0 ? "Jatuh tempo hari ini" : "Besok tenggat",
    };
  }
  return { deadline, severity: "normal", label: `Sisa ${diff} hari` };
}

/**
 * Kalkulasi Pengingat Revisi Tahap REVIEW:
 * - Batas Revisi Awal: +14 hari dari tanggal hasil review dikirim
 * - Pengingat 1 (7 hari): +7 hari setelah Batas Awal (+21 hari)
 * - Pengingat 2 (3 hari): +3 hari setelah Pengingat 1 (+24 hari)
 * - Pengingat 3 (1 hari): +1 hari setelah Pengingat 2 (+25 hari)
 * - Eskalasi: lewat Pengingat 3 -> "Informasikan ke Atasan"
 */
export function getReviewRevisionSchedule(tanggalKirimAuthor) {
  if (!tanggalKirimAuthor) return null;
  const batasAwal = addDays(tanggalKirimAuthor, 14);
  const pengingat1 = addDays(batasAwal, 7);
  const pengingat2 = addDays(pengingat1, 3);
  const pengingat3 = addDays(pengingat2, 1);

  const today = getTodayStr();
  let state = { severity: "normal", label: "Masa Revisi Awal" };

  if (today > pengingat3) {
    state = { severity: "escalation", label: "Informasikan ke Atasan" };
  } else if (today >= pengingat3) {
    state = { severity: "overdue", label: "Pengingat 3 (1 Hari)" };
  } else if (today >= pengingat2) {
    state = { severity: "overdue", label: "Pengingat 2 (3 Hari)" };
  } else if (today >= pengingat1) {
    state = { severity: "overdue", label: "Pengingat 1 (7 Hari)" };
  } else if (today >= batasAwal) {
    state = { severity: "overdue", label: "Jatuh Tempo Batas Awal" };
  } else if (diffDaysFromToday(batasAwal) <= 2) {
    state = { severity: "approaching", label: "Mendekati Batas Revisi" };
  }

  return { batasAwal, pengingat1, pengingat2, pengingat3, ...state };
}

/**
 * Evaluasi status & peringatan gabungan untuk tampilan baris dashboard & statistik
 */
export function evaluateArticleAlert(article) {
  const rank = { normal: 0, approaching: 1, overdue: 2, escalation: 3 };
  let highest = "normal";
  const badges = [];

  const pushBadge = (severity, text) => {
    if (rank[severity] > rank[highest]) highest = severity;
    badges.push({ severity, text });
  };

  if (article.stage === "Submission") {
    if (article.submission?.status === "Tunggu Revisi") {
      const sched = getPrelimRevisionSchedule(
        article.submission.tanggalSelesaiPrelim
      );
      if (sched) {
        pushBadge(sched.severity, `Revisi Prelim: ${sched.label}`);
      } else {
        pushBadge("approaching", "Isi Tgl Selesai Prelim");
      }
    }
  } else if (article.stage === "Review") {
    const rNum = article.review?.activeRound || 1;
    const round = article.review?.rounds?.[rNum];
    if (round) {
      if (round.status === "Tunggu Reviewer") {
        ["reviewer1", "reviewer2"].forEach((key, idx) => {
          const rev = round[key];
          if (rev && rev.status !== "Sudah Review") {
            const dl = getReviewerDeadline(round.tanggalMasukRound, rev.status);
            if (dl.severity !== "normal") {
              pushBadge(dl.severity, `Rev ${idx + 1} (R${rNum}): ${dl.label}`);
            }
          }
        });
      } else if (round.status === "Tunggu Revisi") {
        const sched = getReviewRevisionSchedule(round.tanggalKirimAuthor);
        if (sched) {
          pushBadge(sched.severity, `Revisi R${rNum}: ${sched.label}`);
        } else {
          pushBadge("approaching", `Isi Tgl Kirim R${rNum}`);
        }
      }
    }
  }

  return { severity: highest, badges };
}

export function getCurrentStatusLabel(article) {
  if (article.stage === "Submission") return article.submission?.status || "-";
  if (article.stage === "Review") {
    const rNum = article.review?.activeRound || 1;
    const rStatus = article.review?.rounds?.[rNum]?.status || "-";
    return `R${rNum} - ${rStatus}`;
  }
  return `Tahap ${article.stage}`;
}