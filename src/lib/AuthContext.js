import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

/**
 * currentUser: conta autenticada (Firebase Auth) ou null.
 * userData: documento users/{uid} em tempo real. undefined = carregando, null = não existe.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState();
  const [userData, setUserData] = useState();

  useEffect(() => onAuthStateChanged(auth, setCurrentUser), []);

  const uid = currentUser?.uid;
  useEffect(() => {
    setUserData(undefined);
    if (!uid) return;
    return onSnapshot(
      doc(db, "users", uid),
      (snap) => setUserData(snap.data() ?? null),
      (err) => {
        console.error("Erro ao carregar usuário:", err);
        setUserData(null);
      }
    );
  }, [uid]);

  return (
    <AuthContext.Provider value={{ currentUser, userData }}>
      {currentUser !== undefined && children}
    </AuthContext.Provider>
  );
}
