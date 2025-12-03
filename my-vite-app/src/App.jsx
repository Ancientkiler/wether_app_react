import React, { useState, useEffect } from "react";

const WEATHER_EMOJI = {
  clear: "☀️",
  clouds: "☁️",
  rain: "🌧️",
  drizzle: "🌦️",
  thunderstorm: "⛈️",
  snow: "🌨️",
  mist: "🌫️",
  fog: "🌫️",
  haze: "🌫️",
  wind: "💨",
  default: "🌤️"
};

const getWeatherEmoji = (condition) => {
  if (!condition) return WEATHER_EMOJI.default;
  const normalized = condition.toLowerCase();
  return WEATHER_EMOJI[normalized] || WEATHER_EMOJI.default;
};

const WeatherDetail = ({ icon, label, value }) => (
  <div style={styles.detailItem}>
    <span style={styles.detailIcon}>{icon}</span>
    <div>
      <div style={styles.detailLabel}>{label}</div>
      <div style={styles.detailValue}>{value}</div>
    </div>
  </div>
);

export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_KEY = "2d74c5c0da940e975179362f7e38ab07";

  const fetchWeather = async () => {
    const trimmedCity = city.trim();
    if (!trimmedCity) {
      setError("Please enter a city name");
      return;
    }

    try {
      setError(null);
      setLoading(true);

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(trimmedCity)}&appid=${API_KEY}&units=metric`
      );

      const json = await response.json();

      if (response.ok && json.cod === 200) {
        setData(json);
        setError(null);
      } else {
        setError(json.message || "City not found. Please try again.");
        setData(null);
      }
    } catch (err) {
      setError("Network error. Please check your connection.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      fetchWeather();
    }
  };

  // Load default city on mount
  useEffect(() => {
    setCity("London");
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.overlay} />
      
      <div style={styles.content}>
        <h1 style={styles.title}>
          <span style={styles.emoji}>🌍</span>
          Weather Forecast
        </h1>

        <div style={styles.searchBox}>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            aria-label="City name"
          />
          <button 
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {}),
              opacity: loading ? 0.7 : 1,
            }}
            onClick={fetchWeather}
            disabled={loading}
            aria-label="Search weather"
          >
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

        {error && (
          <div style={styles.error} role="alert">
            ⚠️ {error}
          </div>
        )}

        {data && (
          <div style={styles.card}>
            <div style={styles.emojiLarge}>
              {getWeatherEmoji(data.weather[0]?.main)}
            </div>
            
            <h2 style={styles.city}>
              {data.name}{data.sys?.country && `, ${data.sys.country}`}
            </h2>
            
            <div style={styles.tempContainer}>
              <h3 style={styles.temp}>{Math.round(data.main.temp)}°</h3>
              <span style={styles.feels}>
                Feels like {Math.round(data.main.feels_like)}°
              </span>
            </div>
            
            <p style={styles.desc}>
              {data.weather[0]?.description || "No description"}
            </p>
            
            <div style={styles.detailsGrid}>
              <WeatherDetail
                icon="💧"
                label="Humidity"
                value={`${data.main.humidity}%`}
              />
              <WeatherDetail
                icon="💨"
                label="Wind Speed"
                value={`${Math.round(data.wind.speed * 10) / 10} m/s`}
              />
              <WeatherDetail
                icon="🌡️"
                label="Pressure"
                value={`${data.main.pressure} hPa`}
              />
            </div>

            <div style={styles.extraInfo}>
              <div style={styles.minMax}>
                <span>↓ {Math.round(data.main.temp_min)}°</span>
                <span style={styles.separator}>|</span>
                <span>↑ {Math.round(data.main.temp_max)}°</span>
              </div>
              {data.visibility && (
                <div style={styles.visibility}>
                  Visibility: {(data.visibility / 1000).toFixed(1)} km
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
          
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(245, 87, 108, 0.5);
          }

          button:active:not(:disabled) {
            transform: translateY(0);
          }

          input:focus {
            box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
          }
        `}
      </style>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: "'Inter', 'Segoe UI', -apple-system, sans-serif",
    width: "100vw",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "auto",
    margin: 0,
    padding: 0,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `
      radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%),
      radial-gradient(circle at 80% 80%, rgba(138, 80, 255, 0.2), transparent 50%)
    `,
    pointerEvents: "none",
  },
  content: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
    maxWidth: "500px",
    padding: "40px 20px",
    margin: "0 auto",
  },
  title: {
    fontSize: "42px",
    fontWeight: "800",
    marginBottom: "40px",
    color: "#ffffff",
    textShadow: "0 4px 20px rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    letterSpacing: "-0.5px",
  },
  emoji: {
    fontSize: "50px",
    animation: "float 3s ease-in-out infinite",
  },
  searchBox: {
    display: "flex",
    gap: "12px",
    marginBottom: "30px",
    width: "100%",
    background: "rgba(255, 255, 255, 0.15)",
    padding: "8px",
    borderRadius: "20px",
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  },
  input: {
    padding: "14px 18px",
    fontSize: "16px",
    flex: 1,
    border: "none",
    outline: "none",
    background: "rgba(255, 255, 255, 0.95)",
    borderRadius: "14px",
    fontWeight: "500",
    transition: "all 0.3s ease",
    color: "#2d3748",
  },
  button: {
    padding: "14px 28px",
    background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    color: "white",
    border: "none",
    borderRadius: "14px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "15px",
    boxShadow: "0 4px 15px rgba(245, 87, 108, 0.4)",
    transition: "all 0.3s ease",
    minWidth: "100px",
  },
  buttonDisabled: {
    cursor: "not-allowed",
  },
  card: {
    background: "rgba(255, 255, 255, 0.95)",
    padding: "35px 30px",
    borderRadius: "30px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    width: "100%",
    textAlign: "center",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    animation: "slideIn 0.5s ease-out",
  },
  emojiLarge: {
    fontSize: "80px",
    marginBottom: "15px",
    animation: "pulse 2s ease-in-out infinite",
  },
  city: { 
    fontSize: "28px", 
    fontWeight: "700", 
    marginBottom: "10px",
    color: "#2d3748",
    letterSpacing: "-0.5px",
  },
  tempContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "15px",
  },
  temp: {
    fontSize: "72px",
    fontWeight: "800",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    margin: "0",
    lineHeight: "1",
  },
  feels: {
    fontSize: "14px",
    color: "#718096",
    marginTop: "5px",
    fontWeight: "500",
  },
  desc: {
    fontSize: "20px",
    textTransform: "capitalize",
    marginBottom: "25px",
    color: "#4a5568",
    fontWeight: "600",
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
    marginTop: "25px",
    paddingTop: "25px",
    borderTop: "2px solid #e2e8f0",
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  detailIcon: {
    fontSize: "30px",
  },
  detailLabel: {
    fontSize: "11px",
    color: "#718096",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  detailValue: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#2d3748",
    marginTop: "2px",
  },
  extraInfo: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  minMax: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    fontSize: "16px",
    fontWeight: "600",
    color: "#4a5568",
  },
  separator: {
    color: "#cbd5e0",
  },
  visibility: {
    fontSize: "13px",
    color: "#718096",
    fontWeight: "500",
  },
  error: { 
    color: "#fff",
    background: "rgba(239, 68, 68, 0.95)",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: "600",
    boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
    marginBottom: "20px",
    width: "100%",
    boxSizing: "border-box",
  },
};