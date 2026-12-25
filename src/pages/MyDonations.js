import { useState } from "react";
import { collection, or, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import ConcludedModal from "../components/ConcludedModal";
import DonationCard from "../components/DonationCard";
import { toast } from "../components/Toaster";
import { Empty, Loading } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { concludeDonation, deleteDonation, giveUpDonation } from "../lib/api";
import { db } from "../lib/firebase";
import { useAction, useLiveQuery } from "../lib/hooks";

export default function MyDonations() {
  const { uid } = useAuth().currentUser;
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [busy, run] = useAction();
  const donations = useLiveQuery(
    () => query(collection(db, "donationItems"), or(where("userId", "==", uid), where("beneficiary", "==", uid))),
    uid
  );
  if (!donations) return <Loading />;

  const confirmAndRun = (question, action, success, failure) =>
    window.confirm(question) && run(async () => {
      await action();
      toast(success);
    }, failure);

  const conclude = (d) => confirmAndRun(
    "Deseja concluir esta doação?",
    () => concludeDonation(d),
    "Doação concluída e solicitações de avaliação enviadas.",
    "Erro ao concluir a doação."
  );
  const giveUp = (d) => confirmAndRun(
    "Deseja desistir desta doação?",
    () => giveUpDonation(d.id),
    "Você desistiu da doação.",
    "Erro ao desistir da doação. Tente novamente."
  );
  const remove = (d) => confirmAndRun(
    "Excluir esta doação?",
    () => deleteDonation(d.id),
    "Doação excluída.",
    "Erro ao excluir."
  );

  const edit = (d) => navigate(`/edit-donation/${d.id}`);
  const inProgress = donations.filter((d) => d.status === "em andamento");
  const concluded = donations.filter((d) => d.status === "concluido");
  const active = donations.filter((d) => d.userId === uid && !inProgress.includes(d) && !concluded.includes(d));

  const sections = [
    ["Ativas", "Nenhuma doação ativa.", active, (d) => (
      <DonationCard key={d.id} donation={d} onClick={() => edit(d)}>
        <button className="btn secondary small" onClick={() => edit(d)}>Editar</button>
        <button className="btn ghost danger small" disabled={busy} onClick={() => remove(d)}>Excluir</button>
      </DonationCard>
    )],
    ["Em andamento", "Nenhuma doação em andamento.", inProgress, (d) => {
      const isOwner = d.userId === uid;
      return (
        <DonationCard key={d.id} donation={d} note={isOwner ? "Você está doando" : "Você vai receber"}>
          <button className="btn small" disabled={busy} onClick={() => conclude(d)}>
            {isOwner ? "Concluir" : "Recebi a doação"}
          </button>
          {!isOwner && (
            <button className="btn ghost danger small" disabled={busy} onClick={() => giveUp(d)}>Desistir</button>
          )}
        </DonationCard>
      );
    }],
    ["Concluídas", "Nenhuma doação concluída.", concluded, (d) => (
      <DonationCard key={d.id} donation={d} onClick={() => setSelected(d)} />
    )],
  ];

  return (
    <div className="page">
      <header className="page-head"><h1>Minhas doações</h1></header>
      {sections.map(([title, emptyText, items, renderCard]) => (
        <section key={title} className="group">
          <h2>{title} <span className="count">{items.length}</span></h2>
          {items.length ? <div className="grid">{items.map(renderCard)}</div> : <Empty>{emptyText}</Empty>}
        </section>
      ))}
      {selected && <ConcludedModal donation={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
