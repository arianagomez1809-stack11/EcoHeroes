import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./config/firebase";

// ─── Paleta principal ─────────────────────────────────────────────────────────
const PALETA = {
  azul:     "#4A90E2",
  morado:   "#8E44AD",
  verde:    "#4CAF50",
  naranja:  "#FF9800",
  rosa:     "#EC4899",

  // Header kawaii — más verdecito 🌿
  headerA: "#A8E6C3",   // verde menta fuerte
  headerB: "#B8F0D0",   // verdecito claro
  headerC: "#C8EEFF",   // celeste suave
  headerD: "#D9E8FF",   // azul pastel muy suave

  // Pasteles suaves (fondos de tarjetas) — más saturados
  azulPastel:    "#D0E8FF",  // azul pastel visible
  moradoPastel:  "#E8D5F5",  // morado pastel visible
  verdePastel:   "#C8F0D8",  // verde pastel visible
  naranjaPastel: "#FFE5C0",  // naranja pastel visible
  rosaPastel:    "#FFD6EC",  // rosa pastel visible

  texto:    "#1E2A4A",
  textoSub: "#6B7A99",
  blanco:   "#FFFFFF",
  fondo:    "#F4F8FF",  // fondo general: celeste muy suave
};

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface EstadisticasUsuario {
  puntos: number;
  nivel: number;
  totalCompletados: number;
  co2Ahorrado: number;
  rachaActual: number;
}

interface RetoDelDia {
  titulo: string;
  categoria: string;
  icono: string;
}

// ─── Secciones grid ───────────────────────────────────────────────────────────
const SECCIONES = [
  {
    id: "aprender",
    titulo: "Aprender",
    imagen: require("../../assets/aprender.png"),
    gradiente: ["#D0E8FF", "#A8D0F8"] as [string, string],
    textoColor: "#1A5CA8",
  },
  {
    id: "juegos",
    titulo: "Juegos",
    imagen: require("../../assets/juego.png"),
    gradiente: ["#E8D5F5", "#CBA8E8"] as [string, string],
    textoColor: "#6B2F9E",
  },
  {
    id: "huerto",
    titulo: "Huerto Virtual",
    imagen: require("../../assets/Huertito.png"),
    gradiente: ["#C8F0D8", "#A0DDB8"] as [string, string],
    textoColor: "#1B6B3A",
  },
  {
    id: "progreso",
    titulo: "Mi Progreso",
    imagen: require("../../assets/mi_progreso.png"),
    gradiente: ["#FFD6EC", "#F8A8D0"] as [string, string],
    textoColor: "#B5267A",
  },
];

const COLORES_CATEGORIA: Record<string, string> = {
  agua:         "#4A90E2",
  energia:      "#FF9800",
  reciclaje:    "#4CAF50",
  naturaleza:   "#4CAF50",
  transporte:   "#8E44AD",
  alimentacion: "#EC4899",
};

const AVATAR_COLORES = ["#4A90E2", "#8E44AD", "#EC4899", "#4CAF50", "#FF9800", "#0277BD"];

// ─── Día del año ──────────────────────────────────────────────────────────────
const getDiaDelAnio = (): number => {
  const hoy = new Date();
  const inicio = new Date(hoy.getFullYear(), 0, 0);
  return Math.floor((hoy.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
};

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ user }: { user: any }) {
  if (user?.photoURL) {
    return <Image source={{ uri: user.photoURL }} style={styles.avatarImg} />;
  }
  if (user?.email) {
    const inicial = user.email.charAt(0).toUpperCase();
    const color = AVATAR_COLORES[inicial.charCodeAt(0) % AVATAR_COLORES.length];
    return (
      <LinearGradient colors={[color, color + "AA"]} style={styles.avatarGradient}>
        <Text style={styles.avatarLetra}>{inicial}</Text>
      </LinearGradient>
    );
  }
  return <Ionicons name="person" size={28} color={PALETA.azul} />;
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function HomeScreen() {
  const user = auth.currentUser;
  const esInvitado = user?.isAnonymous;
  const nombre = esInvitado
    ? "Invitado"
    : user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "EcoHéroe";

  const [stats, setStats] = useState<EstadisticasUsuario>({
    puntos: 0,
    nivel: 1,
    totalCompletados: 0,
    co2Ahorrado: 0,
    rachaActual: 0,
  });
  const [retoHoy, setRetoHoy] = useState<RetoDelDia | null>(null);
  const [retoCompletadoHoy, setRetoCompletadoHoy] = useState(false);
  const [cargando, setCargando] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) return;

    const cargar = async () => {
      try {
        const diaHoy = getDiaDelAnio();
        const fechaHoy = new Date().toISOString().split("T")[0];
        const retoId = `dia_${String(diaHoy).padStart(3, "0")}`;

        const rachaSnap = await getDoc(doc(db, "usuarios", uid, "estadisticas", "racha"));
        if (rachaSnap.exists()) {
          const r = rachaSnap.data();
          setStats({
            puntos: r.puntosTotales ?? 0,
            nivel: Math.floor((r.puntosTotales ?? 0) / 500) + 1,
            totalCompletados: r.totalCompletados ?? 0,
            co2Ahorrado: parseFloat(((r.totalCompletados ?? 0) * 0.22).toFixed(1)),
            rachaActual: r.rachaActual ?? 0,
          });
        }

        const retoSnap = await getDoc(doc(db, "retos", retoId));
        if (retoSnap.exists()) {
          const d = retoSnap.data();
          setRetoHoy({ titulo: d.titulo, categoria: d.categoria, icono: d.icono });
        }

        const progresoSnap = await getDoc(
          doc(db, "usuarios", uid, "retosCompletados", retoId)
        );
        if (progresoSnap.exists()) {
          const p = progresoSnap.data();
          setRetoCompletadoHoy(p.fechaCompletado === fechaHoy && p.completado);
        }
      } catch (e) {
        console.error("Error cargando home:", e);
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [user?.uid]);

  const progresoPct = Math.min(((stats.puntos % 500) / 500) * 100, 100);
  const colorReto = retoHoy ? (COLORES_CATEGORIA[retoHoy.categoria] ?? PALETA.azul) : PALETA.azul;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* ── HEADER degradado kawaii pastel ──────────────────────────────── */}
      <LinearGradient
        colors={[PALETA.headerA, PALETA.headerB, PALETA.headerC, PALETA.headerD]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.saludoRow}>
                <Image
                  source={require("../../assets/hojita_bienvenida.png")}
                  style={styles.hojitaImg}
                  resizeMode="contain"
                />
                <Text style={styles.saludo}>¡Hola, {nombre}!</Text>
              </View>
              <Text style={styles.nivelText}>
                {esInvitado
                  ? "Modo invitado"
                  : `Nivel ${stats.nivel} · ${stats.rachaActual > 0
                      ? `🔥 ${stats.rachaActual} días seguidos`
                      : "EcoGuardián"}`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={() => router.push("/configuracion" as any)}
            >
              <Avatar user={user} />
            </TouchableOpacity>
          </View>

          {/* Barra de progreso */}
          <View>
            <View style={styles.progresoInfoRow}>
              <MaterialCommunityIcons name="star-four-points" size={14} color={PALETA.morado} />
              <Text style={styles.progresoTexto}>
                {" "}{stats.puntos} pts · Meta: {(Math.floor(stats.puntos / 500) + 1) * 500}
              </Text>
            </View>
            <View style={styles.barFondo}>
              <View style={[styles.barRelleno, { width: `${progresoPct}%` as any }]} />
            </View>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* ── RETO DEL DÍA ────────────────────────────────────────────────── */}
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <TouchableOpacity
          style={styles.retoCard}
          onPress={() => router.push("/retos" as any)}
          activeOpacity={0.85}
        >
          <View style={[styles.retoIconoBg, { backgroundColor: colorReto + "22" }]}>
            <Image
              source={require("../../assets/retos.png")}
              style={styles.retoImg}
              resizeMode="contain"
            />
          </View>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={styles.retoLabelRow}>
              <MaterialCommunityIcons name="camera" size={13} color={PALETA.naranja} />
              <Text style={styles.retoLabel}> RETO DE HOY</Text>
            </View>
            <Text style={styles.retoTitulo} numberOfLines={2}>
              {cargando
                ? "Cargando reto..."
                : retoHoy
                ? retoHoy.titulo
                : "Sin reto por hoy"}
            </Text>
            {retoCompletadoHoy ? (
              <View style={styles.completadoRow}>
                <MaterialCommunityIcons name="check-circle" size={14} color={PALETA.verde} />
                <Text style={styles.retoCompletadoTag}> ¡Ya lo hiciste hoy!</Text>
              </View>
            ) : (
              <Text style={styles.retoPuntos}>Toma una foto para completarlo</Text>
            )}
          </View>

          <View style={[styles.retoBtnIr, retoCompletadoHoy && styles.retoBtnOk]}>
            <MaterialCommunityIcons
              name={retoCompletadoHoy ? "check" : "arrow-right"}
              size={20}
              color="#fff"
            />
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* ── GRID 2×2 ──────────────────────────────────────────────────── */}
      <Text style={styles.seccionTitulo}>¿Qué hacemos hoy?</Text>
      <Animated.View style={[styles.gridWrap, { opacity: fadeAnim }]}>
        <View style={styles.gridFila}>
          {SECCIONES.slice(0, 2).map((s) => (
            <BtnSeccion key={s.id} seccion={s} />
          ))}
        </View>
        <View style={styles.gridFila}>
          {SECCIONES.slice(2, 4).map((s) => (
            <BtnSeccion key={s.id} seccion={s} />
          ))}
        </View>
      </Animated.View>

      {/* ── TU IMPACTO ────────────────────────────────────────────────── */}
      <Text style={styles.seccionTitulo}>Tu impacto</Text>
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: PALETA.azulPastel }]}>
          <Image
            source={require("../../assets/co2_ahorrado.png")}
            style={styles.statImg}
            resizeMode="contain"
          />
          <Text style={[styles.statNum, { color: PALETA.azul }]}>
            {cargando ? "—" : `${stats.co2Ahorrado} kg`}
          </Text>
          <Text style={[styles.statLabel, { color: PALETA.textoSub }]}>CO₂ ahorrado</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: PALETA.rosaPastel }]}>
          <Image
            source={require("../../assets/retos_completado.png")}
            style={styles.statImg}
            resizeMode="contain"
          />
          <Text style={[styles.statNum, { color: PALETA.rosa }]}>
            {cargando ? "—" : stats.totalCompletados}
          </Text>
          <Text style={[styles.statLabel, { color: PALETA.textoSub }]}>Retos completados</Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Botón de sección ────────────────────────────────────────────────────────
function BtnSeccion({ seccion }: { seccion: typeof SECCIONES[0] }) {
  return (
    <TouchableOpacity
      style={styles.gridTarjeta}
      onPress={() => router.push(`/${seccion.id}` as any)}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={seccion.gradiente}
        style={styles.gridTarjetaGrad}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Image
          source={seccion.imagen}
          style={styles.gridImg}
          resizeMode="contain"
        />
        <Text style={[styles.gridNombre, { color: seccion.textoColor }]}>
          {seccion.titulo}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETA.fondo },

  // HEADER
  header: {
    paddingTop: 55,
    paddingBottom: 28,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  saludoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hojitaImg: {
    width: 28,
    height: 28,
  },
  // Texto oscuro sobre fondo pastel claro
  saludo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2D4A3E",   // verde oscuro — legible sobre cualquier pastel
    textShadowColor: "rgba(255,255,255,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  nivelText: {
    fontSize: 13,
    color: "#5A6E7F",   // gris azulado suave
    marginTop: 4,
    fontWeight: "600",
    marginLeft: 36,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#A78BCC",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  avatarImg: { width: 52, height: 52, borderRadius: 26 },
  avatarGradient: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetra: { color: "white", fontSize: 22, fontWeight: "bold" },

  progresoInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
  },
  progresoTexto: {
    color: "#4A3A6B",   // morado oscuro — legible sobre pastel
    fontSize: 13,
    fontWeight: "700",
  },
  barFondo: {
    height: 10,
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 10,
  },
  barRelleno: {
    height: 10,
    backgroundColor: "#A78BCC",  // lilita media para barra
    borderRadius: 10,
    shadowColor: "#C9B8E8",
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },

  // RETO DEL DÍA
  retoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PALETA.blanco,
    margin: 16,
    borderRadius: 22,
    padding: 16,
    elevation: 5,
    shadowColor: "#A78BCC",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  retoIconoBg: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  retoImg: {
    width: 42,
    height: 42,
  },
  retoLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  retoLabel: {
    fontSize: 10,
    color: PALETA.naranja,
    fontWeight: "800",
    letterSpacing: 1,
  },
  retoTitulo: {
    fontSize: 14,
    fontWeight: "bold",
    color: PALETA.texto,
    lineHeight: 19,
  },
  retoPuntos: { fontSize: 11, color: "#999", marginTop: 3 },
  completadoRow: { flexDirection: "row", alignItems: "center", marginTop: 3 },
  retoCompletadoTag: {
    fontSize: 12,
    color: PALETA.verde,
    fontWeight: "700",
  },
  retoBtnIr: {
    backgroundColor: PALETA.azul,
    borderRadius: 20,
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  retoBtnOk: { backgroundColor: PALETA.verde },

  // TÍTULOS
  seccionTitulo: {
    fontSize: 17,
    fontWeight: "800",
    color: PALETA.texto,
    marginLeft: 16,
    marginBottom: 12,
    marginTop: 6,
  },

  // GRID
  gridWrap: { paddingHorizontal: 16, marginBottom: 8 },
  gridFila: { flexDirection: "row", gap: 12, marginBottom: 12 },
  gridTarjeta: {
    flex: 1,
    borderRadius: 22,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#A78BCC",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  gridTarjetaGrad: {
    padding: 18,
    alignItems: "center",
    minHeight: 130,
    justifyContent: "center",
  },
  gridImg: {
    width: 60,
    height: 60,
    marginBottom: 10,
  },
  gridNombre: {
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  // STATS
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    gap: 12,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  statImg: {
    width: 48,
    height: 48,
  },
  statNum: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
    fontWeight: "700",
  },
});