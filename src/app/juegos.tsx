import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { t } from "../constants/traducciones";
import { useIdioma } from "../context/IdiomaContext";

// ─── Paleta (igual que home.tsx) ──────────────────────────────────────────────
const P = {
  azul:          "#4A90E2",
  morado:        "#8E44AD",
  verde:         "#4CAF50",
  naranja:       "#FF9800",
  rosa:          "#EC4899",
  verdePastel:   "#C8F0D8",
  texto:         "#1E2A4A",
  textoSub:      "#6B7A99",
  blanco:        "#FFFFFF",
  fondo:         "#F4F8FF",
  headerA:       "#A8E6C3",
  headerB:       "#B8F0D0",
  headerC:       "#C8EEFF",
  headerD:       "#D9E8FF",
};

// ─── Juegos disponibles ───────────────────────────────────────────────────────
const JUEGOS = [
  {
    id: "juego-trivia",
    claveTitulo: "juegosTriviaTitulo",
    claveDescripcion: "juegosTriviaDescripcion",
    imagen: require("../../assets/curiosidades.png"),
    gradiente: ["#E8D5F5", "#CBA8E8"] as [string, string],
    textoColor: "#6B2F9E",
    accentColor: P.morado,
    disponible: true,
  },
  {
    id: "juego-parejas",
    claveTitulo: "juegosParejasTitulo",
    claveDescripcion: "juegosParejasDescripcion",
    imagen: require("../../assets/memoria.png"),
    gradiente: ["#C8F0D8", "#A0DDB8"] as [string, string],
    textoColor: "#1B6B3A",
    accentColor: P.verde,
    disponible: true,
  },
  {
    id: "juego-relacionar",
    claveTitulo: "juegosRelacionarTitulo",
    claveDescripcion: "juegosRelacionarDescripcion",
    imagen: require("../../assets/conexion.png"),
    gradiente: ["#FFE5C0", "#FFD0A0"] as [string, string],
    textoColor: "#8B4500",
    accentColor: P.naranja,
    disponible: true,
  },
] as const;

// ─── Componente principal ─────────────────────────────────────────────────────
export default function JuegosScreen() {
  const { idioma } = useIdioma();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <LinearGradient
        colors={[P.headerA, P.headerB, P.headerC, P.headerD]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity style={styles.btnVolver} onPress={() => router.push("/home")}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={P.texto} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Image
            source={require("../../assets/aprendejugando.png")}
            style={styles.headerImg}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.headerTitulo}>{t("juegos", idioma)}</Text>
            <Text style={styles.headerSub}>{t("juegosHeaderSub", idioma)}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── TARJETAS DE JUEGO ─────────────────────────────────────────────── */}
      <View style={styles.listaJuegos}>
        {JUEGOS.map((juego) => (
          <TouchableOpacity
            key={juego.id}
            style={[styles.juegoCard, !juego.disponible && styles.juegoCardDesactivado]}
            onPress={() => {
              if (juego.disponible) router.push(`/${juego.id}` as any);
            }}
            activeOpacity={juego.disponible ? 0.8 : 1}
          >
            <LinearGradient
              colors={juego.disponible ? juego.gradiente : ["#F0F0F0", "#E8E8E8"]}
              style={styles.juegoGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Imagen del juego */}
              <View style={[
                styles.juegoImgWrap,
                { backgroundColor: juego.disponible ? "rgba(255,255,255,0.6)" : "rgba(200,200,200,0.4)" }
              ]}>
                <Image
                  source={juego.imagen}
                  style={[styles.juegoImg, !juego.disponible && styles.juegoImgGris]}
                  resizeMode="contain"
                />
              </View>

              {/* Info */}
              <View style={styles.juegoInfo}>
                <Text style={[
                  styles.juegoTitulo,
                  { color: juego.disponible ? juego.textoColor : "#AAAAAA" }
                ]}>
                  {t(juego.claveTitulo, idioma)}
                </Text>
                <Text style={[
                  styles.juegoDescripcion,
                  { color: juego.disponible ? P.textoSub : "#BBBBBB" }
                ]} numberOfLines={2}>
                  {t(juego.claveDescripcion, idioma)}
                </Text>

                {/* Badge dificultad / próximamente */}
                <View style={[
                  styles.dificultadBadge,
                  {
                    backgroundColor: juego.disponible
                      ? juego.accentColor + "22"
                      : "rgba(180,180,180,0.2)"
                  }
                ]}>
                  <Text style={[
                    styles.dificultadTexto,
                    { color: juego.disponible ? juego.accentColor : "#AAAAAA" }
                  ]}>
                    {t("juegosDisponible", idioma)}
                  </Text>
                </View>
              </View>

              {/* Flecha o candado */}
              <View style={[
                styles.juegoAccion,
                {
                  backgroundColor: juego.disponible
                    ? juego.accentColor
                    : "rgba(180,180,180,0.3)"
                }
              ]}>
                <MaterialCommunityIcons
                  name={juego.disponible ? "play" : "lock-outline"}
                  size={20}
                  color={juego.disponible ? P.blanco : "#AAAAAA"}
                />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── MÁS JUEGOS ────────────────────────────────────────────────────── */}
      <View style={styles.masJuegosWrap}>
        <Image
          source={require("../../assets/masjuegos.png")}
          style={styles.masJuegosImg}
          resizeMode="contain"
        />
        <Text style={styles.notaTexto}>{t("juegosProximamente", idioma)}</Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: P.fondo },

  // HEADER
  header: {
    paddingTop: 55,
    paddingBottom: 28,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },
  btnVolver: {
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 20,
    padding: 8,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  headerImg: {
    width: 56,
    height: 56,
  },
  headerTitulo: {
    fontSize: 26,
    fontWeight: "900",
    color: "#2D4A3E",
  },
  headerSub: {
    fontSize: 13,
    color: "#5A6E7F",
    fontWeight: "600",
    marginTop: 2,
  },

  // LISTA
  listaJuegos: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 14,
  },
  juegoCard: {
    borderRadius: 22,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#A78BCC",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  juegoCardDesactivado: {
    opacity: 0.75,
  },
  juegoGrad: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 14,
  },
  juegoImgWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  juegoImg: {
    width: 48,
    height: 48,
  },
  juegoImgGris: {
    tintColor: "#BBBBBB",
  },
  juegoInfo: { flex: 1 },
  juegoTitulo: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  juegoDescripcion: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  dificultadBadge: {
    alignSelf: "flex-start",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  dificultadTexto: {
    fontSize: 11,
    fontWeight: "700",
  },
  juegoAccion: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  // MÁS JUEGOS
  masJuegosWrap: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: P.verdePastel,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  masJuegosImg: {
    width: 60,
    height: 60,
  },
  notaTexto: {
    fontSize: 13,
    color: "#1B6B3A",
    fontWeight: "700",
    textAlign: "center",
  },
});