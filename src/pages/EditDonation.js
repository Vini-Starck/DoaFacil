import { useNavigate, useParams } from "react-router-dom";
import DonationForm, { EMPTY_DONATION } from "../components/DonationForm";
import { toast } from "../components/Toaster";
import { Empty, Loading } from "../components/ui";
import { fetchDonation, updateDonation } from "../lib/api";
import { DONATION_TYPES, getExtraFields, OTHER_TYPE } from "../lib/donations";
import { useAsync } from "../lib/hooks";

const toForm = (donation) => {
  const known = DONATION_TYPES.includes(donation.donationType);
  return {
    ...EMPTY_DONATION,
    title: donation.title,
    description: donation.description,
    location: donation.location,
    latitude: donation.latitude,
    longitude: donation.longitude,
    fields: getExtraFields(donation),
    type: known ? donation.donationType : OTHER_TYPE,
    customType: known ? "" : donation.donationType || "",
  };
};

export default function EditDonation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const donation = useAsync(() => fetchDonation(id), id);

  if (donation === undefined) return <Loading />;
  if (!donation) return <Empty>Doação não encontrada.</Empty>;

  const handleSubmit = async (form, file) => {
    await updateDonation(donation, form, file);
    toast("Doação atualizada!");
    navigate("/my-donations");
  };

  return (
    <div className="page medium">
      <header className="page-head"><h1>Editar doação</h1></header>
      <section className="panel">
        <DonationForm
          initial={toForm(donation)}
          imagePath={donation.imageUrl}
          submitLabel="Salvar alterações"
          errorMessage="Erro ao atualizar doação."
          onSubmit={handleSubmit}
        />
      </section>
    </div>
  );
}
