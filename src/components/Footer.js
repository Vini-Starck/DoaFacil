import { Link } from "react-router-dom";
import logo from "../icons/logo.png";

export default function Footer() {
  return (
    <footer className="site-footer">
      <Link to="/"><img src={logo} alt="DoaFácil" width="129" height="32" loading="lazy" /></Link>
      <nav>
        <Link to="/">Sobre</Link>
        <Link to="/support">Suporte</Link>
        <Link to="/terms">Termos de Uso</Link>
      </nav>
      <p>
        © {new Date().getFullYear()} Todos os direitos reservados. Desenvolvido por{" "}
        <a href="https://starck-portifolio.web.app/" target="_blank" rel="noopener noreferrer">Vinícius Starck</a>
      </p>
    </footer>
  );
}
