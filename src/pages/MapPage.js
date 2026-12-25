import { useState } from "react";
import { GoogleMap, OverlayView } from "@react-google-maps/api";
import DonationModal from "../components/DonationModal";
import { Empty, Loading, StorageImage } from "../components/ui";
import { useAuth } from "../lib/AuthContext";
import { useAsync, useAvailableDonations } from "../lib/hooks";
import { getPosition, useGoogleMaps } from "../lib/maps";

const MAP_STYLE = { width: "100%", height: "100%" };
const SAO_PAULO = { latitude: -23.5505, longitude: -46.6333 };

export default function MapPage() {
  const { uid } = useAuth().currentUser;
  const { isLoaded, loadError } = useGoogleMaps();
  const { donations, hide } = useAvailableDonations(uid);
  const [selected, setSelected] = useState(null);
  // Sem permissão de localização, o mapa abre em São Paulo.
  const center = useAsync(async () => {
    const { latitude: lat, longitude: lng } = await getPosition().catch(() => SAO_PAULO);
    return { lat, lng };
  }, "position");

  if (loadError) return <Empty>Erro ao carregar o mapa.</Empty>;
  if (!isLoaded || !center) return <Loading>Carregando mapa…</Loading>;

  return (
    <div className="map">
      <GoogleMap mapContainerStyle={MAP_STYLE} center={center} zoom={13}>
        {donations?.filter((d) => d.latitude != null && d.longitude != null).map((d) => (
          <OverlayView
            key={d.id}
            position={{ lat: d.latitude, lng: d.longitude }}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <button className="marker" onClick={() => setSelected(d)} aria-label={d.title}>
              <StorageImage path={d.imageUrl} />
            </button>
          </OverlayView>
        ))}
      </GoogleMap>
      {selected && <DonationModal donation={selected} onClose={() => setSelected(null)} onReport={hide} />}
    </div>
  );
}
