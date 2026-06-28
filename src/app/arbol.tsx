// arbol.tsx — Mi Árbol Guardián
// El árbol crece con su propio sistema de preguntas ambientales (1 por día).
// Datos en: usuarios/{uid}/estadisticas/arbol → { puntosArbol, ultimaFechaArbol }
// Las 365 preguntas vienen de preguntasArbol.ts

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./config/firebase";
import { PREGUNTAS_ARBOL } from "./data/preguntasArbol";

// ─────────────────────────────────────────────
// PALETA
// ─────────────────────────────────────────────
const PALETA = {
  verde: "#4CAF50",
  verdeOscuro: "#2a6b4e",
  verdeTexto: "#1B6B3A",
  fondo: "#F4F8FF",
  texto: "#1E2A4A",
  textoSub: "#6B7A99",
  blanco: "#FFFFFF",
  dorado: "#F0C84A",
};

const META_ANUAL = 365;

// ─────────────────────────────────────────────
// ETAPAS DEL ÁRBOL
// ─────────────────────────────────────────────
interface Etapa {
  id: number;
  nombre: string;
  descripcion: string;
  umbral: number;
  imagen: any;
  brilloDorado?: boolean;
}

const ETAPAS: Etapa[] = [
  { id: 1, nombre: "Semilla", descripcion: "Todo comienza aquí. Responde preguntas para que brote.", umbral: 0, imagen: require("../../assets/semilla.png") },
  { id: 2, nombre: "Brote", descripcion: "¡Ya asomó! Sigue respondiendo para que crezca fuerte.", umbral: 5, imagen: require("../../assets/brotemascota.png") },
  { id: 3, nombre: "Planta fuerte", descripcion: "Sus primeras hojas grandes ya se sostienen solas.", umbral: 15, imagen: require("../../assets/plantafuerte.png") },
  { id: 4, nombre: "Árbol adulto", descripcion: "Ya tiene tronco y copa propia. Va muy bien.", umbral: 40, imagen: require("../../assets/arbol_adulto.png") },
  { id: 5, nombre: "Árbol frondoso", descripcion: "Sus ramas se llenan de hojas nuevas cada semana.", umbral: 80, imagen: require("../../assets/arbol_fondoso.png") },
  { id: 6, nombre: "Árbol sabio", descripcion: "Lleva tanto tiempo creciendo que ya gotea sabiduría.", umbral: 140, imagen: require("../../assets/arbol_sabio.png") },
  { id: 7, nombre: "Guardián del bosque", descripcion: "Se ha convertido en el protector de todo el bosque.", umbral: 230, imagen: require("../../assets/guardiandelbosque.png") },
  { id: 8, nombre: "Guardián del bosque ✨", descripcion: "¡Meta del año cumplida! Tu guardián brilla con todo su esplendor.", umbral: 365, imagen: require("../../assets/guardiandelbosque.png"), brilloDorado: true },
];

function calcularEtapa(puntos: number): { actual: Etapa; siguiente: Etapa | null } {
  let actual = ETAPAS[0];
  for (const etapa of ETAPAS) {
    if (puntos >= etapa.umbral) actual = etapa;
  }
  const siguiente = ETAPAS.find((e) => e.umbral > actual.umbral) ?? null;
  return { actual, siguiente };
}

// Día del año (1–365) para seleccionar la pregunta del día
function diaDelAnio(): number {
  const hoy = new Date();
  const inicio = new Date(hoy.getFullYear(), 0, 0);
  const diff = hoy.getTime() - inicio.getTime();
  const dia = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.min(dia, 365); // 1–365
}

function fechaHoy(): string {
  const h = new Date();
  return `${h.getFullYear()}-${h.getMonth() + 1}-${h.getDate()}`;
}

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export default function ArbolGuardianScreen() {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [puntosArbol, setPuntosArbol] = useState(0);
  const [cargando, setCargando] = useState(true);

  // Modal de pregunta
  const [modalVisible, setModalVisible] = useState(false);
  const [yaRespondioHoy, setYaRespondioHoy] = useState(false);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(null);
  const [respondida, setRespondida] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  // Escucha puntosArbol en su propio documento
  useEffect(() => {
    const uid = user?.uid;
    if (!uid) { setCargando(false); return; }
    console.log("UID del árbol:", uid);
    const unsubArbol = onSnapshot(
      doc(db, "usuarios", uid, "estadisticas", "arbol"),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setPuntosArbol(d.puntosArbol ?? 0);
          setYaRespondioHoy(d.ultimaFechaArbol === fechaHoy());
        }
        setCargando(false);
      },
      (err) => {
        console.error("Error arbol:", err);
        setCargando(false);
      }
    );

    return unsubArbol;
  }, [user?.uid]);

  // Animación entrada + respiración
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 0.96, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const preguntaHoy = PREGUNTAS_ARBOL[diaDelAnio() - 1]; // índice 0-based
  const { actual, siguiente } = calcularEtapa(puntosArbol);

  const preguntasParaSiguiente = siguiente ? siguiente.umbral - puntosArbol : 0;
  const inicioTramo = actual.umbral;
  const finTramo = siguiente ? siguiente.umbral : actual.umbral;
  const progresoTramoPct = siguiente
    ? Math.min(((puntosArbol - inicioTramo) / (finTramo - inicioTramo)) * 100, 100)
    : 100;
  const progresoAnualPct = Math.min((puntosArbol / META_ANUAL) * 100, 100);

  // ── Abrir modal ──
  function abrirModal() {
    setOpcionSeleccionada(null);
    setRespondida(false);
    feedbackAnim.setValue(0);
    setModalVisible(true);
  }

  // ── Confirmar respuesta ──
  async function confirmarRespuesta() {
    if (opcionSeleccionada === null || respondida || guardando) return;
    setRespondida(true);

    Animated.timing(feedbackAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();

    const correcta = opcionSeleccionada === preguntaHoy.correcta;

    if (correcta && user?.uid && !yaRespondioHoy) {
      setGuardando(true);
      try {
        const ref = doc(db, "usuarios", user.uid, "estadisticas", "arbol");
        const snap = await getDoc(ref);
        const puntosActuales = snap.exists() ? (snap.data().puntosArbol ?? 0) : 0;
        await setDoc(ref, {
          puntosArbol: puntosActuales + 1,
          ultimaFechaArbol: fechaHoy(),
        }, { merge: true });
        // setYaRespondioHoy(true); // lo maneja el onSnapshot
      } catch (e) {
        console.error("Error guardando punto árbol:", e);
      } finally {
        setGuardando(false);
      }
    }
  }

  if (cargando) {
    return (
      <View style={[styles.page, styles.centrado]}>
        <ActivityIndicator size="large" color={PALETA.verde} />
      </View>
    );
  }

  const esCorrecta = respondida && opcionSeleccionada === preguntaHoy.correcta;

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* BOTÓN VOLVER */}
        <TouchableOpacity style={styles.btnVolver} onPress={() => router.push("/home")}>
          <Ionicons name="arrow-back" size={22} color={PALETA.verdeOscuro} />
        </TouchableOpacity>

        {/* CABECERA */}
        <LinearGradient colors={["#FFD6EC", "#F8A8D0"]} style={styles.header}>
          <Text style={styles.headerTitulo}>Mi Árbol Guardián</Text>
          <Text style={styles.headerSub}>Crece cada vez que respondes y aprendes</Text>
        </LinearGradient>

        {/* ÁRBOL */}
        <Animated.View style={{ opacity: fadeAnim, alignItems: "center" }}>
          <View style={styles.arbolWrap}>
            {actual.brilloDorado && <View style={styles.brilloHalo} />}
            <Animated.Image
              source={actual.imagen}
              style={[styles.arbolImg, { transform: [{ scale: scaleAnim }] }]}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.nombreEtapa}>{actual.nombre}</Text>
          <Text style={styles.descripcionEtapa}>{actual.descripcion}</Text>
        </Animated.View>

        {/* PROGRESO HACIA SIGUIENTE ETAPA */}
        <View style={styles.card}>
          {siguiente ? (
            <>
              <View style={styles.filaEtapaInfo}>
                <MaterialCommunityIcons name="leaf" size={16} color={PALETA.verde} />
                <Text style={styles.textoProgresoEtapa}>
                  {"  "}Faltan {preguntasParaSiguiente} preguntas para "{siguiente.nombre}"
                </Text>
              </View>
              <View style={styles.barFondo}>
                <View style={[styles.barRelleno, { width: `${progresoTramoPct}%` as any }]} />
              </View>
              <Text style={styles.textoTramo}>{puntosArbol} / {finTramo}</Text>
            </>
          ) : (
            <View style={styles.filaEtapaInfo}>
              <MaterialCommunityIcons name="trophy" size={18} color={PALETA.dorado} />
              <Text style={styles.textoProgresoEtapa}>
                {"  "}¡Tu árbol alcanzó su forma máxima este año!
              </Text>
            </View>
          )}
        </View>

        {/* PROGRESO ANUAL */}
        <View style={styles.card}>
          <View style={styles.filaEtapaInfo}>
            <MaterialCommunityIcons name="calendar-star" size={16} color={PALETA.verdeTexto} />
            <Text style={styles.textoProgresoEtapa}>
              {"  "}Meta anual: {puntosArbol} / {META_ANUAL}
            </Text>
          </View>
          <View style={styles.barFondo}>
            <View style={[styles.barRelleno, { width: `${progresoAnualPct}%` as any, backgroundColor: PALETA.verde }]} />
          </View>
        </View>

        {/* ETAPAS GRID */}
        <Text style={styles.seccionTitulo}>Etapas de tu árbol</Text>
        <View style={styles.etapasGrid}>
          {ETAPAS.map((etapa) => {
            const desbloqueada = puntosArbol >= etapa.umbral;
            const esActual = etapa.id === actual.id;
            return (
              <View
                key={etapa.id}
                style={[
                  styles.etapaItem,
                  esActual && styles.etapaItemActual,
                  !desbloqueada && styles.etapaItemBloqueada,
                ]}
              >
                <Image
                  source={etapa.imagen}
                  style={[styles.etapaImg, !desbloqueada && styles.etapaImgBloqueada]}
                  resizeMode="contain"
                />
                <Text style={[styles.etapaNombre, !desbloqueada && styles.etapaNombreBloqueado]} numberOfLines={1}>
                  {etapa.nombre}
                </Text>
                <Text style={styles.etapaUmbral}>{etapa.umbral} pts</Text>
                {!desbloqueada && (
                  <View style={styles.candadoWrap}>
                    <Ionicons name="lock-closed" size={14} color="#A0A8B8" />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* CTA */}
        <TouchableOpacity onPress={abrirModal}>
          <LinearGradient
            colors={yaRespondioHoy ? ["#B0C4DE", "#A8BFD4"] : ["#6ecfaa", "#7dc7e8"]}
            style={styles.btnIrPreguntas}
          >
            <MaterialCommunityIcons
              name={yaRespondioHoy ? "check-circle" : "help-circle"}
              size={18}
              color="#fff"
            />
            <Text style={styles.btnIrPreguntasTexto}>
              {yaRespondioHoy ? "Pregunta de hoy completada ✓" : "Responder y hacer crecer mi árbol"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ══════════════════════════════════════
          MODAL DE PREGUNTA DIARIA
      ══════════════════════════════════════ */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            {/* Header modal */}
            <LinearGradient colors={["#6ecfaa", "#7dc7e8"]} style={styles.modalHeader}>
              <MaterialCommunityIcons name="tree" size={22} color="#fff" />
              <Text style={styles.modalHeaderTxt}>Pregunta del día</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCerrar}>
                <Ionicons name="close" size={20} color="#fff" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>

              {/* Ya respondió hoy */}
              {yaRespondioHoy && !respondida ? (
                <View style={styles.yaRespondioWrap}>
                  <MaterialCommunityIcons name="tree" size={52} color={PALETA.verde} />
                  <Text style={styles.yaRespondioTitulo}>¡Ya regaste tu árbol hoy!</Text>
                  <Text style={styles.yaRespondioSub}>Vuelve mañana para la siguiente pregunta y sigue haciéndolo crecer.</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.btnCerrarModal}>
                    <Text style={styles.btnCerrarModalTxt}>Entendido</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {/* Pregunta */}
                  <Text style={styles.modalPreguntaNum}>Pregunta #{preguntaHoy.id}</Text>
                  <Text style={styles.modalPregunta}>{preguntaHoy.pregunta}</Text>

                  {/* Opciones */}
                  <View style={styles.opcionesWrap}>
                    {preguntaHoy.opciones.map((op, idx) => {
                      let estilo = styles.opcion;
                      let estiloTxt = styles.opcionTxt;

                      if (respondida) {
                        if (idx === preguntaHoy.correcta) {
                          estilo = { ...styles.opcion, ...styles.opcionCorrecta };
                          estiloTxt = { ...styles.opcionTxt, color: "#1B6B3A", fontWeight: "700" as any };
                        } else if (idx === opcionSeleccionada) {
                          estilo = { ...styles.opcion, ...styles.opcionIncorrecta };
                          estiloTxt = { ...styles.opcionTxt, color: "#8B1A1A", fontWeight: "700" as any };
                        }
                      } else if (idx === opcionSeleccionada) {
                        estilo = { ...styles.opcion, ...styles.opcionSeleccionada };
                      }

                      return (
                        <TouchableOpacity
                          key={idx}
                          style={estilo}
                          onPress={() => !respondida && setOpcionSeleccionada(idx)}
                          disabled={respondida}
                        >
                          <Text style={styles.opcionLetra}>
                            {["A", "B", "C", "D"][idx]}
                          </Text>
                          <Text style={estiloTxt}>{op}</Text>
                          {respondida && idx === preguntaHoy.correcta && (
                            <Ionicons name="checkmark-circle" size={18} color="#4CAF50" style={{ marginLeft: "auto" }} />
                          )}
                          {respondida && idx === opcionSeleccionada && idx !== preguntaHoy.correcta && (
                            <Ionicons name="close-circle" size={18} color="#E53935" style={{ marginLeft: "auto" }} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Feedback + explicación */}
                  {respondida && (
                    <Animated.View style={[styles.feedbackBox, { opacity: feedbackAnim }, esCorrecta ? styles.feedbackVerde : styles.feedbackRojo]}>
                      <Text style={styles.feedbackEmoji}>{esCorrecta ? "🌟" : "💡"}</Text>
                      <Text style={styles.feedbackTitulo}>
                        {esCorrecta ? (yaRespondioHoy ? "¡Correcto! (ya habías respondido hoy)" : "¡+1 punto para tu árbol!") : "Esa no era…"}
                      </Text>
                      <Text style={styles.feedbackExplicacion}>{preguntaHoy.explicacion}</Text>
                    </Animated.View>
                  )}

                  {/* Botones acción */}
                  {!respondida ? (
                    <TouchableOpacity
                      onPress={confirmarRespuesta}
                      disabled={opcionSeleccionada === null || guardando}
                      style={[styles.btnConfirmar, opcionSeleccionada === null && styles.btnConfirmarDeshabilitado]}
                    >
                      {guardando
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.btnConfirmarTxt}>Confirmar respuesta</Text>
                      }
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.btnCerrarModal}>
                      <Text style={styles.btnCerrarModalTxt}>Cerrar</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ─────────────────────────────────────────────
// ESTILOS
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: PALETA.fondo },
  scroll: { padding: 16, paddingTop: 56, paddingBottom: 30, alignItems: "center" },
  centrado: { alignItems: "center", justifyContent: "center" },

  btnVolver: {
    position: "absolute", top: 16, left: 16,
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#FFE3F1",
    alignItems: "center", justifyContent: "center", zIndex: 10,
  },

  header: {
    width: "100%", maxWidth: 680, borderRadius: 20,
    padding: 18, marginBottom: 18, alignItems: "center",
  },
  headerTitulo: { fontSize: 18, fontWeight: "800", color: "#7A1F55" },
  headerSub: { fontSize: 12, color: "#9A3D75", marginTop: 4 },

  arbolWrap: {
    width: 170, height: 170, alignItems: "center",
    justifyContent: "center", marginBottom: 4,
  },
  arbolImg: { width: 155, height: 155 },
  brilloHalo: {
    position: "absolute", width: 220, height: 220,
    borderRadius: 110, backgroundColor: "#FFF3B0", opacity: 0.45,
  },

  nombreEtapa: { fontSize: 20, fontWeight: "800", color: PALETA.texto, marginTop: 4 },
  descripcionEtapa: {
    fontSize: 13, color: PALETA.textoSub,
    textAlign: "center", marginTop: 4, maxWidth: 280,
  },

  card: {
    width: "100%", maxWidth: 680, backgroundColor: PALETA.blanco,
    borderRadius: 20, padding: 14, marginTop: 0,
    elevation: 2, shadowColor: "#000",
    shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  filaEtapaInfo: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  textoProgresoEtapa: { fontSize: 13, fontWeight: "700", color: PALETA.texto },
  barFondo: { height: 10, backgroundColor: "#EAEFF5", borderRadius: 10, overflow: "hidden" },
  barRelleno: { height: 10, backgroundColor: PALETA.dorado, borderRadius: 10 },
  textoTramo: { fontSize: 11, color: PALETA.textoSub, marginTop: 6, textAlign: "right" },

  seccionTitulo: {
    fontSize: 15, fontWeight: "800", color: PALETA.texto,
    alignSelf: "center", marginTop: 6, marginBottom: 8,
  },
  etapasGrid: {
    flexDirection: "row", flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%", maxWidth: 680, gap: 10,
  },
  etapaItem: {
    width: "23%", minWidth: 78, backgroundColor: PALETA.blanco,
    borderRadius: 14, paddingVertical: 10, paddingHorizontal: 4,
    alignItems: "center", marginBottom: 10,
    borderWidth: 1.5, borderColor: "transparent",
  },
  etapaItemActual: { borderColor: PALETA.verde },
  etapaItemBloqueada: { backgroundColor: "#F0F2F6" },
  etapaImg: { width: 44, height: 44, marginBottom: 6 },
  etapaImgBloqueada: { opacity: 0.3 },
  etapaNombre: { fontSize: 10, fontWeight: "700", color: PALETA.texto, textAlign: "center" },
  etapaNombreBloqueado: { color: "#A0A8B8" },
  etapaUmbral: { fontSize: 9, color: PALETA.textoSub, marginTop: 2 },
  candadoWrap: { position: "absolute", top: 6, right: 6 },

  btnIrPreguntas: {
    width: "100%", maxWidth: 680, marginTop: 4,
    paddingVertical: 15, borderRadius: 16,
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 8,
  },
  btnIrPreguntasTexto: { color: "#fff", fontWeight: "800", fontSize: 14 },

  // ── MODAL ──
  modalOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: PALETA.fondo,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: "90%", overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 16, gap: 10,
  },
  modalHeaderTxt: { flex: 1, color: "#fff", fontWeight: "800", fontSize: 16 },
  modalCerrar: { padding: 4 },
  modalBody: { padding: 20, paddingBottom: 40 },

  // Ya respondió
  yaRespondioWrap: { alignItems: "center", paddingVertical: 20 },
  yaRespondioEmoji: { fontSize: 52, marginBottom: 12 },
  yaRespondioTitulo: { fontSize: 18, fontWeight: "800", color: PALETA.texto, textAlign: "center" },
  yaRespondioSub: { fontSize: 13, color: PALETA.textoSub, textAlign: "center", marginTop: 8, maxWidth: 280 },

  // Pregunta
  modalPreguntaNum: { fontSize: 11, fontWeight: "700", color: PALETA.verde, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 },
  modalPregunta: { fontSize: 16, fontWeight: "800", color: PALETA.texto, marginBottom: 20, lineHeight: 24 },

  // Opciones
  opcionesWrap: { gap: 10, marginBottom: 16 },
  opcion: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: PALETA.blanco, borderRadius: 14,
    padding: 14, borderWidth: 1.5, borderColor: "#E0E8F0",
  },
  opcionSeleccionada: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#EDF7FF", borderRadius: 14,
    padding: 14, borderWidth: 1.5, borderColor: "#7dc7e8",
  },
  opcionCorrecta: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#E8F5E9", borderRadius: 14,
    padding: 14, borderWidth: 1.5, borderColor: "#4CAF50",
  },
  opcionIncorrecta: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#FFEBEE", borderRadius: 14,
    padding: 14, borderWidth: 1.5, borderColor: "#E53935",
  },
  opcionLetra: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: "#EAEFF5",
    textAlign: "center", lineHeight: 28,
    fontSize: 12, fontWeight: "800", color: PALETA.textoSub,
    overflow: "hidden",
  },
  opcionTxt: { flex: 1, fontSize: 14, color: PALETA.texto },

  // Feedback
  feedbackBox: {
    borderRadius: 16, padding: 16, marginBottom: 16, gap: 6,
  },
  feedbackVerde: { backgroundColor: "#E8F5E9", borderLeftWidth: 4, borderLeftColor: "#4CAF50" },
  feedbackRojo: { backgroundColor: "#FFF3E0", borderLeftWidth: 4, borderLeftColor: "#FF9800" },
  feedbackEmoji: { fontSize: 24 },
  feedbackTitulo: { fontSize: 14, fontWeight: "800", color: PALETA.texto },
  feedbackExplicacion: { fontSize: 13, color: PALETA.textoSub, lineHeight: 20 },

  // Botones modal
  btnConfirmar: {
    backgroundColor: PALETA.verde, borderRadius: 14,
    paddingVertical: 14, alignItems: "center",
  },
  btnConfirmarDeshabilitado: { backgroundColor: "#B0C4BE" },
  btnConfirmarTxt: { color: "#fff", fontWeight: "800", fontSize: 15 },
  btnCerrarModal: {
    backgroundColor: PALETA.verdeOscuro, borderRadius: 14,
    paddingVertical: 14, alignItems: "center", marginTop: 8,
  },
  btnCerrarModalTxt: { color: "#fff", fontWeight: "800", fontSize: 15 },
});