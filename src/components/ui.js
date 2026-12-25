// Peças visuais pequenas usadas em várias telas.
import { useEffect, useRef, useState } from "react";
import { getDownloadURL, ref } from "firebase/storage";
import { LuImageOff, LuStar, LuX } from "react-icons/lu";
import { Link } from "react-router-dom";
import { storage } from "../lib/firebase";
import defaultAvatar from "../icons/avatar.webp";

export const Avatar = ({ src, size = 40 }) => (
  <img className="avatar" src={src || defaultAvatar} alt="" width={size} height={size} />
);

export const Rating = ({ value }) => (
  <span className="rating">
    {value != null && <LuStar aria-hidden />}
    {value != null ? Number(value).toFixed(1) : "Sem avaliação"}
  </span>
);

export const Field = ({ label, hint, children }) => (
  <label className="field">
    <span>
      {label}
      {hint && <small>{hint}</small>}
    </span>
    {children}
  </label>
);

export const Empty = ({ children }) => <p className="empty">{children}</p>;

export const Loading = ({ children = "Carregando…" }) => (
  <p className="empty" role="status">{children}</p>
);

export const UserLink = ({ uid, user, children }) => (
  <Link to={`/profile/${uid}`} className="user-link">
    <Avatar src={user?.photoURL} size={44} />
    <span>
      <strong>{user?.displayName || user?.email || "Usuário"}</strong>
      {children}
    </span>
  </Link>
);

export function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="modal-body">
        <header>
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <LuX />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

const urlCache = new Map();
const resolveUrl = (path) => {
  if (!urlCache.has(path)) {
    urlCache.set(path, getDownloadURL(ref(storage, path)).catch(() => null));
  }
  return urlCache.get(path);
};

/** Imagem guardada no Storage, a partir do caminho salvo na doação. */
export function StorageImage({ path, alt = "" }) {
  const [url, setUrl] = useState();
  useEffect(() => {
    let active = true;
    setUrl(undefined);
    Promise.resolve(path ? resolveUrl(path) : null).then((value) => active && setUrl(value));
    return () => {
      active = false;
    };
  }, [path]);

  return (
    <div className="photo">
      {url && <img src={url} alt={alt} loading="lazy" onError={() => setUrl(null)} />}
      {url === null && <LuImageOff aria-label="Sem imagem" />}
    </div>
  );
}
