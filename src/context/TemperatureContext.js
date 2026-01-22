import React, { createContext, useState, useContext, useEffect } from "react";

const TemperatureContext = createContext();

export const TemperatureProvider = ({ children }) => {
  const [unit, setUnit] = useState(() => {
    const saved = localStorage.getItem("tempUnit");
    return saved || "celsius";
  });

  useEffect(() => {
    localStorage.setItem("tempUnit", unit);
  }, [unit]);

  const toggleUnit = () => {
    setUnit((prevUnit) => (prevUnit === "celsius" ? "fahrenheit" : "celsius"));
  };

  return (
    <TemperatureContext.Provider value={{ unit, toggleUnit }}>
      {children}
    </TemperatureContext.Provider>
  );
};

export const useTemperature = () => {
  const context = useContext(TemperatureContext);
  if (!context) {
    throw new Error("useTemperature must be used within a TemperatureProvider");
  }
  return context;
};
