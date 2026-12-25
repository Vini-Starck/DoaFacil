// Regras e formatação de doações, sem dependência do Firebase.

export const DONATION_TYPES = [
  "Alimentos",
  "Brinquedos",
  "Roupas",
  "Móveis",
  "Eletrônicos",
  "Eletrodomésticos",
];
export const OTHER_TYPE = "Outros";

export const STATUS_LABELS = {
  disponível: "Disponível",
  "em andamento": "Em andamento",
  concluido: "Concluída",
};

const SYSTEM_FIELDS = new Set([
  "id", "title", "description", "imageUrl", "location", "latitude", "longitude",
  "city", "donationType", "userId", "status", "createdAt", "updatedAt",
  "beneficiary", "acceptedAt", "expirationAt", "concludedAt", "reportCount", "distance",
]);

/** Campos livres que o doador adicionou, como [{ name, value }]. */
export const getExtraFields = (donation) =>
  Object.entries(donation)
    .filter(([name]) => !SYSTEM_FIELDS.has(name))
    .map(([name, value]) => ({ name, value: String(value) }));

/** Converte [{ name, value }] em objeto, sem deixar sobrescrever campos do sistema. */
export const toExtraObject = (fields) =>
  Object.fromEntries(
    fields
      .filter(({ name, value }) => name && value && !SYSTEM_FIELDS.has(name))
      .map(({ name, value }) => [name, value])
  );

const plural = (n, one, many) => `${n} ${n === 1 ? one : many} atrás`;

export function timeAgo(date, now = Date.now()) {
  const minutes = Math.floor((now - date) / 60000);
  if (minutes < 1) return "agora mesmo";
  if (minutes < 60) return plural(minutes, "minuto", "minutos");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, "hora", "horas");
  return plural(Math.floor(hours / 24), "dia", "dias");
}

/** Distância em km entre dois pontos { latitude, longitude } (Haversine). */
export function distanceKm(a, b) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function filterDonations(donations, { term, city, type, maxKm, nearest }, position) {
  const has = (text, search) => (text || "").toLowerCase().includes(search.trim().toLowerCase());

  const matches = donations.filter(
    (d) =>
      (has(d.title, term) || has(d.description, term)) &&
      has(d.location, city) &&
      (!type ||
        d.donationType === type ||
        (type === OTHER_TYPE && !DONATION_TYPES.includes(d.donationType)))
  );
  if (!position || (!nearest && !maxKm)) return matches;

  return matches
    .map((d) => ({
      ...d,
      distance: d.latitude && d.longitude ? distanceKm(position, d) : Infinity,
    }))
    .filter((d) => !maxKm || d.distance <= maxKm)
    .sort((a, b) => a.distance - b.distance);
}
