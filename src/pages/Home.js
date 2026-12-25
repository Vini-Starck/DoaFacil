import {
  LuGift, LuRefrigerator, LuShirt, LuSmartphone, LuSofa, LuToyBrick, LuUtensils,
} from "react-icons/lu";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

const HIVE = [
  ["Roupas", LuShirt], ["Móveis", LuSofa], ["Alimentos", LuUtensils], ["Brinquedos", LuToyBrick],
  ["Eletrônicos", LuSmartphone], ["Eletrodomésticos", LuRefrigerator], ["E mais", LuGift],
];

const STEPS = [
  "Cadastre-se gratuitamente",
  "Publique ou encontre doações",
  "Converse e combine a entrega",
  "Avalie e inspire outros!",
];

const OFFERS = [
  ["Sustentabilidade", "Contribuímos para a redução de resíduos, incentivando a reutilização de itens e promovendo a economia circular."],
  ["Conexão comunitária", "Aproximamos pessoas, permitindo que quem deseja doar e quem precisa se conectem de forma simples e rápida."],
  ["Transparência", "Todas as doações ficam registradas, do pedido à entrega, com avaliações dos dois lados."],
  ["Facilidade", "Interface intuitiva, cadastro rápido e acompanhamento das doações em tempo real."],
];

export default function Home() {
  const { currentUser } = useAuth();
  const [primary, secondary, final] = currentUser
    ? [["/donations", "Ver doações"], ["/como-usar", "Como usar"], ["/add-donation", "Quero doar agora"]]
    : [["/register", "Criar conta"], ["/login", "Entrar"], ["/register", "Criar conta grátis"]];

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>Conectando pessoas para transformar doações em oportunidades.</h1>
          <p>Encontre perto de você o que precisa, ou dê um novo destino ao que não usa mais.</p>
          <div className="row">
            <Link className="btn" to={primary[0]}>{primary[1]}</Link>
            <Link className="btn ghost" to={secondary[0]}>{secondary[1]}</Link>
          </div>
        </div>
        <ul className="hive">
          {HIVE.map(([label, Icon]) => (
            <li key={label}><Icon aria-hidden /><span>{label}</span></li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Como funciona</h2>
        <ol className="steps">
          {STEPS.map((text, i) => <li key={text}><span>{i + 1}</span>{text}</li>)}
        </ol>
      </section>

      <section className="split">
        <div>
          <h2>Nossa missão</h2>
          <p>
            O <strong>DoaFácil</strong> facilita a doação de itens, reduz o desperdício e estimula a solidariedade
            na comunidade. Queremos transformar doações em oportunidades, com desenvolvimento sustentável e mais
            qualidade de vida.
          </p>
          <ul>
            <li>Reduzir o desperdício e incentivar a reutilização</li>
            <li>Aproximar quem quer doar de quem precisa</li>
            <li>Promover impacto social e ambiental positivo</li>
          </ul>
        </div>
        <dl>
          {OFFERS.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
      </section>

      <section className="cta">
        <h2>Junte-se a nós!</h2>
        <p>Faça parte de uma rede colaborativa que transforma vidas. Doando ou divulgando, seu gesto faz a diferença.</p>
        <Link className="btn" to={final[0]}>{final[1]}</Link>
      </section>
    </div>
  );
}
