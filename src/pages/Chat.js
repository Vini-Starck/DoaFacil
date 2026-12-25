import { useEffect, useRef, useState } from "react";
import { collection, orderBy, query, where } from "firebase/firestore";
import { LuArrowLeft, LuSend } from "react-icons/lu";
import { Link, NavLink, useParams } from "react-router-dom";
import { Avatar, Empty, Loading } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { sendMessage } from "../lib/api";
import { db } from "../lib/firebase";
import { useAction, useLiveQuery, useUser } from "../lib/hooks";

const formatTime = (date) => date?.toDate().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function ChatItem({ chat, otherId, isActive }) {
  const other = useUser(otherId);
  return (
    <NavLink to={`/chat/${chat.id}`} replace className={`chat-item ${isActive ? "current" : ""}`}>
      <Avatar src={other?.photoURL} />
      <span>
        <strong>{other?.displayName || "Usuário"}</strong>
        <small>{chat.donationTitle}</small>
      </span>
    </NavLink>
  );
}

function Conversation({ chat, otherId, uid }) {
  const other = useUser(otherId);
  const [text, setText] = useState("");
  const [busy, run] = useAction();
  const list = useRef(null);
  const messages = useLiveQuery(
    () => query(collection(db, "chats", chat.id, "messages"), orderBy("createdAt", "asc")),
    chat.id
  );

  const total = messages?.length;
  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight;
  }, [total]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    run(async () => {
      await sendMessage(uid, chat.id, text.trim());
      setText("");
    }, "Não foi possível enviar a mensagem.");
  };

  return (
    <section className="conversation">
      <header>
        <Link to="/chat" className="icon-btn only-chat-mobile" aria-label="Voltar às conversas"><LuArrowLeft /></Link>
        <Link to={`/profile/${otherId}`} className="user-link">
          <Avatar src={other?.photoURL} />
          <span>
            <strong>{other?.displayName || "Usuário"}</strong>
            <small>Conversa sobre {chat.donationTitle}</small>
          </span>
        </Link>
      </header>
      <ul className="messages" ref={list}>
        {messages?.map((msg) => (
          <li key={msg.id} className={msg.senderId === uid ? "mine" : ""}>
            <p>{msg.text}</p>
            <time>{formatTime(msg.createdAt)}</time>
          </li>
        ))}
        {total === 0 && <Empty>Diga oi e combine a entrega.</Empty>}
      </ul>
      <form onSubmit={submit}>
        <input aria-label="Mensagem" placeholder="Digite sua mensagem…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn" disabled={busy || !text.trim()} aria-label="Enviar"><LuSend /></button>
      </form>
    </section>
  );
}

export default function Chat() {
  const { uid } = useAuth().currentUser;
  const { chatId } = useParams();
  const chats = useLiveQuery(
    () => query(collection(db, "chats"), where("users", "array-contains", uid), orderBy("createdAt", "desc")),
    uid
  );
  if (!chats) return <Loading />;

  const open = chats.filter((chat) => !chat.closed);
  const selected = open.find((chat) => chat.id === chatId) || open[0];
  const otherOf = (chat) => chat.users.find((id) => id !== uid);

  return (
    <div className={`chat ${chatId ? "has-selection" : ""}`}>
      <aside>
        <h1>Conversas</h1>
        {open.map((chat) => (
          <ChatItem key={chat.id} chat={chat} otherId={otherOf(chat)} isActive={chat === selected} />
        ))}
        {!selected && <Empty>Nenhuma conversa aberta. O chat começa quando um pedido é aceito.</Empty>}
      </aside>
      {selected && <Conversation key={selected.id} chat={selected} otherId={otherOf(selected)} uid={uid} />}
    </div>
  );
}
