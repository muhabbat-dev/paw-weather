import React, { useState, useEffect } from "react";
import { fetchWeather } from "./api/fetchWeather";
import { useTemperature } from "./context/TemperatureContext";
import "./App.css";

const App = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [cityName, setCityName] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  
  const { unit, toggleUnit } = useTemperature();

  useEffect(() => {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const saveToRecent = (city) => {
    const updated = [city, ...recentSearches.filter(item => item !== city)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleSearch = async (e) => {
    if (e.key === "Enter" && cityName.trim()) {
      await getWeather(cityName);
      setCityName("");
    }
  };

  const getWeather = async (city) => {
    if (!city.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchWeather(city);
      setWeatherData(data);
      saveToRecent(data.location.name);
    } catch (err) {
      setError(err.message);
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const displayTemp = () => {
    if (!weatherData) return "";
    return unit === "celsius"
      ? `${weatherData.current.temp_c} °C`
      : `${weatherData.current.temp_f} °F`;
  };
  return (
    <div className="app-container">
      <h1>Weather App</h1>
      
      <button className="unit-toggle-btn" onClick={toggleUnit}>
        Switch to {unit === "celsius" ? "Fahrenheit" : "Celsius"}
      </button>

      <input
        type="text"
        className="search-input"
        placeholder="Enter city name..."
        value={cityName}
        onChange={(e) => setCityName(e.target.value)}
        onKeyDown={handleSearch}
      />

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading weather data...</p>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {!loading && recentSearches.length > 0 && (
        <div className="recent-searches">
          <h3>Recent Searches</h3>
          <ul className="recent-searches-list">
            {recentSearches.map((city, idx) => (
              <li
                key={idx}
                className="recent-search-item"
                onClick={() => getWeather(city)}
              >
                {city}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!loading && weatherData?.location && (
        <div className="weather-card">
          <h2>
            {weatherData.location.name}, {weatherData.location.region},{" "}
            {weatherData.location.country}
          </h2>
          <p className="temperature">Temperature: {displayTemp()}</p>
          <p>Condition: {weatherData.current.condition.text}</p>
          <img
            src={weatherData.current.condition.icon}
            alt={weatherData.current.condition.text}
          />
          <p>Humidity: {weatherData.current.humidity}%</p>
          <p>Pressure: {weatherData.current.pressure_mb} mb</p>
          <p>Visibility: {weatherData.current.vis_km} km</p>
        </div>
      )}
    </div>
  );
};

export default App;
