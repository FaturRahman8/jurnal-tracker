import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { db, secondaryAuth } from "../firebase";

export function useFirestoreData(enabled = true) {
  const [articles, setArticles] = useState([]);
  const [journals, setJournals] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) return;

    const qArticles = query(
      collection(db, "articles"),
      orderBy("createdAt", "desc")
    );
    const unsubArticles = onSnapshot(qArticles, (snap) => {
      setArticles(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    const qJournals = query(collection(db, "journals"), orderBy("name", "asc"));
    const unsubJournals = onSnapshot(qJournals, (snap) => {
      setJournals(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const qUsers = query(collection(db, "users"), orderBy("name", "asc"));
    const unsubUsers = onSnapshot(qUsers, (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubArticles();
      unsubJournals();
      unsubUsers();
    };
  }, [enabled]);

  const saveArticle = async (articleData, existingId = null) => {
    const normalizedEditors = Array.isArray(articleData.editors)
      ? articleData.editors
      : articleData.editorName
      ? [articleData.editorName]
      : [];

    const payload = {
      ...articleData,
      editors: normalizedEditors,
      editorName: normalizedEditors.join(", "),
      updatedAt: serverTimestamp(),
    };

    if (existingId) {
      await updateDoc(doc(db, "articles", existingId), payload);
    } else {
      await addDoc(collection(db, "articles"), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  };

  const deleteArticle = async (id) => {
    await deleteDoc(doc(db, "articles", id));
  };

  const addJournal = async (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    await addDoc(collection(db, "journals"), {
      name: cleanName,
      createdAt: serverTimestamp(),
    });
  };

  const updateJournal = async (id, name) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    await updateDoc(doc(db, "journals", id), { name: cleanName });
  };

  const deleteJournal = async (id) => {
    await deleteDoc(doc(db, "journals", id));
  };

  const addEditor = async ({ name, email, password }) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      cleanEmail,
      password
    );
    const newUid = cred.user.uid;
    await signOut(secondaryAuth);

    await setDoc(doc(db, "users", newUid), {
      name: cleanName,
      email: cleanEmail,
      role: "editor",
      createdAt: serverTimestamp(),
    });
  };

  const deleteEditor = async (uid) => {
    await deleteDoc(doc(db, "users", uid));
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
