import React from "react";
import { WeatherCard } from "./WeatherCard";

interface WeatherDay {
  date: string;
  temp: number;
  description: string;
  icon: string;
}

export const WeatherList: React.FC<{ days: WeatherDay[] }> = ({ days }) => {
  return (
    <div className="list">
      {days.map((day) => (
        <WeatherCard key={day.date} day={day} />
      ))}
    </div>
  );
};
