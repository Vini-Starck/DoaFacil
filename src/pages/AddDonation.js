import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DonationForm, { EMPTY_DONATION } from "../components/DonationForm";
import { toast } from "../components/Toaster";
import { Loading } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { createDonation } from "../lib/api";

const DRAFT_KEY = "addDonationForm";

const loadDraft = () => {
  try {
    return { ...EMPTY_DONATION, ...JSON.parse(localStorage.getItem(DRAFT_KEY)) };
  } catch {
    return EMPTY_DONATION;
  }
};

export default function AddDonation() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [draft] = useState(loadDraft);
  const [saving, setSaving] = useState(false);
  const saveDraft = useCallback((form) => localStorage.setItem(DRAFT_KEY, JSON.stringify(form)), []);

  if (userData === undefined) return <Loading />;
  const left = userData?.donationsLeft ?? 0;

  // `saving` mantém o formulário na tela quando a última doação disponível está sendo enviada.
  if (left <= 0 && !saving) {
    return (
      <div className="page narrow">
        <section className="panel center">
          <h1>Limite de doações atingido</h1>
          <p>Você esgotou seu limite de doações. Adquira um novo plano para continuar ajudando!</p>
          <Link className="btn" to="/plans">Ver planos</Link>
        </section>
      </div>
    );
  }

  const handleSubmit = async (form, file) => {
    setSaving(true);
    try {
      await createDonation(form, file);
    } catch (err) {
      setSaving(false);
      throw err;
    }
    localStorage.removeItem(DRAFT_KEY);
    toast("Doação cadastrada!");
    navigate("/my-donations");
  };

  return (
    <div className="page medium">
      <header className="page-head">
        <h1>Fazer uma doação</h1>
        <p>Doações restantes: <strong>{left}</strong></p>
      </header>
      <section className="panel">
        <DonationForm
          initial={draft}
          submitLabel="Cadastrar doação"
          errorMessage="Erro ao cadastrar doação."
          onChange={saveDraft}
          onSubmit={handleSubmit}
        />
      </section>
    </div>
  );
}
