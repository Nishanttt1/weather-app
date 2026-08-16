import { useEffect, useRef, useState } from "react";
import "./weather.css";
import search_icon from "../assets/search_icon.png";
import clear_sky from "../assets/clear-sky.png";
import humidity_icon from "../assets/humidity.png";
import wind_icon from "../assets/wind.png";
import cloud_icon from "../assets/cloud.png";

const allIcons = {
  "01d": clear_sky,
  "01n": clear_sky,
  "02d": cloud_icon,
  "02n": cloud_icon,
  "03d": cloud_icon,
  "03n": cloud_icon,
  "04d": cloud_icon,
  "04n": cloud_icon,
};

const Weather = () => {
  const inputRef = useRef(null);
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState("");

  const search = async (city) => {
    const cityName = city.trim();

    if (!cityName) {
      setError("Please enter a city name.");
      setWeatherData(null);
      return;
    }

    if (!import.meta.env.VITE_APP_ID) {
      setError("Missing API key. Add VITE_APP_ID to your .env file.");
      setWeatherData(null);
      return;
    }

    try {
      setError("");

      const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not fetch weather data.");
        setWeatherData(null);
        return;
      }

      const icon = allIcons[data.weather[0].icon] || clear_sky;

      setWeatherData({
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        temperature: Math.floor(data.main.temp),
        location: data.name,
        icon,
      });
    } catch (error) {
      setWeatherData(false);
      console.error("Error fetching weather data:", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      search("Kathmandu");
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="weather">
      <div className="searchbar">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              search(inputRef.current.value);
            }
          }}
        />
        <button
          onClick={() => search(inputRef.current.value)}
          aria-label="Search weather"
        >
          <img src={search_icon} alt="" />
        </button>
      </div>

      {error && <p className="weather-error">{error}</p>}

      {weatherData && (
        <>
          <img
            src={weatherData.icon}
            alt="Weather Icon"
            className="weather-icon"
          />
          <p className="temperature">{weatherData.temperature}&deg;C</p>
          <p className="location">{weatherData.location}</p>

          <div className="weather-data">
            <div className="weather-item">
              <img src={humidity_icon} alt="Humidity" className="data-icon" />
              <div className="item-text">
                <p>{weatherData.humidity}%</p>
                <span>Humidity</span>
              </div>
            </div>

            <div className="weather-item">
              <img src={wind_icon} alt="Wind" className="data-icon" />
              <div className="item-text">
                <p>{weatherData.windSpeed} km/h</p>
                <span>Wind Speed</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;
