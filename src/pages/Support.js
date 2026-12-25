import { useState } from "react";
import { toast } from "../components/Toaster";
import { Field } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { createTicket } from "../lib/api";
import { useAction } from "../lib/hooks";

const CATEGORIES = [
  "Erro de Navegação",
  "Falha no Cadastro",
  "Problema de Pagamento",
  "Bug no Chat",
  "Sugestão de Funcionalidade",
  "Outro",
];
const EMPTY = { category: CATEGORIES[0], subject: "", message: "" };

export default function Support() {
  const { currentUser } = useAuth();
  const [ticket, setTicket] = useState(EMPTY);
  const [busy, run] = useAction();
  const bind = (name) => ({ value: ticket[name], onChange: (e) => setTicket({ ...ticket, [name]: e.target.value }) });

  const submit = (e) => {
    e.preventDefault();
    if (!ticket.subject.trim() || !ticket.message.trim()) return toast("Por favor, preencha todos os campos.", "error");
    run(async () => {
      await createTicket(currentUser, ticket);
      setTicket({ ...EMPTY, category: ticket.category });
      toast("Solicitação enviada com sucesso!");
    }, "Erro ao enviar solicitação. Tente novamente.");
  };

  return (
    <div className="page medium">
      <header className="page-head">
        <h1>Suporte</h1>
        <p>Selecione uma categoria e descreva com detalhes o problema ou a sugestão.</p>
      </header>
      <form className="panel form" onSubmit={submit}>
        <Field label="Categoria">
          <select {...bind("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label="Assunto"><input {...bind("subject")} placeholder="Resumo do problema" /></Field>
        <Field label="Descrição detalhada">
          <textarea {...bind("message")} rows={6} placeholder="Detalhe o erro, os passos para reproduzir ou sua sugestão…" />
        </Field>
        <button className="btn" disabled={busy}>Enviar solicitação</button>
      </form>
    </div>
  );
}
