// src/context/SonidoContext.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio, AVPlaybackStatus } from "expo-av";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState } from "react";

interface SonidoContextType {
  sonidosActivos: boolean;
  vibracionActiva: boolean;
  musicaActiva: boolean;
  setSonidos: (v: boolean) => void;
  setVibracion: (v: boolean) => void;
  setMusica: (v: boolean) => void;
  reproducir: (tipo: TipoSonido) => void;
  vibrar: (tipo?: TipoVibracion) => void;
}

export type TipoSonido = "correcto" | "incorrecto" | "logro" | "click" | "completado";
export type TipoVibracion = "suave" | "medio" | "fuerte";

const SonidoContext = createContext<SonidoContextType>({
  sonidosActivos: true,
  vibracionActiva: true,
  musicaActiva: true,
  setSonidos: () => {},
  setVibracion: () => {},
  setMusica: () => {},
  reproducir: () => {},
  vibrar: () => {},
});

// -----------------------------------------------------------------------
// Mapeo de tipo de efecto -> archivo de audio.
// -----------------------------------------------------------------------
const ARCHIVOS_EFECTOS: Record<TipoSonido, any> = {
  correcto:   require("../assets/sonidos/correcto.mp3"),
  incorrecto: require("../assets/sonidos/incorrecto.mp3"),
  logro:      require("../assets/sonidos/logro.mp3"),
  click:      require("../assets/sonidos/click.mp3"),
  completado: require("../assets/sonidos/completado.mp3"),
};

// Música de fondo (instrumental).
const ARCHIVO_MUSICA = require("../assets/sonidos/musica_fondo.mp3");

export function SonidoProvider({ children }: { children: React.ReactNode }) {
  const [sonidosActivos, setSonidosState] = useState(true);
  const [vibracionActiva, setVibracionState] = useState(true);
  const [musicaActiva, setMusicaState] = useState(true);
  const [cargado, setCargado] = useState(false);

  // Referencia al sonido de música de fondo (persiste entre renders)
  const musicaRef = useRef<Audio.Sound | null>(null);
  // Evita que dos llamadas a manejarMusica() se pisen entre sí (carrera)
  const musicaBusy = useRef(false);
  // Cache de sonidos de efectos ya cargados
  const efectosCache = useRef<Partial<Record<TipoSonido, Audio.Sound>>>({});

  // 1) Cargar preferencias guardadas + configurar el modo de audio una sola vez
  useEffect(() => {
    let activo = true;

    async function iniciar() {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
      } catch (e) {
        console.warn("[Sonido] No se pudo configurar el modo de audio:", e);
      }

      const [s, v, m] = await Promise.all([
        AsyncStorage.getItem("sonidos_activos"),
        AsyncStorage.getItem("vibracion_activa"),
        AsyncStorage.getItem("musica_activa"),
      ]);

      if (!activo) return;
      if (s !== null) setSonidosState(s === "true");
      if (v !== null) setVibracionState(v === "true");
      if (m !== null) setMusicaState(m === "true");
      setCargado(true);
    }

    iniciar();

    return () => {
      activo = false;
      console.log("[Sonido] Desmontando SonidoProvider, liberando audio");
      musicaRef.current?.unloadAsync().catch(() => {});
      Object.values(efectosCache.current).forEach((sound) => {
        sound?.unloadAsync().catch(() => {});
      });
    };
  }, []);

  // 2) Reaccionar a musicaActiva: arrancar / pausar la música de fondo
  useEffect(() => {
    if (!cargado) return; // esperar a que carguen las preferencias guardadas

    async function manejarMusica() {
      if (musicaBusy.current) {
        console.log("[Sonido] manejarMusica ya en curso, se ignora esta llamada");
        return;
      }
      musicaBusy.current = true;

      try {
        console.log(`[Sonido] musicaActiva=${musicaActiva}, ¿sound cargado?=${!!musicaRef.current}`);

        if (musicaActiva) {
          if (!musicaRef.current) {
            console.log("[Sonido] Cargando música de fondo por primera vez...");
            const { sound } = await Audio.Sound.createAsync(ARCHIVO_MUSICA, {
              isLooping: true,
              volume: 0.5,
            });
            musicaRef.current = sound;
            await sound.playAsync();
            console.log("[Sonido] Música cargada y reproduciendo");
          } else {
            const estado = await musicaRef.current.getStatusAsync();
            console.log("[Sonido] Estado actual:", estado.isLoaded ? `isPlaying=${(estado as any).isPlaying}` : "no cargado");
            if (estado.isLoaded && !estado.isPlaying) {
              await musicaRef.current.playAsync();
              console.log("[Sonido] Música reanudada");
            }
          }
        } else {
          // Apagar música
          if (musicaRef.current) {
            const estado = await musicaRef.current.getStatusAsync();
            console.log("[Sonido] Intentando pausar. Estado:", estado.isLoaded ? `isPlaying=${(estado as any).isPlaying}` : "no cargado");
            if (estado.isLoaded) {
              await musicaRef.current.pauseAsync();
              console.log("[Sonido] Música pausada OK");
            }
          } else {
            console.log("[Sonido] No hay música cargada para pausar (musicaRef es null)");
          }
        }
      } catch (e) {
        console.warn("[Sonido] Error manejando música de fondo:", e);
      } finally {
        musicaBusy.current = false;
      }
    }

    manejarMusica();
  }, [musicaActiva, cargado]);

  function setSonidos(v: boolean) {
    setSonidosState(v);
    AsyncStorage.setItem("sonidos_activos", String(v));
  }

  function setVibracion(v: boolean) {
    setVibracionState(v);
    AsyncStorage.setItem("vibracion_activa", String(v));
  }

  function setMusica(v: boolean) {
    console.log(`[Sonido] setMusica llamado con v=${v}`);
    setMusicaState(v);
    AsyncStorage.setItem("musica_activa", String(v));
  }

  async function reproducir(tipo: TipoSonido) {
    if (!sonidosActivos) return;
    try {
      let sound = efectosCache.current[tipo];

      if (!sound) {
        const { sound: nuevoSound } = await Audio.Sound.createAsync(
          ARCHIVOS_EFECTOS[tipo],
          { volume: 1.0 }
        );
        efectosCache.current[tipo] = nuevoSound;
        sound = nuevoSound;

        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (status.isLoaded && status.didJustFinish) {
            sound?.setPositionAsync(0).catch(() => {});
          }
        });
      }

      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch (e) {
      console.warn(`[Sonido] Error reproduciendo efecto "${tipo}":`, e);
    }
  }

  function vibrar(tipo: TipoVibracion = "suave") {
    if (!vibracionActiva) return;
    try {
      switch (tipo) {
        case "suave":  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); break;
        case "medio":  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); break;
        case "fuerte": Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); break;
      }
    } catch (e) {}
  }

  return (
    <SonidoContext.Provider value={{
      sonidosActivos, vibracionActiva, musicaActiva,
      setSonidos, setVibracion, setMusica,
      reproducir, vibrar,
    }}>
      {children}
    </SonidoContext.Provider>
  );
}

export function useSonido() {
  return useContext(SonidoContext);
}