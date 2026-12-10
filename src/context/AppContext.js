import { createContext, useContext, useState } from "react";


const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [carrito, setCarrito] = useState([]);

  const agregarAlCarrito = (producto) => {
  setCarrito((actual) => [...actual, producto]);
};

  const vaciarCarrito = () => setCarrito([]);

  return (
    <AppContext.Provider value={{ carrito, agregarAlCarrito, vaciarCarrito }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp debe usarse dentro de AppProvider");
  return ctx;
}

export default AppContext;
