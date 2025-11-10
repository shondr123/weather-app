import { useState, useEffect } from "react";
import axios from "axios";
import { CitySelector } from "./components/CitySelector";
import { WeatherList } from "./components/WeatherList";
import "./index.css";

export interface WeatherDay {
  date: string;
  temp: number;
  description: string;
  icon: string;
}

export default function App() {
  const [weather, setWeather] = useState<WeatherDay[]>([]);
  const [today, setToday] = useState<WeatherDay | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>(""); // ✅ עיר נבחרת לתצוגה בכותרת
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const cities = [
    { nameHe: "תל אביב", nameEn: "Tel Aviv" },
    { nameHe: "רמת גן", nameEn: "Ramat Gan" },
    { nameHe: "גבעתיים", nameEn: "Givatayim" },
    { nameHe: "ראשון לציון", nameEn: "Rishon LeZion" },
    { nameHe: "בת ים", nameEn: "Bat Yam" },
    { nameHe: "הרצליה", nameEn: "Herzliya" },
    { nameHe: "כפר סבא", nameEn: "Kfar Saba" },
    { nameHe: "נתניה", nameEn: "Netanya" },
    { nameHe: "חולון", nameEn: "Holon" },
    { nameHe: "בני ברק", nameEn: "Bnei Brak" },
    { nameHe: "הוד השרון", nameEn: "Hod HaSharon" },
    { nameHe: "רמלה", nameEn: "Ramla" },
    { nameHe: "לוד", nameEn: "Lod" },
    { nameHe: "יבנה", nameEn: "Yavne" },
    { nameHe: "נס ציונה", nameEn: "Ness Ziona" },
    { nameHe: "רחובות", nameEn: "Rehovot" },
    { nameHe: "מודיעין", nameEn: "Modiin" },
    { nameHe: "ירושלים", nameEn: "Jerusalem" },
    { nameHe: "באר שבע", nameEn: "Beersheba" },
    { nameHe: "אשקלון", nameEn: "Ashkelon" },
    { nameHe: "אשדוד", nameEn: "Ashdod" },
    { nameHe: "דימונה", nameEn: "Dimona" },
    { nameHe: "ערד", nameEn: "Arad" },
    { nameHe: "אילת", nameEn: "Eilat" },
    { nameHe: "נתיבות", nameEn: "Netivot" },
    { nameHe: "שדרות", nameEn: "Sderot" },
    { nameHe: "מצפה רמון", nameEn: "Mitzpe Ramon" },
    { nameHe: "קריית גת", nameEn: "Kiryat Gat" },
    { nameHe: "חיפה", nameEn: "Haifa" },
    { nameHe: "עכו", nameEn: "Acre" },
    { nameHe: "נהריה", nameEn: "Nahariya" },
    { nameHe: "צפת", nameEn: "Safed" },
    { nameHe: "טבריה", nameEn: "Tiberias" },
    { nameHe: "נצרת", nameEn: "Nazareth" },
    { nameHe: "עפולה", nameEn: "Afula" },
    { nameHe: "קריית שמונה", nameEn: "Kiryat Shmona" },
    { nameHe: "ראש פינה", nameEn: "Rosh Pina" },
  ];

  const wm = (code: number) => {
    if ([0].includes(code)) return { text: "שמשי", icon: "☀️" };
    if ([1, 2, 3].includes(code)) return { text: "מעונן קל", icon: "🌤️" };
    if ([45, 48].includes(code)) return { text: "ערפל", icon: "🌫️" };
    if ([51, 53, 55].includes(code)) return { text: "טפטוף", icon: "🌦️" };
    if ([61, 63, 65, 80, 81, 82].includes(code)) return { text: "גשם", icon: "🌧️" };
    if ([95, 96, 97].includes(code)) return { text: "סופות רעמים", icon: "⛈️" };
    if ([71, 73, 75].includes(code)) return { text: "שלג", icon: "❄️" };
    return { text: "מעונן", icon: "☁️" };
  };

  const fetchWeather = async (cityEn: string, cityHe?: string) => {
    if (!cityEn) return;
    try {
      setLoading(true);
      setError("");
      setWeather([]);
      setToday(null);
      setSelectedCity(cityHe || "");
      setLastUpdated("");

      const geo = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityEn
        )}&count=1&language=he&format=json`
      );
      if (!geo.data?.results?.length) {
        setError("לא נמצאו קואורדינטות לעיר זו.");
        setLoading(false);
        return;
      }
      const { latitude, longitude } = geo.data.results[0];

      const fc = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=Asia%2FJerusalem&forecast_days=7`
      );

      const d = fc.data.daily;
      const days: WeatherDay[] = d.time.map((isoDate: string, i: number) => {
        const dateObj = new Date(isoDate + "T12:00:00+03:00");
        const label = dateObj.toLocaleDateString("he-IL", {
          weekday: "long",
          day: "numeric",
          month: "short",
          timeZone: "Asia/Jerusalem",
        });
        const { text, icon } = wm(d.weathercode[i]);
        return {
          date: label,
          temp: Math.round(d.temperature_2m_max[i]),
          description: text,
          icon,
        };
      });

      setWeather(days);
      setToday(days[0]);

      const now = new Date().toLocaleString("he-IL", {
        timeZone: "Asia/Jerusalem",
      });
      setLastUpdated(now);
    } catch (e) {
      console.error(e);
      setError("אירעה שגיאה בשליפת תחזית. נסה עיר אחרת או מאוחר יותר.");
    } finally {
      setLoading(false);
    }
  };

  // אפקט רקע לפס התחזית בזמן גלילה
  useEffect(() => {
    const handleScroll = () => {
      const bar = document.querySelector(".today-bar");
      if (bar) {
        if (window.scrollY > 40) bar.classList.add("scrolled");
        else bar.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="App">
      {/* 🧭 כותרת עליונה עם שם העיר ודגל */}
      <header className="weather-header">
        <h1>תחזית מזג האוויר לשבוע הקרוב</h1>
        {selectedCity && (
          <div className="city-display">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/d/d4/Flag_of_Israel.svg"
              alt="דגל ישראל"
            />
            <span>{selectedCity}</span>
          </div>
        )}
      </header>

      {/* בוחר עיר */}
      <CitySelector
        cities={cities}
        onSelect={(cityEn) => {
          const selected = cities.find((c) => c.nameEn === cityEn);
          fetchWeather(cityEn, selected?.nameHe);
        }}
      />

      {/* פס מזג האוויר היומי */}
      {today && (
        <div className="today-bar">
          <span className="today-icon">{today.icon}</span>
          <span className="today-temp">{today.temp}°</span>
          <span className="today-desc">{today.description}</span>
        </div>
      )}

      {/* מצב טעינה / שגיאה */}
      {loading && <p>טוען נתונים...</p>}
      {error && <p className="error">{error}</p>}

      {/* תחזית מלאה */}
      {!loading && !error && weather.length > 0 && (
        <>
          <WeatherList days={weather} />
          <footer className="footer">
            <p>
              🌍 נתונים באדיבות{" "}
              <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
                Open-Meteo
              </a>{" "}
              | עודכן לאחרונה: <strong>{lastUpdated}</strong>
            </p>
          </footer>
        </>
      )}
    </div>
  );
}
