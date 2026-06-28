// src/context/IdiomaContext.tsx
// Contexto global de idioma — persiste la selección del usuario

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { Idioma, t as traducir } from "../constants/traducciones";

interface IdiomaContextType {
  idioma: Idioma;
  setIdioma: (idioma: Idioma) => void;
  t: (clave: any, ...args: any[]) => string;
}

const IdiomaContext = createContext<IdiomaContextType>({
  idioma: "es",
  setIdioma: () => {},
  t: (clave, ...args) => traducir(clave, "es", ...args),
});

export function IdiomaProvider({ children }: { children: React.ReactNode }) {
  const [idioma, setIdiomaState] = useState<Idioma>("es");

  useEffect(() => {
    AsyncStorage.getItem("idioma_seleccionado").then((val) => {
      if (val && ["es", "en", "pt", "fr"].includes(val)) {
        setIdiomaState(val as Idioma);
      }
    });
  }, []);

  function setIdioma(nuevoIdioma: Idioma) {
    setIdiomaState(nuevoIdioma);
    AsyncStorage.setItem("idioma_seleccionado", nuevoIdioma);
  }

  function t(clave: any, ...args: any[]): string {
    return traducir(clave, idioma, ...args);
  }

  return (
    <IdiomaContext.Provider value={{ idioma, setIdioma, t }}>
      {children}
    </IdiomaContext.Provider>
  );
}

export function useIdioma() {
  return useContext(IdiomaContext);
}