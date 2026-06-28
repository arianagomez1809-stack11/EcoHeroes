// configuracion.tsx — Pantalla de Configuración
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { useEffect, useState } from "react";
import {
    Alert,
    Clipboard,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Idioma } from "../constants/traducciones";
import { useIdioma } from "../context/IdiomaContext";
import { useSonido } from "../context/SonidoContext";
import { auth } from "./config/firebase";

const PALETA = {
  fondo:       "#F4F8FF",
  blanco:      "#FFFFFF",
  texto:       "#1E2A4A",
  textoSub:    "#6B7A99",
  verde:       "#4CAF50",
  verdeOscuro: "#2a6b4e",
  menta:       "#6BBFA0",
  lila:        "#C9A0DC",
  dorado:      "#F9C84A",
  azul:        "#4A90E2",
  rojo:        "#E74C3C",
};

function generarJugadorId(uid: string): string {
  const base = uid.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  return [
    base.substring(0, 8),
    base.substring(8, 12),
    base.substring(12, 16),
    base.substring(16, 20),
  ].join("-");
}

const IDIOMAS: { codigo: Idioma; nombre: string; bandera: string }[] = [
  { codigo: "es", nombre: "Español",   bandera: "🇪🇸" },
  { codigo: "en", nombre: "English",   bandera: "🇬🇧" },
  { codigo: "fr", nombre: "Français",  bandera: "🇫🇷" },
  { codigo: "pt", nombre: "Português", bandera: "🇧🇷" },
];

export default function ConfiguracionScreen() {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [copiado, setCopiado] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  const { idioma, setIdioma, t } = useIdioma();
  const {
    sonidosActivos, vibracionActiva, musicaActiva,
    setSonidos, setVibracion, setMusica,
    reproducir, vibrar,
  } = useSonido();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      console.log("[Auth] onAuthStateChanged ->", u ? u.uid : "null (sin sesión)");
      setUser(u);
    });
    return unsub;
  }, []);

  const jugadorId = user?.uid ? generarJugadorId(user.uid) : "----";

  function copiarId() {
    Clipboard.setString(jugadorId);
    setCopiado(true);
    reproducir("click");
    setTimeout(() => setCopiado(false), 2000);
  }

  function handleSonidos(v: boolean) {
    setSonidos(v);
    if (v) reproducir("click");
  }

  function handleVibracion(v: boolean) {
    setVibracion(v);
    if (v) vibrar("suave");
  }

  function handleMusica(v: boolean) {
    setMusica(v);
    reproducir("click");
  }

  function handleIdioma(codigo: Idioma) {
    setIdioma(codigo);
    reproducir("click");
    vibrar("suave");
  }

  async function ejecutarCierreSesion() {
    console.log("[CerrarSesion] Usuario confirmó. Iniciando signOut...");
    try {
      setCerrandoSesion(true);
      vibrar("medio");

      await signOut(auth);
      console.log("[CerrarSesion] signOut(auth) completado OK");

      // Pequeño delay para asegurar que el estado de auth se propague
      // antes de navegar (evita carreras con onAuthStateChanged).
      await new Promise((resolve) => setTimeout(resolve, 150));

      console.log("[CerrarSesion] Navegando a /welcome con router.replace...");
      router.replace("/welcome");

      // Fallback: si por alguna razón replace no navegó la primera vez,
      // reintentar una vez más.
      setTimeout(() => {
        console.log("[CerrarSesion] Verificación de respaldo -> router.replace('/welcome') otra vez");
        router.replace("/welcome");
      }, 300);

    } catch (e) {
      console.error("[CerrarSesion] Error cerrando sesión:", e);
      const msj = t("errorCerrarSesion") || "No se pudo cerrar sesión. Intentá de nuevo.";
      if (Platform.OS === "web") {
        window.alert(msj);
      } else {
        Alert.alert(t("error") || "Error", msj);
      }
    } finally {
      setCerrandoSesion(false);
    }
  }

  function handleCerrarSesion() {
    reproducir("click");

    const titulo = t("cerrarSesion") || "Cerrar sesión";
    const mensaje = t("cerrarSesionConfirm") || "¿Seguro que querés cerrar sesión?";

    if (Platform.OS === "web") {
      // En web, Alert.alert de React Native no muestra ningún diálogo real,
      // así que usamos el confirm nativo del navegador.
      const confirmado = window.confirm(`${titulo}\n\n${mensaje}`);
      if (confirmado) {
        ejecutarCierreSesion();
      } else {
        console.log("[CerrarSesion] Usuario canceló (web)");
      }
      return;
    }

    Alert.alert(
      titulo,
      mensaje,
      [
        { text: t("cancelar") || "Cancelar", style: "cancel" },
        {
          text: titulo,
          style: "destructive",
          onPress: ejecutarCierreSesion,
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

      <TouchableOpacity style={styles.btnVolver} onPress={() => router.push("/home")}>
        <Ionicons name="arrow-back" size={22} color={PALETA.verdeOscuro} />
      </TouchableOpacity>

      <LinearGradient colors={["#C8F0D8", "#A8D8F0"]} style={styles.header}>
        <MaterialCommunityIcons name="cog" size={28} color={PALETA.verdeOscuro} />
        <Text style={styles.headerTitulo}>{t("configuracion")}</Text>
        <Text style={styles.headerSub}>{t("personalizaExp")}</Text>
      </LinearGradient>

      <Text style={styles.seccionTitulo}>{t("sonido")}</Text>
      <View style={styles.card}>

        <View style={styles.filaOpcion}>
          <View style={styles.filaIzq}>
            <View style={[styles.iconoWrap, { backgroundColor: "#E8F5E9" }]}>
              <MaterialCommunityIcons name="music-note" size={20} color={PALETA.verde} />
            </View>
            <View>
              <Text style={styles.opcionTitulo}>{t("musica")}</Text>
              <Text style={styles.opcionSub}>{t("musicaSub")}</Text>
            </View>
          </View>
          <Switch
            value={musicaActiva}
            onValueChange={handleMusica}
            trackColor={{ false: "#E0E8F0", true: PALETA.menta }}
            thumbColor={musicaActiva ? PALETA.verde : "#B0BEC5"}
          />
        </View>

        <View style={styles.divisor} />

        <View style={styles.filaOpcion}>
          <View style={styles.filaIzq}>
            <View style={[styles.iconoWrap, { backgroundColor: "#E3F2FD" }]}>
              <MaterialCommunityIcons name="volume-high" size={20} color={PALETA.azul} />
            </View>
            <View>
              <Text style={styles.opcionTitulo}>{t("sonidos")}</Text>
              <Text style={styles.opcionSub}>{t("sonidosSub")}</Text>
            </View>
          </View>
          <Switch
            value={sonidosActivos}
            onValueChange={handleSonidos}
            trackColor={{ false: "#E0E8F0", true: "#90CAF9" }}
            thumbColor={sonidosActivos ? PALETA.azul : "#B0BEC5"}
          />
        </View>

        <View style={styles.divisor} />

        <View style={styles.filaOpcion}>
          <View style={styles.filaIzq}>
            <View style={[styles.iconoWrap, { backgroundColor: "#F3E5F5" }]}>
              <MaterialCommunityIcons name="vibrate" size={20} color="#8E44AD" />
            </View>
            <View>
              <Text style={styles.opcionTitulo}>{t("vibracion")}</Text>
              <Text style={styles.opcionSub}>{t("vibracionSub")}</Text>
            </View>
          </View>
          <Switch
            value={vibracionActiva}
            onValueChange={handleVibracion}
            trackColor={{ false: "#E0E8F0", true: PALETA.lila }}
            thumbColor={vibracionActiva ? "#8E44AD" : "#B0BEC5"}
          />
        </View>

      </View>

      <Text style={styles.seccionTitulo}>{t("idioma")}</Text>
      <View style={styles.card}>
        {IDIOMAS.map((item, idx) => (
          <View key={item.codigo}>
            <TouchableOpacity
              style={styles.filaOpcion}
              onPress={() => handleIdioma(item.codigo)}
            >
              <View style={styles.filaIzq}>
                <Text style={styles.bandera}>{item.bandera}</Text>
                <Text style={styles.opcionTitulo}>{item.nombre}</Text>
              </View>
              {idioma === item.codigo && (
                <Ionicons name="checkmark-circle" size={22} color={PALETA.verde} />
              )}
            </TouchableOpacity>
            {idx < IDIOMAS.length - 1 && <View style={styles.divisor} />}
          </View>
        ))}
      </View>

      <Text style={styles.seccionTitulo}>{t("tuCuenta")}</Text>
      <View style={styles.card}>
        <View style={styles.idWrap}>
          <MaterialCommunityIcons name="identifier" size={18} color={PALETA.textoSub} />
          <Text style={styles.idLabel}>{t("idJugador")}</Text>
        </View>
        <TouchableOpacity style={styles.idBox} onPress={copiarId}>
          <Text style={styles.idTexto}>{jugadorId}</Text>
          <View style={styles.copiarBtn}>
            <Ionicons
              name={copiado ? "checkmark" : "copy-outline"}
              size={16}
              color={copiado ? PALETA.verde : PALETA.azul}
            />
            <Text style={[styles.copiarTxt, copiado && { color: PALETA.verde }]}>
              {copiado ? t("copiado") : t("copiar")}
            </Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.idInfo}>{t("tocaCopiar")}</Text>

        {user?.email && (
          <View style={styles.emailWrap}>
            <MaterialCommunityIcons name="email-outline" size={16} color={PALETA.textoSub} />
            <Text style={styles.emailTexto}>{user.email}</Text>
          </View>
        )}

        <View style={styles.divisor} />

        <TouchableOpacity
          style={styles.filaOpcion}
          onPress={handleCerrarSesion}
          disabled={cerrandoSesion}
        >
          <View style={styles.filaIzq}>
            <View style={[styles.iconoWrap, { backgroundColor: "#FDECEA" }]}>
              <MaterialCommunityIcons name="logout" size={20} color={PALETA.rojo} />
            </View>
            <Text style={[styles.opcionTitulo, { color: PALETA.rojo }]}>
              {cerrandoSesion ? (t("cerrandoSesion") || "Cerrando sesión...") : (t("cerrarSesion") || "Cerrar sesión")}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>{t("version")}</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: PALETA.fondo },
  scroll: { padding: 16, paddingTop: 60, alignItems: "center" },
  btnVolver: {
    position: "absolute", top: 16, left: 16,
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#E8F5E9",
    alignItems: "center", justifyContent: "center", zIndex: 10,
  },
  header: {
    width: "100%", maxWidth: 680, borderRadius: 24,
    padding: 24, marginBottom: 20, alignItems: "center", gap: 6,
  },
  headerTitulo: { fontSize: 22, fontWeight: "800", color: PALETA.verdeOscuro },
  headerSub: { fontSize: 13, color: "#4A7A5A", textAlign: "center" },
  seccionTitulo: {
    fontSize: 13, fontWeight: "800", color: PALETA.textoSub,
    alignSelf: "flex-start", marginBottom: 8, marginTop: 6,
    textTransform: "uppercase", letterSpacing: 1,
  },
  card: {
    width: "100%", maxWidth: 680, backgroundColor: PALETA.blanco,
    borderRadius: 20, padding: 4, marginBottom: 16,
    elevation: 2, shadowColor: "#000",
    shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  filaOpcion: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 14,
  },
  filaIzq: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  iconoWrap: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  opcionTitulo: { fontSize: 15, fontWeight: "700", color: PALETA.texto },
  opcionSub: { fontSize: 12, color: PALETA.textoSub, marginTop: 1 },
  divisor: { height: 1, backgroundColor: "#F0F4FA", marginHorizontal: 16 },
  bandera: { fontSize: 28 },
  idWrap: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 16, paddingTop: 14, marginBottom: 8,
  },
  idLabel: { fontSize: 13, fontWeight: "700", color: PALETA.textoSub },
  idBox: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginHorizontal: 16, backgroundColor: "#F4F8FF",
    borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#E0E8F0",
  },
  idTexto: { fontSize: 14, fontWeight: "700", color: PALETA.texto, letterSpacing: 1 },
  copiarBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  copiarTxt: { fontSize: 12, fontWeight: "700", color: PALETA.azul },
  idInfo: {
    fontSize: 11, color: PALETA.textoSub,
    paddingHorizontal: 16, paddingBottom: 14, marginTop: 6,
  },
  emailWrap: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 16, paddingBottom: 14,
  },
  emailTexto: { fontSize: 13, color: PALETA.textoSub },
  version: { fontSize: 12, color: PALETA.textoSub, marginTop: 8, marginBottom: 4 },
});