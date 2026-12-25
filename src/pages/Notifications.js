import { useState } from "react";
import { collection, orderBy, query, where } from "firebase/firestore";
import { LuStar } from "react-icons/lu";
import { Link } from "react-router-dom";
import { toast } from "../components/Toaster";
import { Empty, Loading, Modal, Rating, StorageImage, UserLink } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { acceptRequest, declineRequest, fetchDonation, markSeen, rateUser } from "../lib/api";
import { timeAgo } from "../lib/donations";
import { db } from "../lib/firebase";
import { useAction, useAsync, useLiveQuery, useUser } from "../lib/hooks";

const REQUEST_STATUS = { pending: "Pendente", accepted: "Aceita", declined: "Recusada" };

function RatingModal({ notif, uid, onClose }) {
  const target = useUser(notif.fromUser);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, run] = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await rateUser(uid, notif, stars, comment);
      toast("Avaliação enviada!");
      onClose();
    }, "Erro ao enviar avaliação.");
  };

  return (
    <Modal title={`Avalie ${target?.displayName || target?.email || "o usuário"}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={n <= stars ? "on" : ""}
              aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
              aria-pressed={n === stars}
              onClick={() => setStars(n)}
            >
              <LuStar />
            </button>
          ))}
        </div>
        <textarea rows={3} aria-label="Comentário" placeholder="Comentário (opcional)" value={comment} onChange={(e) => setComment(e.target.value)} />
        <button className="btn" disabled={!stars || busy}>Enviar avaliação</button>
      </form>
    </Modal>
  );
}

function RequestCard({ notif, user }) {
  const donation = useAsync(() => fetchDonation(notif.donationId), notif.donationId);
  const [busy, run] = useAction();

  const accept = () =>
    run(async () => {
      const accepted = await acceptRequest(user, notif);
      if (accepted) toast("Solicitação aceita, demais recusadas e chat criado!");
      else toast("Esta doação não está mais disponível.", "error");
    }, "Erro ao aceitar a solicitação.");
  const decline = () =>
    run(async () => {
      await declineRequest(user, notif);
      toast("Solicitação recusada.");
    }, "Erro ao recusar a solicitação.");

  return (
    <>
      <UserLink uid={notif.fromUser} user={{ displayName: notif.fromUserName, photoURL: notif.fromUserPhoto }}>
        <Rating value={notif.fromUserRating} />
      </UserLink>
      <div className="request">
        {donation?.imageUrl && <StorageImage path={donation.imageUrl} alt={notif.donationTitle} />}
        <p>Quer receber <Link to="/my-donations">{notif.donationTitle}</Link>.</p>
      </div>
      {notif.status === "pending" ? (
        <div className="row">
          <button className="btn small" disabled={busy} onClick={accept}>Aceitar</button>
          <button className="btn ghost danger small" disabled={busy} onClick={decline}>Recusar</button>
        </div>
      ) : (
        <span className="tag">{REQUEST_STATUS[notif.status] || notif.status}</span>
      )}
    </>
  );
}

function NotificationBody({ notif, user, onRate }) {
  switch (notif.type) {
    case "requestDonation":
      return <RequestCard notif={notif} user={user} />;
    case "requestAccepted":
      return (
        <>
          <p>
            <strong>{notif.fromUserName}</strong> aceitou sua solicitação para <strong>{notif.donationTitle}</strong>.
            Agora vocês podem conversar!
          </p>
          <div className="row">
            <Link className="btn small" to={`/chat/${notif.chatId}`}>Ir para o chat</Link>
            {notif.status !== "seen" && (
              <button className="btn ghost small" onClick={() => markSeen(notif.id).catch(console.error)}>OK</button>
            )}
          </div>
        </>
      );
    case "requestDeclined":
      return (
        <>
          <p>{notif.message}</p>
          {notif.status !== "seen" && (
            <button className="btn ghost small" onClick={() => markSeen(notif.id).catch(console.error)}>OK</button>
          )}
        </>
      );
    case "donationAccepted":
      return (
        <p>
          Você aceitou a solicitação de <strong>{notif.fromUserName}</strong> para a doação{" "}
          <strong>{notif.donationTitle}</strong>.
        </p>
      );
    default:
      return (
        <>
          <p>{notif.message}</p>
          {notif.status === "pending" && (
            <button className="btn small" onClick={() => onRate(notif)}>Avaliar usuário</button>
          )}
        </>
      );
  }
}

// Os outros tipos que existem no banco (ex.: chatRequest) não têm conteúdo para mostrar.
const VISIBLE_TYPES = ["requestDonation", "requestAccepted", "requestDeclined", "donationAccepted", "chatClosedEvaluate"];

export default function Notifications() {
  const { currentUser } = useAuth();
  const { uid } = currentUser;
  const [rating, setRating] = useState(null);
  const all = useLiveQuery(
    () => query(collection(db, "notifications"), where("toUser", "==", uid), orderBy("createdAt", "desc")),
    uid
  );
  if (!all) return <Loading />;
  const notifications = all.filter((n) => VISIBLE_TYPES.includes(n.type));

  return (
    <div className="page medium">
      <header className="page-head"><h1>Notificações</h1></header>
      {notifications.length === 0 && <Empty>Nenhuma notificação.</Empty>}
      <ul className="feed">
        {notifications.map((notif) => (
          <li key={notif.id} className={["pending", "unread"].includes(notif.status) ? "new" : ""}>
            <NotificationBody notif={notif} user={currentUser} onRate={setRating} />
            {notif.createdAt && <time>{timeAgo(notif.createdAt.toDate())}</time>}
          </li>
        ))}
      </ul>
      {rating && <RatingModal notif={rating} uid={uid} onClose={() => setRating(null)} />}
    </div>
  );
}
