// src/app/juego-trivia.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "./config/firebase";
const { width } = Dimensions.get("window");

// ─── Tipos ────────────────────────────────────────────────────────────────────
type PreguntaBase = {
  id: string;
  pregunta: string;
  explicacion: string;
  nivel: "facil" | "medio" | "dificil";
  activa: boolean;
};

type PreguntaMultiple = PreguntaBase & {
  tipo: "opcion_multiple";
  opciones: string[];
  respuesta_correcta: number;
};

type PreguntaVF = PreguntaBase & {
  tipo: "verdadero_falso";
  respuesta_correcta: boolean;
};

type Pregunta = PreguntaMultiple | PreguntaVF;

// ─── Constantes de diseño ─────────────────────────────────────────────────────
const COLORS = {
  menta: "#A8E6C3",
  celeste: "#C8EEFF",
  lila: "#D9E8FF",
  blanco: "#FFFFFF",
  texto: "#3A3A5C",
  textoSuave: "#7A7A9D",
  correcto: "#5EC97A",
  incorrecto: "#FF8BA0",
  amarillo: "#FFE08A",
  naranja: "#FFCB8A",
};

const TOTAL_PREGUNTAS = 8;

// ─── Utilidades ───────────────────────────────────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function medallaIcono(puntaje: number, total: number): {
  name: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  color: string;
} {
  const pct = puntaje / total;
  if (pct === 1) return { name: "trophy", color: "#F5A623" };
  if (pct >= 0.75) return { name: "medal", color: "#F5A623" };
  if (pct >= 0.5) return { name: "medal-outline", color: "#A0A0C0" };
  return { name: "sprout", color: COLORS.correcto };
}

function mensajeFinal(puntaje: number, total: number): string {
  const pct = puntaje / total;
  if (pct === 1) return "¡Perfecto! Eres un EcoHéroe experto";
  if (pct >= 0.75) return "¡Excelente! Sabes mucho del planeta";
  if (pct >= 0.5) return "¡Buen intento! Sigue aprendiendo";
  return "¡Ánimo! Cada intento te hace más sabio";
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function JuegoTrivia() {
  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [indice, setIndice] = useState(0);
  const [seleccion, setSeleccion] = useState<number | boolean | null>(null);
  const [respondido, setRespondido] = useState(false);
  const [puntaje, setPuntaje] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));

  // ─── Carga desde Firestore ────────────────────────────────────────────────
  useEffect(() => {
    cargarPreguntas();
  }, []);

  const cargarPreguntas = async () => {
    setCargando(true);
    try {
      const snap = await getDocs(
        query(collection(db, "preguntas_trivia"), where("activa", "==", true))
      );
      const todas: Pregunta[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Pregunta[];

      const seleccionadas = shuffle(todas).slice(0, TOTAL_PREGUNTAS);
      setPreguntas(seleccionadas);
    } catch (err) {
      console.error("Error cargando preguntas:", err);
    } finally {
      setCargando(false);
    }
  };

  // ─── Lógica del juego ─────────────────────────────────────────────────────
  const responder = useCallback(
    (valor: number | boolean) => {
      if (respondido) return;
      setSeleccion(valor);
      setRespondido(true);

      const pregunta = preguntas[indice];
      const esCorrecta =
        pregunta.tipo === "opcion_multiple"
          ? valor === pregunta.respuesta_correcta
          : valor === pregunta.respuesta_correcta;

      if (esCorrecta) setPuntaje((p) => p + 1);
    },
    [respondido, preguntas, indice]
  );

  const siguiente = useCallback(() => {
    if (indice + 1 >= preguntas.length) {
      setTerminado(true);
      return;
    }

    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();

    setIndice((i) => i + 1);
    setSeleccion(null);
    setRespondido(false);
  }, [indice, preguntas.length, fadeAnim]);

  const reiniciar = () => {
    setIndice(0);
    setSeleccion(null);
    setRespondido(false);
    setPuntaje(0);
    setTerminado(false);
    cargarPreguntas();
  };

  // ─── Estados de carga / error ─────────────────────────────────────────────
  if (cargando) {
    return (
      <LinearGradient colors={[COLORS.menta, COLORS.celeste]} style={styles.centered}>
        <MaterialCommunityIcons name="leaf" size={48} color={COLORS.texto} />
        <ActivityIndicator color={COLORS.texto} size="large" />
        <Text style={styles.loadingText}>Cargando curiosidades…</Text>
      </LinearGradient>
    );
  }

  if (preguntas.length === 0) {
    return (
      <LinearGradient colors={[COLORS.menta, COLORS.celeste]} style={styles.centered}>
        <MaterialCommunityIcons name="emoticon-sad-outline" size={48} color={COLORS.texto} />
        <Text style={styles.loadingText}>No hay preguntas disponibles.</Text>
        <TouchableOpacity style={styles.btnPrimario} onPress={() => router.back()}>
          <Text style={styles.btnTexto}>Volver</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  // ─── Pantalla de resultados ───────────────────────────────────────────────
  if (terminado) {
    const { name: medallaName, color: medallaColor } = medallaIcono(puntaje, preguntas.length);
    const mensaje = mensajeFinal(puntaje, preguntas.length);

    return (
      <LinearGradient colors={[COLORS.menta, COLORS.celeste, COLORS.lila]} style={styles.container}>
        <ScrollView contentContainerStyle={styles.resultadoScroll}>
          {/* Tarjeta certificado */}
          <View style={styles.certificado}>
            <MaterialCommunityIcons name={medallaName} size={64} color={medallaColor} />
            <Text style={styles.certTitulo}>¡Juego terminado!</Text>
            <Text style={styles.certMensaje}>{mensaje}</Text>

            <View style={styles.scoreBubble}>
              <Text style={styles.scoreNum}>{puntaje}</Text>
              <Text style={styles.scoreDen}>/{preguntas.length}</Text>
            </View>
            <Text style={styles.scoreLabel}>respuestas correctas</Text>

            {/* Barra de progreso */}
            <View style={styles.barraFondo}>
              <View
                style={[
                  styles.barraRelleno,
                  { width: `${(puntaje / preguntas.length) * 100}%` },
                ]}
              />
            </View>
          </View>

          {/* Botones */}
          <TouchableOpacity style={styles.btnPrimario} onPress={reiniciar}>
            <View style={styles.btnConIcono}>
              <MaterialCommunityIcons name="refresh" size={18} color={COLORS.blanco} />
              <Text style={styles.btnTexto}>Jugar de nuevo</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecundario} onPress={() => router.replace("/juegos")}>
            <View style={styles.btnConIcono}>
              <MaterialCommunityIcons name="arrow-left" size={18} color={COLORS.texto} />
              <Text style={styles.btnTextoSec}>Volver a juegos</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>
    );
  }

  // ─── Pantalla de pregunta ─────────────────────────────────────────────────
  const pregunta = preguntas[indice];
  const progreso = (indice / preguntas.length) * 100;

  const esCorrecta =
    respondido &&
    (pregunta.tipo === "opcion_multiple"
      ? seleccion === pregunta.respuesta_correcta
      : seleccion === pregunta.respuesta_correcta);

  return (
    <LinearGradient colors={[COLORS.menta, COLORS.celeste, COLORS.lila]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.btnAtras}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.texto} />
        </TouchableOpacity>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <MaterialCommunityIcons name="leaf-circle" size={28} color={COLORS.texto} />
          <Text style={styles.headerTitulo}>Curiosidades</Text>
        </View>
        <View style={styles.contadorBubble}>
          <Text style={styles.contadorTexto}>
            {indice + 1}/{preguntas.length}
          </Text>
        </View>
      </View>

      {/* Barra de progreso */}
      <View style={styles.barraFondoHeader}>
        <Animated.View style={[styles.barraRellenoHeader, { width: `${progreso}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Chip de nivel */}
          <View style={[styles.nivelChip, nivelColor(pregunta.nivel)]}>
            <MaterialCommunityIcons
              name={nivelIcono(pregunta.nivel)}
              size={14}
              color={COLORS.texto}
            />
            <Text style={styles.nivelTexto}> {pregunta.nivel}</Text>
          </View>

          {/* Tarjeta de pregunta */}
          <View style={styles.tarjetaPregunta}>
            <Text style={styles.preguntaTexto}>{pregunta.pregunta}</Text>
          </View>

          {/* Opciones */}
          {pregunta.tipo === "opcion_multiple" ? (
            <View style={styles.opcionesContainer}>
              {pregunta.opciones.map((opcion, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.opcionBtn,
                    respondido && i === pregunta.respuesta_correcta && styles.opcionCorrecta,
                    respondido && seleccion === i && i !== pregunta.respuesta_correcta && styles.opcionIncorrecta,
                    !respondido && styles.opcionDefault,
                  ]}
                  onPress={() => responder(i)}
                  disabled={respondido}
                  activeOpacity={0.7}
                >
                  <View style={styles.opcionLetraBox}>
                    <Text style={styles.opcionLetra}>
                      {["A", "B", "C", "D"][i]}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.opcionTexto,
                      respondido && i === pregunta.respuesta_correcta && styles.opcionTextoCorrec,
                    ]}
                  >
                    {opcion}
                  </Text>
                  {respondido && i === pregunta.respuesta_correcta && (
                    <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.correcto} />
                  )}
                  {respondido && seleccion === i && i !== pregunta.respuesta_correcta && (
                    <MaterialCommunityIcons name="close-circle" size={20} color={COLORS.incorrecto} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            /* Verdadero / Falso */
            <View style={styles.vfContainer}>
              {([true, false] as boolean[]).map((val) => (
                <TouchableOpacity
                  key={String(val)}
                  style={[
                    styles.vfBtn,
                    val ? styles.vfVerdadero : styles.vfFalso,
                    respondido && val === pregunta.respuesta_correcta && styles.opcionCorrecta,
                    respondido && seleccion === val && val !== pregunta.respuesta_correcta && styles.opcionIncorrecta,
                  ]}
                  onPress={() => responder(val)}
                  disabled={respondido}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name={val ? "check-circle-outline" : "close-circle-outline"}
                    size={36}
                    color={val ? COLORS.correcto : COLORS.incorrecto}
                  />
                  <Text style={styles.vfTexto}>{val ? "Verdadero" : "Falso"}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Feedback */}
          {respondido && (
            <View style={[styles.feedbackCard, esCorrecta ? styles.feedbackCorrecto : styles.feedbackIncorrecto]}>
              <MaterialCommunityIcons
                name={esCorrecta ? "party-popper" : "lightbulb-on-outline"}
                size={30}
                color={esCorrecta ? "#2D8A4E" : "#B07D3A"}
              />
              <Text style={styles.feedbackTitulo}>
                {esCorrecta ? "¡Correcto!" : "¡Casi!"}
              </Text>
              <Text style={styles.feedbackTexto}>{pregunta.explicacion}</Text>
            </View>
          )}

          {/* Botón siguiente */}
          {respondido && (
            <TouchableOpacity style={styles.btnSiguiente} onPress={siguiente}>
              <View style={styles.btnConIcono}>
                {indice + 1 === preguntas.length ? (
                  <>
                    <Text style={styles.btnSiguienteTexto}>Ver resultados</Text>
                    <MaterialCommunityIcons name="trophy-outline" size={18} color={COLORS.blanco} />
                  </>
                ) : (
                  <>
                    <Text style={styles.btnSiguienteTexto}>Siguiente</Text>
                    <MaterialCommunityIcons name="arrow-right" size={18} color={COLORS.blanco} />
                  </>
                )}
              </View>
            </TouchableOpacity>
          )}
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

// ─── Helpers de nivel ─────────────────────────────────────────────────────────
function nivelIcono(nivel: string): React.ComponentProps<typeof MaterialCommunityIcons>["name"] {
  return nivel === "facil" ? "sprout" : nivel === "medio" ? "leaf" : "tree";
}

function nivelColor(nivel: string) {
  return nivel === "facil"
    ? { backgroundColor: "#D4F5E2" }
    : nivel === "medio"
    ? { backgroundColor: "#C8EEFF" }
    : { backgroundColor: "#E8D9FF" };
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  scroll: { padding: 20, paddingBottom: 40 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 8,
  },
  btnAtras: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  btnAtrasTexto: { fontSize: 20, color: COLORS.texto },
  headerTitulo: { fontSize: 18, fontWeight: "700", color: COLORS.texto },
  contadorBubble: {
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  contadorTexto: { fontSize: 13, fontWeight: "700", color: COLORS.texto },

  // Barra progreso
  barraFondoHeader: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 20,
    borderRadius: 4,
    marginBottom: 8,
  },
  barraRellenoHeader: {
    height: 6,
    backgroundColor: COLORS.texto,
    borderRadius: 4,
    opacity: 0.35,
  },

  // Nivel chip
  nivelChip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 14,
  },
  nivelTexto: { fontSize: 12, fontWeight: "600", color: COLORS.texto, textTransform: "capitalize" },

  // Tarjeta pregunta
  tarjetaPregunta: {
    backgroundColor: COLORS.blanco,
    borderRadius: 22,
    padding: 22,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  preguntaTexto: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.texto,
    lineHeight: 26,
    textAlign: "center",
  },

  // Opciones múltiple
  opcionesContainer: { gap: 10, marginBottom: 16 },
  opcionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.blanco,
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  opcionDefault: { borderWidth: 2, borderColor: "transparent" },
  opcionCorrecta: { backgroundColor: "#E6F9EC", borderWidth: 2, borderColor: COLORS.correcto },
  opcionIncorrecta: { backgroundColor: "#FFE8ED", borderWidth: 2, borderColor: COLORS.incorrecto },
  opcionLetraBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.lila,
    alignItems: "center",
    justifyContent: "center",
  },
  opcionLetra: { fontSize: 13, fontWeight: "700", color: COLORS.texto },
  opcionTexto: { flex: 1, fontSize: 15, color: COLORS.texto, lineHeight: 21 },
  opcionTextoCorrec: { fontWeight: "600", color: "#2D8A4E" },

  // V/F
  vfContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  vfBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    paddingVertical: 22,
    gap: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  vfVerdadero: { backgroundColor: "#D4F5E2" },
  vfFalso: { backgroundColor: "#FFE8ED" },
  vfTexto: { fontSize: 15, fontWeight: "700", color: COLORS.texto },

  // Feedback
  feedbackCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    alignItems: "center",
    gap: 6,
  },
  feedbackCorrecto: { backgroundColor: "#E6F9EC" },
  feedbackIncorrecto: { backgroundColor: "#FFF3E8" },
  feedbackTitulo: { fontSize: 16, fontWeight: "700", color: COLORS.texto },
  feedbackTexto: { fontSize: 14, color: COLORS.textoSuave, textAlign: "center", lineHeight: 20 },

  // Botón siguiente
  btnSiguiente: {
    backgroundColor: COLORS.texto,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: COLORS.texto,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  btnSiguienteTexto: { color: COLORS.blanco, fontSize: 16, fontWeight: "700" },

  // Loading
  loadingText: { fontSize: 16, color: COLORS.texto, fontWeight: "600", textAlign: "center" },

  // Resultados
  resultadoScroll: { padding: 24, paddingBottom: 48, alignItems: "center", gap: 16 },
  certificado: {
    backgroundColor: COLORS.blanco,
    borderRadius: 28,
    padding: 28,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
    gap: 8,
    marginBottom: 8,
  },
  certTitulo: { fontSize: 22, fontWeight: "800", color: COLORS.texto },
  certMensaje: { fontSize: 15, color: COLORS.textoSuave, textAlign: "center", lineHeight: 22 },
  scoreBubble: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 12,
  },
  scoreNum: { fontSize: 56, fontWeight: "800", color: COLORS.texto },
  scoreDen: { fontSize: 24, fontWeight: "600", color: COLORS.textoSuave, marginLeft: 4 },
  scoreLabel: { fontSize: 14, color: COLORS.textoSuave },
  barraFondo: {
    height: 10,
    backgroundColor: COLORS.lila,
    borderRadius: 8,
    width: "100%",
    marginTop: 12,
    overflow: "hidden",
  },
  barraRelleno: {
    height: 10,
    backgroundColor: COLORS.correcto,
    borderRadius: 8,
  },

  // Botones resultado
  btnPrimario: {
    backgroundColor: COLORS.texto,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: "center",
    width: "100%",
    shadowColor: COLORS.texto,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  btnTexto: { color: COLORS.blanco, fontSize: 16, fontWeight: "700" },
  btnSecundario: {
    borderWidth: 2,
    borderColor: COLORS.texto,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: "center",
    width: "100%",
  },
  btnTextoSec: { color: COLORS.texto, fontSize: 15, fontWeight: "600" },

  // Helper para botones con icono
  btnConIcono: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});