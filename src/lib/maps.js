import { useJsApiLoader } from "@react-google-maps/api";

const OPTIONS = {
  googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
  libraries: ["places"],
  language: "pt-BR",
  region: "BR",
};

/** Carrega o script do Google Maps uma única vez para o app inteiro. */
export const useGoogleMaps = () => useJsApiLoader(OPTIONS);

/** Posição atual do navegador como { latitude, longitude }. */
export const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocalização indisponível"));
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => resolve({ latitude, longitude }),
      reject,
      { enableHighAccuracy: true }
    );
  });

const geocode = async (request) =>
  (await new window.google.maps.Geocoder().geocode(request)).results[0];

export async function addressToPosition(address) {
  const { location } = (await geocode({ address })).geometry;
  return { latitude: location.lat(), longitude: location.lng() };
}

export async function positionToAddress({ latitude: lat, longitude: lng }) {
  try {
    return (await geocode({ location: { lat, lng } })).formatted_address;
  } catch (err) {
    console.error("Endereço não encontrado:", err);
    return `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
  }
}
