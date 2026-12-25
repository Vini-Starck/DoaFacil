import { useCallback, useEffect, useState } from "react";
import { collection, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { toast } from "../components/Toaster";
import { fetchUser, toData } from "./api";
import { db } from "./firebase";

/** Executa uma ação assíncrona mostrando erro em toast. Retorna [emAndamento, executar]. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (action, errorMessage) => {
    setBusy(true);
    try {
      return await action();
    } catch (err) {
      console.error(errorMessage, err);
      toast(errorMessage, "error");
    } finally {
      setBusy(false);
    }
  }, []);
  return [busy, run];
}

/** Escuta uma consulta do Firestore. Retorna null enquanto carrega. */
export function useLiveQuery(buildQuery, key) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    setItems(null);
    if (!key) return;
    return onSnapshot(
      buildQuery(),
      (snap) => setItems(snap.docs.map(toData)),
      (err) => {
        console.error("Erro ao escutar consulta:", err);
        setItems([]);
      }
    );
    // A consulta depende apenas de `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return items;
}

/** Carrega um valor assíncrono. Retorna undefined enquanto carrega e null em caso de erro. */
export function useAsync(load, key) {
  const [value, setValue] = useState();
  useEffect(() => {
    let active = true;
    setValue(undefined);
    if (!key) return;
    load()
      .catch((err) => {
        console.error("Erro ao carregar dados:", err);
        return null;
      })
      .then((result) => active && setValue(result));
    return () => {
      active = false;
    };
    // O carregamento depende apenas de `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return value;
}

export const useUser = (uid) => useAsync(() => fetchUser(uid), uid);

/** Doações que o usuário pode pedir: disponíveis, de outras pessoas e não denunciadas por ele. */
export function useAvailableDonations(uid) {
  const [hidden, setHidden] = useState([]);
  const donations = useAsync(async () => {
    const [items, reported] = await Promise.all([
      getDocs(query(collection(db, "donationItems"), where("status", "==", "disponível"))),
      getDocs(collection(db, "users", uid, "hiddenDonations")),
    ]);
    const reportedIds = new Set(reported.docs.map((d) => d.id));
    return items.docs.map(toData).filter((d) => d.userId !== uid && !reportedIds.has(d.id));
  }, uid);

  return {
    donations: donations?.filter((d) => !hidden.includes(d.id)) ?? donations,
    hide: (id) => setHidden((ids) => [...ids, id]),
  };
}
