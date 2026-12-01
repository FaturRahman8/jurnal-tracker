import { useEffect, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import { DEFAULT_JOURNALS } from "../constants/workflow";
import { hashPassword } from "../utils/authHelper";

export function useFirestoreData(isAuthenticated) {
  const [articles, setArticles] = useState([]);
  const [journals, setJournals] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const seededJournalsRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const unsubArticles = onSnapshot(
      query(collection(db, "articles"), orderBy("updatedAt", "desc")),
      (snap) => {
        setArticles(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      }
    );

    const unsubJournals = onSnapshot(
      query(collection(db, "journals"), orderBy("name", "asc")),
      async (snap) => {
        if (snap.empty && !seededJournalsRef.current) {
          seededJournalsRef.current = true;
          for (const name of DEFAULT_JOURNALS) {
            await addDoc(collection(db, "journals"), {
              name,
              createdAt: new Date().toISOString(),
            });
          }
        } else {
          setJournals(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      }
    );

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubArticles();
      unsubJournals();
      unsubUsers();
    };
  }, [isAuthenticated]);

  // CRUD Artikel
  const saveArticle = async (articleData, existingId = null) => {
    const payload = {
      ...articleData,
      updatedAt: new Date().toISOString(),
    };
    if (existingId) {
      await updateDoc(doc(db, "articles", existingId), payload);
    } else {
      await addDoc(collection(db, "articles"), {
        ...payload,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const deleteArticle = async (id) => {
    await deleteDoc(doc(db, "articles", id));
  };

  // CRUD Jurnal Dinamis
  const addJournal = async (name) => {
    const clean = name.trim().toUpperCase();
    if (!clean) return;
    await addDoc(collection(db, "journals"), {
      name: clean,
      createdAt: new Date().toISOString(),
    });
  };

  const updateJournal = async (id, newName) => {
    const clean = newName.trim().toUpperCase();
    if (!clean) return;
    await updateDoc(doc(db, "journals", id), { name: clean });
  };

  const deleteJournal = async (id) => {
    await deleteDoc(doc(db, "journals", id));
  };

  // CRUD Akun Editor
  const addEditor = async ({ username, name, password }) => {
    const cleanUser = username.trim().toLowerCase();
    if (users.some((u) => u.username === cleanUser)) {
      throw new Error("Username sudah digunakan.");
    }
    const passwordHash = await hashPassword(password);
    await addDoc(collection(db, "users"), {
      username: cleanUser,
      name: name.trim(),
      role: "editor",
      passwordHash,
      createdAt: new Date().toISOString(),
    });
  };

  const deleteEditor = async (id) => {
    await deleteDoc(doc(db, "users", id));
  };

  return {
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
  };
}