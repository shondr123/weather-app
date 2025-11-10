import React from "react";

interface City {
  nameHe: string;
  nameEn: string;
}

interface Props {
  cities: City[];
  onSelect: (cityEn: string) => void;
}

export const CitySelector: React.FC<Props> = ({ cities, onSelect }) => {
  return (
    <div className="selector">
      <select onChange={(e) => onSelect(e.target.value)} defaultValue="">
        <option value="">בחר עיר...</option>
        {cities.map((c) => (
          <option key={c.nameEn} value={c.nameEn}>
            {c.nameHe}
          </option>
        ))}
      </select>
    </div>
  );
};
