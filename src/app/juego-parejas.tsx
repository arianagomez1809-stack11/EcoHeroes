import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Print from "expo-print";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";


import { doc, setDoc } from "firebase/firestore";
import {
    Animated,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import dobleImg from "../../assets/doble.png";
import { auth, db } from "./config/firebase";

const { width } = Dimensions.get("window");

const P = {
  verde:       "#4CAF50",
  verdePastel: "#C8F0D8",
  celeste:     "#C8E6FF",
  lila:        "#D9C9F0",
  rosa:        "#FFD6EC",
  azul:        "#4A90E2",
  morado:      "#8E44AD",
  texto:       "#1E2A4A",
  textoSub:    "#6B7A99",
  blanco:      "#FFFFFF",
};

// ─── Banco de datos ───────────────────────────────────────────────────────────
const BANCO = [
  {
    palabra:  "Agua",
    concepto: "Recurso vital para todos los seres vivos del planeta",
    url:      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=70",
  },
  {
    palabra:  "Bosque",
    concepto: "Ecosistema que produce oxígeno y alberga biodiversidad",
    url:      "https://images.unsplash.com/photo-1448375240586-882707db888b?w=300&q=70",
  },
  {
    palabra:  "Reciclaje",
    concepto: "Proceso de transformar residuos en nuevos materiales",
    url:      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=300&q=70",
  },
  {
    palabra:  "Sol",
    concepto: "Fuente de energía renovable limpia e inagotable",
    url:      "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=300&q=70",
  },
  {
    palabra:  "Planta",
    concepto: "Ser vivo que produce su alimento mediante la fotosíntesis",
    url:      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&q=70",
  },
  {
    palabra:  "Mar",
    concepto: "Gran extensión de agua salada que cubre el 71% de la Tierra",
    url:      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=300&q=70",
  },
  {
    palabra:  "Mariposa",
    concepto: "Insecto polinizador clave para los ecosistemas",
    url:      "https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=300&q=70",
  },
  {
    palabra:  "Montaña",
    concepto: "Elevación natural que regula el clima y almacena agua",
    url:      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&q=70",
  },
  {
    palabra:  "Abeja",
    concepto: "Insecto que poliniza flores y produce miel natural",
    url:      "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=300&q=70",
  },
  {
    palabra:  "Árbol",
    concepto: "Planta que absorbe CO₂ y libera oxígeno al ambiente",
    url:      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&q=70",
  },
];

// ─── Niveles ──────────────────────────────────────────────────────────────────
// Nivel 1: imagen ↔ imagen (misma foto, dos cartas iguales)
// Nivel 2: imagen ↔ concepto
// Nivel 3: palabra ↔ concepto
const NIVELES = [
  { id: "facil",   label: "Fácil",   desc: "Imagen + Imagen",   color: P.verde,  tipoA: "imagen",  tipoB: "imagen"   },
  { id: "medio",   label: "Medio",   desc: "Imagen + Concepto", color: P.azul,   tipoA: "imagen",  tipoB: "concepto" },
  { id: "dificil", label: "Difícil", desc: "Palabra + Concepto",color: P.morado, tipoA: "palabra", tipoB: "concepto" },
];

type TipoCarta = "imagen" | "palabra" | "concepto";
type Carta = {
  id: string;
  pareja: number;
  tipo: TipoCarta;
  contenido: string;
  volteada: boolean;
  encontrada: boolean;
};
type Nivel = typeof NIVELES[0];

function mezclar<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Siempre 3 parejas = 6 cartas
const PAREJAS = 3;

function crearCartas(nivel: Nivel): Carta[] {
  const sel = mezclar(BANCO).slice(0, PAREJAS);
  const cartas: Carta[] = [];
  sel.forEach((item, i) => {
    const contenidoA = nivel.tipoA === "imagen" ? item.url : nivel.tipoA === "palabra" ? item.palabra : item.concepto;
    const contenidoB = nivel.tipoB === "imagen" ? item.url : nivel.tipoB === "palabra" ? item.palabra : item.concepto;
    cartas.push({ id: `a${i}`, pareja: i, tipo: nivel.tipoA as TipoCarta, contenido: contenidoA, volteada: false, encontrada: false });
    cartas.push({ id: `b${i}`, pareja: i, tipo: nivel.tipoB as TipoCarta, contenido: contenidoB, volteada: false, encontrada: false });
  });
  return mezclar(cartas);
}

function medalla(intentos: number) {
  if (intentos <= 4)  return { emoji: "🏆", msg: "¡Memoria perfecta! Eres un EcoHéroe 🌍" };
  if (intentos <= 6)  return { emoji: "🥇", msg: "¡Excelente memoria! Bien hecho 🌿" };
  if (intentos <= 9)  return { emoji: "🥈", msg: "¡Buen intento! Sigue practicando 💪" };
  return                     { emoji: "🌱", msg: "¡Lo lograste! La práctica hace al maestro 🌱" };
}

// ─── Generar PDF del certificado ──────────────────────────────────────────────
async function generarPDF(nombre: string, nivel: Nivel, intentos: number, med: { emoji: string; msg: string }) {
  const fecha = new Date().toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 40px; background: linear-gradient(135deg, #C8F0D8, #C8E6FF, #D9C9F0, #FFD6EC); min-height: 100vh; display: flex; align-items: center; justify-content: center; }
        .cert { background: white; border-radius: 24px; padding: 48px; max-width: 500px; margin: auto; text-align: center; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 3px solid #C8F0D8; }
        .emoji { font-size: 64px; margin-bottom: 8px; }

        .linea { height: 2px; background: #C8F0D8; margin: 20px 0; }
        .cuerpo { font-size: 15px; color: #6B7A99; line-height: 1.6; }
        .nombre { font-size: 32px; font-weight: 900; color: #1E2A4A; margin: 12px 0; }
        .juego { font-size: 18px; font-weight: 800; color: #1E2A4A; }
        .nivel { font-weight: 800; color: ${nivel.color}; }
        .badges { display: flex; justify-content: center; gap: 20px; margin: 20px 0; }
        .badge { background: #F4F8FF; border-radius: 14px; padding: 12px 24px; }
        .badge-num { font-size: 28px; font-weight: 900; color: #1E2A4A; }
        .badge-label { font-size: 12px; color: #6B7A99; font-weight: 600; }
        .mensaje { font-style: italic; color: #6B7A99; font-size: 13px; margin-top: 8px; }
        .fecha { font-size: 12px; color: #6B7A99; margin-top: 12px; font-style: italic; }
        .pie { margin-top: 24px; font-size: 13px; color: #4CAF50; font-weight: 700; }
        
      </style>
    </head>
    <body>
      <div class="cert">
        <div class="logo">
  <img src="pdf.png" alt="EcoHéroes">
</div>
         <div class="titulo">
CERTIFICADO DE RECONOCIMIENTO
</div>

<div class="subtitulo">
Programa Educativo EcoHéroes
</div> 
        <div class="linea"></div>
        <div class="cuerpo">Se certifica que</div>
        <div class="nombre">${nombre}</div>
        <div class="cuerpo">completó exitosamente el</div>
        <div class="juego">Juego de Parejas EcoHéroes</div>
        <div class="cuerpo">nivel <span class="nivel">${nivel.label}</span> · ${nivel.desc}</div>
        <div class="badges">
          <div class="badge">
            <div class="badge-num">${intentos}</div>
            <div class="badge-label">intentos</div>
          </div>
          <div class="badge">
            <div class="badge-num">${PAREJAS}</div>
            <div class="badge-label">parejas</div>
          </div>
        </div>
        <div class="mensaje">${med.msg}</div>
        <div class="fecha">${fecha}</div>
        <div class="linea"></div>
        <div class="pie">🌍 Juntos cuidamos el planeta · EcoHéroes</div>
      </div>
    </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Compartir certificado EcoHéroe" });
    }
  } catch (e) {
    console.error("Error generando PDF:", e);
  }
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function JuegoParejasScreen() {
  const user = auth.currentUser;
  const nombre = user?.displayName?.split(" ")[0] || user?.email?.split("@")[0] || "EcoHéroe";

  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [bloqueado, setBloqueado] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const [encontradas, setEncontradas] = useState(0);
  const [mostrarCert, setMostrarCert] = useState(false);
  const [generandoPDF, setGenerandoPDF] = useState(false);

  const certAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 2 columnas, 6 cartas = 3 filas
  const COLS = 2;
  const CARD_W = 140;
  const CARD_H = 100;

  const iniciarNivel = (niv: Nivel) => {
    setNivel(niv);
    setCartas(crearCartas(niv));
    setSeleccionadas([]);
    setBloqueado(false);
    setIntentos(0);
    setEncontradas(0);
    setMostrarCert(false);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  const voltearCarta = (id: string) => {
    if (bloqueado) return;
    const carta = cartas.find(c => c.id === id);
    if (!carta || carta.volteada || carta.encontrada) return;
    if (seleccionadas.includes(id)) return;

    const nuevasSel = [...seleccionadas, id];
    setCartas(prev => prev.map(c => c.id === id ? { ...c, volteada: true } : c));
    setSeleccionadas(nuevasSel);

    if (nuevasSel.length === 2) {
      setBloqueado(true);
      const nuevosIntentos = intentos + 1;
      setIntentos(nuevosIntentos);
      const cartaA = cartas.find(c => c.id === nuevasSel[0])!;
      const cartaB = cartas.find(c => c.id === nuevasSel[1])!;

      setTimeout(() => {
        if (cartaA.pareja === cartaB.pareja) {
          setCartas(prev => prev.map(c => nuevasSel.includes(c.id) ? { ...c, encontrada: true } : c));
          const nueEnc = encontradas + 1;
          setEncontradas(nueEnc);
          setSeleccionadas([]);
          setBloqueado(false);
          if (nueEnc === PAREJAS) {
            guardarProgreso(nuevosIntentos);
            setTimeout(() => {
              certAnim.setValue(0);
              setMostrarCert(true);
              Animated.spring(certAnim, { toValue: 1, useNativeDriver: true }).start();
            }, 500);
          }
        } else {
          setCartas(prev => prev.map(c => nuevasSel.includes(c.id) ? { ...c, volteada: false } : c));
          setSeleccionadas([]);
          setBloqueado(false);
        }
      }, 900);
    }
  };

  const guardarProgreso = async (intentosFinal: number) => {
    if (!user?.uid) return;
    try {
      await setDoc(doc(db, "usuarios", user.uid, "juegos", "parejas"),
        { completado: true, intentos: intentosFinal, nivel: nivel?.id, fecha: new Date().toISOString() },
        { merge: true }
      );
    } catch (e) { console.error(e); }
  };

  const handlePDF = async () => {
    if (!nivel) return;
    setGenerandoPDF(true);
    await generarPDF(nombre, nivel, intentos, medalla(intentos));
    setGenerandoPDF(false);
  };

  const compartir = async () => {
    try {
      await Share.share({
        message: `🌿 ¡Soy EcoHéroe! Completé el Juego de Parejas nivel ${nivel?.label} con ${intentos} intentos. 🌍 #EcoHéroes`,
      });
    } catch {}
  };

  // ── Renderizar contenido de carta ─────────────────────────────────────────
  const renderContenido = (carta: Carta) => {
    if (carta.tipo === "imagen") {
      return (
        <Image
          source={{ uri: carta.contenido }}
          style={{ width: CARD_W - 12, height: CARD_H - 12, borderRadius: 8 }}
          resizeMode="cover"
        />
      );
    }
    if (carta.tipo === "palabra") {
      return <Text style={styles.cartaPalabra}>{carta.contenido}</Text>;
    }
    // concepto
    return <Text style={styles.cartaConcepto} numberOfLines={4}>{carta.contenido}</Text>;
  };

  // ── PANTALLA SELECCIÓN NIVEL ───────────────────────────────────────────────
  if (!nivel) {
    return (
      <LinearGradient colors={[P.verdePastel, P.celeste, P.lila]} style={styles.fullScreen}>
        <TouchableOpacity style={styles.btnVolver} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={P.texto} />
        </TouchableOpacity>
        <ScrollView contentContainerStyle={styles.selContainer}>
          <View style={styles.tituloContainer}>
  <MaterialCommunityIcons
    name="cards-playing-outline"
    size={42}
    color="#6A5ACD"
  />

  <Text style={styles.selTitulo}>
    Juego de Parejas
  </Text>
</View>
          <Text style={styles.selSub}>Encuentra las 3 parejas escondidas</Text>
          <View style={styles.infoBox}>
  <View style={styles.infoRow}>
  <Image
    source={dobleImg}
    style={styles.coheteInfo}
    resizeMode="contain"
  />

  <View style={{ flex: 1 }}>
    <Text style={styles.infoItem}>
      Pon a prueba tu memoria mientras aprendes sobre el cuidado del medio ambiente.
    </Text>

    <Text style={styles.infoItem}>
      Encuentra todas las parejas y conviértete en un verdadero EcoHéroe.
    </Text>
  </View>
</View>
</View> 
          <Text style={styles.selNivelLabel}>Elige tu nivel:</Text>
          {NIVELES.map(n => (
            <TouchableOpacity key={n.id} style={[styles.nivelBtn, { borderColor: n.color }]} onPress={() => iniciarNivel(n)} activeOpacity={0.8}>
              <View style={[styles.nivelDot, { backgroundColor: n.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.nivelLabel, { color: n.color }]}>{n.label}</Text>
                <Text style={styles.nivelInfo}>{n.desc}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={n.color} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </LinearGradient>
    );
  }

  // ── JUEGO ──────────────────────────────────────────────────────────────────
  const med = medalla(intentos);

  return (
    <LinearGradient colors={[P.verdePastel, P.celeste, P.lila]} style={styles.fullScreen}>
      <ScrollView contentContainerStyle={styles.juegoScroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.juegoHeader}>
          <TouchableOpacity onPress={() => setNivel(null)}>
            <MaterialCommunityIcons name="arrow-left" size={22} color={P.texto} />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.juegoTitulo}>Parejas · {nivel.label}</Text>
            <Text style={styles.juegoNivel}>{nivel.desc}</Text>
          </View>
          <View style={[styles.intentosBadge, { backgroundColor: nivel.color }]}>
            <Text style={styles.intentosNum}>{intentos} 🔄</Text>
          </View>
        </View>

        {/* Progreso */}
        <View style={styles.progresoFondo}>
          <View style={[styles.progresoRelleno, { width: `${(encontradas / PAREJAS) * 100}%`, backgroundColor: nivel.color }]} />
        </View>
        <Text style={styles.progresoTexto}>{encontradas}/{PAREJAS} parejas encontradas</Text>

        {/* Grid 2 columnas */}
        <Animated.View style={[styles.gridWrap, { opacity: fadeAnim }]}>
          {Array.from({ length: Math.ceil(cartas.length / COLS) }).map((_, fila) => (
            <View key={fila} style={styles.gridFila}>
              {cartas.slice(fila * COLS, (fila + 1) * COLS).map(carta => (
                <TouchableOpacity
                  key={carta.id}
                  onPress={() => voltearCarta(carta.id)}
                  activeOpacity={0.85}
                  style={[
                    styles.carta,
                    { width: CARD_W, height: CARD_H },
                    carta.encontrada && styles.cartaEncontrada,
                    carta.volteada && !carta.encontrada && styles.cartaVolteada,
                    !carta.volteada && !carta.encontrada && styles.cartaDorso,
                  ]}
                >
                  {carta.volteada || carta.encontrada
                    ? renderContenido(carta)
                    :<View
  style={{
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(76,175,80,0.12)",
    justifyContent: "center",
    alignItems: "center",
  }}
>
  <MaterialCommunityIcons
    name="sprout"
    size={40}
    color="#4CAF50"
  />
</View>
                  }
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </Animated.View>
      </ScrollView>

      {/* ── CERTIFICADO ───────────────────────────────────────────────────── */}
      <Modal visible={mostrarCert} transparent animationType="fade">
        <View style={styles.certOverlay}>
          <Animated.View style={[styles.certCard, { transform: [{ scale: certAnim }] }]}>
            <LinearGradient colors={[P.verdePastel, P.celeste, P.lila, P.rosa]} style={styles.certGrad}>
              <Text style={styles.certEmojiGrande}>{med.emoji}</Text>
              <Text style={styles.certTitulo}>¡Certificado EcoHéroe!</Text>
              <View style={styles.certLinea} />
              <Text style={styles.certCuerpo}>Se certifica que</Text>
              <Text style={styles.certNombre}>{nombre}</Text>
              <Text style={styles.certCuerpo}>
                completó el{"\n"}
                <Text style={{ fontWeight: "800" }}>Juego de Parejas EcoHéroes{"\n"}</Text>
                nivel <Text style={{ fontWeight: "800", color: nivel.color }}>{nivel.label}</Text>
                {" · "}{nivel.desc}
              </Text>
              <View style={styles.certBadges}>
                <View style={styles.certBadge}>
                  <Text style={styles.certBadgeNum}>{intentos}</Text>
                  <Text style={styles.certBadgeLabel}>intentos</Text>
                </View>
                <View style={styles.certBadge}>
                  <Text style={styles.certBadgeNum}>{PAREJAS}</Text>
                  <Text style={styles.certBadgeLabel}>parejas</Text>
                </View>
              </View>
              <Text style={styles.certMensaje}>{med.msg}</Text>
              <Text style={styles.certFecha}>
                {new Date().toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
              <View style={styles.certLinea} />

              {/* Botón PDF */}
              <TouchableOpacity style={styles.certBtnPDF} onPress={handlePDF} disabled={generandoPDF}>
                <MaterialCommunityIcons name="file-pdf-box" size={20} color={P.blanco} />
                <Text style={styles.certBtnTexto}>{generandoPDF ? "Generando..." : "Descargar PDF 📄"}</Text>
              </TouchableOpacity>

              {/* Botón compartir */}
              <TouchableOpacity style={styles.certBtnCompartir} onPress={compartir}>
                <MaterialCommunityIcons name="share-variant" size={18} color={P.blanco} />
                <Text style={styles.certBtnTexto}>Compartir 🌿</Text>
              </TouchableOpacity>

              <View style={styles.certBotonesRow}>
                <TouchableOpacity style={styles.certBtnSec} onPress={() => { setMostrarCert(false); iniciarNivel(nivel); }}>
                  <Text style={styles.certBtnSecTexto}>Jugar de nuevo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.certBtnSec} onPress={() => { setMostrarCert(false); router.back(); }}>
                  <Text style={styles.certBtnSecTexto}>Ir al inicio</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </LinearGradient>
  );
}
// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  fullScreen: { flex: 1 },
  btnVolver: {
    position: "absolute", top: 52, left: 20, zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 20, padding: 8,
  },
  selContainer: { alignItems: "center", paddingHorizontal: 28, paddingTop: 100, paddingBottom: 40 },
  selTitulo: { fontSize: 28, fontWeight: "900", color: P.texto, marginBottom: 6 },
  tituloContainer: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
},
  selSub: { fontSize: 13, color: P.textoSub, marginBottom: 22 },
  infoBox: { backgroundColor: "rgba(255,255,255,0.6)", borderRadius: 16, padding: 14, marginBottom: 24, width: "100%" },
  infoItem: { fontSize: 13, color: P.texto, marginBottom: 5, fontWeight: "600" },
  infoRow: {
  flexDirection: "row",
  alignItems: "center",
},

coheteInfo: {
  width: 90,
  height: 90,
  marginRight: 15,
},
  selNivelLabel: { fontSize: 15, fontWeight: "800", color: P.texto, alignSelf: "flex-start", marginBottom: 10 },
  nivelBtn: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "rgba(255,255,255,0.85)", borderRadius: 18,
    borderWidth: 2, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12, width: "100%",
  },
  nivelDot: { width: 13, height: 13, borderRadius: 7 },
  nivelLabel: { fontSize: 16, fontWeight: "800" },
  nivelInfo: { fontSize: 12, color: P.textoSub, marginTop: 2 },

  juegoScroll: { paddingBottom: 40, alignItems: "center" },
  juegoHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    width: "100%", paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10,
  },
  juegoTitulo: { fontSize: 16, fontWeight: "900", color: P.texto },
  juegoNivel: { fontSize: 11, color: P.textoSub },
  intentosBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  intentosNum: { color: P.blanco, fontWeight: "800", fontSize: 12 },

  progresoFondo: { height: 7, backgroundColor: "rgba(255,255,255,0.4)", marginHorizontal: 16, borderRadius: 5, marginBottom: 5, width: width - 32 },
  progresoRelleno: { height: 7, borderRadius: 5 },
  progresoTexto: { fontSize: 11, color: P.textoSub, marginBottom: 14, fontWeight: "600" },

  gridWrap: { paddingHorizontal: 16, width: "100%" },
  gridFila: { flexDirection: "row", gap: 16, marginBottom: 16, justifyContent: "center" },

  carta: {
    borderRadius: 14, alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
    overflow: "hidden", padding: 4,
  },
  cartaDorso: { backgroundColor: "rgba(255,255,255,0.55)", borderWidth: 2, borderColor: "rgba(200,210,230,0.5)" },
  cartaVolteada: { backgroundColor: P.blanco, borderWidth: 2, borderColor: P.azul },
  cartaEncontrada: { backgroundColor: "#C8F0D8", borderWidth: 2, borderColor: P.verde },
  cartaDorsoTexto: { fontSize: 28, opacity: 0.4 },
  cartaPalabra: { fontSize: 18, fontWeight: "900", color: P.texto, textAlign: "center", paddingHorizontal: 8 },
  cartaConcepto: { fontSize: 11, fontWeight: "600", color: P.texto, textAlign: "center", paddingHorizontal: 10, lineHeight: 16 },

  certOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "center", alignItems: "center", padding: 20 },
  certCard: { width: "100%", borderRadius: 26, overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 16, elevation: 10 },
  certGrad: { padding: 24, alignItems: "center" },
  certEmojiGrande: { fontSize: 48, marginBottom: 6 },
  certTitulo: { fontSize: 20, fontWeight: "900", color: P.texto, textAlign: "center", marginBottom: 6 },
  certLinea: { height: 1.5, backgroundColor: "rgba(100,100,150,0.15)", width: "100%", marginVertical: 10 },
  certCuerpo: { fontSize: 13, color: P.textoSub, textAlign: "center", lineHeight: 20 },
  certNombre: { fontSize: 24, fontWeight: "900", color: P.texto, textAlign: "center", marginVertical: 4 },
  certMensaje: { fontSize: 12, color: P.textoSub, textAlign: "center", marginTop: 6, fontStyle: "italic" },
  certBadges: { flexDirection: "row", gap: 14, marginTop: 12, marginBottom: 2 },
  certBadge: { backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 12, paddingHorizontal: 18, paddingVertical: 8, alignItems: "center" },
  certBadgeNum: { fontSize: 22, fontWeight: "900", color: P.texto },
  certBadgeLabel: { fontSize: 10, color: P.textoSub, fontWeight: "600" },
  certFecha: { fontSize: 11, color: P.textoSub, marginTop: 4, fontStyle: "italic" },
  certBtnPDF: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: P.morado, borderRadius: 16,
    paddingHorizontal: 24, paddingVertical: 12,
    marginTop: 14, width: "100%", justifyContent: "center",
  },
  certBtnCompartir: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: P.verde, borderRadius: 16,
    paddingHorizontal: 24, paddingVertical: 12,
    marginTop: 8, width: "100%", justifyContent: "center",
  },
  certBtnTexto: { color: P.blanco, fontWeight: "800", fontSize: 14 },
  certBotonesRow: { flexDirection: "row", gap: 8, marginTop: 8, width: "100%" },
  certBtnSec: { flex: 1, backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 12, paddingVertical: 9, alignItems: "center" },
  certBtnSecTexto: { color: P.texto, fontWeight: "700", fontSize: 12 },
});const CARD_W = Math.floor((width - 48) / 2);