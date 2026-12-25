import { useEffect, useRef, useState } from "react";
import { useGoogleMaps } from "../lib/maps";

/** Campo de endereço com sugestões do Google. */
export default function PlacesInput({ value, onChange, onSelect }) {
  const { isLoaded } = useGoogleMaps();
  const [suggestions, setSuggestions] = useState([]);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (input) => {
    clearTimeout(timer.current);
    if (!isLoaded || input.length < 3) return setSuggestions([]);
    // Espera a pessoa parar de digitar para não consultar o Google a cada tecla.
    timer.current = setTimeout(
      () => new window.google.maps.places.AutocompleteService().getPlacePredictions(
        { input },
        (results) => setSuggestions(results || [])
      ),
      300
    );
  };

  return (
    <div className="places">
      <input
        aria-label="Localização"
        placeholder="Digite seu endereço…"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          search(e.target.value);
        }}
      />
      {suggestions.length > 0 && (
        <ul>
          {suggestions.map(({ place_id, description }) => (
            <li key={place_id}>
              <button type="button" onClick={() => { setSuggestions([]); onSelect(description); }}>
                {description}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
