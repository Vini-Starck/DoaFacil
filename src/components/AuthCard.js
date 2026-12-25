import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { ensureUserDoc } from "../lib/api";
import { auth } from "../lib/firebase";
import { toast } from "./Toaster";

const ERRORS = {
  "auth/invalid-credential": "Email ou senha incorretos.",
  "auth/wrong-password": "Email ou senha incorretos.",
  "auth/user-not-found": "Email ou senha incorretos.",
  "auth/invalid-email": "Esse email não é válido.",
  "auth/email-already-in-use": "Já existe uma conta com esse email.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
  "auth/popup-closed-by-user": "A janela do Google foi fechada antes de terminar.",
  "auth/popup-blocked": "O navegador bloqueou a janela do Google.",
};

/**
 * Cartão de login e cadastro. `signIn` devolve o usuário; `extra` vai para o documento dele.
 * `validate` devolve uma mensagem de erro, ou nada se estiver tudo certo.
 */
export default function AuthCard({ title, submitLabel, googleLabel, signIn, extra, validate, footer, children }) {
  const navigate = useNavigate();

  const enter = async (getUser, error) => {
    if (error) return toast(error, "error");
    try {
      const user = await getUser();
      await ensureUserDoc(user, extra);
      navigate("/");
    } catch (err) {
      console.error(err);
      toast(ERRORS[err.code] || "Não foi possível entrar. Tente novamente.", "error");
    }
  };

  const withEmail = (e) => {
    e.preventDefault();
    enter(signIn, validate?.({ google: false }));
  };
  const withGoogle = () =>
    enter(async () => (await signInWithPopup(auth, new GoogleAuthProvider())).user, validate?.({ google: true }));

  return (
    <div className="page narrow">
      <section className="panel">
        <h1>{title}</h1>
        <form className="form" onSubmit={withEmail}>
          {children}
          <button className="btn">{submitLabel}</button>
        </form>
        <p className="divider">ou</p>
        <button className="btn ghost wide" onClick={withGoogle}>
          <FcGoogle aria-hidden /> {googleLabel}
        </button>
        <p className="center hint">{footer}</p>
      </section>
    </div>
  );
}
