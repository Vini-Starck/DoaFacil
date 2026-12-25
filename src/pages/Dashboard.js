import {
  LuBell, LuCircleHelp, LuFileText, LuGift, LuLifeBuoy, LuMap, LuMessageCircle, LuPackage, LuSearch, LuStar, LuUser,
} from "react-icons/lu";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function Dashboard() {
  const { currentUser, userData } = useAuth();
  const name = (userData?.displayName || currentUser.displayName || "").split(" ")[0];
  const items = [
    ["/add-donation", "Cadastrar doação", LuGift],
    ["/donations", "Visualizar doações", LuSearch],
    ["/my-donations", "Minhas doações", LuPackage],
    ["/map", "Mapa de doações", LuMap],
    ["/chat", "Chat", LuMessageCircle],
    ["/notifications", "Notificações", LuBell],
    [`/profile/${currentUser.uid}`, "Perfil", LuUser],
    ["/como-usar", "Como usar", LuCircleHelp],
    ["/support", "Suporte", LuLifeBuoy],
    ["/terms", "Termos de Uso", LuFileText],
    ["/plans", "Planos", LuStar],
  ];

  return (
    <div className="page">
      <header className="page-head">
        <h1>{name ? `Olá, ${name}` : "Dashboard"}</h1>
        {userData && (
          <p>
            Você ainda pode fazer {userData.donationsLeft ?? 0} doações e {userData.requestsLeft ?? 0} solicitações.
          </p>
        )}
      </header>
      <nav className="tiles">
        {items.map(([path, label, Icon]) => (
          <Link key={path} to={path}><Icon aria-hidden />{label}</Link>
        ))}
      </nav>
    </div>
  );
}
