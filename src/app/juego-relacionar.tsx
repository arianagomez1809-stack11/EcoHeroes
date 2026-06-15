import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

// ─── TIPOS ────────────────────────────────────────────────────────────────────

type ParItem = {
  id: string;
  concept: string;
  icon: keyof typeof Ionicons.glyphMap;
  definition: string;
  color: string;
};

type TipoMensaje = "correcto" | "incorrecto";

// ─── DATOS ────────────────────────────────────────────────────────────────────

const DATA: ParItem[] = [
  {
    id: "1",
    concept: "Reciclaje",
    icon: "refresh-circle",
    definition: "Transformación de materiales usados en nuevos productos.",
    color: "#6BBFA0",
  },
  {
    id: "2",
    concept: "Compostaje",
    icon: "leaf",
    definition: "Conversión de residuos orgánicos en abono natural.",
    color: "#87D4B0",
  },
  {
    id: "3",
    concept: "Biodiversidad",
    icon: "earth",
    definition: "Variedad de seres vivos en un ecosistema.",
    color: "#C9A0DC",
  },
  {
    id: "4",
    concept: "Energía Renovable",
    icon: "sunny",
    definition: "Energía obtenida de recursos que se regeneran.",
    color: "#F9C84A",
  },
];

const LETRAS = ["A", "B", "C", "D", "E", "F"];
const PUNTOS_POR_ACIERTO = 25;

// ─── HOOK DE SONIDOS ──────────────────────────────────────────────────────────
// Coloca tus archivos en: assets/sonidos/correcto.mp3 y assets/sonidos/incorrecto.mp3
// Si todavía no los tienes, comenta temporalmente los dos "require" de abajo
// (el bundler de Metro fallará si las rutas no existen).

function useSonidosJuego() {
  const correctoRef = useRef<Audio.Sound | null>(null);
  const incorrectoRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    let activo = true;

    (async () => {
      try {
        const { sound: correcto } = await Audio.Sound.createAsync(
          require("../../assets/sonidos/correcto.mp3")
        );
        const { sound: incorrecto } = await Audio.Sound.createAsync(
          require("../../assets/sonidos/incorrecto.mp3")
        );

        if (activo) {
          correctoRef.current = correcto;
          incorrectoRef.current = incorrecto;
        } else {
          correcto.unloadAsync();
          incorrecto.unloadAsync();
        }
      } catch (e) {
        console.warn("No se pudieron cargar los sonidos del juego:", e);
      }
    })();

    return () => {
      activo = false;
      correctoRef.current?.unloadAsync();
      incorrectoRef.current?.unloadAsync();
    };
  }, []);

  const reproducir = async (tipo: TipoMensaje) => {
    try {
      const ref = tipo === "correcto" ? correctoRef.current : incorrectoRef.current;
      if (ref) {
        await ref.setPositionAsync(0);
        await ref.playAsync();
      }
    } catch {
      // si falla la reproducción no interrumpimos el juego
    }
  };

  return { reproducir };
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────

export default function IdeasConexion() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const esTablet = width >= 700;
  const esDesktop = width >= 1024;

  const [selected, setSelected] = useState<ParItem | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [puntos, setPuntos] = useState(0);
  const [errores, setErrores] = useState(0);
  const [mostrarFinal, setMostrarFinal] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: TipoMensaje; texto: string } | null>(null);

  const { reproducir } = useSonidosJuego();

  // Orden fijo y aleatorio de las definiciones (se calcula solo una vez)
  const definiciones = useRef([...DATA].sort(() => Math.random() - 0.5)).current;

  // Valores animados por tarjeta
  const escalasConcepto = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(DATA.map((d) => [d.id, new Animated.Value(1)]))
  ).current;
  const escalasDefinicion = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(DATA.map((d) => [d.id, new Animated.Value(1)]))
  ).current;
  const sacudidasConcepto = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(DATA.map((d) => [d.id, new Animated.Value(0)]))
  ).current;
  const sacudidasDefinicion = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(DATA.map((d) => [d.id, new Animated.Value(0)]))
  ).current;

  // Detecta cuando se completó el desafío
  useEffect(() => {
    if (completed.length === DATA.length) {
      const t = setTimeout(() => setMostrarFinal(true), 700);
      return () => clearTimeout(t);
    }
  }, [completed]);

  // Oculta el mensaje de feedback después de un momento
  useEffect(() => {
    if (mensaje) {
      const t = setTimeout(() => setMensaje(null), 2200);
      return () => clearTimeout(t);
    }
  }, [mensaje]);

  // ─── ANIMACIONES ────────────────────────────────────────────────────────────

  const animarSeleccion = (valor: Animated.Value) => {
    Animated.sequence([
      Animated.timing(valor, { toValue: 0.94, duration: 80, useNativeDriver: true }),
      Animated.spring(valor, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  };

  const animarAcierto = (valor: Animated.Value) => {
    Animated.sequence([
      Animated.timing(valor, { toValue: 1.14, duration: 160, useNativeDriver: true }),
      Animated.spring(valor, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }),
    ]).start();
  };

  const animarError = (valor: Animated.Value) => {
    valor.setValue(0);
    Animated.sequence([
      Animated.timing(valor, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(valor, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(valor, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(valor, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  // ─── INTERACCIÓN ────────────────────────────────────────────────────────────

  const handleSeleccionConcepto = (item: ParItem) => {
    if (completed.includes(item.id)) return;
    animarSeleccion(escalasConcepto[item.id]);
    setSelected((prev) => (prev?.id === item.id ? null : item));
  };

  const handleMatch = (item: ParItem) => {
    if (completed.includes(item.id)) return;

    if (!selected) {
      setMensaje({ tipo: "incorrecto", texto: "Primero selecciona un concepto." });
      return;
    }

    if (selected.id === item.id) {
      animarAcierto(escalasConcepto[item.id]);
      animarAcierto(escalasDefinicion[item.id]);
      setCompleted((prev) => [...prev, item.id]);
      setPuntos((prev) => prev + PUNTOS_POR_ACIERTO);
      setMensaje({ tipo: "correcto", texto: "¡Correcto! Encontraste una conexión." });
      reproducir("correcto");
      setSelected(null);
    } else {
      animarError(sacudidasConcepto[selected.id]);
      animarError(sacudidasDefinicion[item.id]);
      setErrores((prev) => prev + 1);
      setMensaje({ tipo: "incorrecto", texto: "Esa no es la pareja correcta. Intenta otra vez." });
      reproducir("incorrecto");
    }
  };

  const progreso = (completed.length / DATA.length) * 100;
  const estrellas = errores === 0 ? 3 : errores <= 2 ? 2 : 1;

  // ─── PANTALLA DE FELICITACIÓN ────────────────────────────────────────────────

  if (mostrarFinal) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={["#C8F0E2", "#B8D8F5", "#F5C8E0", "#DDD0F5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.finFondo}
        >
          <View style={styles.finIconRow}>
            <Ionicons name="sparkles" size={28} color="#C9A0DC" />
            <Ionicons name="trophy" size={56} color="#6BBFA0" />
            <Ionicons name="sparkles" size={28} color="#F4A7B9" />
          </View>

          <Text style={styles.finTitulo}>¡Desafío completado!</Text>
          <Text style={styles.finSubtitulo}>
            Conectaste todos los conceptos con su definición
          </Text>

          <View style={styles.finPuntaje}>
            <Text style={styles.finPuntajeNum}>{puntos} pts</Text>
            <Text style={styles.finPuntajeLabel}>
              {errores === 0 ? "¡Sin errores, excelente!" : `${errores} intento(s) fallido(s)`}
            </Text>
            <View style={styles.finEstrellas}>
              {[1, 2, 3].map((n) => (
                <Ionicons
                  key={n}
                  name={n <= estrellas ? "star" : "star-outline"}
                  size={26}
                  color={n <= estrellas ? "#F9A825" : "#C9A0DC"}
                />
              ))}
            </View>
          </View>

          <View style={styles.finBotones}>
            <TouchableOpacity
              style={styles.btnSecundario}
              onPress={() => router.replace("/home")} // Ajusta esta ruta a tu pantalla de inicio
              activeOpacity={0.82}
            >
              <Ionicons name="home-outline" size={18} color="#4A3070" />
              <Text style={styles.btnSecundarioTexto}>Inicio</Text>
            </TouchableOpacity>

          </View>
        </LinearGradient>
      </View>
    );
  }

  // ─── PANTALLA PRINCIPAL ───────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#C8F0E2", "#B8D8F5", "#F5C8E0", "#DDD0F5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.volverBtn} activeOpacity={0.82}>
          <Ionicons name="chevron-back" size={20} color="#4A3070" />
          <Text style={styles.volverTexto}>Volver</Text>
        </TouchableOpacity>

        <View style={styles.headerCentro}>
          <Text style={styles.title}>Ideas de Conexión</Text>
          <Text style={styles.subtitle}>Relaciona cada concepto con su definición</Text>
        </View>

        <View style={styles.headerIconBox}>
          <Ionicons name="link" size={22} color="#7A6FA0" />
        </View>
      </LinearGradient>

      <View style={styles.progresoContainer}>
        <View style={styles.progresoFondo}>
          <LinearGradient
            colors={["#87D4B0", "#6BBFA0"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progresoRelleno, { width: `${progreso}%` }]}
          />
        </View>
        <View style={styles.progresoTextoRow}>
          <Ionicons name="checkmark-done-circle-outline" size={16} color="#4A3070" />
          <Text style={styles.progresoTexto}>
            {completed.length}/{DATA.length} completadas · {puntos} pts
          </Text>
        </View>
      </View>

      {mensaje && (
        <View
          style={[
            styles.mensajeBox,
            mensaje.tipo === "correcto" ? styles.mensajeCorrecto : styles.mensajeIncorrecto,
          ]}
        >
          <Ionicons
            name={mensaje.tipo === "correcto" ? "checkmark-circle" : "close-circle"}
            size={18}
            color={mensaje.tipo === "correcto" ? "#1B6B4A" : "#A0203C"}
          />
          <Text
            style={[
              styles.mensajeTexto,
              { color: mensaje.tipo === "correcto" ? "#1B6B4A" : "#A0203C" },
            ]}
          >
            {mensaje.texto}
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContenido} showsVerticalScrollIndicator={false}>
        <View style={[styles.gameArea, esDesktop && styles.gameAreaDesktop]}>
          {/* Conceptos */}
          <View style={styles.column}>
            {DATA.map((item, index) => (
              <TarjetaConcepto
                key={item.id}
                item={item}
                letra={LETRAS[index]}
                seleccionado={selected?.id === item.id}
                completado={completed.includes(item.id)}
                escala={escalasConcepto[item.id]}
                sacudida={sacudidasConcepto[item.id]}
                esTablet={esTablet}
                onPress={() => handleSeleccionConcepto(item)}
              />
            ))}
          </View>

          {/* Definiciones */}
          <View style={styles.column}>
            {definiciones.map((item) => {
              const index = DATA.findIndex((d) => d.id === item.id);
              return (
                <TarjetaDefinicion
                  key={item.id}
                  item={item}
                  letra={LETRAS[index]}
                  completado={completed.includes(item.id)}
                  escala={escalasDefinicion[item.id]}
                  sacudida={sacudidasDefinicion[item.id]}
                  esTablet={esTablet}
                  onPress={() => handleMatch(item)}
                />
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── SUB-COMPONENTES ──────────────────────────────────────────────────────────

function TarjetaConcepto({
  item,
  letra,
  seleccionado,
  completado,
  escala,
  sacudida,
  esTablet,
  onPress,
}: {
  item: ParItem;
  letra: string;
  seleccionado: boolean;
  completado: boolean;
  escala: Animated.Value;
  sacudida: Animated.Value;
  esTablet: boolean;
  onPress: () => void;
}) {
  const [hover, setHover] = useState(false);
  const translateX = sacudida.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] });

  return (
    <Pressable
      onPress={onPress}
      disabled={completado}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
    >
      <Animated.View
        style={[
          styles.card,
          esTablet && styles.cardTablet,
          seleccionado && styles.cardSeleccionada,
          completado && {
            backgroundColor: `${item.color}26`,
            borderColor: item.color,
          },
          hover && !completado && Platform.OS === "web" && styles.cardHover,
          { transform: [{ scale: escala }, { translateX }] },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: `${item.color}26` }]}>
          <Ionicons name={item.icon} size={esTablet ? 30 : 26} color={item.color} />
        </View>

        <Text style={[styles.cardTitle, esTablet && styles.cardTitleTablet]}>{item.concept}</Text>

        {completado ? (
          <View style={[styles.parBadge, { backgroundColor: item.color }]}>
            <Text style={styles.parBadgeTexto}>{letra}</Text>
          </View>
        ) : seleccionado ? (
          <Ionicons name="radio-button-on" size={18} color="#A8C5F0" style={styles.estadoIcono} />
        ) : (
          <Ionicons name="ellipse-outline" size={18} color="#E8E0FF" style={styles.estadoIcono} />
        )}
      </Animated.View>
    </Pressable>
  );
}

function TarjetaDefinicion({
  item,
  letra,
  completado,
  escala,
  sacudida,
  esTablet,
  onPress,
}: {
  item: ParItem;
  letra: string;
  completado: boolean;
  escala: Animated.Value;
  sacudida: Animated.Value;
  esTablet: boolean;
  onPress: () => void;
}) {
  const [hover, setHover] = useState(false);
  const translateX = sacudida.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] });

  return (
    <Pressable
      onPress={onPress}
      disabled={completado}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
    >
      <Animated.View
        style={[
          styles.definitionCard,
          esTablet && styles.definitionCardTablet,
          completado && {
            backgroundColor: `${item.color}26`,
            borderColor: item.color,
          },
          hover && !completado && Platform.OS === "web" && styles.cardHover,
          { transform: [{ scale: escala }, { translateX }] },
        ]}
      >
        <Text style={[styles.definitionText, esTablet && styles.definitionTextTablet]}>
          {item.definition}
        </Text>

        {completado && (
          <View style={[styles.parBadge, { backgroundColor: item.color }]}>
            <Text style={styles.parBadgeTexto}>{letra}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F5FF" },

  // Cabecera
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 18,
    paddingBottom: 16,
    paddingHorizontal: 16,
    gap: 10,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  volverBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  volverTexto: { fontSize: 13, fontWeight: "700", color: "#4A3070" },
  headerCentro: { flex: 1, alignItems: "center" },
  title: { fontSize: 20, fontWeight: "800", color: "#2D1F4A", textAlign: "center" },
  subtitle: { fontSize: 12, fontWeight: "600", color: "#4A3070", textAlign: "center", marginTop: 2 },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Barra de progreso
  progresoContainer: { paddingHorizontal: 20, paddingTop: 14, gap: 6 },
  progresoFondo: { height: 14, borderRadius: 10, backgroundColor: "#EDE8FF", overflow: "hidden" },
  progresoRelleno: { height: "100%", borderRadius: 10 },
  progresoTextoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  progresoTexto: { fontSize: 13, fontWeight: "700", color: "#4A3070" },

  // Mensaje de feedback
  mensajeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 14,
    padding: 12,
  },
  mensajeCorrecto: { backgroundColor: "#DFF5EC" },
  mensajeIncorrecto: { backgroundColor: "#FDE8EF" },
  mensajeTexto: { flex: 1, fontSize: 13.5, lineHeight: 19, fontWeight: "600" },

  // Área de juego
  scrollContenido: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40 },
  gameArea: { flexDirection: "row", gap: 12 },
  gameAreaDesktop: { maxWidth: 900, alignSelf: "center", width: "100%", gap: 24 },
  column: { flex: 1 },

  // Tarjetas concepto
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 2,
    borderColor: "#F0EAFF",
    position: "relative",
    gap: 8,
    shadowColor: "#4A3070",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTablet: { padding: 22, borderRadius: 26 },
  cardSeleccionada: {
    borderColor: "#A8C5F0",
    backgroundColor: "#EFF5FF",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  cardHover: {
    borderColor: "#C9A0DC",
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#1E1340", textAlign: "center" },
  cardTitleTablet: { fontSize: 17 },
  estadoIcono: { marginTop: 2 },

  // Insignia de pareja (conexión visual)
  parBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  parBadgeTexto: { color: "#fff", fontWeight: "800", fontSize: 13 },

  // Tarjetas definición
  definitionCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    paddingRight: 38,
    marginBottom: 14,
    minHeight: 110,
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#F0EAFF",
    position: "relative",
    shadowColor: "#4A3070",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  definitionCardTablet: { padding: 22, paddingRight: 44, minHeight: 130, borderRadius: 26 },
  definitionText: { fontSize: 13.5, lineHeight: 20, color: "#1E1340", fontWeight: "600", textAlign: "center" },
  definitionTextTablet: { fontSize: 15, lineHeight: 22 },

  // Pantalla final
  finFondo: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 30,
  },
  finIconRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  finTitulo: { fontSize: 24, fontWeight: "800", color: "#2D1F4A", textAlign: "center" },
  finSubtitulo: { fontSize: 14, color: "#4A3070", fontWeight: "600", textAlign: "center", paddingHorizontal: 20 },
  finPuntaje: {
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.65)",
    borderRadius: 18,
    paddingHorizontal: 28,
    paddingVertical: 16,
    gap: 4,
  },
  finPuntajeNum: { fontSize: 30, fontWeight: "800", color: "#2D1F4A" },
  finPuntajeLabel: { fontSize: 13, color: "#4A3070", fontWeight: "600" },
  finEstrellas: { flexDirection: "row", gap: 6, marginTop: 6 },
  finBotones: { flexDirection: "row", gap: 12, marginTop: 24 },

  btnPrimario: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#B0A0D8",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  btnPrimarioTexto: { fontSize: 15, fontWeight: "700", color: "#fff" },

  btnSecundario: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  btnSecundarioTexto: { fontSize: 15, fontWeight: "700", color: "#4A3070" },
});