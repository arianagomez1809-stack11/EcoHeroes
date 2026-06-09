import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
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
  icono: string;           // nombre del ícono de MaterialCommunityIcons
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
  agua:         "#4FC3F7",
  energia:      "#FFD54F",
  reciclaje:    "#81C784",
  naturaleza:   "#A5D6A7",
  transporte:   "#CE93D8",
  alimentacion: "#FFAB91",
};

// ─── Componente: Ícono del reto ────────────────────────────────────────────────

function IconoReto({ nombre, color }: { nombre: string; color: string }) {
  // Algunos iconos del seed viejo son emojis; si no es un nombre válido,
  // mostramos un ícono genérico de hoja.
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
      Alert.alert("Permiso necesario", "Necesitamos acceso a tu cámara. 📸", [{ text: "OK" }]);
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
        "¡Reto completado! 🎉",
        `¡Increíble! Llevas ${nuevaRacha.rachaActual} ${
          nuevaRacha.rachaActual === 1 ? "día" : "días"
        } seguidos cuidando el planeta 🌍`,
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
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.cargandoText}>Cargando reto del día... 🌱</Text>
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
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace("/home")}
          style={styles.btnVolver}
        >
          <MaterialCommunityIcons name="arrow-left" size={26} color="#4CAF50" />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>Reto del Día</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Racha */}
        <View style={styles.rachaContainer}>
          <View style={styles.rachaBadge}>
            <MaterialCommunityIcons name="fire" size={32} color="#FF6F00" />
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

        {/* Tarjeta del reto */}
        <View style={[styles.retoCard, { borderTopColor: colorCategoria }]}>

          {/* Categoría */}
          <View style={[styles.retoCategoriaTag, { backgroundColor: colorCategoria + "33" }]}>
            <Text style={[styles.retoCategoriaText, { color: colorCategoria }]}>
              {reto.categoria.toUpperCase()}
            </Text>
          </View>

          {/* Ícono vectorial */}
          <IconoReto nombre={reto.icono} color={colorCategoria} />

          <Text style={styles.retoTitulo}>{reto.titulo}</Text>
          <Text style={styles.retoDescripcion}>{reto.descripcion}</Text>

          {/* Instrucción foto */}
          <View style={styles.instruccionBox}>
            <MaterialCommunityIcons name="camera" size={20} color="#1565C0" style={{ marginRight: 10 }} />
            <Text style={styles.instruccionText}>{reto.instruccion}</Text>
          </View>

          {/* Tip */}
          <View style={styles.tipBox}>
            <MaterialCommunityIcons name="lightbulb-on" size={20} color="#F57F17" style={{ marginRight: 10 }} />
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
                <MaterialCommunityIcons name="camera-plus" size={44} color="#A5D6A7" style={{ marginBottom: 8 }} />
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
              <MaterialCommunityIcons name="star-circle" size={52} color="#FFD54F" style={{ marginBottom: 10 }} />
              <Text style={styles.completadoTitulo}>¡Reto completado!</Text>
              <Text style={styles.completadoSub}>Vuelve mañana para el siguiente reto 🌱</Text>
              <View style={styles.completadoRachaRow}>
                <MaterialCommunityIcons name="fire" size={18} color="#FF6F00" />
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
  container: { flex: 1, backgroundColor: "#F1F8E9" },
  centrado: {
    flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: "#F1F8E9", gap: 12,
  },
  cargandoText: {
    color: "#555", fontSize: 16,
    fontFamily: Platform.OS === "ios" ? "Avenir" : "sans-serif",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  btnVolver: { width: 40, height: 40, justifyContent: "center" },
  headerTitulo: { fontSize: 20, fontWeight: "700", color: "#2E7D32" },

  scroll: { padding: 20 },

  // Racha
  rachaContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  rachaBadge: { alignItems: "center", marginRight: 20 },
  rachaNumero: { fontSize: 40, fontWeight: "800", color: "#FF6F00", lineHeight: 44 },
  rachaLabel: { fontSize: 12, color: "#888", marginTop: 2 },
  rachaStats: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  rachaStat: { alignItems: "center" },
  rachaStatNum: { fontSize: 24, fontWeight: "700", color: "#2E7D32" },
  rachaStatLabel: { fontSize: 11, color: "#888", marginTop: 2 },
  rachaStatDivider: { width: 1, height: 40, backgroundColor: "#E0E0E0" },

  // Tarjeta reto
  retoCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderTopWidth: 5,
    shadowColor: "#000",
    shadowOpacity: 0.07,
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
  retoCategoriaText: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  retoTitulo: {
    fontSize: 22, fontWeight: "800", color: "#1B5E20",
    textAlign: "center", marginBottom: 10,
  },
  retoDescripcion: {
    fontSize: 15, color: "#555", textAlign: "center",
    lineHeight: 22, marginBottom: 16,
  },
  instruccionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    width: "100%",
  },
  instruccionText: { flex: 1, fontSize: 14, color: "#1565C0", lineHeight: 20 },
  tipBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFDE7",
    borderRadius: 12,
    padding: 14,
    width: "100%",
  },
  tipText: { flex: 1, fontSize: 13, color: "#F57F17", lineHeight: 19 },

  // Foto
  fotoSection: { marginBottom: 20 },
  fotoSectionTitulo: {
    fontSize: 16, fontWeight: "700", color: "#2E7D32", marginBottom: 12,
  },
  btnTomarFoto: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#A5D6A7",
    borderStyle: "dashed",
    alignItems: "center",
    paddingVertical: 32,
    marginBottom: 16,
  },
  btnTomarFotoText: { fontSize: 16, fontWeight: "700", color: "#2E7D32", marginBottom: 4 },
  btnTomarFotoSub: { fontSize: 12, color: "#888" },
  fotoPreviewContainer: { position: "relative", marginBottom: 16 },
  fotoPreview: { width: "100%", height: 220, borderRadius: 16 },
  btnRepetirFoto: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  btnRepetirFotoText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  btnCompletar: {
    backgroundColor: "#4CAF50",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    shadowColor: "#4CAF50",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  btnCompletarDeshabilitado: { opacity: 0.6 },
  btnCompletarText: { color: "#fff", fontSize: 18, fontWeight: "800" },

  // Completado
  completadoContainer: { marginBottom: 20, alignItems: "center" },
  fotoCompletado: { width: "100%", height: 200, borderRadius: 16, marginBottom: 16 },
  completadoBadge: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    width: "100%",
    shadowColor: "#4CAF50",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  completadoTitulo: { fontSize: 22, fontWeight: "800", color: "#2E7D32", marginBottom: 8 },
  completadoSub: { fontSize: 15, color: "#555", textAlign: "center", marginBottom: 12 },
  completadoRachaRow: { flexDirection: "row", alignItems: "center" },
  completadoRacha: { fontSize: 16, fontWeight: "700", color: "#FF6F00" },

  // Barra progreso
  diaLabel: { fontSize: 13, color: "#888", textAlign: "center", marginBottom: 8 },
  barraProgreso: {
    height: 8, backgroundColor: "#C8E6C9", borderRadius: 4,
    overflow: "hidden", marginBottom: 6,
  },
  barraRelleno: { height: "100%", backgroundColor: "#4CAF50", borderRadius: 4 },
  barraLabel: { fontSize: 12, color: "#888", textAlign: "center" },
});