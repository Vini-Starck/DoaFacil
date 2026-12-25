import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DonationCard from "../components/DonationCard";
import DonationModal from "../components/DonationModal";
import { toast } from "../components/Toaster";
import { Empty, Loading } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { DONATION_TYPES, filterDonations, OTHER_TYPE } from "../lib/donations";
import { useAvailableDonations } from "../lib/hooks";
import { getPosition } from "../lib/maps";

const DISTANCES = [5, 10, 25, 50, 100];

export default function Donations() {
  const { currentUser, userData } = useAuth();
  const { donations, hide } = useAvailableDonations(currentUser.uid);
  const [filters, setFilters] = useState({ term: "", city: "", type: "", maxKm: 0, nearest: false });
  const [position, setPosition] = useState(null);
  const [selected, setSelected] = useState(null);
  const set = (changes) => setFilters({ ...filters, ...changes });

  const needsPosition = (filters.nearest || filters.maxKm > 0) && !position;
  useEffect(() => {
    if (!needsPosition) return;
    getPosition().then(setPosition, (err) => {
      console.error(err);
      toast("Não foi possível obter sua localização para filtrar por distância.", "error");
    });
  }, [needsPosition]);

  const requestsLeft = userData?.requestsLeft;
  const visible = donations && filterDonations(donations, filters, position);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Doações disponíveis</h1>
        {requestsLeft > 0 && (
          <p>Você ainda pode solicitar {requestsLeft} {requestsLeft === 1 ? "doação" : "doações"}.</p>
        )}
        {requestsLeft <= 0 && (
          <p className="warning">Você atingiu o limite de solicitações. <Link to="/plans">Ver planos</Link></p>
        )}
      </header>

      <div className="filters">
        <input type="search" aria-label="Título ou descrição" placeholder="O que você procura?" value={filters.term} onChange={(e) => set({ term: e.target.value })} />
        <input type="search" aria-label="Cidade" placeholder="Cidade" value={filters.city} onChange={(e) => set({ city: e.target.value })} />
        <select aria-label="Tipo" value={filters.type} onChange={(e) => set({ type: e.target.value })}>
          <option value="">Todos os tipos</option>
          {[...DONATION_TYPES, OTHER_TYPE].map((type) => <option key={type}>{type}</option>)}
        </select>
        <select aria-label="Distância" value={filters.maxKm} onChange={(e) => set({ maxKm: Number(e.target.value) })}>
          <option value={0}>Qualquer distância</option>
          {DISTANCES.map((km) => <option key={km} value={km}>Até {km} km</option>)}
        </select>
        <label className="check">
          <input type="checkbox" checked={filters.nearest} onChange={(e) => set({ nearest: e.target.checked })} />
          <span>Mais próximas</span>
        </label>
      </div>

      {donations === undefined && <Loading />}
      {donations === null && <Empty>Não foi possível carregar as doações. Recarregue a página.</Empty>}
      {visible?.length === 0 && <Empty>Nenhuma doação encontrada.</Empty>}
      <div className="grid">
        {visible?.map((donation) => (
          <DonationCard key={donation.id} donation={donation} onClick={() => setSelected(donation)} />
        ))}
      </div>
      {selected && <DonationModal donation={selected} onClose={() => setSelected(null)} onReport={hide} />}
    </div>
  );
}
