import { LuMapPin } from "react-icons/lu";
import { StorageImage } from "./ui";

const formatDistance = (km) => (km === Infinity ? "Distância desconhecida" : `${km.toFixed(1)} km`);

/** Cartão de doação. `children` recebe os botões de ação, quando houver. */
export default function DonationCard({ donation, note, onClick, children }) {
  const { title, description, donationType, imageUrl, location, distance } = donation;
  const content = (
    <>
      <StorageImage path={imageUrl} alt={title} />
      <span className="card-text">
        <span className="tag">{donationType}</span>
        <strong>{title}</strong>
        <span className="clamp">{description}</span>
        {location && (
          <span className="meta">
            <LuMapPin aria-hidden />
            <span>{distance !== undefined ? formatDistance(distance) : location}</span>
          </span>
        )}
        {note && <span className="note">{note}</span>}
      </span>
    </>
  );
  return (
    <article className="card" data-testid="donation-card">
      {onClick ? <button className="card-main" onClick={onClick}>{content}</button> : <div className="card-main">{content}</div>}
      {children && <div className="card-actions">{children}</div>}
    </article>
  );
}
