import { collection, getDocs, query, where } from "firebase/firestore";
import { STATUS_LABELS, timeAgo } from "../lib/donations";
import { db } from "../lib/firebase";
import { useAsync, useUser } from "../lib/hooks";
import { Modal, StorageImage, UserLink } from "./ui";

function Participant({ role, uid, reviews }) {
  const user = useUser(uid);
  if (!user) return null;
  const review = reviews?.find((r) => r.fromUser === uid);
  return (
    <section className="participant">
      <UserLink uid={uid} user={user}><small>{role}</small></UserLink>
      <p>{review ? `${"★".repeat(review.stars)} ${review.comment}` : "Ainda não avaliou"}</p>
    </section>
  );
}

export default function ConcludedModal({ donation, onClose }) {
  const reviews = useAsync(async () => {
    const snap = await getDocs(query(collection(db, "avaliations"), where("donationId", "==", donation.id)));
    return snap.docs.map((d) => d.data());
  }, donation.id);

  return (
    <Modal title={donation.title} onClose={onClose}>
      <StorageImage path={donation.imageUrl} alt={donation.title} />
      <div className="tags">
        <span className="tag">{STATUS_LABELS[donation.status]}</span>
        <span className="tag blue">{donation.donationType}</span>
      </div>
      <p>{donation.description}</p>
      {donation.concludedAt && <p className="hint">Concluída {timeAgo(donation.concludedAt.toDate())}</p>}
      <Participant role="Doador" uid={donation.userId} reviews={reviews} />
      {donation.beneficiary && <Participant role="Beneficiário" uid={donation.beneficiary} reviews={reviews} />}
    </Modal>
  );
}
