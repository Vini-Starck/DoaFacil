import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "../components/Toaster";
import { useAuth } from "../lib/AuthContext";
import { addPlanCredits } from "../lib/api";

const PLANS = [
  { id: "basic", title: "Plano Básico", requests: 3, donations: 5, price: 5, bill: "bill_D0WQ1QCmdQy3jNuhxuQCQXgB" },
  { id: "intermediate", title: "Plano Intermediário", requests: 5, donations: 10, price: 9, bill: "bill_PzyaRUsCEAhE6x1upm5nBEb5" },
  { id: "advanced", title: "Plano Avançado", requests: 10, donations: 20, price: 15, bill: "bill_rDCKMeunrucwNJeCqJtCdayA" },
];

const formatPrice = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const paymentUrl = ({ id, bill }) => {
  const returnUrl = `${window.location.origin}/plans?plan=${id}&status=success`;
  return `https://www.abacatepay.com/pay/${bill}?redirect_url=${encodeURIComponent(returnUrl)}`;
};

export default function Plans() {
  const { uid } = useAuth().currentUser;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const handled = useRef(false);

  // ATENÇÃO: o crédito depende só da URL de retorno, sem confirmar o pagamento.
  // Antes de cobrar de verdade, mova isso para um webhook no servidor.
  useEffect(() => {
    const plan = params.get("status") === "success" && PLANS.find(({ id }) => id === params.get("plan"));
    if (!plan || handled.current) return;
    handled.current = true;
    navigate("/plans", { replace: true });
    addPlanCredits(uid, plan).then(
      () => toast(`${plan.title} ativado! +${plan.requests} solicitações e +${plan.donations} doações.`),
      (err) => {
        console.error(err);
        toast("Não foi possível atualizar seu plano.", "error");
      }
    );
  }, [params, uid, navigate]);

  return (
    <div className="page">
      <header className="page-head"><h1>Escolha seu plano</h1></header>
      <div className="plans">
        {PLANS.map((plan) => (
          <section key={plan.id} className="panel">
            <h2>{plan.title}</h2>
            <p className="price">{formatPrice(plan.price)}</p>
            <p>+{plan.requests} solicitações de doação<br />+{plan.donations} doações</p>
            <a className="btn" href={paymentUrl(plan)}>Comprar</a>
          </section>
        ))}
      </div>
    </div>
  );
}
