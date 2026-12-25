import { useState } from "react";
import { signOut } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { LuCamera } from "react-icons/lu";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConcludedModal from "../components/ConcludedModal";
import { toast } from "../components/Toaster";
import { Avatar, Empty, Loading, Rating, UserLink } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { deleteAccount, fetchDonation, hasRecentLogin, toData, updatePhoto, updateUser } from "../lib/api";
import { timeAgo } from "../lib/donations";
import { auth, db } from "../lib/firebase";
import { useAction, useAsync, useUser } from "../lib/hooks";

function ReviewCard({ review, onOpen }) {
  const author = useUser(review.fromUser);
  return (
    <article className="review">
      <UserLink uid={review.fromUser} user={author}><Rating value={review.stars} /></UserLink>
      {review.comment && <p>{review.comment}</p>}
      <footer>
        <time>{review.createdAt && timeAgo(review.createdAt.toDate())}</time>
        <button className="link" onClick={onOpen}>Ver doação</button>
      </footer>
    </article>
  );
}

function OwnerActions({ name }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(name);
  const [busy, run] = useAction();

  const saveName = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    run(async () => {
      await updateUser({ displayName: newName.trim() });
      setEditing(false);
    }, "Não foi possível salvar o nome.");
  };

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const removeAccount = () => {
    if (!hasRecentLogin()) {
      return toast("Por segurança, saia, entre de novo e então exclua a conta.", "error");
    }
    if (window.confirm("Tem certeza que deseja apagar sua conta e todos os seus dados?")) {
      run(deleteAccount, "Não foi possível excluir a conta.");
    }
  };

  return (
    <div className="stack">
      {editing ? (
        <form className="row" onSubmit={saveName}>
          <input aria-label="Nome" maxLength={50} value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
          <button className="btn" disabled={busy}>Salvar</button>
        </form>
      ) : (
        <button className="btn secondary" onClick={() => { setNewName(name); setEditing(true); }}>Editar nome</button>
      )}
      <Link className="btn secondary" to="/my-donations">Minhas doações</Link>
      <Link className="btn secondary" to="/chat">Chats</Link>
      <button className="btn ghost" onClick={logout}>Sair</button>
      <button className="btn ghost danger" disabled={busy} onClick={removeAccount}>Excluir conta</button>
    </div>
  );
}

export default function Profile() {
  const { uid } = useParams();
  const { currentUser, userData } = useAuth();
  const isOwn = uid === currentUser.uid;
  const other = useUser(isOwn ? null : uid);
  const [selected, setSelected] = useState(null);
  const [uploading, run] = useAction();
  const reviews = useAsync(async () => {
    const snap = await getDocs(query(collection(db, "avaliations"), where("toUser", "==", uid)));
    return snap.docs.map(toData);
  }, uid);

  const user = isOwn ? userData && { email: currentUser.email, ...userData } : other;
  if (user === undefined) return <Loading>Carregando perfil…</Loading>;
  if (!user) return <Empty>Usuário não encontrado.</Empty>;

  const changePhoto = ({ target: { files } }) =>
    files[0] && run(() => updatePhoto(files[0]), "Não foi possível trocar a foto.");

  const openDonation = (id) =>
    run(async () => {
      const donation = await fetchDonation(id);
      if (donation) setSelected(donation);
      else toast("Essa doação não existe mais.", "error");
    }, "Erro ao carregar a doação.");

  const photo = <Avatar src={user.photoURL} size={112} />;
  return (
    <div className="page profile">
      <section className="panel center">
        {isOwn ? (
          <label className="photo-edit" aria-busy={uploading}>
            {photo}
            <input type="file" accept="image/*" aria-label="Trocar foto" onChange={changePhoto} />
            <LuCamera aria-hidden />
          </label>
        ) : photo}
        <h1>{user.displayName || user.email}</h1>
        <p className="hint">{user.email}</p>
        <Rating value={user.rating} />
        {isOwn && <OwnerActions name={user.displayName || ""} />}
      </section>
      <section>
        <h2>Avaliações recebidas</h2>
        {reviews?.length === 0 && <Empty>Nenhuma avaliação ainda.</Empty>}
        {reviews?.map((review) => (
          <ReviewCard key={review.id} review={review} onOpen={() => openDonation(review.donationId)} />
        ))}
      </section>
      {selected && <ConcludedModal donation={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
