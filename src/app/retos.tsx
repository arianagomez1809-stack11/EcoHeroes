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
import { useIdioma } from "../context/IdiomaContext";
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
  agua:         "#7DD4F5",
  energia:      "#6EDDB0",
  reciclaje:    "#6EDDB0",
  naturaleza:   "#7DD4F5",
  transporte:   "#C4A0F0",
  alimentacion: "#C4A0F0",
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
  const { t } = useIdioma();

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
      Alert.alert(t("retosPermisoTitulo"), t("retosPermisoDesc"), [{ text: "OK" }]);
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
        t("retosCompletadoAlertTitulo"),
        t("retosCompletadoAlertMsg", nuevaRacha.rachaActual),
        [{ text: t("retosCompletadoAlertBtn") }]
      );
    } catch (e) {
      console.error("Error guardando reto:", e);
      Alert.alert(t("retosErrorTitulo"), t("retosErrorDesc"));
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

  const colorCategoria = reto ? COLORES_CATEGORIA[reto.categoria] : "#6EDDB0";
  const completadoHoy = progreso?.fechaCompletado === fechaHoy && progreso.completado;

  // ─── Pantallas de carga / sin reto ───────────────────────────────────────

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#7FDCC1" />
        <Text style={styles.cargandoText}>{t("retosCargando")}</Text>
      </View>
    );
  }

  if (!reto) {
    return (
      <View style={styles.centrado}>
        <MaterialCommunityIcons name="emoticon-sad-outline" size={56} color="#A5D6A7" />
        <Text style={styles.cargandoText}>{t("retosSinReto")}</Text>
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
          <MaterialCommunityIcons name="arrow-left-circle" size={34} color="#5BA89B" />
        </TouchableOpacity>

        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../../assets/hojita.png")}
            style={{ width: 40, height: 40, marginBottom: 4 }}
          />
          <Text style={styles.headerTitulo}>{t("retosHeaderTitulo")}</Text>
          <Text style={styles.headerSubtitulo}>{t("retosHeaderSubtitulo")}</Text>
        </View>

        <MaterialCommunityIcons name="star-four-points" size={28} color="#A8D8FF" />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Racha */}
        <View style={styles.rachaContainer}>
          <View style={styles.rachaBadge}>
            <MaterialCommunityIcons name="fire" size={32} color="#FF9A6C" />
            <Text style={styles.rachaNumero}>{racha.rachaActual}</Text>
            <Text style={styles.rachaLabel}>{t("retosDiasSeguidos")}</Text>
          </View>
          <View style={styles.rachaStats}>
            <View style={styles.rachaStat}>
              <Text style={styles.rachaStatNum}>{racha.rachaMasLarga}</Text>
              <Text style={styles.rachaStatLabel}>{t("retosMejorRacha")}</Text>
            </View>
            <View style={styles.rachaStatDivider} />
            <View style={styles.rachaStat}>
              <Text style={styles.rachaStatNum}>{racha.totalCompletados}</Text>
              <Text style={styles.rachaStatLabel}>{t("retosTotalRetos")}</Text>
            </View>
          </View>
        </View>

        {/* Tarjeta del reto */}
        <View style={[styles.retoCard, { backgroundColor: colorCategoria }]}>

          <View style={[styles.retoCategoriaTag, { backgroundColor: "rgba(255,255,255,0.45)" }]}>
            <Text style={styles.retoCategoriaText}>
              {reto.categoria.toUpperCase()}
            </Text>
          </View>

          <IconoReto nombre={reto.icono} color="rgba(0,0,0,0.30)" />

          <Text style={styles.retoTitulo}>{reto.titulo}</Text>
          <Text style={styles.retoDescripcion}>{reto.descripcion}</Text>

          <View style={styles.instruccionBox}>
            <MaterialCommunityIcons name="camera" size={20} color="#1A1A1A" style={{ marginRight: 10 }} />
            <Text style={styles.instruccionText}>{reto.instruccion}</Text>
          </View>

          <View style={styles.tipBox}>
            <MaterialCommunityIcons name="lightbulb-on" size={20} color="#1A1A1A" style={{ marginRight: 10 }} />
            <Text style={styles.tipText}>{reto.puntosTip}</Text>
          </View>
        </View>

        {/* Sección de foto */}
        {!completadoHoy && (
          <View style={styles.fotoSection}>
            <Text style={styles.fotoSectionTitulo}>{t("retosTuEvidencia")}</Text>

            {fotoUri ? (
              <View style={styles.fotoPreviewContainer}>
                <Image source={{ uri: fotoUri }} style={styles.fotoPreview} />
                <TouchableOpacity style={styles.btnRepetirFoto} onPress={tomarFoto}>
                  <Text style={styles.btnRepetirFotoText}>{t("retosRepetirFoto")}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.btnTomarFoto} onPress={tomarFoto}>
                <MaterialCommunityIcons name="camera-plus" size={44} color="#8EDFCB" style={{ marginBottom: 8 }} />
                <Text style={styles.btnTomarFotoText}>{t("retosTomarFoto")}</Text>
                <Text style={styles.btnTomarFotoSub}>{t("retosFotoSub")}</Text>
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
                    <Text style={styles.btnCompletarText}>{t("retosLoHice")}</Text>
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
              <Text style={styles.completadoTitulo}>{t("retosCompletadoTitulo")}</Text>
              <Text style={styles.completadoSub}>{t("retosCompletadoSub")}</Text>
              <View style={styles.completadoRachaRow}>
                <MaterialCommunityIcons name="leaf" size={18} color="#5BAD92" />
                <Text style={styles.completadoRacha}> {t("retosRachaActual", racha.rachaActual)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Progreso anual */}
        <Text style={styles.diaLabel}>{t("retosDiaDeAnio", diaHoy)}</Text>
        <View style={styles.barraProgreso}>
          <View style={[styles.barraRelleno, { width: `${(diaHoy / 365) * 100}%` as any }]} />
        </View>
        <Text style={styles.barraLabel}>{t("retosBarraLabel", racha.totalCompletados)}</Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4FBFA" },
  centrado: {
    flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: "#F4FBFA", gap: 12,
  },
  cargandoText: {
    color: "#6D9E96", fontSize: 16,
    fontFamily: Platform.OS === "ios" ? "Avenir" : "sans-serif",
  },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingTop: 55, paddingBottom: 18,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    elevation: 4, shadowColor: "#B8F2E6", shadowOpacity: 0.18, shadowRadius: 12,
  },
  btnVolver: { width: 40, height: 40, justifyContent: "center" },
  headerTitulo: { fontSize: 20, fontWeight: "700", color: "#3A7D70" },
  headerSubtitulo: { fontSize: 12, color: "#6D8C89", marginTop: 2 },
  scroll: { padding: 20 },
  rachaContainer: {
    backgroundColor: "#EAFBF5", borderRadius: 28, padding: 24, marginBottom: 20,
    borderWidth: 1.5, borderColor: "#C4EFE3",
    shadowColor: "#B8F2E6", shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
    flexDirection: "row", alignItems: "center",
  },
  rachaBadge: { alignItems: "center", marginRight: 20 },
  rachaNumero: { fontSize: 40, fontWeight: "800", color: "#1A1A1A", lineHeight: 44 },
  rachaLabel: { fontSize: 12, color: "#555", marginTop: 2 },
  rachaStats: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  rachaStat: { alignItems: "center" },
  rachaStatNum: { fontSize: 24, fontWeight: "700", color: "#1A1A1A" },
  rachaStatLabel: { fontSize: 11, color: "#555", marginTop: 2 },
  rachaStatDivider: { width: 1, height: 40, backgroundColor: "#C4EFE3" },
  retoCard: {
    borderRadius: 28, padding: 28, marginBottom: 20,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, elevation: 4,
    alignItems: "center",
  },
  retoCategoriaTag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 16 },
  retoCategoriaText: { fontSize: 11, fontWeight: "700", letterSpacing: 1, color: "#1A1A1A" },
  retoTitulo: { fontSize: 22, fontWeight: "800", color: "#1A1A1A", textAlign: "center", marginBottom: 10 },
  retoDescripcion: { fontSize: 15, color: "#222222", textAlign: "center", lineHeight: 22, marginBottom: 16 },
  instruccionBox: {
    flexDirection: "row", alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.55)", borderRadius: 20, padding: 16, marginBottom: 14, width: "100%",
  },
  instruccionText: { flex: 1, fontSize: 14, color: "#1A1A1A", lineHeight: 20 },
  tipBox: {
    flexDirection: "row", alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.55)", borderRadius: 20, padding: 16, width: "100%",
  },
  tipText: { flex: 1, fontSize: 13, color: "#1A1A1A", lineHeight: 19 },
  fotoSection: { marginBottom: 20 },
  fotoSectionTitulo: { fontSize: 16, fontWeight: "700", color: "#1A1A1A", marginBottom: 12 },
  btnTomarFoto: {
    backgroundColor: "#FFFFFF", borderRadius: 28, borderWidth: 2,
    borderColor: "#C4EFE3", borderStyle: "dashed", alignItems: "center", paddingVertical: 40,
    shadowColor: "#B8F2E6", shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  btnTomarFotoText: { fontSize: 16, fontWeight: "700", color: "#1A1A1A", marginBottom: 4 },
  btnTomarFotoSub: { fontSize: 12, color: "#666" },
  fotoPreviewContainer: { position: "relative", marginBottom: 16 },
  fotoPreview: { width: "100%", height: 220, borderRadius: 24 },
  btnRepetirFoto: {
    position: "absolute", bottom: 10, right: 10,
    backgroundColor: "rgba(0,0,0,0.45)", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
  },
  btnRepetirFotoText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  btnCompletar: {
    backgroundColor: "#7FDCC1", borderRadius: 28, paddingVertical: 18,
    flexDirection: "row", justifyContent: "center", alignItems: "center",
    shadowColor: "#7FDCC1", shadowOpacity: 0.25, shadowRadius: 12, elevation: 4,
  },
  btnCompletarDeshabilitado: { opacity: 0.6 },
  btnCompletarText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  completadoContainer: { marginBottom: 20, alignItems: "center" },
  fotoCompletado: { width: "100%", height: 200, borderRadius: 24, marginBottom: 16 },
  completadoBadge: {
    backgroundColor: "#EAFBF5", borderRadius: 28, padding: 24, alignItems: "center", width: "100%",
    borderWidth: 1.5, borderColor: "#C4EFE3",
    shadowColor: "#B8F2E6", shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  completadoTitulo: { fontSize: 22, fontWeight: "800", color: "#1A1A1A", marginBottom: 8 },
  completadoSub: { fontSize: 15, color: "#333", textAlign: "center", marginBottom: 12 },
  completadoRachaRow: { flexDirection: "row", alignItems: "center" },
  completadoRacha: { fontSize: 16, fontWeight: "700", color: "#1A1A1A" },
  diaLabel: { fontSize: 13, color: "#555", textAlign: "center", marginBottom: 8 },
  barraProgreso: { height: 8, backgroundColor: "#DDF5EE", borderRadius: 4, overflow: "hidden", marginBottom: 6 },
  barraRelleno: { height: "100%", backgroundColor: "#8EDFCB", borderRadius: 4 },
  barraLabel: { fontSize: 12, color: "#555", textAlign: "center" },
});