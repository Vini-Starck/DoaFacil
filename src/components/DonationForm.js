import { useEffect, useState } from "react";
import { LuImagePlus, LuLocateFixed, LuPlus, LuTrash2 } from "react-icons/lu";
import { DONATION_TYPES, OTHER_TYPE } from "../lib/donations";
import { useAction } from "../lib/hooks";
import { addressToPosition, getPosition, positionToAddress } from "../lib/maps";
import PlacesInput from "./PlacesInput";
import { toast } from "./Toaster";
import { Field, StorageImage } from "./ui";

export const EMPTY_DONATION = {
  title: "",
  description: "",
  location: "",
  latitude: null,
  longitude: null,
  fields: [],
  type: DONATION_TYPES[0],
  customType: "",
};

/** Formulário usado para cadastrar e para editar uma doação. */
export default function DonationForm({ initial, imagePath, submitLabel, errorMessage, onChange, onSubmit }) {
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, run] = useAction();

  const set = (changes) => setForm((current) => ({ ...current, ...changes }));
  const bind = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }) });
  const setField = (index, changes) =>
    set({ fields: form.fields.map((field, i) => (i === index ? { ...field, ...changes } : field)) });

  useEffect(() => {
    onChange?.(form);
  }, [form, onChange]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectAddress = (location) => {
    set({ location });
    run(async () => set(await addressToPosition(location)), "Não foi possível localizar esse endereço.");
  };

  const locateMe = () =>
    run(async () => {
      const position = await getPosition();
      set({ ...position, location: await positionToAddress(position) });
    }, "Não foi possível obter sua localização.");

  const submit = (e) => {
    e.preventDefault();
    const complete =
      form.title.trim() && form.description.trim() && form.location.trim() &&
      (form.type !== OTHER_TYPE || form.customType.trim()) && (file || imagePath);
    if (!complete) return toast("Preencha todos os campos obrigatórios.", "error");
    if (!form.latitude || !form.longitude) {
      return toast("Escolha um endereço da lista ou use sua localização.", "error");
    }
    run(() => onSubmit(form, file), errorMessage);
  };

  return (
    <form className="form" onSubmit={submit}>
      <Field label="Título" hint={`${form.title.length}/50`}>
        <input {...bind("title")} maxLength={50} placeholder="Ex.: Cesta básica" />
      </Field>
      <Field label="Descrição" hint={`${form.description.length}/500`}>
        <textarea {...bind("description")} maxLength={500} rows={4} placeholder="Ex.: Contém arroz, feijão…" />
      </Field>
      <Field label="Tipo">
        <select {...bind("type")}>
          {[...DONATION_TYPES, OTHER_TYPE].map((type) => <option key={type}>{type}</option>)}
        </select>
      </Field>
      {form.type === OTHER_TYPE && (
        <Field label="Qual tipo?"><input {...bind("customType")} placeholder="Tipo personalizado" /></Field>
      )}

      <div className="field">
        <span>Localização</span>
        <PlacesInput value={form.location} onChange={(location) => set({ location })} onSelect={selectAddress} />
        <button type="button" className="btn secondary small" onClick={locateMe} disabled={busy}>
          <LuLocateFixed aria-hidden /> Usar minha localização
        </button>
      </div>

      <div className="field">
        <span>Detalhes extras <small>opcional</small></span>
        {form.fields.map((field, i) => (
          <div key={i} className="extra-field">
            <input aria-label="Nome do detalhe" placeholder="Nome (ex.: Tamanho)" value={field.name} onChange={(e) => setField(i, { name: e.target.value })} />
            <input aria-label="Valor do detalhe" placeholder="Valor (ex.: M)" value={field.value} onChange={(e) => setField(i, { value: e.target.value })} />
            <button type="button" className="icon-btn danger" aria-label="Remover detalhe" onClick={() => set({ fields: form.fields.filter((_, j) => j !== i) })}>
              <LuTrash2 />
            </button>
          </div>
        ))}
        <button type="button" className="btn secondary small" onClick={() => set({ fields: [...form.fields, { name: "", value: "" }] })}>
          <LuPlus aria-hidden /> Adicionar detalhe
        </button>
      </div>

      <label className="upload">
        <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && setFile(e.target.files[0])} />
        {preview ? <div className="photo"><img src={preview} alt="Prévia" /></div> : imagePath && <StorageImage path={imagePath} alt="Foto atual" />}
        <span><LuImagePlus aria-hidden /> {preview || imagePath ? "Trocar imagem" : "Escolher imagem do item"}</span>
      </label>

      <button className="btn" disabled={busy}>{busy ? "Aguarde…" : submitLabel}</button>
    </form>
  );
}
