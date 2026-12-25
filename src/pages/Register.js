import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { serverTimestamp } from "firebase/firestore";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { Field } from "../components/ui";
import { auth } from "../lib/firebase";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [accepted, setAccepted] = useState(false);
  const bind = (name) => ({
    required: true,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const validate = ({ google }) => {
    if (!accepted) return "Você precisa aceitar os Termos de Uso para continuar.";
    if (google) return;
    if (!form.name.trim()) return "Preencha seu nome.";
    if (form.password !== form.confirm) return "As senhas não coincidem.";
  };

  const signIn = async () => {
    const { user } = await createUserWithEmailAndPassword(auth, form.email, form.password);
    await updateProfile(user, { displayName: form.name.trim() });
    return user;
  };

  return (
    <AuthCard
      title="Criar conta"
      submitLabel="Criar conta"
      googleLabel="Criar conta com Google"
      signIn={signIn}
      validate={validate}
      extra={{ acceptedTerms: true, termsAcceptedAt: serverTimestamp() }}
      footer={<>Já tem conta? <Link to="/login">Entrar</Link></>}
    >
      <Field label="Nome completo"><input autoComplete="name" {...bind("name")} /></Field>
      <Field label="Email"><input type="email" autoComplete="username" {...bind("email")} /></Field>
      <Field label="Senha"><input type="password" autoComplete="new-password" {...bind("password")} /></Field>
      <Field label="Confirmar senha"><input type="password" autoComplete="new-password" {...bind("confirm")} /></Field>
      <label className="check">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        <span>Li e aceito os <Link to="/terms" target="_blank">Termos de Uso</Link></span>
      </label>
    </AuthCard>
  );
}
