import { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "../lib/AuthContext";
import { hasRequested, reportDonation, requestDonation } from "../lib/api";
import { getExtraFields, STATUS_LABELS, timeAgo } from "../lib/donations";
import { db } from "../lib/firebase";
import { useAction, useAsync, useUser } from "../lib/hooks";
import { toast } from "./Toaster";
import { Modal, Rating, StorageImage, UserLink } from "./ui";

export default function DonationModal({ donation, onClose, onReport }) {
  const { currentUser, userData } = useAuth();
  const { uid } = currentUser;
  const creator = useUser(donation.userId);
  const alreadyRequested = useAsync(() => hasRequested(uid, donation.id), donation.id);
  const alreadyReported = useAsync(
    async () => (await getDoc(doc(db, "users", uid, "hiddenDonations", donation.id))).exists(),
    donation.id
  );
  const [justRequested, setJustRequested] = useState(false);
  const [busy, run] = useAction();
  const requested = alreadyRequested || justRequested;

  const handleRequest = () => {
    if (!userData) return toast("Usuário não encontrado.", "error");
    if (!(userData.requestsLeft > 0)) return toast("Você atingiu o limite de solicitações de doação.", "error");
    run(async () => {
      await requestDonation(currentUser, userData, donation);
      setJustRequested(true);
      toast("Solicitação enviada!");
    }, "Não foi possível enviar a solicitação.");
  };

  const handleReport = () =>
    run(async () => {
      await reportDonation(uid, donation.id);
      toast("Doação denunciada e ocultada para você.");
      onReport(donation.id);
      onClose();
    }, "Erro ao denunciar a doação. Tente novamente.");

  return (
    <Modal title={donation.title} onClose={onClose}>
      <StorageImage path={donation.imageUrl} alt={donation.title} />
      <div className="tags">
        <span className="tag">{STATUS_LABELS[donation.status]}</span>
        <span className="tag blue">{donation.donationType}</span>
      </div>
      <p>{donation.description}</p>
      <dl className="details">
        {donation.location && <div><dt>Localização</dt><dd>{donation.location}</dd></div>}
        {donation.distance < Infinity && <div><dt>Distância</dt><dd>{donation.distance.toFixed(1)} km</dd></div>}
        {getExtraFields(donation).map(({ name, value }) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
        {donation.createdAt && <div><dt>Publicada</dt><dd>{timeAgo(donation.createdAt.toDate())}</dd></div>}
      </dl>
      {creator && <UserLink uid={donation.userId} user={creator}><Rating value={creator.rating} /></UserLink>}
      <div className="stack">
        <button className="btn" onClick={handleRequest} disabled={busy || requested || alreadyRequested === undefined}>
          {requested ? "Solicitação enviada" : "Quero esta doação"}
        </button>
        {alreadyReported ? (
          <p className="hint">Você já denunciou esta doação.</p>
        ) : (
          <button className="btn ghost danger" onClick={handleReport} disabled={busy}>Denunciar e ocultar</button>
        )}
      </div>
    </Modal>
  );
}
