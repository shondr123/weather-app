import React from "react";
import type { WeatherDay } from "../App";

export const WeatherCard: React.FC<{ day: WeatherDay }> = ({ day }) => {
  const isUrl = typeof day.icon === "string" && day.icon.startsWith("http");
  return (
    <div className="card">
      <h3>{day.date}</h3>
      {isUrl ? (
        <img src={day.icon} alt={day.description} />
      ) : (
        <div style={{ fontSize: "48px", lineHeight: 1, margin: "10px 0" }}>
          {day.icon}
        </div>
      )}
      <p className="temp">{day.temp}°C</p>
      <p>{day.description}</p>
    </div>
  );
};
