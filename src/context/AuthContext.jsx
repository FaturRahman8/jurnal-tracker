import { createContext, useContext, useEffect, useState } from "react";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { hashPassword } from "../utils/authHelper";

const AuthContext = createContext(null);
const SESSION_KEY = "journal_tracker_session";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    async function seedDefaultAdmin() {
      try {
        const q = query(collection(db, "users"), where("role", "==", "admin"));
        const snap = await getDocs(q);
        if (snap.empty) {
          const passwordHash = await hashPassword("admin123");
          await addDoc(collection(db, "users"), {
            username: "admin",
            name: "Admin Pemilik",
            role: "admin",
            passwordHash,
            isDefault: true,
            createdAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error("Gagal inisialisasi admin default:", err);
      } finally {
        setInitializing(false);
      }
    }
    seedDefaultAdmin();
  }, []);

  const login = async (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const q = query(collection(db, "users"), where("username", "==", cleanUser));
    const snap = await getDocs(q);

    if (snap.empty) {
      throw new Error("Username tidak ditemukan.");
    }

    const userDoc = snap.docs[0];
    const userData = userDoc.data();
    const inputHash = await hashPassword(password);

    if (userData.passwordHash !== inputHash) {
      throw new Error("Password salah.");
    }

    const sessionUser = {
      id: userDoc.id,
      username: userData.username,
      name: userData.name,
      role: userData.role,
    };
    setUser(sessionUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, initializing }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);