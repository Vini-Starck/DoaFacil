import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { collection, query, where } from "firebase/firestore";
import { LuBell, LuMenu, LuX } from "react-icons/lu";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { auth, db } from "../lib/firebase";
import { useLiveQuery } from "../lib/hooks";
import logo from "../icons/logo.png";
import { Avatar } from "./ui";

const NAV = [
  ["/dashboard", "Dashboard"],
  ["/como-usar", "Como usar"],
  ["/donations", "Doações"],
  ["/add-donation", "Doar"],
  ["/chat", "Chat"],
  ["/map", "Mapa"],
  ["/plans", "Planos"],
];

function NotificationBell({ uid }) {
  const unread = useLiveQuery(
    () => query(
      collection(db, "notifications"),
      where("toUser", "==", uid),
      where("status", "in", ["unread", "pending"])
    ),
    uid
  );
  const count = unread?.length ?? 0;
  return (
    <Link to="/notifications" className="icon-btn bell" aria-label={`Notificações: ${count} novas`}>
      <LuBell />
      {count > 0 && <span className="badge">{count > 9 ? "9+" : count}</span>}
    </Link>
  );
}

function ProfileMenu({ uid, photo }) {
  const [open, setOpen] = useState(false);
  const closeOnLeave = (e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false);
  return (
    <div className="menu" tabIndex={-1} onBlur={closeOnLeave}>
      <button className="avatar-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu do perfil">
        <Avatar src={photo} />
      </button>
      {open && (
        <div className="menu-list" onClick={() => setOpen(false)}>
          <Link to={`/profile/${uid}`}>Perfil</Link>
          <Link to="/plans">Planos</Link>
          <Link to="/donations">Doações</Link>
          <Link to="/my-donations">Minhas doações</Link>
          <button onClick={() => signOut(auth)}>Sair</button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { currentUser, userData } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="site-header">
      <Link to="/" className="logo">
        <img src={logo} alt="DoaFácil" width="161" height="40" />
      </Link>
      <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
        {NAV.map(([path, label]) => (
          <NavLink key={path} to={path}>{label}</NavLink>
        ))}
        {!currentUser && <NavLink to="/login" className="only-mobile">Entrar</NavLink>}
      </nav>
      <div className="header-actions">
        {currentUser ? (
          <>
            <NotificationBell uid={currentUser.uid} />
            <ProfileMenu uid={currentUser.uid} photo={userData?.photoURL || currentUser.photoURL} />
          </>
        ) : (
          <>
            <Link to="/login" className="btn ghost only-desktop">Entrar</Link>
            <Link to="/register" className="btn">Criar conta</Link>
          </>
        )}
        <button className="icon-btn only-mobile" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          {open ? <LuX /> : <LuMenu />}
        </button>
      </div>
    </header>
  );
}
