import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "firebase/auth";
import { doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import YoutubePlayer from "./YoutubePlayer";

// ─── TIPOS ────────────────────────────────────────────────────────────────────

export interface Leccion {
  id: string;
  titulo: string;
  concepto: string;
  videoYouTubeId?: string;
  quiz?: {
    pregunta: string;
    opciones: string[];
    correcta: number;
    retroalimentacion: string;
  };
  datoCurioso?: string;
}

interface Props {
  lecciones: Leccion[];       // lista completa de lecciones de la categoría
  indiceInicial: number;      // índice de la lección donde empieza
  visible: boolean;
  onClose: () => void;
}

// ─── UTILIDAD ─────────────────────────────────────────────────────────────────

type Paso = "concepto" | "video" | "quiz" | "dato";

function getPasos(leccion: Leccion): Paso[] {
  const pasos: Paso[] = ["concepto"];
  if (leccion.videoYouTubeId) pasos.push("video");
  if (leccion.quiz) pasos.push("quiz");
  if (leccion.datoCurioso) pasos.push("dato");
  return pasos;
}

// ─── SUBCOMPONENTES ───────────────────────────────────────────────────────────

function PasoConcepto({ leccion }: { leccion: Leccion }) {
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.pasoContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.conceptoIcono}>
        <Text style={{ fontSize: 40 }}>📖</Text>
      </View>
      <Text style={styles.conceptoTitulo}>Concepto</Text>
      <View style={styles.conceptoBox}>
        <Text style={styles.conceptoTexto}>{leccion.concepto}</Text>
      </View>
    </ScrollView>
  );
}

function PasoVideo({ videoId }: { videoId: string }) {
  const [cargando, setCargando] = useState(true);
  return (
    <View style={styles.pasoContainer}>
      <Text style={styles.conceptoTitulo}>🎬 Video explicativo</Text>
      <View style={styles.videoWrapper}>
        {cargando && (
          <View style={styles.videoLoader}>
            <ActivityIndicator size="large" color="#1565C0" />
            <Text style={styles.videoLoaderText}>Cargando video...</Text>
          </View>
        )}
        <YoutubePlayer videoId={videoId} onLoad={() => setCargando(false)} />
      </View>
      <Text style={styles.videoHint}>
        👆 Mira el video completo antes de continuar
      </Text>
    </View>
  );
}

function PasoQuiz({
  quiz,
  onAprobado,
}: {
  quiz: NonNullable<Leccion["quiz"]>;
  onAprobado: () => void;
}) {
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [verificado, setVerificado] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const [correcto, setCorrecto] = useState(false);

  const verificar = () => {
    if (seleccion === null) return;
    setVerificado(true);
    if (seleccion === quiz.correcta) {
      setCorrecto(true);
      onAprobado();
    } else {
      setIntentos((prev) => prev + 1);
    }
  };

  const reintentar = () => {
    setSeleccion(null);
    setVerificado(false);
  };

  const getColorOpcion = (index: number) => {
    if (!verificado) return seleccion === index ? "#E3F2FD" : "#F5F5F5";
    if (index === quiz.correcta) return "#E8F5E9";
    if (index === seleccion && !correcto) return "#FFEBEE";
    return "#F5F5F5";
  };

  const getBorderOpcion = (index: number) => {
    if (!verificado) return seleccion === index ? "#1565C0" : "#E0E0E0";
    if (index === quiz.correcta) return "#2E7D32";
    if (index === seleccion && !correcto) return "#C62828";
    return "#E0E0E0";
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.pasoContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.conceptoIcono}>
        <Text style={{ fontSize: 40 }}>🧠</Text>
      </View>
      <Text style={styles.conceptoTitulo}>Mini Quiz</Text>

      {intentos > 0 && (
        <View style={styles.intentosBadge}>
          <Text style={styles.intentosBadgeTexto}>Intento {intentos + 1}</Text>
        </View>
      )}

      <View style={styles.quizPreguntaBox}>
        <Text style={styles.quizPregunta}>{quiz.pregunta}</Text>
      </View>

      <View style={styles.opcionesContainer}>
        {quiz.opciones.map((opcion, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.opcionBtn,
              {
                backgroundColor: getColorOpcion(index),
                borderColor: getBorderOpcion(index),
              },
            ]}
            onPress={() => !verificado && setSeleccion(index)}
            activeOpacity={verificado ? 1 : 0.7}
            disabled={correcto}
          >
            <View style={styles.opcionInner}>
              <Text style={styles.opcionLetra}>
                {["A", "B", "C", "D"][index]}
              </Text>
              <Text style={styles.opcionTexto}>{opcion}</Text>
              {verificado && index === quiz.correcta && (
                <Ionicons name="checkmark-circle" size={20} color="#2E7D32" />
              )}
              {verificado && index === seleccion && !correcto && (
                <Ionicons name="close-circle" size={20} color="#C62828" />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Retroalimentación: respuesta incorrecta */}
      {verificado && !correcto && (
        <View style={styles.retroBox}>
          <Text style={styles.retroTitulo}>💡 Recuerda...</Text>
          <Text style={styles.retroTexto}>{quiz.retroalimentacion}</Text>
          <TouchableOpacity style={styles.reintentarBtn} onPress={reintentar}>
            <Text style={styles.reintentarBtnTexto}>Intentar de nuevo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Retroalimentación: respuesta correcta (antes de avanzar) */}
      {correcto && (
        <View style={styles.correctoBox}>
          <Text style={styles.correctoTexto}>
            🎉 ¡Correcto! {quiz.retroalimentacion}
          </Text>
        </View>
      )}

      {/* Botón verificar */}
      {!verificado && (
        <TouchableOpacity
          style={[
            styles.verificarBtn,
            seleccion === null && styles.verificarBtnDisabled,
          ]}
          onPress={verificar}
          disabled={seleccion === null}
        >
          <Text style={styles.verificarBtnTexto}>Verificar respuesta</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

function PasoDato({
  datoCurioso,
  guardado,
  guardando,
}: {
  datoCurioso: string;
  guardado: boolean;
  guardando: boolean;
}) {
  const escala = useRef(new Animated.Value(0.5)).current;
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(escala, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacidad, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={[styles.pasoContainer, { alignItems: "center" }]}>
      <Animated.View
        style={[
          styles.datoCuriosoCard,
          { transform: [{ scale: escala }], opacity: opacidad },
        ]}
      >
        <Text style={styles.datoIcono}>✨</Text>
        <Text style={styles.datoTitulo}>¡Dato curioso!</Text>
        <Text style={styles.datoTexto}>{datoCurioso}</Text>
      </Animated.View>

      {guardando && (
        <View style={styles.guardandoBox}>
          <ActivityIndicator size="small" color="#7B1FA2" />
          <Text style={styles.guardandoTexto}>Guardando progreso...</Text>
        </View>
      )}
      {guardado && !guardando && (
        <View style={styles.guardadoBox}>
          <Ionicons name="checkmark-circle" size={20} color="#2E7D32" />
          <Text style={styles.guardadoTexto}>¡Lección completada! 🌱</Text>
        </View>
      )}
    </View>
  );
}

function PantallaFelicitaciones({ onCerrar }: { onCerrar: () => void }) {
  const escala = useRef(new Animated.Value(0.3)).current;
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(escala, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacidad, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.felicitacionesContainer}>
      <Animated.View
        style={[
          styles.felicitacionesCard,
          { transform: [{ scale: escala }], opacity: opacidad },
        ]}
      >
        <Text style={styles.felicitacionesEmoji}>🏆</Text>
        <Text style={styles.felicitacionesTitulo}>¡Categoría completada!</Text>
        <Text style={styles.felicitacionesSubtitulo}>
          Terminaste todas las lecciones de esta categoría. ¡Eres un EcoHéroe!
        </Text>
        <View style={styles.felicitacionesBadges}>
          <Text style={styles.badge}>🌟 Experto</Text>
          <Text style={styles.badge}>🌱 EcoHéroe</Text>
          <Text style={styles.badge}>🎓 Completado</Text>
        </View>
        <TouchableOpacity style={styles.felicitacionesBtn} onPress={onCerrar}>
          <Text style={styles.felicitacionesBtnTexto}>¡Volver al inicio!</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────

export default function LeccionModal({
  lecciones,
  indiceInicial,
  visible,
  onClose,
}: Props) {
  const [indiceLeccion, setIndiceLeccion] = useState(indiceInicial);
  const [pasoActual, setPasoActual] = useState(0);
  const [quizAprobado, setQuizAprobado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [mostrarFelicitaciones, setMostrarFelicitaciones] = useState(false);

  const leccion = lecciones[indiceLeccion];
  const pasos = leccion ? getPasos(leccion) : [];
  const tipoPaso: Paso = (pasos[pasoActual] as Paso) ?? "concepto";
  const esUltimaLeccion = indiceLeccion === lecciones.length - 1;
  const esUltimoPaso = pasoActual === pasos.length - 1;

  // Reset al abrir o al cambiar lección
  useEffect(() => {
    if (visible) {
      setIndiceLeccion(indiceInicial);
      setPasoActual(0);
      setQuizAprobado(false);
      setGuardando(false);
      setGuardado(false);
      setMostrarFelicitaciones(false);
    }
  }, [visible, indiceInicial]);

  // Cuando quiz se aprueba → avanzar automáticamente al dato curioso
  useEffect(() => {
    if (quizAprobado && tipoPaso === "quiz") {
      const siguientePaso = pasos.indexOf("dato");
      if (siguientePaso !== -1) {
        // pequeño delay para que el alumno vea el "¡Correcto!"
        const timer = setTimeout(() => {
          setPasoActual(siguientePaso);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [quizAprobado]);

  // Guardar en Firebase al llegar al dato curioso
  useEffect(() => {
    if (tipoPaso === "dato" && leccion && !guardado) {
      guardarProgreso();
    }
  }, [tipoPaso, indiceLeccion]);

  const guardarProgreso = async () => {
    if (!leccion) return;
    setGuardando(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        const db = getFirestore();
        await setDoc(
          doc(db, "usuarios", user.uid, "leccionesCompletadas", leccion.id),
          {
            leccionId: leccion.id,
            titulo: leccion.titulo,
            completadaEn: serverTimestamp(),
          }
        );
      }
    } catch (error) {
      console.error("Error guardando progreso:", error);
    } finally {
      setGuardando(false);
      setGuardado(true);
    }
  };

  // Botón "Continuar" desde el dato curioso
  const avanzar = () => {
    if (esUltimaLeccion) {
      // Última lección → felicitaciones
      setMostrarFelicitaciones(true);
    } else {
      // Siguiente lección
      const nuevoIndice = indiceLeccion + 1;
      setIndiceLeccion(nuevoIndice);
      setPasoActual(0);
      setQuizAprobado(false);
      setGuardado(false);
      setGuardando(false);
    }
  };

  // Avanzar en pasos normales (concepto → video)
  const avanzarPaso = () => {
    if (!esUltimoPaso) {
      setPasoActual((prev) => prev + 1);
    }
  };

  if (!leccion) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {mostrarFelicitaciones ? (
          <PantallaFelicitaciones onCerrar={onClose} />
        ) : (
          <>
            {/* HEADER */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={onClose} style={styles.cerrarBtn}>
                <Ionicons name="close" size={24} color="#555" />
              </TouchableOpacity>
              <Text style={styles.modalTitulo} numberOfLines={1}>
                {leccion.titulo}
              </Text>
              {/* indicadores de paso */}
              <View style={styles.indicadores}>
                {pasos.map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.indicador,
                      i === pasoActual
                        ? styles.indicadorActivo
                        : i < pasoActual
                        ? styles.indicadorCompletado
                        : styles.indicadorInactivo,
                    ]}
                  />
                ))}
              </View>
            </View>

            {/* ETIQUETA + CONTADOR */}
            <View style={styles.etiquetaPasoRow}>
              <View style={styles.etiquetaPaso}>
                <Text style={styles.etiquetaPasoTexto}>
                  {tipoPaso === "concepto" && "📖 Concepto"}
                  {tipoPaso === "video" && "🎬 Video"}
                  {tipoPaso === "quiz" && "🧠 Quiz"}
                  {tipoPaso === "dato" && "✨ Dato curioso"}
                </Text>
              </View>
              <Text style={styles.pasoContador}>
                Lección {indiceLeccion + 1}/{lecciones.length} · Paso{" "}
                {pasoActual + 1}/{pasos.length}
              </Text>
            </View>

            {/* CONTENIDO */}
            <View style={styles.contenidoPaso}>
              {tipoPaso === "concepto" && <PasoConcepto leccion={leccion} />}
              {tipoPaso === "video" && leccion.videoYouTubeId && (
                <PasoVideo videoId={leccion.videoYouTubeId} />
              )}
              {tipoPaso === "quiz" && leccion.quiz && (
                <PasoQuiz
                  quiz={leccion.quiz}
                  onAprobado={() => setQuizAprobado(true)}
                />
              )}
              {tipoPaso === "dato" && leccion.datoCurioso && (
                <PasoDato
                  datoCurioso={leccion.datoCurioso}
                  guardado={guardado}
                  guardando={guardando}
                />
              )}
            </View>

            {/* FOOTER — solo en concepto y video (quiz y dato se manejan solos) */}
            {(tipoPaso === "concepto" || tipoPaso === "video") && (
              <View style={styles.footerBtn}>
                <TouchableOpacity
                  style={styles.continuarBtn}
                  onPress={avanzarPaso}
                >
                  <Text style={styles.continuarBtnTexto}>Continuar →</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* FOOTER — en dato curioso: botón "Continuar" a siguiente lección */}
            {tipoPaso === "dato" && (
              <View style={styles.footerBtn}>
                <TouchableOpacity
                  style={[
                    styles.continuarBtn,
                    { backgroundColor: "#2E7D32" },
                  ]}
                  onPress={avanzar}
                >
                  <Text style={styles.continuarBtnTexto}>
                    {esUltimaLeccion
                      ? "🎉 ¡Finalizar categoría!"
                      : `Continuar → Lección ${indiceLeccion + 2}`}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* FOOTER — en quiz aprobado (antes del delay automático) */}
            {tipoPaso === "quiz" && quizAprobado && (
              <View style={styles.footerBtn}>
                <View style={styles.continuarBtnEsperando}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.continuarBtnTexto}>
                    Cargando dato curioso...
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </Modal>
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  modalHeader: {
    backgroundColor: "#fff",
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
    gap: 8,
  },
  cerrarBtn: {
    alignSelf: "flex-start",
    padding: 4,
  },
  modalTitulo: {
    fontSize: 17,
    fontWeight: "700",
    color: "#212121",
  },
  indicadores: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  indicador: {
    height: 6,
    flex: 1,
    borderRadius: 3,
  },
  indicadorActivo: { backgroundColor: "#1565C0" },
  indicadorCompletado: { backgroundColor: "#2E7D32" },
  indicadorInactivo: { backgroundColor: "#E0E0E0" },
  etiquetaPasoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  etiquetaPaso: {
    backgroundColor: "#E3F2FD",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  etiquetaPasoTexto: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1565C0",
  },
  pasoContador: {
    fontSize: 12,
    color: "#9E9E9E",
  },
  contenidoPaso: {
    flex: 1,
  },
  pasoContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  conceptoIcono: {
    alignSelf: "center",
    marginBottom: 8,
  },
  conceptoTitulo: {
    fontSize: 18,
    fontWeight: "700",
    color: "#212121",
    textAlign: "center",
    marginBottom: 16,
  },
  conceptoBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  conceptoTexto: {
    fontSize: 15,
    color: "#333",
    lineHeight: 24,
  },
  videoWrapper: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000",
    marginBottom: 12,
  },
  videoLoader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111",
    zIndex: 10,
  },
  videoLoaderText: {
    color: "#fff",
    marginTop: 8,
    fontSize: 13,
  },
  videoHint: {
    fontSize: 12,
    color: "#9E9E9E",
    textAlign: "center",
    marginTop: 4,
  },
  quizPreguntaBox: {
    backgroundColor: "#EDE7F6",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  quizPregunta: {
    fontSize: 15,
    fontWeight: "600",
    color: "#4A148C",
    lineHeight: 22,
  },
  intentosBadge: {
    alignSelf: "center",
    backgroundColor: "#FFF3E0",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  intentosBadgeTexto: {
    fontSize: 12,
    color: "#E65100",
    fontWeight: "600",
  },
  opcionesContainer: {
    gap: 10,
    marginBottom: 16,
  },
  opcionBtn: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 12,
  },
  opcionInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  opcionLetra: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(0,0,0,0.08)",
    textAlign: "center",
    lineHeight: 26,
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
    overflow: "hidden",
  },
  opcionTexto: {
    flex: 1,
    fontSize: 14,
    color: "#212121",
  },
  retroBox: {
    backgroundColor: "#FFF8E1",
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#FFC107",
    marginBottom: 16,
    gap: 8,
  },
  retroTitulo: {
    fontSize: 14,
    fontWeight: "700",
    color: "#E65100",
  },
  retroTexto: {
    fontSize: 14,
    color: "#5D4037",
    lineHeight: 20,
  },
  reintentarBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#FF8F00",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  reintentarBtnTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  correctoBox: {
    backgroundColor: "#E8F5E9",
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#2E7D32",
    marginBottom: 16,
  },
  correctoTexto: {
    fontSize: 14,
    color: "#1B5E20",
    lineHeight: 20,
  },
  verificarBtn: {
    backgroundColor: "#1565C0",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  verificarBtnDisabled: {
    backgroundColor: "#BDBDBD",
  },
  verificarBtnTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  datoCuriosoCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#7B1FA2",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    marginVertical: 20,
    width: "100%",
  },
  datoIcono: {
    fontSize: 48,
    marginBottom: 12,
  },
  datoTitulo: {
    fontSize: 20,
    fontWeight: "700",
    color: "#7B1FA2",
    marginBottom: 12,
  },
  datoTexto: {
    fontSize: 16,
    color: "#333",
    lineHeight: 24,
    textAlign: "center",
  },
  guardandoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  guardandoTexto: {
    fontSize: 13,
    color: "#7B1FA2",
  },
  guardadoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#E8F5E9",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 8,
  },
  guardadoTexto: {
    fontSize: 13,
    color: "#2E7D32",
    fontWeight: "600",
  },
  footerBtn: {
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#EEE",
  },
  continuarBtn: {
    backgroundColor: "#1565C0",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },
  continuarBtnEsperando: {
    backgroundColor: "#2E7D32",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  continuarBtnTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  // Pantalla de felicitaciones
  felicitacionesContainer: {
    flex: 1,
    backgroundColor: "#F3E5F5",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  felicitacionesCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    shadowColor: "#7B1FA2",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    width: "100%",
    maxWidth: 380,
  },
  felicitacionesEmoji: {
    fontSize: 72,
    marginBottom: 16,
  },
  felicitacionesTitulo: {
    fontSize: 26,
    fontWeight: "800",
    color: "#4A148C",
    textAlign: "center",
    marginBottom: 12,
  },
  felicitacionesSubtitulo: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  felicitacionesBadges: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 28,
  },
  badge: {
    backgroundColor: "#EDE7F6",
    color: "#4A148C",
    fontWeight: "700",
    fontSize: 13,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    overflow: "hidden",
  },
  felicitacionesBtn: {
    backgroundColor: "#7B1FA2",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 40,
    width: "100%",
    alignItems: "center",
  },
  felicitacionesBtnTexto: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});