import { distanceKm, filterDonations, getExtraFields, timeAgo, toExtraObject } from "./donations";

const HOUR = 3600000;
const filters = { term: "", city: "", type: "", maxKm: 0, nearest: false };
const saoPaulo = { latitude: -23.5505, longitude: -46.6333 };
const items = [
  { id: "rio", title: "Sofá", location: "Rio de Janeiro", donationType: "Móveis", latitude: -22.9068, longitude: -43.1729 },
  { id: "sp", title: "Casaco", description: "De lã", location: "São Paulo", donationType: "Roupas", latitude: -23.56, longitude: -46.64 },
  { id: "sem-local", title: "Guitarra", location: "", donationType: "Instrumento" },
];
const ids = (f, position) => filterDonations(items, { ...filters, ...f }, position).map((d) => d.id);

test("timeAgo usa a unidade certa e o singular", () => {
  const ago = (ms) => timeAgo(1e12 - ms, 1e12);
  expect(ago(1000)).toBe("agora mesmo");
  expect(ago(60000)).toBe("1 minuto atrás");
  expect(ago(5 * HOUR)).toBe("5 horas atrás");
  expect(ago(50 * HOUR)).toBe("2 dias atrás");
});

test("distanceKm calcula São Paulo–Rio", () => {
  expect(distanceKm(saoPaulo, items[0])).toBeCloseTo(361, -1);
});

test("campos extras ignoram e não sobrescrevem campos do sistema", () => {
  expect(getExtraFields({ title: "x", reportCount: 2, Tamanho: "M" })).toEqual([{ name: "Tamanho", value: "M" }]);
  expect(toExtraObject([{ name: "status", value: "x" }, { name: "Cor", value: "azul" }, { name: "", value: "y" }]))
    .toEqual({ Cor: "azul" });
});

test("filtra por texto, cidade e tipo", () => {
  expect(ids({ term: "LÃ" })).toEqual(["sp"]);
  expect(ids({ city: "rio" })).toEqual(["rio"]);
  expect(ids({ type: "Móveis" })).toEqual(["rio"]);
  expect(ids({ type: "Outros" })).toEqual(["sem-local"]);
});

test("ordena por proximidade e limita a distância", () => {
  expect(ids({ nearest: true }, saoPaulo)).toEqual(["sp", "rio", "sem-local"]);
  expect(ids({ maxKm: 50 }, saoPaulo)).toEqual(["sp"]);
  expect(ids({ maxKm: 50 })).toHaveLength(3);
});
