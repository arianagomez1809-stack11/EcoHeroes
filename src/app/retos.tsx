import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./config/firebase";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Reto {
  id: string;
  dia: number;
  titulo: string;
  descripcion: string;
  categoria: "agua" | "energia" | "reciclaje" | "naturaleza" | "transporte" | "alimentacion";
  icono: string;
  iconoSet?: string;
  instruccion: string;
  puntosTip: string;
}

interface ProgresoReto {
  retoId: string;
  completado: boolean;
  fechaCompletado: string;
  fotoUri?: string;
}

interface EstadoRacha {
  rachaActual: number;
  rachaMasLarga: number;
  ultimaFechaCompletado: string;
  totalCompletados: number;
}

// ─── Utilidades de fecha ──────────────────────────────────────────────────────

const getDiaDelAnio = (): number => {
  const hoy = new Date();
  const inicio = new Date(hoy.getFullYear(), 0, 0);
  const diff = hoy.getTime() - inicio.getTime();
  const unDia = 1000 * 60 * 60 * 24;
  return Math.floor(diff / unDia);
};

const getFechaHoy = (): string => new Date().toISOString().split("T")[0];

const getFechaAyer = (): string => {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return ayer.toISOString().split("T")[0];
};

const COLORES_CATEGORIA: Record<string, string> = {
  agua:         "#C8EEFF", // azul cielo pastel
  energia:      "#D4F0E8", // verde menta pastel
  reciclaje:    "#D4F0E8", // verde menta pastel
  naturaleza:   "#C8EEFF", // azul cielo pastel
  transporte:   "#E2D9F3", // lavanda pastel
  alimentacion: "#E2D9F3", // lavanda pastel
};

// ─── Componente: Ícono del reto ────────────────────────────────────────────────

function IconoReto({ nombre, color }: { nombre: string; color: string }) {
  const valido = nombre && !nombre.includes(" ") && nombre.length < 40;
  const iconName = valido ? nombre : "leaf";
  return (
    <MaterialCommunityIcons
      name={iconName as any}
      size={64}
      color={color}
      style={{ marginBottom: 12 }}
    />
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function RetosScreen() {
  const [reto, setReto] = useState<Reto | null>(null);
  const [progreso, setProgreso] = useState<ProgresoReto | null>(null);
  const [racha, setRacha] = useState<EstadoRacha>({
    rachaActual: 0,
    rachaMasLarga: 0,
    ultimaFechaCompletado: "",
    totalCompletados: 0,
  });
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  const diaHoy = getDiaDelAnio();
  const fechaHoy = getFechaHoy();

  // ── Auth ──
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) setUid(user.uid);
      else router.replace("/login");
    });
    return unsub;
  }, []);

  // ── Cargar reto ──
  const cargarReto = useCallback(async () => {
    if (!uid) return;
    setCargando(true);
    try {
      const retoId = `dia_${String(diaHoy).padStart(3, "0")}`;

      const retoSnap = await getDoc(doc(db, "retos", retoId));
      if (retoSnap.exists()) {
        setReto({ id: retoSnap.id, ...retoSnap.data() } as Reto);
      }

      const progresoSnap = await getDoc(
        doc(db, "usuarios", uid, "retosCompletados", retoId)
      );
      if (progresoSnap.exists()) {
        const data = progresoSnap.data() as ProgresoReto;
        setProgreso(data);
        if (data.fotoUri) setFotoUri(data.fotoUri);
      }

      const rachaSnap = await getDoc(
        doc(db, "usuarios", uid, "estadisticas", "racha")
      );
      if (rachaSnap.exists()) {
        setRacha(rachaSnap.data() as EstadoRacha);
      }
    } catch (e) {
      console.error("Error cargando reto:", e);
    } finally {
      setCargando(false);
    }
  }, [uid, diaHoy]);

  useEffect(() => {
    cargarReto();
  }, [cargarReto]);

  // ── Tomar foto ──
  const tomarFoto = async () => {
    if (Platform.OS === "web") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment";
      input.onchange = (e: any) => {
        const file = e.target.files[0];
        if (file) setFotoUri(URL.createObjectURL(file));
      };
      input.click();
      return;
    }

    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert("Permiso necesario", "Necesitamos acceso a tu cámara.", [{ text: "OK" }]);
      return;
    }
    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!resultado.canceled && resultado.assets[0]) {
      setFotoUri(resultado.assets[0].uri);
    }
  };

  // ── Completar reto ──
  const completarReto = async () => {
    if (!uid || !reto || !fotoUri) return;
    setGuardando(true);
    try {
      const retoId = `dia_${String(diaHoy).padStart(3, "0")}`;
      const progresoData: ProgresoReto = {
        retoId,
        completado: true,
        fechaCompletado: fechaHoy,
        fotoUri,
      };
      await setDoc(doc(db, "usuarios", uid, "retosCompletados", retoId), progresoData);

      const nuevaRacha = calcularRacha(racha, fechaHoy);
      await setDoc(doc(db, "usuarios", uid, "estadisticas", "racha"), nuevaRacha);

      setProgreso(progresoData);
      setRacha(nuevaRacha);

      Alert.alert(
        "¡Reto completado!",
        `¡Increíble! Llevas ${nuevaRacha.rachaActual} ${
          nuevaRacha.rachaActual === 1 ? "día" : "días"
        } seguidos cuidando el planeta`,
        [{ text: "¡Genial!" }]
      );
    } catch (e) {
      console.error("Error guardando reto:", e);
      Alert.alert("Error", "No pudimos guardar tu reto. Intenta de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  // ── Calcular racha ──
  const calcularRacha = (actual: EstadoRacha, hoy: string): EstadoRacha => {
    const ayer = getFechaAyer();
    let nuevaRachaActual = 1;
    if (actual.ultimaFechaCompletado === ayer) {
      nuevaRachaActual = actual.rachaActual + 1;
    } else if (actual.ultimaFechaCompletado === hoy) {
      nuevaRachaActual = actual.rachaActual;
    }
    return {
      rachaActual: nuevaRachaActual,
      rachaMasLarga: Math.max(nuevaRachaActual, actual.rachaMasLarga),
      ultimaFechaCompletado: hoy,
      totalCompletados:
        actual.totalCompletados + (actual.ultimaFechaCompletado === hoy ? 0 : 1),
    };
  };

  const colorCategoria = reto ? COLORES_CATEGORIA[reto.categoria] : "#81C784";
  const completadoHoy = progreso?.fechaCompletado === fechaHoy && progreso.completado;

  // ─── Pantallas de carga / sin reto ───────────────────────────────────────

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#7FDCC1" />
        <Text style={styles.cargandoText}>Cargando reto del día...</Text>
      </View>
    );
  }

  if (!reto) {
    return (
      <View style={styles.centrado}>
        <MaterialCommunityIcons name="emoticon-sad-outline" size={56} color="#A5D6A7" />
        <Text style={styles.cargandoText}>No hay reto para hoy todavía</Text>
      </View>
    );
  }

  // ─── Render principal ─────────────────────────────────────────────────────

  return (
    <View style={styles.container}>

      {/* Header */}
      <LinearGradient
        colors={["#B8F2E6", "#CDEFFF", "#F8D8F0"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace("/home")}
          style={styles.btnVolver}
        >
          <MaterialCommunityIcons
            name="arrow-left-circle"
            size={34}
            color="#5BA89B"
          />
        </TouchableOpacity>

        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../../assets/hojita.png")}
            style={{ width: 40, height: 40, marginBottom: 4 }}
          />
          <Text style={styles.headerTitulo}>Reto Eco del Día</Text>
          <Text style={styles.headerSubtitulo}>
            Cuida el planeta con pequeñas acciones
          </Text>
        </View>

        <MaterialCommunityIcons
          name="star-four-points"
          size={28}
          color="#A8D8FF"
        />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Racha */}
        <View style={styles.rachaContainer}>
          <View style={styles.rachaBadge}>
            <MaterialCommunityIcons name="fire" size={32} color="#FF9A6C" />
            <Text style={styles.rachaNumero}>{racha.rachaActual}</Text>
            <Text style={styles.rachaLabel}>días seguidos</Text>
          </View>
          <View style={styles.rachaStats}>
            <View style={styles.rachaStat}>
              <Text style={styles.rachaStatNum}>{racha.rachaMasLarga}</Text>
              <Text style={styles.rachaStatLabel}>Mejor racha</Text>
            </View>
            <View style={styles.rachaStatDivider} />
            <View style={styles.rachaStat}>
              <Text style={styles.rachaStatNum}>{racha.totalCompletados}</Text>
              <Text style={styles.rachaStatLabel}>Total retos</Text>
            </View>
          </View>
        </View>

        {/* Tarjeta del reto — fondo sólido del color de categoría, igual que juegos */}
        <View style={[styles.retoCard, { backgroundColor: colorCategoria }]}>

          {/* Categoría */}
          <View style={[styles.retoCategoriaTag, { backgroundColor: "rgba(255,255,255,0.45)" }]}>
            <Text style={[styles.retoCategoriaText, { color: "#3A6B5E" }]}>
              {reto.categoria.toUpperCase()}
            </Text>
          </View>

          {/* Ícono vectorial */}
          <IconoReto nombre={reto.icono} color={"rgba(0,0,0,0.25)"} />

          <Text style={styles.retoTitulo}>{reto.titulo}</Text>
          <Text style={styles.retoDescripcion}>{reto.descripcion}</Text>

          {/* Instrucción foto */}
          <View style={styles.instruccionBox}>
            <MaterialCommunityIcons name="camera" size={20} color="#5B9EC9" style={{ marginRight: 10 }} />
            <Text style={styles.instruccionText}>{reto.instruccion}</Text>
          </View>

          {/* Tip */}
          <View style={styles.tipBox}>
            <MaterialCommunityIcons name="lightbulb-on" size={20} color="#A080C8" style={{ marginRight: 10 }} />
            <Text style={styles.tipText}>{reto.puntosTip}</Text>
          </View>
        </View>

        {/* Sección de foto — si no está completado */}
        {!completadoHoy && (
          <View style={styles.fotoSection}>
            <Text style={styles.fotoSectionTitulo}>Tu evidencia</Text>

            {fotoUri ? (
              <View style={styles.fotoPreviewContainer}>
                <Image source={{ uri: fotoUri }} style={styles.fotoPreview} />
                <TouchableOpacity style={styles.btnRepetirFoto} onPress={tomarFoto}>
                  <Text style={styles.btnRepetirFotoText}>Repetir foto</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.btnTomarFoto} onPress={tomarFoto}>
                <MaterialCommunityIcons name="camera-plus" size={44} color="#8EDFCB" style={{ marginBottom: 8 }} />
                <Text style={styles.btnTomarFotoText}>Tomar foto del reto</Text>
                <Text style={styles.btnTomarFotoSub}>La foto se guardará en tu dispositivo</Text>
              </TouchableOpacity>
            )}

            {fotoUri && (
              <TouchableOpacity
                style={[styles.btnCompletar, guardando && styles.btnCompletarDeshabilitado]}
                onPress={completarReto}
                disabled={guardando}
              >
                {guardando ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="check-circle" size={22} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.btnCompletarText}>¡Lo hice!</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Estado: completado */}
        {completadoHoy && (
          <View style={styles.completadoContainer}>
            {fotoUri && (
              <Image source={{ uri: fotoUri }} style={styles.fotoCompletado} />
            )}
            <View style={styles.completadoBadge}>
              <MaterialCommunityIcons name="star-circle" size={52} color="#A8D8C8" style={{ marginBottom: 10 }} />
              <Text style={styles.completadoTitulo}>¡Reto completado!</Text>
              <Text style={styles.completadoSub}>Vuelve mañana para el siguiente reto</Text>
              <View style={styles.completadoRachaRow}>
                <MaterialCommunityIcons name="leaf" size={18} color="#5BAD92" />
                <Text style={styles.completadoRacha}> Racha actual: {racha.rachaActual} días</Text>
              </View>
            </View>
          </View>
        )}

        {/* Progreso anual */}
        <Text style={styles.diaLabel}>Día {diaHoy} de 365</Text>
        <View style={styles.barraProgreso}>
          <View style={[styles.barraRelleno, { width: `${(diaHoy / 365) * 100}%` as any }]} />
        </View>
        <Text style={styles.barraLabel}>{racha.totalCompletados} retos completados este año</Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Base ──
  container: {
    flex: 1,
    backgroundColor: "#F4FBFA", // menta muy claro
  },
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4FBFA",
    gap: 12,
  },
  cargandoText: {
    color: "#6D9E96",
    fontSize: 16,
    fontFamily: Platform.OS === "ios" ? "Avenir" : "sans-serif",
  },

  // ── Header ──
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    elevation: 4,
    shadowColor: "#B8F2E6",
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  btnVolver: { width: 40, height: 40, justifyContent: "center" },
  headerTitulo: {
    fontSize: 20,
    fontWeight: "700",
    color: "#3A7D70",
  },
  headerSubtitulo: {
    fontSize: 12,
    color: "#6D8C89",
    marginTop: 2,
  },

  scroll: { padding: 20 },

  // ── Racha ──
  rachaContainer: {
    backgroundColor: "#EAFBF5", // verde menta pastel
    borderRadius: 28,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#C4EFE3",
    shadowColor: "#B8F2E6",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  rachaBadge: { alignItems: "center", marginRight: 20 },
  rachaNumero: {
    fontSize: 40,
    fontWeight: "800",
    color: "#4A9B83", // verde menta medio — reemplaza el naranja fuerte
    lineHeight: 44,
  },
  rachaLabel: { fontSize: 12, color: "#7AAAA0", marginTop: 2 },
  rachaStats: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  rachaStat: { alignItems: "center" },
  rachaStatNum: {
    fontSize: 24,
    fontWeight: "700",
    color: "#4A9B83",
  },
  rachaStatLabel: { fontSize: 11, color: "#88B0A8", marginTop: 2 },
  rachaStatDivider: { width: 1, height: 40, backgroundColor: "#C4EFE3" },

  // ── Tarjeta reto — fondo sólido del color de categoría, estilo juegos ──
  retoCard: {
    borderRadius: 28,
    padding: 28,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    alignItems: "center",
  },
  retoCategoriaTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 16,
  },
  retoCategoriaText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  retoTitulo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2E5E52", // oscuro suficiente para leer sobre cualquier pastel
    textAlign: "center",
    marginBottom: 10,
  },
  retoDescripcion: {
    fontSize: 15,
    color: "#3D6B62",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },

  // Instrucción — blanco semitransparente sobre el color de categoría
  instruccionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    width: "100%",
  },
  instruccionText: {
    flex: 1,
    fontSize: 14,
    color: "#3A6B5E",
    lineHeight: 20,
  },

  // Tip — blanco semitransparente sobre el color de categoría
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.55)",
    borderRadius: 20,
    padding: 16,
    width: "100%",
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: "#5A4A7A",
    lineHeight: 19,
  },

  // ── Foto ──
  fotoSection: { marginBottom: 20 },
  fotoSectionTitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3A7D70",
    marginBottom: 12,
  },
  btnTomarFoto: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 2,
    borderColor: "#C4EFE3",
    borderStyle: "dashed",
    alignItems: "center",
    paddingVertical: 40,
    shadowColor: "#B8F2E6",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  btnTomarFotoText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3A7D70",
    marginBottom: 4,
  },
  btnTomarFotoSub: { fontSize: 12, color: "#88B0A8" },
  fotoPreviewContainer: { position: "relative", marginBottom: 16 },
  fotoPreview: { width: "100%", height: 220, borderRadius: 24 },
  btnRepetirFoto: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  btnRepetirFotoText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  // Botón principal — verde menta pastel en lugar del verde oscuro
  btnCompletar: {
    backgroundColor: "#7FDCC1", // verde menta suave
    borderRadius: 28,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#7FDCC1",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  btnCompletarDeshabilitado: { opacity: 0.6 },
  btnCompletarText: { color: "#fff", fontSize: 18, fontWeight: "800" },

  // ── Completado ──
  completadoContainer: { marginBottom: 20, alignItems: "center" },
  fotoCompletado: {
    width: "100%",
    height: 200,
    borderRadius: 24,
    marginBottom: 16,
  },
  completadoBadge: {
    backgroundColor: "#EAFBF5",
    borderRadius: 28,
    padding: 24,
    alignItems: "center",
    width: "100%",
    borderWidth: 1.5,
    borderColor: "#C4EFE3",
    shadowColor: "#B8F2E6",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  completadoTitulo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3A7D70",
    marginBottom: 8,
  },
  completadoSub: {
    fontSize: 15,
    color: "#6A8F8A",
    textAlign: "center",
    marginBottom: 12,
  },
  completadoRachaRow: { flexDirection: "row", alignItems: "center" },
  completadoRacha: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4A9B83", // reemplaza el naranja
  },

  // ── Barra de progreso ──
  diaLabel: { fontSize: 13, color: "#88B0A8", textAlign: "center", marginBottom: 8 },
  barraProgreso: {
    height: 8,
    backgroundColor: "#DDF5EE", // fondo pastel
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  barraRelleno: {
    height: "100%",
    backgroundColor: "#8EDFCB", // relleno menta suave
    borderRadius: 4,
  },
  barraLabel: { fontSize: 12, color: "#88B0A8", textAlign: "center" },
});