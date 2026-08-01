"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type SearchContextType = {
  busqueda: string;
  setBusqueda: (query: string) => void;
  limpiarBusqueda: () => void;
};

const SearchContext = createContext<SearchContextType | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [busqueda, setBusqueda] = useState("");

  const limpiarBusqueda = () => setBusqueda("");

  return (
    <SearchContext.Provider
      value={{
        busqueda,
        setBusqueda,
        limpiarBusqueda,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error("useSearch debe ser usado dentro de un SearchProvider");
  }
  return context;
}
