import { Link } from "react-router-dom";

const STEPS = [
  {
    title: "Acesso Inicial",
    content: ["Abra o navegador e acesse https://doafacil-ab7e4.web.app/"],
  },
  {
    title: "Tela de Boas-Vindas",
    content: [
      "Você verá uma breve descrição do aplicativo.",
      "Escolha entre:",
      "Cadastrar-se",
      "Entrar",
    ],
  },
  {
    title: "Cadastro de Usuário",
    content: [
      "Escolha entre email/senha ou conta Google.",
      "Preencha seu nome, email e senha ou confirme login social.",
      "Após confirmação, você será redirecionado ao Dashboard.",
    ],
  },
  {
    title: "Login",
    content: [
      "Insira seu email e senha ou confirme conta Google.",
      "Em caso de sucesso, irá ao Dashboard; em caso de falha, verá uma mensagem de erro.",
    ],
  },
  {
    title: "Dashboard (Home)",
    content: [
      "Aqui estão os atalhos para principais ações:",
      "Cadastrar Doação",
      "Visualizar Doações",
      "Minhas Doações",
      "Notificações",
      "Perfil",
      "Suporte",
      "Plano Premium",
    ],
  },
  {
    title: "Cadastro de Doação",
    content: [
      "Preencha o formulário com:",
      "Título (máx. 50 caracteres)",
      "Descrição (máx. 500 caracteres)",
      "Localização: digitar ou usar GPS",
      "Até 5 pares nome/valor",
      "Imagem do item",
      "Limite gratuito: 5 doações ativas.",
    ],
  },
  {
    title: "Visualizar Doações",
    content: [
      "a) Lista filtrada: palavra-chave, tipo de item ou “mais próximas”.",
      "b) Mapa interativo: clique nos marcadores para ver detalhes e solicitar.",
    ],
  },
  {
    title: "Solicitar Doação",
    content: [
      "Clique em “Quero esta doação”.",
      "Limite gratuito: 3 solicitações pendentes.",
      "O dono recebe notificação e decide aceitar ou recusar.",
    ],
  },
  {
    title: "Chat Integrado",
    content: [
      "Após aceitar, chat é criado entre doador e beneficiário.",
      "Combine horários e detalhes de retirada.",
    ],
  },
  {
    title: "Minhas Doações",
    content: [
      "Duas abas: Ativas e Concluídas.",
      "Doador ou beneficiário clica em “Concluir” para finalizar.",
    ],
  },
  {
    title: "Avaliação Pós-Doação",
    content: [
      "Ambos avaliam (1–5 estrelas + comentário).",
      "Avaliação aparece no perfil e fortalece a reputação.",
    ],
  },
  {
    title: "Suporte e Perfil",
    content: [
      "No Perfil acesse suporte, altere nome, veja notificações ou exclua conta.",
      "Em Suporte, envie ticket com assunto e descrição.",
    ],
  },
];

export default function HowTo() {
  return (
    <div className="page medium">
      <header className="page-head"><h1>Como usar o DoaFácil</h1></header>
      <section className="panel accordion">
        {STEPS.map(({ title, content }) => (
          <details key={title} name="como-usar">
            <summary>{title}</summary>
            <ul>{content.map((line) => <li key={line}>{line}</li>)}</ul>
          </details>
        ))}
      </section>
      <p className="center hint">Volte para a <Link to="/">Home</Link> a qualquer momento.</p>
    </div>
  );
}
