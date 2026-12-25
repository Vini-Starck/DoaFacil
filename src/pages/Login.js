import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { Field } from "../components/ui";
import { auth } from "../lib/firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AuthCard
      title="Entrar"
      submitLabel="Entrar"
      googleLabel="Entrar com Google"
      signIn={async () => (await signInWithEmailAndPassword(auth, email, password)).user}
      footer={<>Não tem conta? <Link to="/register">Cadastre-se</Link></>}
    >
      <Field label="Email">
        <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Senha">
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
    </AuthCard>
  );
}
