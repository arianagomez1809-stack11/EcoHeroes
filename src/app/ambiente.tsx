// ambiente.tsx — 365 razones para cuidar la Tierra (React Native / Expo)
//
//

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Svg, { Circle, Line, Path, Polygon, Polyline, Rect } from "react-native-svg";
// import { db, auth } from "../firebaseConfig";
// import { doc, setDoc, deleteDoc } from "firebase/firestore";

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────
interface Razon {
  id: number;
  categoria: string;
  color: ColorKey;
  iconKey: IconKey;
  titulo: string;
  descripcion: string;
}

type ColorKey = "mint" | "sky" | "lilac" | "peach" | "pink" | "yellow";
type IconKey =
  | "wave" | "fish" | "tree" | "bird" | "sun" | "bulb" | "recycle"
  | "drop" | "bus" | "bike" | "leaf" | "flower" | "paw" | "thermometer"
  | "book" | "seedling" | "wind" | "building" | "chart" | "heart"
  | "balance" | "star" | "earth" | "shield" | "globe" | "flame";

// ─────────────────────────────────────────────
// PALETA KAWAII PASTEL
// ─────────────────────────────────────────────
const PALETTE: Record<ColorKey, {
  bg: string; fill: string; stroke: string; chip: string; chipText: string;
}> = {
  mint:   { bg: "#d4f5e8", fill: "#6ecfaa", stroke: "#4caf87", chip: "#e8f8f2", chipText: "#2a6b4e" },
  sky:    { bg: "#d4eef9", fill: "#7dc7e8", stroke: "#5aaed4", chip: "#eaf6fd", chipText: "#1a6a8f" },
  lilac:  { bg: "#ead4fa", fill: "#c58aee", stroke: "#9d5dcc", chip: "#f3e8ff", chipText: "#6a2d9a" },
  peach:  { bg: "#ffd9c0", fill: "#f4a07a", stroke: "#e8845a", chip: "#fff0e8", chipText: "#9a4420" },
  pink:   { bg: "#ffd4e8", fill: "#f08ab0", stroke: "#d4638b", chip: "#ffecf4", chipText: "#8a2050" },
  yellow: { bg: "#fff3b0", fill: "#f0d060", stroke: "#c9a72a", chip: "#fffae0", chipText: "#7a5c00" },
};

// ─────────────────────────────────────────────
// ICONOS SVG VECTORIZADOS (react-native-svg)
// ─────────────────────────────────────────────
function renderIcon(iconKey: IconKey, color: string, size = 26) {
  const common = { stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, fill: "none" };

  switch (iconKey) {
    case "wave":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M2 12c1.5-3 3-4.5 6-4.5s4.5 3 7.5 3 4.5-1.5 6-4.5" {...common} />
          <Path d="M2 18c1.5-3 3-4.5 6-4.5s4.5 3 7.5 3 4.5-1.5 6-4.5" {...common} />
        </Svg>
      );
    case "fish":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6.5 12c0 0 3-6 8-6s6 4 6 6-1 6-6 6-8-6-8-6z" {...common} />
          <Path d="M6.5 12L2 8v8l4.5-4z" {...common} />
          <Circle cx={16} cy={10} r={1} fill={color} />
        </Svg>
      );
    case "tree":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,2 20,18 4,18" {...common} />
          <Line x1={12} y1={18} x2={12} y2={22} {...common} />
        </Svg>
      );
    case "bird":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M16 7s-1 6-8 7c5 0 8-3 8-3v5l4-5-4-4z" {...common} />
          <Path d="M5 14c0 0 2-2 5-2" {...common} />
        </Svg>
      );
    case "sun":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={5} {...common} />
          <Line x1={12} y1={1} x2={12} y2={3} {...common} />
          <Line x1={12} y1={21} x2={12} y2={23} {...common} />
          <Line x1={4.22} y1={4.22} x2={5.64} y2={5.64} {...common} />
          <Line x1={18.36} y1={18.36} x2={19.78} y2={19.78} {...common} />
          <Line x1={1} y1={12} x2={3} y2={12} {...common} />
          <Line x1={21} y1={12} x2={23} y2={12} {...common} />
          <Line x1={4.22} y1={19.78} x2={5.64} y2={18.36} {...common} />
          <Line x1={18.36} y1={5.64} x2={19.78} y2={4.22} {...common} />
        </Svg>
      );
    case "bulb":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M9 21h6" {...common} />
          <Path d="M12 3a6 6 0 0 1 6 6c0 2.5-1.5 4.5-3 6H9c-1.5-1.5-3-3.5-3-6a6 6 0 0 1 6-6z" {...common} />
        </Svg>
      );
    case "recycle":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="1,4 1,10 7,10" {...common} />
          <Polyline points="23,20 23,14 17,14" {...common} />
          <Path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" {...common} />
        </Svg>
      );
    case "drop":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 2L6 9a6 6 0 1 0 12 0z" {...common} />
        </Svg>
      );
    case "bus":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={2} y={4} width={20} height={14} rx={3} {...common} />
          <Line x1={2} y1={9} x2={22} y2={9} {...common} />
          <Line x1={8} y1={18} x2={8} y2={22} {...common} />
          <Line x1={16} y1={18} x2={16} y2={22} {...common} />
          <Circle cx={7} cy={14} r={1} fill={color} />
          <Circle cx={17} cy={14} r={1} fill={color} />
        </Svg>
      );
    case "bike":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={5.5} cy={17.5} r={3.5} {...common} />
          <Circle cx={18.5} cy={17.5} r={3.5} {...common} />
          <Path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill={color} />
          <Path d="M12 17.5l2-5.5h4M12 17.5l-4-4 4-4 2 2" {...common} />
        </Svg>
      );
    case "leaf":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M17 8C8 10 5.9 16.17 3.82 19.34a1 1 0 0 0 1.38 1.38C8.55 18.62 14 17 16 14" {...common} />
          <Path d="M17 8A6 6 0 0 0 6 17" {...common} />
        </Svg>
      );
    case "flower":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={3} {...common} />
          <Path d="M12 3a3 3 0 0 1 3 3v1a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" {...common} />
          <Path d="M12 21a3 3 0 0 1-3-3v-1a3 3 0 0 1 6 0v1a3 3 0 0 1-3 3z" {...common} />
          <Path d="M3 12a3 3 0 0 1 3-3h1a3 3 0 0 1 0 6H6a3 3 0 0 1-3-3z" {...common} />
          <Path d="M21 12a3 3 0 0 1-3 3h-1a3 3 0 0 1 0-6h1a3 3 0 0 1 3 3z" {...common} />
        </Svg>
      );
    case "paw":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={5} cy={6} r={2} {...common} />
          <Circle cx={19} cy={6} r={2} {...common} />
          <Circle cx={3} cy={13} r={2} {...common} />
          <Circle cx={21} cy={13} r={2} {...common} />
          <Path d="M12 21c-4 0-7-2-7-5s2.5-5 7-5 7 2 7 5-3 5-7 5z" {...common} />
        </Svg>
      );
    case "thermometer":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" {...common} />
        </Svg>
      );
    case "book":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" {...common} />
          <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" {...common} />
        </Svg>
      );
    case "seedling":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 22v-8" {...common} />
          <Path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v3c0 3.3-2.7 6-6 6S7 13.3 7 10V7z" {...common} />
          <Path d="M9 12c0 0 1 3 3 4" {...common} />
        </Svg>
      );
    case "wind":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" {...common} />
          <Path d="M9.6 4.6A2 2 0 1 1 11 8H2" {...common} />
          <Path d="M12.6 19.4A2 2 0 1 0 14 16H2" {...common} />
        </Svg>
      );
    case "building":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={4} y={2} width={16} height={20} {...common} />
          <Line x1={9} y1={22} x2={9} y2={12} {...common} />
          <Line x1={15} y1={22} x2={15} y2={12} {...common} />
          <Rect x={9} y={12} width={6} height={10} {...common} />
          <Rect x={8} y={5} width={3} height={3} {...common} />
          <Rect x={13} y={5} width={3} height={3} {...common} />
        </Svg>
      );
    case "chart":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1={18} y1={20} x2={18} y2={10} {...common} />
          <Line x1={12} y1={20} x2={12} y2={4} {...common} />
          <Line x1={6} y1={20} x2={6} y2={14} {...common} />
          <Line x1={2} y1={20} x2={22} y2={20} {...common} />
        </Svg>
      );
    case "heart":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" {...common} />
        </Svg>
      );
    case "balance":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1={12} y1={3} x2={12} y2={21} {...common} />
          <Path d="M5 21h14" {...common} />
          <Path d="M5 8l7-5 7 5" {...common} />
          <Path d="M2 12h6l-3 6z" {...common} />
          <Path d="M16 12h6l-3 6z" {...common} />
        </Svg>
      );
    case "star":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" {...common} />
        </Svg>
      );
    case "earth":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={10} {...common} />
          <Line x1={2} y1={12} x2={22} y2={12} {...common} />
          <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" {...common} />
        </Svg>
      );
    case "shield":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...common} />
        </Svg>
      );
    case "globe":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={10} {...common} />
          <Path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" {...common} />
        </Svg>
      );
    case "flame":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c1 0 2-.5 2-1.5 0-1.5-3-3-3-6 0 0 2 2 4 2s3-1 3-3c0-4-5-7-5-7s0 3-3 5c-2 1.5-3 3.5-3 5.5a5 5 0 0 0 5 5" {...common} />
        </Svg>
      );
    default:
      return null;
  }
}

// ─────────────────────────────────────────────
// 365 RAZONES
// ─────────────────────────────────────────────
const RAZONES: Razon[] = [
{ id: 1,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "El océano te respira encima",        descripcion: "¿Sabías que el mar produce el 50% del oxígeno que respiras? Cuídalo: literalmente te mantiene con vida." },
{ id: 2,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "Salva a las ballenas",                descripcion: "Las ballenas son jardineras submarinas: con su popó fertilizan el fitoplancton que alimenta a todo el mar." },
{ id: 3,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "Las tortugas son guardianas silenciosas", descripcion: "Mantienen sanos los pastos marinos y los arrecifes. Sin ellas, esos ecosistemas colapsan poco a poco." },
{ id: 4,  categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "Un mundo entero en el 1% del fondo marino", descripcion: "¿Sabías que los arrecifes de coral cubren apenas el 1% del océano pero albergan el 25% de toda su vida?" },
{ id: 5,  categoria: "Océanos",    color: "sky",    iconKey: "wave",         titulo: "8 millones de toneladas, cada año",   descripcion: "Esa cantidad de plástico entra al mar anualmente. Cada bolsa que no usas hace una diferencia real." },
{ id: 6,  categoria: "Océanos",    color: "sky",    iconKey: "shield",       titulo: "Protege a los mamíferos marinos",     descripcion: "Delfines, focas y ballenas son el termómetro del océano: si ellos sufren, todo el ecosistema está en alerta." },
{ id: 7,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Defiende a los delfines",             descripcion: "Son los policías del mar: controlan las poblaciones de peces y mantienen el equilibrio de la cadena alimenticia." },
{ id: 8,  categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Respeta a los cefalópodos",           descripcion: "Pulpos y calamares son comida clave para aves, focas y peces grandes. Sin ellos, el menú del mar se rompe." },
{ id: 9,  categoria: "Océanos",    color: "sky",    iconKey: "thermometer",  titulo: "Un mar más caliente es más peligroso", descripcion: "Los océanos calientes alimentan huracanes más fuertes y aceleran el deshielo polar. Todo está conectado." },
{ id: 10, categoria: "Océanos",    color: "sky",    iconKey: "drop",         titulo: "El mar se está volviendo ácido",       descripcion: "El CO₂ que emitimos disuelve literalmente las conchas de moluscos y corales. Así de directo es el daño." },
{ id: 11, categoria: "Océanos",    color: "sky",    iconKey: "leaf",         titulo: "Cuida las marismas costeras",          descripcion: "Son los filtros naturales de la costa: limpian contaminantes y nos protegen de tormentas. Un escudo gratis." },
{ id: 12, categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "No apoyes la pesca ilegal",            descripcion: "Detrás de un pescado mal obtenido hay ecosistemas destruidos y comunidades costeras dañadas." },
{ id: 13, categoria: "Océanos",    color: "sky",    iconKey: "leaf",         titulo: "Los manglares son superhéroes silenciosos", descripcion: "¿Sabías que capturan 4 veces más CO₂ que un bosque tropical? Y casi nadie habla de ellos." },
{ id: 14, categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "Apoya el transporte marítimo limpio",  descripcion: "Los barcos del mundo emiten el 2.5% del CO₂ global. Hay alternativas, solo falta exigirlas." },
{ id: 15, categoria: "Océanos",    color: "sky",    iconKey: "fish",         titulo: "Pesca de forma sostenible",            descripcion: "1 de cada 3 pesquerías del mundo está sobreexplotada. Elegir bien lo que comemos también es cuidar el mar." },
{ id: 16, categoria: "Océanos",    color: "sky",    iconKey: "recycle",      titulo: "Una playa limpia protege kilómetros de fondo marino", descripcion: "Recoger basura en la costa no es un gesto pequeño: evita que ese plástico llegue al fondo del mar." },
{ id: 17, categoria: "Océanos",    color: "sky",    iconKey: "drop",         titulo: "Todo río termina en el mar",           descripcion: "El 80% de la contaminación oceánica viene de tierra firme. Cuidar un río es cuidar el océano entero." },
{ id: 18, categoria: "Océanos",    color: "sky",    iconKey: "shield",       titulo: "Sin tiburones, el mar se desordena",   descripcion: "Suena contraintuitivo, pero los tiburones regulan toda la cadena trófica. Quitarlos colapsa el ecosistema." },
{ id: 19, categoria: "Océanos",    color: "sky",    iconKey: "globe",        titulo: "250,000 especies y contando",          descripcion: "Eso es lo que sabemos que vive en el océano. Lo que no hemos descubierto podría ser aún más asombroso." },
{ id: 20, categoria: "Océanos",    color: "sky",    iconKey: "earth",        titulo: "El océano es tuyo también",            descripcion: "Cubre el 71% de la Tierra. No es de nadie en particular — es de todos, y por eso es responsabilidad de todos." },
{ id: 21, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Planta un árbol, cambia el aire",      descripcion: "Un árbol adulto absorbe 22 kg de CO₂ al año. Imagina lo que logra un bosque entero." },
{ id: 22, categoria: "Bosques",    color: "mint",   iconKey: "bird",         titulo: "Sin bosque no hay canto de pájaros",   descripcion: "¿Sabías que el 75% de las aves terrestres depende de los bosques para vivir? Cada árbol cuenta para ellas." },
{ id: 23, categoria: "Bosques",    color: "mint",   iconKey: "paw",         titulo: "La mitad de la vida en la Tierra vive aquí", descripcion: "Los bosques tropicales albergan el 50% de las especies terrestres del planeta. Un tesoro que aún descubrimos." },
{ id: 24, categoria: "Bosques",    color: "mint",   iconKey: "seedling",     titulo: "Bajo tus pies hay una red de internet natural", descripcion: "Los hongos del suelo conectan raíces de árboles y les permiten comunicarse y compartir nutrientes." },
{ id: 25, categoria: "Bosques",    color: "mint",   iconKey: "flame",        titulo: "Un incendio borra siglos en horas",    descripcion: "Cada año, millones de hectáreas de bosque se pierden en el fuego. Prevenir es proteger décadas de vida." },
{ id: 26, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Defiende los bosques primarios",       descripcion: "Almacenan el doble de carbono que un bosque secundario. Lo que se tala aquí no se recupera fácil." },
{ id: 27, categoria: "Bosques",    color: "mint",   iconKey: "flower",       titulo: "Sin polinizadores, no hay flores",     descripcion: "El 87% de las plantas con flor los necesita. Son pequeños, pero sostienen una buena parte del planeta." },
{ id: 28, categoria: "Bosques",    color: "mint",   iconKey: "paw",         titulo: "Los depredadores regeneran el bosque", descripcion: "Lobos y pumas controlan a los herbívoros, lo que permite que la vegetación se recupere. Todo está conectado." },
{ id: 29, categoria: "Bosques",    color: "mint",   iconKey: "seedling",     titulo: "Un tercio del suelo mundial está dañado", descripcion: "La actividad humana ha degradado el 33% de los suelos del planeta. Restaurarlo es posible, pero urgente." },
{ id: 30, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Visita los bosques con respeto",       descripcion: "El ecoturismo bien hecho financia la conservación. Disfrutar la naturaleza también puede protegerla." },
{ id: 31, categoria: "Bosques",    color: "mint",   iconKey: "recycle",      titulo: "Una tonelada de papel reciclado salva 17 árboles", descripcion: "Ese número exacto. Cada hoja que reciclas suma a un bosque que sigue de pie." },
{ id: 32, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Elige madera certificada FSC",         descripcion: "Es la garantía de que ese mueble no salió de un bosque arrasado, sino de uno bien gestionado." },
{ id: 33, categoria: "Bosques",    color: "mint",   iconKey: "bird",         titulo: "Conoce la fauna de tu región",         descripcion: "No puedes proteger lo que no conoces. Aprender sobre tu ecosistema local es el primer paso." },
{ id: 34, categoria: "Bosques",    color: "mint",   iconKey: "drop",         titulo: "Los bosques son tu planta purificadora de agua", descripcion: "Las cuencas forestales dan agua limpia a 4 mil millones de personas. Sin árboles, no hay filtro natural." },
{ id: 35, categoria: "Bosques",    color: "mint",   iconKey: "wind",         titulo: "Un bosque crea su propia lluvia",      descripcion: "¿Sabías que los bosques generan lluvia local y bajan la temperatura varios grados? Son aire acondicionado natural." },
{ id: 36, categoria: "Bosques",    color: "mint",   iconKey: "shield",       titulo: "El 60% de los primates está en peligro", descripcion: "Monos, gorilas y orangutanes pierden su hogar al ritmo de la deforestación. Defenderlos es defender el bosque." },
{ id: 37, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Composta y devuélvele algo a la tierra", descripcion: "Tus residuos orgánicos pueden nutrir el suelo en vez de pudrirse sin sentido en un vertedero." },
{ id: 38, categoria: "Bosques",    color: "mint",   iconKey: "shield",       titulo: "Solo el 17% de la tierra está protegida", descripcion: "Eso significa que el 83% del planeta no tiene ningún resguardo legal. Hay mucho terreno por defender." },
{ id: 39, categoria: "Bosques",    color: "mint",   iconKey: "leaf",         titulo: "Revisa qué hay detrás de lo que compras", descripcion: "Soya, palma y carne suelen estar ligadas a tala ilegal. Elegir productos sin deforestación cambia la demanda." },
{ id: 40, categoria: "Bosques",    color: "mint",   iconKey: "tree",         titulo: "Adopta un árbol real",                 descripcion: "Muchas organizaciones te dejan financiar directamente la protección de árboles que ya existen. Tu dinero, su vida." },
{ id: 41, categoria: "Energía",    color: "yellow", iconKey: "sun",          titulo: "El sol nos manda más energía de la que gastamos en un año... en solo una hora", descripcion: "Así de generoso es el sol. Aprovecharlo es de las decisiones más obvias que podemos tomar." },
{ id: 42, categoria: "Energía",    color: "yellow", iconKey: "bulb",         titulo: "Cambia a LED, ya",                     descripcion: "Consumen un 80% menos que las bombillas viejas. Es de los cambios más fáciles y rentables que existen." },
{ id: 43, categoria: "Energía",    color: "yellow", iconKey: "wind",         titulo: "Un aerogenerador se paga solo en meses", descripcion: "Compensa la energía que costó fabricarlo en muy poco tiempo, y luego solo genera energía limpia por años." },
{ id: 44, categoria: "Energía",    color: "yellow", iconKey: "bulb",         titulo: "Tu standby también consume",            descripcion: "¿Sabías que los aparatos en stand-by pueden representar hasta el 10% del consumo eléctrico de tu casa?" },
{ id: 45, categoria: "Energía",    color: "yellow", iconKey: "shield",       titulo: "Aislar bien tu casa ahorra hasta 50%", descripcion: "Una buena aislación térmica reduce a la mitad el gasto en calefacción. El confort también puede ser sostenible." },
{ id: 46, categoria: "Energía",    color: "yellow", iconKey: "star",        titulo: "Carga tu auto eléctrico de noche",     descripcion: "La red usa más energías renovables y hay menos demanda en horas nocturnas. Pequeño cambio, gran impacto." },
{ id: 47, categoria: "Energía",    color: "yellow", iconKey: "star",        titulo: "Revisa el sello energético antes de comprar", descripcion: "Un electrodoméstico A+++ puede ahorrarte cientos al año. La etiqueta sí importa." },
{ id: 48, categoria: "Energía",    color: "yellow", iconKey: "drop",        titulo: "Una ducha de 5 minutos vale más de lo que crees", descripcion: "Ahorra hasta 50 litros de agua caliente — y toda la energía que se gasta en calentarla." },
{ id: 49, categoria: "Energía",    color: "yellow", iconKey: "wave",        titulo: "La hidroeléctrica bien diseñada es limpia", descripcion: "Genera electricidad sin emisiones directas de carbono. La clave está en hacerla con cuidado del entorno." },
{ id: 50, categoria: "Energía",    color: "yellow", iconKey: "recycle",     titulo: "Reciclar aluminio gasta 95% menos energía", descripcion: "Comparado con producirlo desde cero. Esa lata que reciclas representa un ahorro energético gigantesco." },
{ id: 51, categoria: "Energía",    color: "yellow", iconKey: "thermometer", titulo: "Un grado menos, un planeta más sano", descripcion: "Bajar el termostato 1°C en invierno reduce el consumo de calefacción hasta un 7%. Casi no lo notas." },
{ id: 52, categoria: "Energía",    color: "yellow", iconKey: "star",        titulo: "Carga al 80%, no al 100%",            descripcion: "Tu batería te lo agradecerá: dura más y reduces ciclos de carga innecesarios." },
{ id: 53, categoria: "Energía",    color: "yellow", iconKey: "bike",        titulo: "Pedalea en lugar de conducir",        descripcion: "Una bicicleta usa cero energía fósil. Es quizás el vehículo más eficiente jamás inventado." },
{ id: 54, categoria: "Energía",    color: "yellow", iconKey: "building",    titulo: "Construir con materiales locales reduce huella", descripcion: "Cada kilómetro que un material no viaja es energía que no se gasta en transporte." },
{ id: 55, categoria: "Energía",    color: "yellow", iconKey: "bulb",        titulo: "Apaga la luz al salir",               descripcion: "Suena obvio, pero ese hábito simple puede ahorrar varios kilowatts-hora al mes. Súmalo a tu rutina." },
{ id: 56, categoria: "Energía",    color: "yellow", iconKey: "star",        titulo: "Las baterías recargables sí valen la pena", descripcion: "Reducen residuos tóxicos y, a la larga, ahorran dinero. Una inversión pequeña con gran retorno." },
{ id: 57, categoria: "Energía",    color: "yellow", iconKey: "chart",       titulo: "Exige energía limpia a tu empresa",   descripcion: "Las compañías que compran energía renovable evitan millones de toneladas de CO₂. Tu voz puede pedirlo." },
{ id: 58, categoria: "Energía",    color: "yellow", iconKey: "globe",       titulo: "Las redes eléctricas inteligentes son el futuro", descripcion: "Integran renovables y evitan el desperdicio energético. La tecnología ya existe, falta escalarla." },
{ id: 59, categoria: "Energía",    color: "yellow", iconKey: "leaf",        titulo: "La biomasa bien usada no deforesta",   descripcion: "Los residuos agrícolas pueden generar energía sin necesidad de talar un solo árbol." },
{ id: 60, categoria: "Energía",    color: "yellow", iconKey: "star",        titulo: "El futuro es eléctrico",               descripcion: "Electrificar el transporte y la industria es, hoy por hoy, la apuesta más fuerte contra el cambio climático." },
{ id: 61, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Cierra el grifo, no lo dejes correr",  descripcion: "Un grifo abierto desperdicia 6 litros por minuto sin que te des cuenta. Cerrarlo es gratis." },
{ id: 62, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "El agua de lluvia es gratis, úsala",   descripcion: "Recolectarla para regar plantas o limpiar exteriores reduce tu consumo de agua potable sin esfuerzo." },
{ id: 63, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Un aireador en el grifo reduce el caudal a la mitad", descripcion: "Y casi no notas la diferencia de presión. Un cambio invisible con impacto real." },
{ id: 64, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Riega temprano o al anochecer",        descripcion: "Evitas que el agua se evapore antes de llegar a la raíz. Hasta 30% menos consumo solo por el horario." },
{ id: 65, categoria: "Agua",       color: "sky",    iconKey: "building",     titulo: "La industria usa el 22% del agua dulce mundial", descripcion: "Exigir procesos más eficientes a las empresas también es una forma de cuidar el agua que todos compartimos." },
{ id: 66, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "1 kilo de carne = 15,000 litros de agua", descripcion: "¿Sabías que esa es el agua 'virtual' detrás de un kilo de carne de res? Comer menos carne también ahorra agua." },
{ id: 67, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Una gotera tira hasta 30 litros al día", descripcion: "Arreglar ese grifo que gotea no es solo cosa de mantenimiento — es ahorro real acumulado." },
{ id: 68, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Un balde gasta 10 litros; una manguera, 200", descripcion: "Para limpiar el mismo espacio. La diferencia es enorme y el cambio de hábito, sencillo." },
{ id: 69, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Los humedales son esponjas naturales",  descripcion: "Regulan inundaciones, filtran agua y son hogar de biodiversidad única. Pocos ecosistemas hacen tanto a la vez." },
{ id: 70, categoria: "Agua",       color: "sky",    iconKey: "paw",         titulo: "Los anfibios son la alarma de un ecosistema enfermo", descripcion: "Si las ranas desaparecen de un río, es la primera señal de que algo anda mal en el agua." },
{ id: 71, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "El agua del grifo puede ser tu mejor opción", descripcion: "En muchos países es completamente segura, y beberla elimina millones de botellas plásticas al año." },
{ id: 72, categoria: "Agua",       color: "sky",    iconKey: "seedling",     titulo: "La agricultura de precisión riega justo lo necesario", descripcion: "Sensores que calculan el agua exacta que necesita un cultivo, ni una gota más." },
{ id: 73, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Un litro de aceite contamina un millón de litros de agua", descripcion: "Nunca lo tires por el desagüe. El daño es desproporcionadamente grande." },
{ id: 74, categoria: "Agua",       color: "sky",    iconKey: "globe",        titulo: "Los glaciares son la reserva de agua de millones", descripcion: "Cientos de millones de personas dependen de ellos. Verlos derretirse no es solo un paisaje triste, es una crisis." },
{ id: 75, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Un jardín de lluvia recarga el acuífero",  descripcion: "Absorbe el agua que normalmente se pierde en el asfalto y la devuelve al subsuelo." },
{ id: 76, categoria: "Agua",       color: "sky",    iconKey: "drop",         titulo: "Cambia a detergentes biodegradables",   descripcion: "Los convencionales contaminan ríos y lagos con fosfatos que asfixian la vida acuática." },
{ id: 77, categoria: "Agua",       color: "sky",    iconKey: "fish",         titulo: "No envenenes el río de nadie",          descripcion: "Los pesticidas que escurren al agua destruyen la vida acuática río abajo, lejos de donde se usaron." },
{ id: 78, categoria: "Agua",       color: "sky",    iconKey: "earth",        titulo: "2,200 millones de personas sin agua potable segura", descripcion: "El acceso al agua es un derecho humano reconocido, pero aún no es una realidad para todos." },
{ id: 79, categoria: "Agua",       color: "sky",    iconKey: "leaf",         titulo: "Las plantas autóctonas piden menos agua",  descripcion: "Hasta 75% menos riego que las exóticas. Tu jardín puede ser bonito y ahorrador a la vez." },
{ id: 80, categoria: "Agua",       color: "sky",    iconKey: "wave",         titulo: "Un río limpio mejora la vida de toda una ciudad", descripcion: "Los ríos urbanos sanos no solo son estética: mejoran la salud y el bienestar de millones de personas." },
{ id: 81,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Separar tu basura reduce 70% lo que va al vertedero", descripcion: "Un gesto de cinco segundos en casa que cambia drásticamente a dónde termina tu basura." },
{ id: 82,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "Una bolsa de tela vale por cientos de plástico", descripcion: "Llévala siempre contigo. Reemplaza literalmente cientos de bolsas de un solo uso a lo largo del tiempo." },
{ id: 83,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Usa envases reutilizables",            descripcion: "A lo largo de tu vida, puedes evitar decenas de miles de envases desechables. El número sorprende." },
{ id: 84,  categoria: "Residuos",  color: "lilac",  iconKey: "book",         titulo: "El papel es el 26% de la basura de oficina",  descripcion: "Imprimir menos no es solo ahorrar tinta — es reducir una porción enorme de los residuos de cualquier oficina." },
{ id: 85,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Rechaza el sobreempaquetado",          descripcion: "Esa caja dentro de otra caja dentro de plástico no protege el producto, solo genera basura extra." },
{ id: 86,  categoria: "Residuos",  color: "lilac",  iconKey: "seedling",     titulo: "El 40% de tu basura es compostable",   descripcion: "Casi la mitad de lo que tiras a diario puede volver a la tierra como nutriente, en vez de pudrirse sin sentido." },
{ id: 87,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Tu celular viejo es una mina de metales", descripcion: "Los e-waste contienen metales tóxicos, sí, pero también materiales valiosos que se pueden recuperar." },
{ id: 88,  categoria: "Residuos",  color: "lilac",  iconKey: "star",        titulo: "La moda genera el 10% de las emisiones globales", descripcion: "Comprar ropa de segunda mano es de las formas más fáciles de reducir tu huella sin gastar más." },
{ id: 89,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "El aceite usado se convierte en biodiesel",  descripcion: "Llévalo al punto limpio en vez del desagüe. De residuo tóxico a combustible útil." },
{ id: 90,  categoria: "Residuos",  color: "lilac",  iconKey: "shield",       titulo: "Tus medicamentos no van en la basura común", descripcion: "Llévalos al farmacéutico. Tirarlos al agua provoca contaminación farmacéutica grave que afecta a todos." },
{ id: 91,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Repara antes de reemplazar",            descripcion: "El derecho a reparar puede evitar millones de toneladas de basura electrónica al año. Piénsalo antes de tirar." },
{ id: 92,  categoria: "Residuos",  color: "lilac",  iconKey: "heart",       titulo: "Regala experiencias, no objetos",       descripcion: "Menos producción, menos empaque, menos residuos — y un recuerdo que dura más que cualquier cosa." },
{ id: 93,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "El 30% de la comida del mundo se desperdicia",  descripcion: "Antes de llegar a un plato. Planificar tus compras es una forma directa de combatir ese número." },
{ id: 94,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Refill en lugar de recomprar",          descripcion: "Las tiendas a granel reducen hasta 90% el envase necesario. Llevar tu propio recipiente cambia mucho." },
{ id: 95,  categoria: "Residuos",  color: "lilac",  iconKey: "star",        titulo: "Cero residuos no es una utopía",        descripcion: "Comunidades reales en el mundo ya desvían el 90% de su basura del vertedero. Sí se puede." },
{ id: 96,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "Reutiliza antes de reciclar",           descripcion: "La jerarquía real es: reducir → reutilizar → reciclar. El reciclaje es el último paso, no el primero." },
{ id: 97,  categoria: "Residuos",  color: "lilac",  iconKey: "shield",       titulo: "Las pilas no van a la basura normal",   descripcion: "Contienen mercurio, cadmio y plomo. Llevarlas a un punto de recogida evita que esos tóxicos lleguen al suelo." },
{ id: 98,  categoria: "Residuos",  color: "lilac",  iconKey: "leaf",         titulo: "Cambia a pañuelos de tela",             descripcion: "Los desechables suman millones de toneladas de residuos al año en todo el mundo. Un cambio simple, gran ahorro." },
{ id: 99,  categoria: "Residuos",  color: "lilac",  iconKey: "recycle",      titulo: "La economía circular elimina el concepto de 'basura'", descripcion: "Todo se reutiliza, nada se desperdicia. Es un cambio de mentalidad tanto como de sistema." },
{ id: 100, categoria: "Residuos",  color: "lilac",  iconKey: "earth",        titulo: "Cada residuo cuenta",                  descripcion: "Millones de pequeñas decisiones, sumadas, son lo que realmente cambia el rumbo de un planeta." },
{ id: 101, categoria: "Transporte", color: "peach",  iconKey: "bus",         titulo: "Un autobús lleno contamina 20 veces menos por persona", descripcion: "Comparado con ir solo en auto. El transporte público es de las decisiones más eficientes que existen." },
{ id: 102, categoria: "Transporte", color: "peach",  iconKey: "bike",        titulo: "La bici es más rápida de lo que crees",  descripcion: "Para trayectos de menos de 5 km, suele ganarle al auto en tiempo real, y de paso cuida tu salud." },
{ id: 103, categoria: "Transporte", color: "peach",  iconKey: "star",       titulo: "Camina cuando puedas",                  descripcion: "Cero emisiones, mejor salud y calles más vivas. Es el transporte más antiguo y sigue siendo el mejor." },
{ id: 104, categoria: "Transporte", color: "peach",  iconKey: "bus",        titulo: "Compartir auto reduce a la mitad tus emisiones", descripcion: "El carpooling es una de esas soluciones simples que casi nadie aprovecha lo suficiente." },
{ id: 105, categoria: "Transporte", color: "peach",  iconKey: "globe",      titulo: "Un vuelo transatlántico = 3 meses de auto",  descripcion: "Esa es la huella de carbono comparada. Volar menos y disfrutar más cerca también es una opción válida." },
{ id: 106, categoria: "Transporte", color: "peach",  iconKey: "bus",        titulo: "El tren contamina 6 veces menos que el avión", descripcion: "En el mismo trayecto. Si puedes elegir, el tren casi siempre gana en impacto ambiental." },
{ id: 107, categoria: "Transporte", color: "peach",  iconKey: "star",       titulo: "Un auto eléctrico emite 70% menos CO₂",  descripcion: "Con una red eléctrica limpia, claro. La tecnología ya está aquí, solo falta que se vuelva la norma." },
{ id: 108, categoria: "Transporte", color: "peach",  iconKey: "bike",       titulo: "El patinete resuelve el 'último kilómetro'", descripcion: "Complementa al transporte público y reduce la tentación de sacar el auto para distancias cortas." },
{ id: 109, categoria: "Transporte", color: "peach",  iconKey: "building",   titulo: "Un día sin desplazarte reduce 20% tus emisiones semanales", descripcion: "El teletrabajo, cuando es posible, tiene un impacto ambiental real y medible." },
{ id: 110, categoria: "Transporte", color: "peach",  iconKey: "bus",        titulo: "Agrupa tus recados en un solo viaje",   descripcion: "Planificar la ruta antes de salir reduce kilómetros recorridos y combustible quemado sin necesidad." },
{ id: 111, categoria: "Transporte", color: "peach",  iconKey: "leaf",       titulo: "Llantas bien infladas ahorran hasta 15% de combustible", descripcion: "Un mantenimiento básico de tu auto también es, sin que lo notes, una decisión ambiental." },
{ id: 112, categoria: "Transporte", color: "peach",  iconKey: "star",       titulo: "Frenar y acelerar de golpe gasta hasta 40% más", descripcion: "Conducir suave no solo es más seguro, también es notablemente más eficiente." },
{ id: 113, categoria: "Transporte", color: "peach",  iconKey: "building",   titulo: "Las ciudades de 15 minutos eliminan viajes innecesarios", descripcion: "Cuando todo está cerca, simplemente dejas de necesitar el auto para tanto trayecto." },
{ id: 114, categoria: "Transporte", color: "peach",  iconKey: "leaf",       titulo: "Hay combustible hecho de algas",         descripcion: "Los biocombustibles avanzados no compiten con tierras agrícolas. El futuro del combustible ya se está cocinando." },
{ id: 115, categoria: "Transporte", color: "peach",  iconKey: "wave",       titulo: "Exige cruceros más limpios",             descripcion: "La industria naviera puede adoptar propulsión de hidrógeno. La presión de los consumidores acelera el cambio." },
{ id: 116, categoria: "Transporte", color: "peach",  iconKey: "globe",      titulo: "El esquí depende más del agua y la energía de lo que parece", descripcion: "Las estaciones de esquí consumen muchísimo recurso. Vale la pena saberlo antes de planear el viaje." },
{ id: 117, categoria: "Transporte", color: "peach",  iconKey: "earth",      titulo: "Explorar tu propia región también es viajar",  descripcion: "El turismo local reduce emisiones de vuelos largos y apoya directamente la economía de tu zona." },
{ id: 118, categoria: "Transporte", color: "peach",  iconKey: "recycle",    titulo: "Agrupa tus pedidos online",             descripcion: "Una sola entrega bien planeada es mucho más eficiente que varios paquetes separados en distintos días." },
{ id: 119, categoria: "Transporte", color: "peach",  iconKey: "wave",       titulo: "El transporte fluvial es más limpio de lo que parece", descripcion: "Mover mercancía por río emite mucho menos que hacerlo por carretera. Una alternativa subestimada." },
{ id: 120, categoria: "Transporte", color: "peach",  iconKey: "star",       titulo: "¿Realmente necesitas un auto?",         descripcion: "Pregúntate cuánto lo usas en realidad. A veces la respuesta es menos de lo que pensamos." },
{ id: 121, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Comer más vegetales reduce tu huella hasta 73%", descripcion: "Una dieta basada en plantas tiene, por mucho, uno de los mayores impactos individuales que puedes lograr." },
{ id: 122, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "La ganadería emite más gases que todo el transporte mundial", descripcion: "Suena increíble, pero es real. Reducir el consumo de carne roja es de las acciones con más peso." },
{ id: 123, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "Compra local y de temporada",           descripcion: "Lo que viaja menos llega más fresco, más nutritivo y con menor huella de transporte." },
{ id: 124, categoria: "Alimentación", color: "mint", iconKey: "bird",       titulo: "Huevos de gallinas camperas",           descripcion: "Menor impacto ambiental y mejor bienestar animal en un solo cambio en tu lista de compras." },
{ id: 125, categoria: "Alimentación", color: "mint", iconKey: "fish",       titulo: "Elige pescado sostenible",               descripcion: "Hay guías de pesca responsable en casi todos los países. Revisarlas antes de comprar marca la diferencia." },
{ id: 126, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "La agricultura ecológica respeta el suelo",  descripcion: "Sin pesticidas de síntesis, cuida la biodiversidad, el agua y la tierra que nos da de comer." },
{ id: 127, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Cocinar con sobras reduce tu basura hasta 30%", descripcion: "Esa sopa de 'lo que quedó' no es solo creatividad culinaria — es un gesto ambiental real." },
{ id: 128, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "Prueba proteínas alternativas",          descripcion: "Legumbres, tofu, tempeh y hongos tienen una huella de carbono mínima comparada con la carne." },
{ id: 129, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "El cacao convencional suele venir con deforestación", descripcion: "Buscar comercio justo en tu chocolate favorito también es una decisión ambiental, no solo ética." },
{ id: 130, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Tu café puede tener certificación sostenible", descripcion: "Busca sellos como Rainforest Alliance o Fair Trade. La taza de cada mañana puede pesar menos en el planeta." },
{ id: 131, categoria: "Alimentación", color: "mint", iconKey: "drop",       titulo: "El aguacate consume mucha agua",         descripcion: "Disfrútalo con moderación y, si puedes, de fuentes cercanas y responsables." },
{ id: 132, categoria: "Alimentación", color: "mint", iconKey: "star",       titulo: "Apoya la panadería artesanal local",     descripcion: "Menos empaque industrial, más economía circular y un pan que probablemente sabe mejor." },
{ id: 133, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "Una maceta de tomates ya es soberanía alimentaria", descripcion: "Cultivar algo, aunque sea pequeño, te conecta con de dónde viene realmente tu comida." },
{ id: 134, categoria: "Alimentación", color: "mint", iconKey: "flower",     titulo: "Sin polinizadores, el 70% de los cultivos desaparecería", descripcion: "Plantar flores para abejas no es decoración: es asegurar buena parte de lo que comemos." },
{ id: 135, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "El aceite de oliva tiene una huella más baja que muchas grasas industriales", descripcion: "Un cultivo mediterráneo ancestral que sigue siendo de las opciones más sostenibles." },
{ id: 136, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Los frutos secos emiten 10 veces menos CO₂ que la carne", descripcion: "Como fuente de proteína, son una alternativa sorprendentemente eficiente." },
{ id: 137, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Las hierbas frescas reemplazan la sal sin esfuerzo", descripcion: "Menos sodio, más sabor, y normalmente puedes cultivarlas tú mismo en una maceta pequeña." },
{ id: 138, categoria: "Alimentación", color: "mint", iconKey: "drop",       titulo: "Un exprimidor casero elimina decenas de botellas al mes", descripcion: "Hacer tu propio jugo es más fresco, más barato y bastante más limpio para el planeta." },
{ id: 139, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "La dieta mediterránea también es sostenible",  descripcion: "Cereales, legumbres y verduras frescas: sana para ti, ligera para el planeta." },
{ id: 140, categoria: "Alimentación", color: "mint", iconKey: "recycle",    titulo: "Lleva tu tupper al trabajo",             descripcion: "Evitas envases desechables y, de paso, sueles comer mejor que con comida para llevar." },
{ id: 141, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Organizar tu nevera reduce el desperdicio hasta 25%", descripcion: "Saber qué tienes evita que termine pudriéndose en el fondo sin que lo notes." },
{ id: 142, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Un día sin carne a la semana reduciría 14% las emisiones ganaderas globales", descripcion: "Si todos lo hiciéramos. Imagina el impacto de un solo hábito compartido masivamente." },
{ id: 143, categoria: "Alimentación", color: "mint", iconKey: "flower",     titulo: "Las frutas del bosque locales no necesitan viajar", descripcion: "Frambuesas, arándanos o moras de tu región llegan frescas sin la huella de la importación." },
{ id: 144, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "El maíz nativo guarda biodiversidad y cultura",  descripcion: "Cada variedad ancestral es un fragmento de historia agrícola que vale la pena conservar." },
{ id: 145, categoria: "Alimentación", color: "mint", iconKey: "bird",       titulo: "Las aves de corral locales reducen transporte y huella", descripcion: "Y suelen llegar más frescas a tu mesa. Comprar cerca casi siempre gana." },
{ id: 146, categoria: "Alimentación", color: "mint", iconKey: "seedling",   titulo: "Las legumbres son superalimentos para el suelo también", descripcion: "Fijan nitrógeno de forma natural, reduciendo la necesidad de fertilizantes químicos." },
{ id: 147, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "Muchas bolsitas de té tienen plástico escondido", descripcion: "¿Sabías que contienen polipropileno? Las hojas sueltas son una alternativa más limpia." },
{ id: 148, categoria: "Alimentación", color: "mint", iconKey: "recycle",    titulo: "Las conservas caseras aprovechan excedentes",  descripcion: "Y eliminan la necesidad de toda una cadena de frío industrial para guardar tu cosecha." },
{ id: 149, categoria: "Alimentación", color: "mint", iconKey: "star",       titulo: "La gastronomía local es sostenible por diseño",  descripcion: "Las tradiciones culinarias suelen usar lo que la región produce, sin depender de importaciones." },
{ id: 150, categoria: "Alimentación", color: "mint", iconKey: "leaf",       titulo: "El vino biodinámico mejora el suelo donde crece", descripcion: "Una forma de cultivo que respeta el ecosistema y devuelve algo a la tierra, no solo le quita." },
{ id: 151, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",      titulo: "Los grandes felinos regulan ecosistemas enteros", descripcion: "Leones, tigres y jaguares son piezas clave que, al desaparecer, desestabilizan todo lo demás." },
{ id: 152, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",     titulo: "Los flamencos son termómetros de humedales salados", descripcion: "Si los flamencos desaparecen de un lugar, es señal de que ese ecosistema está cambiando." },
{ id: 153, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",      titulo: "Los elefantes son los jardineros más grandes del mundo", descripcion: "Dispersan semillas y abren claros en el bosque que permiten que crezcan nuevas plantas." },
{ id: 154, categoria: "Biodiversidad", color: "lilac", iconKey: "leaf",     titulo: "Un montón de hojas secas puede ser un hogar",  descripcion: "Erizos e invertebrados encuentran refugio ahí. Tu jardín 'desordenado' puede ser un ecosistema." },
{ id: 155, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",   titulo: "Los insectos sostienen más de lo que crees",  descripcion: "Polinizan, descomponen materia orgánica y alimentan a aves y reptiles. Pequeños pero indispensables." },
{ id: 156, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",   titulo: "Las flores autóctonas atraen más polinizadores locales", descripcion: "Mucho más que las exóticas. Un jardín nativo es, literalmente, más útil para la fauna local." },
{ id: 157, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",     titulo: "Instala una caja nido",                 descripcion: "Ayuda a las aves a criar en zonas urbanizadas donde cada vez hay menos árboles disponibles." },
{ id: 158, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",      titulo: "Los reptiles controlan plagas sin pesticidas", descripcion: "Lagartijas y serpientes hacen un trabajo de control natural que muchas veces ni notamos." },
{ id: 159, categoria: "Biodiversidad", color: "lilac", iconKey: "shield",   titulo: "Los plaguicidas de casa también matan lo bueno", descripcion: "Eliminan insectos beneficiosos junto con las plagas, y contaminan el suelo en el proceso." },
{ id: 160, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",   titulo: "Apoya a los apicultores locales",        descripcion: "Las abejas criadas en tu región fortalecen directamente los ecosistemas de donde vives." },
{ id: 161, categoria: "Biodiversidad", color: "lilac", iconKey: "tree",     titulo: "Más diversidad significa más resiliencia",  descripcion: "Un ecosistema variado se recupera mejor de incendios, sequías o plagas que uno empobrecido." },
{ id: 162, categoria: "Biodiversidad", color: "lilac", iconKey: "paw",      titulo: "Reintroducir lobos en Yellowstone cambió ríos y bosques", descripcion: "Al regular a los ciervos, permitieron que la vegetación —y con ella todo el ecosistema— se recuperara." },
{ id: 163, categoria: "Biodiversidad", color: "lilac", iconKey: "leaf",     titulo: "El 70% de los medicamentos viene de plantas silvestres", descripcion: "Conservar la flora no es solo estética: es proteger la próxima posible cura médica." },
{ id: 164, categoria: "Biodiversidad", color: "lilac", iconKey: "wave",     titulo: "Las rutas migratorias marinas necesitan corredores libres", descripcion: "Sin tráfico ni ruido excesivo, para que ballenas y otras especies puedan moverse con seguridad." },
{ id: 165, categoria: "Biodiversidad", color: "lilac", iconKey: "bird",     titulo: "Un búho devora hasta 1,000 ratones al año",  descripcion: "Sin usar un solo pesticida. Las aves rapaces son control de plagas completamente gratis." },
{ id: 166, categoria: "Biodiversidad", color: "lilac", iconKey: "seedling", titulo: "Los bancos de semillas son seguros de vida agrícola",  descripcion: "Preservan variedades que podrían salvar cosechas enteras frente a futuras plagas o sequías." },
{ id: 167, categoria: "Biodiversidad", color: "lilac", iconKey: "flower",   titulo: "El efecto mariposa en la naturaleza es real",  descripcion: "Cada especie que se pierde afecta a decenas de otras conectadas en la misma red." },
{ id: 168, categoria: "Biodiversidad", color: "lilac", iconKey: "fish",     titulo: "El 30% de los peces de agua dulce está en peligro de extinción", descripcion: "Un dato que pocos conocen, pero que afecta directamente a ríos y lagos de todo el mundo." },
{ id: 169, categoria: "Biodiversidad", color: "lilac", iconKey: "seedling", titulo: "Solo 9 cultivos alimentan al 66% de la humanidad",  descripcion: "Una fragilidad enorme. Conservar variedades agrícolas diversas nos protege ante el futuro." },
{ id: 170, categoria: "Biodiversidad", color: "lilac", iconKey: "earth",    titulo: "La naturaleza vale 125 billones de dólares al año",  descripcion: "Eso es lo que aportan sus 'servicios ecosistémicos' — y los damos por sentado todos los días." },
{ id: 171, categoria: "Clima",     color: "sky",    iconKey: "thermometer", titulo: "1.5°C es la línea que no deberíamos cruzar", descripcion: "Más allá de ese límite, los efectos del cambio climático se vuelven mucho más difíciles de revertir." },
{ id: 172, categoria: "Clima",     color: "sky",    iconKey: "wind",        titulo: "Aguas más cálidas, huracanes más fuertes",  descripcion: "Los océanos calientes literalmente le dan más energía a los ciclones tropicales. La conexión es directa." },
{ id: 173, categoria: "Clima",     color: "sky",    iconKey: "globe",       titulo: "El 68% del agua dulce del mundo está congelada", descripcion: "Atrapada en glaciares. Verlos retroceder significa ver desaparecer una de nuestras mayores reservas." },
{ id: 174, categoria: "Clima",     color: "sky",    iconKey: "wave",       titulo: "El nivel del mar ya subió 20 cm desde 1900",  descripcion: "Y podría subir un metro más este siglo. No es una predicción lejana, ya está ocurriendo." },
{ id: 175, categoria: "Clima",     color: "sky",    iconKey: "globe",       titulo: "1,500 millones de personas viven en zonas afectadas por sequía", descripcion: "La desertificación no es un problema futuro: ya es la realidad diaria de mucha gente." },
{ id: 176, categoria: "Clima",     color: "sky",    iconKey: "drop",       titulo: "El aire caliente retiene más agua, y eso intensifica las tormentas", descripcion: "Por eso las lluvias extremas se están volviendo más comunes en muchas regiones del mundo." },
{ id: 177, categoria: "Clima",     color: "sky",    iconKey: "globe",       titulo: "El Ártico y la Antártida son los refrigeradores del planeta", descripcion: "Regulan el clima de todo el mundo. Defenderlos es defender el equilibrio térmico global." },
{ id: 178, categoria: "Clima",     color: "sky",    iconKey: "tree",       titulo: "Bosques, océanos y suelos absorben el 50% de nuestras emisiones", descripcion: "Son los sumideros de carbono que evitan que el calentamiento sea aún peor de lo que ya es." },
{ id: 179, categoria: "Clima",     color: "sky",    iconKey: "book",       titulo: "El 97% de los científicos coincide en que el cambio climático es humano", descripcion: "No es opinión, es el consenso científico más sólido que existe sobre el tema." },
{ id: 180, categoria: "Clima",     color: "sky",    iconKey: "earth",       titulo: "196 países firmaron el Acuerdo de París",  descripcion: "Un compromiso global histórico en 2015 para reducir emisiones. Cumplirlo depende de todos." },
{ id: 181, categoria: "Clima",     color: "sky",    iconKey: "leaf",       titulo: "El metano es 80 veces más potente que el CO₂",  descripcion: "A 20 años, y la ganadería es una de sus fuentes principales. Un dato que casi nadie menciona." },
{ id: 182, categoria: "Clima",     color: "sky",    iconKey: "sun",        titulo: "Para 2050 necesitamos cero carbono neto en energía", descripcion: "Es la meta que la ciencia plantea como límite. La transición energética ya no es opcional." },
{ id: 183, categoria: "Clima",     color: "sky",    iconKey: "wave",       titulo: "El permafrost al descongelarse libera más gas que acelera el calentamiento", descripcion: "Un círculo vicioso silencioso que ocurre en el Ártico mientras casi nadie lo nota." },
{ id: 184, categoria: "Clima",     color: "sky",    iconKey: "building",    titulo: "Las ciudades generan el 70% de las emisiones globales", descripcion: "Y albergan al 50% de la población mundial. Lo urbano es, literalmente, el centro de la solución." },
{ id: 185, categoria: "Clima",     color: "sky",    iconKey: "tree",       titulo: "1 billón de árboles podrían absorber 25% del carbono atmosférico", descripcion: "La reforestación masiva no es solo posible, es una de las soluciones más concretas que tenemos." },
{ id: 186, categoria: "Clima",     color: "sky",    iconKey: "chart",       titulo: "Tu dinero también puede ser parte del problema",  descripcion: "Evita invertir en empresas que financian combustibles fósiles. Las finanzas tienen huella ambiental." },
{ id: 187, categoria: "Clima",     color: "sky",    iconKey: "star",       titulo: "La presión ciudadana ha cambiado políticas climáticas antes",  descripcion: "Históricamente, el activismo ha sido motor real de cambio. Tu voz también cuenta." },
{ id: 188, categoria: "Clima",     color: "sky",    iconKey: "seedling",    titulo: "La agricultura regenerativa podría compensar 10% de emisiones globales", descripcion: "Secuestrando carbono directamente en el suelo. Una solución que viene literalmente de la tierra." },
{ id: 189, categoria: "Clima",     color: "sky",    iconKey: "star",       titulo: "Las baterías permiten usar energía solar de noche", descripcion: "El almacenamiento energético es la pieza que falta para que las renovables funcionen siempre." },
{ id: 190, categoria: "Clima",     color: "sky",    iconKey: "earth",       titulo: "Cada año de retraso hace la solución más costosa",  descripcion: "Actuar ahora no es alarmismo, es matemática simple: esperar siempre sale más caro." },
{ id: 191, categoria: "Educación", color: "pink",   iconKey: "book",        titulo: "No puedes proteger lo que no conoces",  descripcion: "Aprender sobre el ecosistema de tu propia región es el primer paso real para cuidarlo." },
{ id: 192, categoria: "Educación", color: "pink",   iconKey: "book",        titulo: "Los niños que aprenden sobre naturaleza son adultos más responsables", descripcion: "La educación ambiental temprana moldea hábitos que duran toda una vida." },
{ id: 193, categoria: "Educación", color: "pink",   iconKey: "heart",       titulo: "Enseña con el ejemplo",                  descripcion: "Los hábitos sostenibles de los adultos se copian, casi sin querer, por los niños que los rodean." },
{ id: 194, categoria: "Educación", color: "pink",   iconKey: "book",        titulo: "Sin datos no hay buenas políticas",      descripcion: "La ciencia ambiental es la base de toda decisión de conservación efectiva. Apoyarla es apoyar soluciones reales." },
{ id: 195, categoria: "Educación", color: "pink",   iconKey: "earth",       titulo: "Sal a explorar la naturaleza",            descripcion: "El contacto directo con el entorno natural genera un amor y una responsabilidad que ningún libro logra solo." },
{ id: 196, categoria: "Educación", color: "pink",   iconKey: "book",        titulo: "Hay cientos de libros que cambian perspectivas",  descripcion: "Y muchos son completamente accesibles. Leer sobre sostenibilidad puede transformar cómo ves el mundo." },
{ id: 197, categoria: "Educación", color: "pink",   iconKey: "star",       titulo: "Un documental puede despertar conciencia en quien lo necesita", descripcion: "Compartir contenido de naturaleza con tu círculo cercano también es una forma de educar." },
{ id: 198, categoria: "Educación", color: "pink",   iconKey: "flower",      titulo: "Un jardín puede ser el aula más interesante",  descripcion: "Involucrar a los niños en huertos y parques les enseña ciencia de forma que ningún pizarrón logra." },
{ id: 199, categoria: "Educación", color: "pink",   iconKey: "globe",       titulo: "Sigue a científicos en redes sociales",  descripcion: "La divulgación científica directa es una de las mejores herramientas contra la desinformación climática." },
{ id: 200, categoria: "Educación", color: "pink",   iconKey: "heart",       titulo: "Únete a grupos locales",                 descripcion: "La acción colectiva multiplica el impacto que jamás lograrías solo." },
{ id: 201, categoria: "Educación", color: "pink",   iconKey: "chart",       titulo: "Calcula tu huella de carbono",            descripcion: "Hay calculadoras online gratuitas que te muestran exactamente dónde tienes más margen de mejora." },
{ id: 202, categoria: "Educación", color: "pink",   iconKey: "leaf",        titulo: "La permacultura diseña con la naturaleza, no contra ella",  descripcion: "Una filosofía que busca trabajar en armonía con los ciclos naturales en lugar de imponerse sobre ellos." },
{ id: 203, categoria: "Educación", color: "pink",   iconKey: "seedling",    titulo: "Un huerto comunitario hace tres cosas a la vez",  descripcion: "Fortalece vínculos, produce alimento local y educa. Difícil encontrar algo más eficiente que eso." },
{ id: 204, categoria: "Educación", color: "pink",   iconKey: "heart",       titulo: "Habla de sostenibilidad en casa",         descripcion: "Las conversaciones familiares sobre el medio ambiente generan cambios de hábito reales, sin que lo notes." },
{ id: 205, categoria: "Educación", color: "pink",   iconKey: "bird",        titulo: "Cualquiera puede ser un científico ciudadano",  descripcion: "Participar en avistamientos de aves aporta datos reales que usan los investigadores de conservación." },
{ id: 206, categoria: "Educación", color: "pink",   iconKey: "star",        titulo: "Ver la Tierra desde el espacio cambia la perspectiva para siempre", descripcion: "Muchos astronautas describen ese momento como el que más les hizo valorar el planeta." },
{ id: 207, categoria: "Educación", color: "pink",   iconKey: "star",        titulo: "El arte amplifica los mensajes ecologistas",  descripcion: "Murales, instalaciones y música pueden llegar a donde un dato técnico nunca llegaría." },
{ id: 208, categoria: "Educación", color: "pink",   iconKey: "shield",      titulo: "Exige políticas climáticas con tu voto",  descripcion: "Escribe a tus representantes. Una carta ciudadana tiene más peso del que la mayoría imagina." },
{ id: 209, categoria: "Educación", color: "pink",   iconKey: "book",        titulo: "El conocimiento indígena guarda siglos de sabiduría ecológica", descripcion: "Las comunidades originarias han manejado ecosistemas de forma sostenible mucho antes de que existiera esa palabra." },
{ id: 210, categoria: "Educación", color: "pink",   iconKey: "star",        titulo: "Tu celular puede ayudar al planeta",      descripcion: "Apps, sensores e IA hoy permiten monitorizar y proteger el medio ambiente desde tu bolsillo." },
{ id: 211, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Una cucharada de tierra fértil tiene más organismos que humanos en la Tierra", descripcion: "El suelo bajo tus pies está vivo de una forma que pocas veces nos detenemos a pensar." },
{ id: 212, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Rotar cultivos mantiene el suelo fértil sin químicos", descripcion: "Una técnica milenaria que sigue siendo más efectiva que muchas soluciones modernas." },
{ id: 213, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Las lombrices son ingenieras incansables del suelo", descripcion: "Airean y fertilizan la tierra todos los días, sin descanso y sin que nadie las note." },
{ id: 214, categoria: "Suelo",     color: "mint",   iconKey: "leaf",        titulo: "Las cubiertas vegetales protegen el suelo en invierno",  descripcion: "Evitan la erosión y añaden materia orgánica justo cuando el suelo está más vulnerable." },
{ id: 215, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Remover demasiado el suelo destruye su propia red de hongos", descripcion: "La labranza mínima libera menos carbono y conserva esa red invisible que nutre todo." },
{ id: 216, categoria: "Suelo",     color: "mint",   iconKey: "tree",        titulo: "Combinar árboles y cultivos mejora todo a la vez",  descripcion: "La agroforestería aumenta biodiversidad, salud del suelo y productividad, todo junto." },
{ id: 217, categoria: "Suelo",     color: "mint",   iconKey: "shield",      titulo: "El exceso de fertilizante crea zonas muertas en el mar",  descripcion: "El nitrógeno que escurre de los campos termina contaminando acuíferos y costas enteras." },
{ id: 218, categoria: "Suelo",     color: "mint",   iconKey: "drop",        titulo: "Un suelo sano retiene agua y previene inundaciones",  descripcion: "El suelo no solo nutre plantas: también funciona como una esponja natural contra el clima extremo." },
{ id: 219, categoria: "Suelo",     color: "mint",   iconKey: "earth",       titulo: "El suelo guarda 3 veces más carbono que toda la atmósfera",  descripcion: "Un dato poco conocido que muestra por qué cuidar la tierra es también cuidar el clima." },
{ id: 220, categoria: "Suelo",     color: "mint",   iconKey: "globe",       titulo: "Sin vegetación, el viento dispersa el suelo para siempre",  descripcion: "La desertificación no se revierte fácil. La planta más simple puede ser la diferencia." },
{ id: 221, categoria: "Suelo",     color: "mint",   iconKey: "flower",      titulo: "Un jardín sin césped puede alimentar más fauna",  descripcion: "Las plantas autóctonas requieren menos agua y dan más vida que el pasto tradicional." },
{ id: 222, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Compostar en casa reduce 40% tus residuos orgánicos", descripcion: "Y le devuelve nutrientes directos al suelo. Una de las acciones caseras más completas que existen." },
{ id: 223, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "El biochar retiene nutrientes y humedad por siglos",  descripcion: "Un carbón vegetal activado que mejora suelos pobres de forma sorprendentemente duradera." },
{ id: 224, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Con una caja de lombrices puedes compostar en un apartamento", descripcion: "El vermicompostaje urbano demuestra que no necesitas un jardín grande para devolverle algo a la tierra." },
{ id: 225, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Las semillas autóctonas ya están adaptadas a tu clima",  descripcion: "Crecen mejor con menos esfuerzo que cualquier variedad importada. La naturaleza ya hizo el trabajo." },
{ id: 226, categoria: "Suelo",     color: "mint",   iconKey: "tree",       titulo: "Las micorrizas son el internet del bosque",  descripcion: "Conectan árboles entre sí, permitiéndoles intercambiar recursos como si fuera una red social subterránea." },
{ id: 227, categoria: "Suelo",     color: "mint",   iconKey: "drop",        titulo: "El asfalto impide que el agua recargue los acuíferos",  descripcion: "Un suelo permeable en tu jardín ayuda a que el agua regrese a donde debería estar." },
{ id: 228, categoria: "Suelo",     color: "mint",   iconKey: "leaf",        titulo: "El pastoreo bien gestionado puede restaurar praderas degradadas", descripcion: "La ganadería regenerativa demuestra que, hecha bien, no siempre es el problema." },
{ id: 229, categoria: "Suelo",     color: "mint",   iconKey: "seedling",    titulo: "Las rocas molidas pueden fertilizar sin contaminar",  descripcion: "Añaden minerales al suelo de forma lenta y natural, una alternativa poco conocida a los químicos." },
{ id: 230, categoria: "Suelo",     color: "mint",   iconKey: "earth",       titulo: "Tardamos 1,000 años en formar 2.5 cm de suelo fértil",  descripcion: "Y podemos perderlo en una temporada de mala gestión. El suelo merece más respeto del que le damos." },
{ id: 231, categoria: "Aire",      color: "sky",    iconKey: "wind",        titulo: "9 de cada 10 personas respiran aire contaminado",  descripcion: "El aire limpio debería ser un derecho básico, pero hoy es un privilegio para muy pocos lugares." },
{ id: 232, categoria: "Aire",      color: "sky",    iconKey: "building",    titulo: "Las fábricas pueden filtrar sus chimeneas, hoy",  descripcion: "La tecnología para emisiones industriales cero ya existe. Falta exigirla, no inventarla." },
{ id: 233, categoria: "Aire",      color: "sky",    iconKey: "tree",        titulo: "Un árbol urbano absorbe 100 g de contaminación al año", descripcion: "Los árboles en la ciudad no son solo paisaje: son filtros de aire trabajando todo el tiempo." },
{ id: 234, categoria: "Aire",      color: "sky",    iconKey: "bus",        titulo: "Las zonas de bajas emisiones ya funcionan",  descripcion: "Londres y Madrid redujeron el NO₂ hasta 40% con estas medidas. La prueba ya existe." },
{ id: 235, categoria: "Aire",      color: "sky",    iconKey: "wind",        titulo: "El aire dentro de tu casa puede ser 5 veces más contaminado que el de fuera", descripcion: "Ventilar 10 minutos al día hace una diferencia que probablemente no estás considerando." },
{ id: 236, categoria: "Aire",      color: "sky",    iconKey: "leaf",        titulo: "Algunas plantas filtran el aire de tu hogar",  descripcion: "Potus, espatifilo y helechos absorben compuestos volátiles del aire interior de forma natural." },
{ id: 237, categoria: "Aire",      color: "sky",    iconKey: "flame",       titulo: "Quemar plástico o biomasa al aire libre genera dioxinas tóxicas", descripcion: "Es uno de los hábitos más dañinos y subestimados que existen. Nunca lo hagas." },
{ id: 238, categoria: "Aire",      color: "sky",    iconKey: "shield",      titulo: "Tus productos de limpieza pueden contaminar el aire de casa", descripcion: "Los compuestos volátiles de muchos detergentes se quedan flotando más de lo que crees." },
{ id: 239, categoria: "Aire",      color: "sky",    iconKey: "wind",        titulo: "El humo del tabaco contiene más de 7,000 sustancias químicas", descripcion: "Y no solo daña a quien fuma. Contamina el aire que respiran todos los demás también." },
{ id: 240, categoria: "Aire",      color: "sky",    iconKey: "bulb",        titulo: "El gas en interiores puede emitir NO₂ peligroso",  descripcion: "Las cocinas de inducción son una alternativa más segura para la calidad del aire en casa." },
{ id: 241, categoria: "Aire",      color: "sky",    iconKey: "flame",       titulo: "Quemar rastrojos genera partículas que penetran en los pulmones", descripcion: "El PM2.5 es invisible, pero su daño a la salud respiratoria es muy real." },
{ id: 242, categoria: "Aire",      color: "sky",    iconKey: "globe",       titulo: "La contaminación no respeta fronteras",  descripcion: "El polvo del Sahara llega a Europa, el SO₂ asiático llega a América. El aire es de todos." },
{ id: 243, categoria: "Aire",      color: "sky",    iconKey: "tree",        titulo: "Una avenida arbolada puede bajar la temperatura hasta 8°C", descripcion: "Y filtra el aire al mismo tiempo. Los corredores verdes urbanos hacen un trabajo doble." },
{ id: 244, categoria: "Aire",      color: "sky",    iconKey: "wind",        titulo: "7 millones de personas mueren al año por contaminación del aire", descripcion: "Un número que pocas veces se menciona, pero que supera a muchas otras causas de muerte prevenibles." },
{ id: 245, categoria: "Aire",      color: "sky",    iconKey: "shield",      titulo: "Las pinturas de base agua emiten hasta 10 veces menos químicos volátiles", descripcion: "Un cambio simple en tu próxima reforma que mejora la calidad del aire que respiras en casa." },
{ id: 246, categoria: "Aire",      color: "sky",    iconKey: "leaf",        titulo: "Los techos verdes enfrían, retienen agua y limpian el aire",  descripcion: "Una sola solución arquitectónica que resuelve tres problemas urbanos a la vez." },
{ id: 247, categoria: "Aire",      color: "sky",    iconKey: "bike",       titulo: "Madrid redujo el NO₂ un 75% en pocos días de confinamiento",  descripcion: "Una prueba contundente de que menos coches significa, casi de inmediato, aire más limpio." },
{ id: 248, categoria: "Aire",      color: "sky",    iconKey: "globe",       titulo: "Hay apps que te avisan la calidad del aire en tiempo real",  descripcion: "IQAir o AirVisual pueden ayudarte a decidir cuándo es mejor evitar actividades al aire libre." },
{ id: 249, categoria: "Aire",      color: "sky",    iconKey: "building",    titulo: "Acero, cemento y química son los sectores más difíciles de descarbonizar", descripcion: "Pero también los que más necesitan presión e inversión para lograrlo." },
{ id: 250, categoria: "Aire",      color: "sky",    iconKey: "wind",        titulo: "Sin aire, ningún ser vivo sobrevive ni unos minutos",  descripcion: "Es el bien común más básico que existe, y aun así es de los que más descuidamos." },
{ id: 251, categoria: "Ciudad",    color: "lilac",  iconKey: "building",    titulo: "Singapur, Viena y Copenhague demuestran que sí se puede",  descripcion: "Ciudades verdes y urbanas a la vez no son una fantasía, son ejemplos reales que ya funcionan." },
{ id: 252, categoria: "Ciudad",    color: "lilac",  iconKey: "tree",       titulo: "Más parques significa menos estrés, menos calor y menos inundaciones", descripcion: "Un solo espacio verde resuelve varios problemas urbanos a la vez. Pocas inversiones rinden tanto." },
{ id: 253, categoria: "Ciudad",    color: "lilac",  iconKey: "building",    titulo: "Los edificios consumen 40% de la energía total en países desarrollados", descripcion: "Diseñar edificios de energía casi cero es una de las palancas más grandes contra el cambio climático." },
{ id: 254, categoria: "Ciudad",    color: "lilac",  iconKey: "bulb",        titulo: "El alumbrado LED inteligente ahorra hasta 70% de energía",  descripcion: "Se adapta al tráfico real de cada calle, en lugar de iluminar a máxima potencia toda la noche." },
{ id: 255, categoria: "Ciudad",    color: "lilac",  iconKey: "bike",       titulo: "Más carriles bici, menos accidentes y más salud pública",  descripcion: "Las ciudades con buena infraestructura ciclista lo demuestran con datos consistentes." },
{ id: 256, categoria: "Ciudad",    color: "lilac",  iconKey: "seedling",    titulo: "Un huerto urbano comunitario educa, alimenta y crea comunidad", descripcion: "Tres beneficios distintos en un mismo pedazo de tierra compartida." },
{ id: 257, categoria: "Ciudad",    color: "lilac",  iconKey: "building",    titulo: "Reformar un edificio viejo emite 50% menos que construir uno nuevo", descripcion: "Rehabilitar suele ser la opción más sostenible, aunque no siempre la más obvia." },
{ id: 258, categoria: "Ciudad",    color: "lilac",  iconKey: "drop",        titulo: "Recoger agua de lluvia en la ciudad recarga acuíferos",  descripcion: "Y alivia el drenaje cuando llegan tormentas fuertes. Un sistema simple con doble beneficio." },
{ id: 259, categoria: "Ciudad",    color: "lilac",  iconKey: "thermometer", titulo: "Las ciudades pueden ser 10°C más calientes que el campo",  descripcion: "Es el efecto de isla de calor urbana. Más vegetación es, literalmente, la solución que enfría." },
{ id: 260, categoria: "Ciudad",    color: "lilac",  iconKey: "recycle",     titulo: "Una red densa de puntos limpios multiplica el reciclaje ciudadano",  descripcion: "Cuanto más fácil es reciclar, más gente lo hace. El acceso cambia el comportamiento." },
{ id: 261, categoria: "Ciudad",    color: "lilac",  iconKey: "bus",        titulo: "Los autobuses eléctricos eliminan ruido y emisiones del centro urbano", descripcion: "Una transición que ya está ocurriendo en varias capitales del mundo." },
{ id: 262, categoria: "Ciudad",    color: "lilac",  iconKey: "leaf",       titulo: "Dejar crecer vegetación espontánea crea corredores de biodiversidad", descripcion: "A veces, no intervenir es la mejor estrategia ambiental que una ciudad puede tomar." },
{ id: 263, categoria: "Ciudad",    color: "lilac",  iconKey: "star",       titulo: "Un mural ecologista puede sensibilizar a miles de personas al día", descripcion: "El arte urbano tiene un alcance silencioso que pocas campañas logran igualar." },
{ id: 264, categoria: "Ciudad",    color: "lilac",  iconKey: "globe",       titulo: "Las smart cities optimizan riego, basura y transporte en tiempo real", descripcion: "Sensores que ajustan recursos según la necesidad real, no según el cálculo estimado." },
{ id: 265, categoria: "Ciudad",    color: "lilac",  iconKey: "heart",       titulo: "Intercambiar servicios reduce consumo y forja comunidad",  descripcion: "Los bancos de tiempo y la economía compartida son más sostenibles de lo que parecen a simple vista." },
{ id: 266, categoria: "Ciudad",    color: "lilac",  iconKey: "drop",        titulo: "Las piscinas biológicas usan plantas en vez de químicos",  descripcion: "Filtran el agua de forma natural, sin el cloro y los aditivos de una piscina tradicional." },
{ id: 267, categoria: "Ciudad",    color: "lilac",  iconKey: "leaf",       titulo: "Un jardín vertical aísla, absorbe agua y mejora el paisaje",  descripcion: "Tres funciones en una sola fachada. La naturaleza vertical es subestimada en arquitectura urbana." },
{ id: 268, categoria: "Ciudad",    color: "lilac",  iconKey: "wind",       titulo: "El ruido crónico genera estrés, insomnio y problemas cardiovasculares", descripcion: "Una ciudad más silenciosa también es, sorprendentemente, una ciudad más sana." },
{ id: 269, categoria: "Ciudad",    color: "lilac",  iconKey: "bulb",        titulo: "La contaminación lumínica afecta a aves, insectos y personas",  descripcion: "Un alumbrado bien dirigido protege la noche para todos, no solo ahorra energía." },
{ id: 270, categoria: "Ciudad",    color: "lilac",  iconKey: "building",    titulo: "Vecindades caminables reducen la necesidad de auto",  descripcion: "Cuando los servicios están cerca, el desplazamiento motorizado deja de ser indispensable." },
{ id: 271, categoria: "Economía",  color: "yellow", iconKey: "chart",       titulo: "Las renovables ya emplean a 12 millones de personas",  descripcion: "La economía verde no es una promesa futura, ya está generando empleo real hoy." },
{ id: 272, categoria: "Economía",  color: "yellow", iconKey: "shield",      titulo: "Elige bancos que no financien combustibles fósiles",  descripcion: "La banca ética existe, y tu cuenta puede dejar de apoyar proyectos que dañan el planeta." },
{ id: 273, categoria: "Economía",  color: "yellow", iconKey: "chart",       titulo: "Los fondos sostenibles ya superan en rentabilidad a muchos convencionales", descripcion: "Invertir responsable y ganar dinero ya no son objetivos contradictorios." },
{ id: 274, categoria: "Economía",  color: "yellow", iconKey: "star",       titulo: "Cada compra es un voto",                descripcion: "El consumidor tiene más poder del que cree sobre qué tipo de empresas prosperan." },
{ id: 275, categoria: "Economía",  color: "yellow", iconKey: "building",   titulo: "Las empresas B Corp balancean beneficio con impacto", descripcion: "Una certificación que demuestra que negocio y responsabilidad ambiental pueden ir juntos." },
{ id: 276, categoria: "Economía",  color: "yellow", iconKey: "leaf",       titulo: "Ponerle precio al carbono cambia el comportamiento de las empresas", descripcion: "Los mercados de carbono incentivan directamente reducir emisiones, no solo prometerlo." },
{ id: 277, categoria: "Economía",  color: "yellow", iconKey: "chart",       titulo: "El petróleo es más caro de lo que parece en la factura",  descripcion: "Si incluyéramos el daño ambiental real, las renovables ya serían la opción más barata." },
{ id: 278, categoria: "Economía",  color: "yellow", iconKey: "recycle",    titulo: "Europa podría ahorrar 600,000 millones al año con economía circular", descripcion: "Reducir, reusar y reciclar no es solo ecológico: también es, simplemente, buen negocio." },
{ id: 279, categoria: "Economía",  color: "yellow", iconKey: "leaf",       titulo: "Comprar directo al productor reduce intermediarios y garantiza precio justo", descripcion: "Apoyar a agricultores locales beneficia tanto a la economía cercana como al planeta." },
{ id: 280, categoria: "Economía",  color: "yellow", iconKey: "earth",      titulo: "Escandinavia combina más bienestar con más reciclaje",  descripcion: "Los países más verdes del mundo suelen ser también los más prósperos. No es coincidencia." },
{ id: 281, categoria: "Economía",  color: "yellow", iconKey: "heart",      titulo: "El comercio justo evita la sobreexplotación",  descripcion: "Pagar precios justos a productores del sur global protege tanto a las personas como al entorno." },
{ id: 282, categoria: "Economía",  color: "yellow", iconKey: "chart",      titulo: "Los bonos verdes financian trenes y energía limpia",  descripcion: "Una forma de inversión que canaliza dinero directamente hacia infraestructura sostenible." },
{ id: 283, categoria: "Economía",  color: "yellow", iconKey: "wave",       titulo: "Startups como The Ocean Cleanup demuestran que la innovación salva mares", descripcion: "La limpieza oceánica a gran escala ya no es ciencia ficción, es un negocio real." },
{ id: 284, categoria: "Economía",  color: "yellow", iconKey: "earth",      titulo: "El turismo sostenible genera riqueza sin destruir el paisaje que la genera", descripcion: "Cuidar el destino es, a largo plazo, cuidar también la economía que depende de él." },
{ id: 285, categoria: "Economía",  color: "yellow", iconKey: "chart",      titulo: "El PIB no mide todo lo que importa",   descripcion: "Métricas alternativas incluyen el capital natural y el bienestar real de las personas." },
{ id: 286, categoria: "Economía",  color: "yellow", iconKey: "globe",      titulo: "Compartir patentes de tecnología limpia acelera la transición global", descripcion: "La innovación que se queda guardada no ayuda a nadie fuera de quien la posee." },
{ id: 287, categoria: "Economía",  color: "yellow", iconKey: "seedling",   titulo: "Las empresas que restauran ecosistemas son más rentables a largo plazo", descripcion: "Regenerar, no solo extraer, está demostrando ser un modelo de negocio más resistente." },
{ id: 288, categoria: "Economía",  color: "yellow", iconKey: "shield",     titulo: "La química verde diseña sin sustancias peligrosas desde el inicio", descripcion: "Prevenir el problema en el diseño es más eficiente que limpiarlo después." },
{ id: 289, categoria: "Economía",  color: "yellow", iconKey: "earth",      titulo: "Los países más vulnerables necesitan fondos para adaptarse al clima", descripcion: "Las finanzas climáticas para el sur global son una cuestión de justicia, no solo de caridad." },
{ id: 290, categoria: "Economía",  color: "yellow", iconKey: "earth",      titulo: "La naturaleza es capital que crece, no un stock que se agota",  descripcion: "Cambiar esa forma de ver el entorno cambia por completo cómo lo tratamos." },
{ id: 291, categoria: "Salud",     color: "pink",   iconKey: "leaf",        titulo: "20 minutos en un parque bajan tu presión arterial",  descripcion: "La naturaleza tiene un efecto medible en tu cuerpo, no solo en tu estado de ánimo." },
{ id: 292, categoria: "Salud",     color: "pink",   iconKey: "heart",       titulo: "La ecoansiedad es real, y hay algo que puedes hacer al respecto", descripcion: "Conectarte con la naturaleza y actuar localmente puede reducir esa ansiedad climática." },
{ id: 293, categoria: "Salud",     color: "pink",   iconKey: "heart",       titulo: "Ejercitarte al aire libre da doble beneficio",  descripcion: "Combina actividad física con exposición natural — dos cosas buenas a la vez." },
{ id: 294, categoria: "Salud",     color: "pink",   iconKey: "leaf",        titulo: "Comer de forma sostenible también es comer más sano",  descripcion: "Las dietas con más base vegetal reducen el riesgo de enfermedades cardiovasculares." },
{ id: 295, categoria: "Salud",     color: "pink",   iconKey: "star",       titulo: "La luz artificial nocturna interrumpe tu ritmo circadiano",  descripcion: "Reducirla en la noche no solo ayuda al planeta, también mejora tu calidad de sueño." },
{ id: 296, categoria: "Salud",     color: "pink",   iconKey: "sun",        titulo: "La luz natural mejora tu ánimo, productividad y sueño",  descripcion: "Trabajar cerca de una ventana tiene un impacto medible en tu bienestar diario." },
{ id: 297, categoria: "Salud",     color: "pink",   iconKey: "tree",       titulo: "El 'baño de bosque' reduce el estrés y refuerza tu sistema inmune", descripcion: "El shinrin-yoku japonés tiene respaldo científico real, no es solo una moda." },
{ id: 298, categoria: "Salud",     color: "pink",   iconKey: "flower",     titulo: "Cuidar plantas reduce la ansiedad",     descripcion: "La jardinería terapéutica aumenta el sentido de propósito de forma sorprendentemente efectiva." },
{ id: 299, categoria: "Salud",     color: "pink",   iconKey: "drop",       titulo: "El agua potable salva más vidas que cualquier medicamento",  descripcion: "Garantizar acceso a agua limpia sigue siendo, hoy, una de las intervenciones de salud más efectivas." },
{ id: 300, categoria: "Salud",     color: "pink",   iconKey: "heart",      titulo: "Tener mascotas reduce el riesgo cardiovascular",  descripcion: "Un beneficio comprobado que conecta directamente bienestar animal y humano." },
{ id: 301, categoria: "Salud",     color: "pink",   iconKey: "leaf",       titulo: "El 25% de los fármacos modernos viene de compuestos de plantas", descripcion: "La medicina basada en plantas no es alternativa: es la base de gran parte de la medicina actual." },
{ id: 302, categoria: "Salud",     color: "pink",   iconKey: "shield",      titulo: "Ya se han encontrado micropartículas de plástico en sangre humana", descripcion: "Un dato que debería preocuparnos más de lo que lo hace. Reducir plásticos también es cuidarte a ti." },
{ id: 303, categoria: "Salud",     color: "pink",   iconKey: "sun",        titulo: "15 minutos de sol al día bastan para tu vitamina D",  descripcion: "Una dosis pequeña y gratis de algo esencial que muchos subestiman." },
{ id: 304, categoria: "Salud",     color: "pink",   iconKey: "wind",       titulo: "El aire contaminado causa 7 millones de muertes prematuras al año", descripcion: "Respirar bien empieza por exigir aire limpio, no es algo que dependa solo de cada persona." },
{ id: 305, categoria: "Salud",     color: "pink",   iconKey: "leaf",       titulo: "Las frutas y verduras coloridas tienen compuestos protectores únicos", descripcion: "Comer variado no es solo una recomendación nutricional: es ciencia con beneficios reales." },
{ id: 306, categoria: "Salud",     color: "pink",   iconKey: "leaf",       titulo: "La fitoterapia bien aplicada reduce la dependencia de fármacos sintéticos", descripcion: "Usada con rigor científico, las plantas medicinales todavía tienen mucho que ofrecer." },
{ id: 307, categoria: "Salud",     color: "pink",   iconKey: "tree",       titulo: "Los jóvenes que pasan tiempo en la naturaleza son menos propensos a la depresión", descripcion: "Un hallazgo que conecta directamente espacios verdes con salud mental." },
{ id: 308, categoria: "Salud",     color: "pink",   iconKey: "wave",       titulo: "El mar puede ser terapia",              descripcion: "La talasoterapia mejora enfermedades de piel, respiratorias y articulares de forma comprobada." },
{ id: 309, categoria: "Salud",     color: "pink",   iconKey: "seedling",    titulo: "Tu microbioma depende de una dieta diversa y rica en fibra vegetal", descripcion: "Un intestino sano empieza, literalmente, en lo que comes cada día." },
{ id: 310, categoria: "Salud",     color: "pink",   iconKey: "earth",       titulo: "La salud humana, animal y planetaria son inseparables",  descripcion: "El concepto 'One Health' reconoce algo que la naturaleza siempre supo: todo está conectado." },
{ id: 311, categoria: "Justicia",  color: "peach",  iconKey: "balance",     titulo: "El clima no afecta igual a todos",     descripcion: "Los países que menos emiten son, paradójicamente, los más golpeados por sus consecuencias." },
{ id: 312, categoria: "Justicia",  color: "peach",  iconKey: "globe",       titulo: "Para 2050 podrían desplazarse hasta 1,000 millones de personas por el clima", descripcion: "Los refugiados climáticos ya son una realidad creciente, no una hipótesis lejana." },
{ id: 313, categoria: "Justicia",  color: "peach",  iconKey: "building",    titulo: "Los vertederos más contaminantes suelen estar en barrios vulnerables", descripcion: "La contaminación no se distribuye igual entre comunidades, y eso también es injusticia ambiental." },
{ id: 314, categoria: "Justicia",  color: "peach",  iconKey: "drop",        titulo: "2,200 millones de personas aún no tienen acceso seguro al agua",  descripcion: "Aunque la ONU lo reconoció como derecho humano en 2010, la realidad va a otro ritmo." },
{ id: 315, categoria: "Justicia",  color: "peach",  iconKey: "seedling",    titulo: "Los pueblos tienen derecho a decidir qué comen y cómo lo producen", descripcion: "La soberanía alimentaria es tanto un derecho como una estrategia de sostenibilidad." },
{ id: 316, categoria: "Justicia",  color: "peach",  iconKey: "leaf",       titulo: "Algunos países ya reconocen derechos legales a la naturaleza",  descripcion: "Ecuador, Nueva Zelanda y Colombia lo hacen. Un cambio legal que redefine cómo protegemos el entorno." },
{ id: 317, categoria: "Justicia",  color: "peach",  iconKey: "shield",      titulo: "Los pueblos originarios protegen el 80% de la biodiversidad restante", descripcion: "Su conocimiento ancestral es, hoy, una de las herramientas de conservación más efectivas que existen." },
{ id: 318, categoria: "Justicia",  color: "peach",  iconKey: "shield",      titulo: "200 activistas ambientales son asesinados cada año en el mundo",  descripcion: "Defender el medio ambiente es, en muchos lugares, literalmente arriesgar la vida." },
{ id: 319, categoria: "Justicia",  color: "peach",  iconKey: "earth",       titulo: "Los países ricos generaron la mayor parte de la deuda ecológica",  descripcion: "Reparar el daño causado a la atmósfera global es una responsabilidad que no se distribuye igual." },
{ id: 320, categoria: "Justicia",  color: "peach",  iconKey: "bulb",        titulo: "600 millones de personas no tienen acceso a electricidad",  descripcion: "La transición a energía limpia debe incluir a quienes hoy ni siquiera tienen energía básica." },
{ id: 321, categoria: "Justicia",  color: "peach",  iconKey: "seedling",    titulo: "La agroecología produce más por hectárea sin insumos costosos importados", descripcion: "Una alternativa que fortalece la seguridad alimentaria sin depender de cadenas externas." },
{ id: 322, categoria: "Justicia",  color: "peach",  iconKey: "heart",      titulo: "La contaminación es la mayor causa de enfermedades evitables en el mundo", descripcion: "Un dato que pocas veces entra en las conversaciones de salud pública, pero debería." },
{ id: 323, categoria: "Justicia",  color: "peach",  iconKey: "wave",       titulo: "Tuvalu, Kiribati y Maldivas podrían desaparecer antes de 2100",  descripcion: "Naciones enteras en riesgo real por la subida del nivel del mar. No es metáfora, es geografía." },
{ id: 324, categoria: "Justicia",  color: "peach",  iconKey: "tree",       titulo: "Las comunidades locales suelen ser las mejores gestoras de sus recursos", descripcion: "La economía comunitaria de bosques demuestra resultados de conservación sólidos." },
{ id: 325, categoria: "Justicia",  color: "peach",  iconKey: "chart",       titulo: "Las empresas deberían reportar su huella de carbono de forma obligatoria", descripcion: "La transparencia en emisiones es el primer paso para exigir cambios reales." },
{ id: 326, categoria: "Justicia",  color: "peach",  iconKey: "heart",      titulo: "Las decisiones de hoy determinan el planeta que heredan las próximas generaciones", descripcion: "La justicia intergeneracional nos pide pensar más allá de nuestro propio tiempo." },
{ id: 327, categoria: "Justicia",  color: "peach",  iconKey: "seedling",    titulo: "La concentración de tierra en pocas manos favorece la deforestación",  descripcion: "La reforma agraria también tiene un componente ambiental que rara vez se menciona." },
{ id: 328, categoria: "Justicia",  color: "peach",  iconKey: "building",    titulo: "Un parque urbano no debería expulsar a quienes ya vivían ahí",  descripcion: "La gentrificación verde es una contradicción que las ciudades sostenibles deben evitar." },
{ id: 329, categoria: "Justicia",  color: "peach",  iconKey: "shield",      titulo: "El Acuerdo de Escazú protege a defensores ambientales",  descripcion: "El primer tratado de su tipo en América Latina, pensado específicamente para quienes arriesgan todo por proteger la naturaleza." },
{ id: 330, categoria: "Justicia",  color: "peach",  iconKey: "balance",     titulo: "La explotación de la naturaleza y de la mujer comparten raíces históricas", descripcion: "El ecofeminismo conecta dos luchas que, vistas de cerca, nunca estuvieron tan separadas." },
{ id: 331, categoria: "Tecnología", color: "lilac", iconKey: "sun",        titulo: "La energía solar cayó 90% de precio en una década",  descripcion: "Uno de los cambios tecnológicos más rápidos de la historia reciente, y casi pasa desapercibido." },
{ id: 332, categoria: "Tecnología", color: "lilac", iconKey: "star",       titulo: "Las baterías de estado sólido prometen ser más seguras y duraderas", descripcion: "La próxima generación de almacenamiento energético ya está en desarrollo activo." },
{ id: 333, categoria: "Tecnología", color: "lilac", iconKey: "leaf",       titulo: "Hay bioplásticos hechos de algas",      descripcion: "Completamente biodegradables y sin competir con cultivos alimentarios. Una solución elegante a un problema gigante." },
{ id: 334, categoria: "Tecnología", color: "lilac", iconKey: "globe",      titulo: "Ya existe tecnología para capturar y almacenar carbono",  descripcion: "El reto ahora es escalarla lo suficiente para compensar las emisiones más difíciles de eliminar." },
{ id: 335, categoria: "Tecnología", color: "lilac", iconKey: "wave",       titulo: "Las mareas y las olas podrían cubrir 10% de la demanda energética mundial", descripcion: "Un potencial enorme que apenas estamos empezando a aprovechar." },
{ id: 336, categoria: "Tecnología", color: "lilac", iconKey: "recycle",    titulo: "La impresión 3D con materiales sostenibles reduce residuos de producción", descripcion: "Y permite fabricar exactamente lo que se necesita, donde se necesita, sin sobrantes." },
{ id: 337, categoria: "Tecnología", color: "lilac", iconKey: "globe",      titulo: "La IA puede reducir hasta 30% el consumo energético de un edificio", descripcion: "Optimizando en tiempo real lo que antes se calculaba de forma estática." },
{ id: 338, categoria: "Tecnología", color: "lilac", iconKey: "globe",      titulo: "Los satélites detectan deforestación ilegal en tiempo real",  descripcion: "Desde el espacio se puede vigilar el bosque mejor que nunca antes en la historia." },
{ id: 339, categoria: "Tecnología", color: "lilac", iconKey: "seedling",   titulo: "Hay bacterias diseñadas para descontaminar suelos",  descripcion: "La biotecnología puede degradar hidrocarburos y metales pesados que antes parecían imposibles de limpiar." },
{ id: 340, categoria: "Tecnología", color: "lilac", iconKey: "seedling",   titulo: "La agricultura vertical usa 95% menos agua",  descripcion: "Producir en interiores con hidroponía está cambiando lo que significa cultivar alimentos." },
{ id: 341, categoria: "Tecnología", color: "lilac", iconKey: "leaf",       titulo: "La carne cultivada en laboratorio ya se vende legalmente",  descripcion: "En Singapur y EE. UU. ya es realidad: mismas proteínas, sin necesidad de ganadería." },
{ id: 342, categoria: "Tecnología", color: "lilac", iconKey: "drop",       titulo: "La desalación con energía solar produce agua dulce sin combustibles fósiles", descripcion: "Una solución cada vez más viable para zonas áridas costeras del mundo." },
{ id: 343, categoria: "Tecnología", color: "lilac", iconKey: "leaf",       titulo: "Hongos y bacterias ya producen tejidos textiles",  descripcion: "Sin necesidad de agricultura ni petróleo. La moda del futuro podría crecer literalmente." },
{ id: 344, categoria: "Tecnología", color: "lilac", iconKey: "sun",        titulo: "El hidrógeno verde podría mover la industria pesada",  descripcion: "Producido con renovables, almacena energía donde la electrificación directa todavía no llega." },
{ id: 345, categoria: "Tecnología", color: "lilac", iconKey: "tree",       titulo: "Hay drones que plantan hasta 100,000 semillas al día",  descripcion: "Llegando a terrenos inaccesibles donde la reforestación manual sería casi imposible." },
{ id: 346, categoria: "Tecnología", color: "lilac", iconKey: "globe",      titulo: "Tu celular puede calcular tu huella de carbono",  descripcion: "Hay apps que miden el impacto de tu consumo y sugieren alternativas más sostenibles al instante." },
{ id: 347, categoria: "Tecnología", color: "lilac", iconKey: "globe",      titulo: "Sensores conectados optimizan riego, luz y calefacción",  descripcion: "El internet de las cosas, bien usado, puede ser silenciosamente verde." },
{ id: 348, categoria: "Tecnología", color: "lilac", iconKey: "building",   titulo: "Hay materiales de construcción más sostenibles que el cemento",  descripcion: "Hormigón de CO₂, madera contralaminada y cáñamo están redefiniendo cómo construimos." },
{ id: 349, categoria: "Tecnología", color: "lilac", iconKey: "star",       titulo: "La fusión nuclear promete energía limpia e ilimitada",  descripcion: "Los primeros reactores experimentales ya se están probando hoy, no en un futuro lejano." },
{ id: 350, categoria: "Tecnología", color: "lilac", iconKey: "earth",      titulo: "La tecnología sola no salva el planeta",  descripcion: "Sin cambios reales de comportamiento y política, hasta la mejor innovación llega tarde." },
{ id: 351, categoria: "Acción",    color: "mint",   iconKey: "seedling",    titulo: "El mejor momento para actuar era ayer",  descripcion: "El segundo mejor momento es ahora. No hay una versión perfecta de 'empezar', solo empezar." },
{ id: 352, categoria: "Acción",    color: "mint",   iconKey: "recycle",     titulo: "Audita tu propia basura por una semana",  descripcion: "Es revelador descubrir qué produces más, y desde ahí decidir qué reducir primero." },
{ id: 353, categoria: "Acción",    color: "mint",   iconKey: "heart",       titulo: "Una conversación puede inspirar a otra persona a cambiar",  descripcion: "Hablar de sostenibilidad, sin sermonear, tiene más efecto del que imaginamos." },
{ id: 354, categoria: "Acción",    color: "mint",   iconKey: "star",       titulo: "Vota por el planeta",                  descripcion: "Las elecciones locales, regionales y nacionales deciden el rumbo ambiental más de lo que parece." },
{ id: 355, categoria: "Acción",    color: "mint",   iconKey: "heart",       titulo: "Una carta a tu representante pesa más de lo que crees",  descripcion: "Los políticos sí leen y cuentan los mensajes ciudadanos sobre temas ambientales." },
{ id: 356, categoria: "Acción",    color: "mint",   iconKey: "shield",      titulo: "Tu donación pequeña financia litigios e investigación real",  descripcion: "Apoyar organizaciones ambientales multiplica tu impacto más allá de lo que podrías hacer solo." },
{ id: 357, categoria: "Acción",    color: "mint",   iconKey: "heart",       titulo: "Una hora semanal de voluntariado transforma barrios enteros al año", descripcion: "Las limpiezas locales suman más rápido de lo que parecen al principio." },
{ id: 358, categoria: "Acción",    color: "mint",   iconKey: "book",        titulo: "El conocimiento que no se comparte no cambia nada",  descripcion: "Aprender sobre el medio ambiente solo tiene impacto real cuando se transmite a alguien más." },
{ id: 359, categoria: "Acción",    color: "mint",   iconKey: "leaf",        titulo: "Puedes adoptar literalmente un trozo de naturaleza",  descripcion: "Muchas comunidades permiten apadrinar kilómetros de playa, río o monte para su cuidado." },
{ id: 360, categoria: "Acción",    color: "mint",   iconKey: "star",       titulo: "Sé el cambio que quieres ver",          descripcion: "Gandhi lo dijo pensando en la paz; funciona exactamente igual pensando en el planeta." },
{ id: 361, categoria: "Acción",    color: "mint",   iconKey: "earth",       titulo: "Un millón de personas cambiando un hábito equivale a ciudades enteras", descripcion: "Los pequeños pasos individuales, sumados, sí generan un impacto a gran escala." },
{ id: 362, categoria: "Acción",    color: "mint",   iconKey: "earth",       titulo: "No hay planeta B",                      descripcion: "La Tierra es el único hogar que tenemos, y cuidarlo es la tarea más importante de nuestra especie." },
{ id: 363, categoria: "Acción",    color: "mint",   iconKey: "flame",       titulo: "Cada fracción de grado que evitemos salva vidas y ecosistemas",  descripcion: "La urgencia climática no es exageración: cada décima de grado realmente importa." },
{ id: 364, categoria: "Acción",    color: "mint",   iconKey: "heart",       titulo: "El cambio climático es un problema de todos",  descripcion: "Y solo se resuelve juntos. Ninguna acción individual sustituye la acción colectiva, pero todas suman." },
{ id: 365, categoria: "Acción",    color: "mint",   iconKey: "heart",       titulo: "Amas la Tierra: demuéstralo",            descripcion: "Cada día tienes una nueva oportunidad de hacer algo, aunque sea pequeño, por el planeta que te da la vida." },
];

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export default function AmbientePage() {
  const [indice, setIndice] = useState<number>(() => Math.floor(Math.random() * RAZONES.length));
  const [meImporta, setMeImporta] = useState<boolean>(false);
  const [guardado, setGuardado] = useState<boolean>(false);
  const [cargando, setCargando] = useState<"compartir" | "guardar" | null>(null);

  const razon = RAZONES[indice];
  const paleta = PALETTE[razon.color];

  const DOT_COLORS = ["#ffc8d8", "#b5ead7", "#c7e9fb", "#dbb8f5", "#ffd6b0"];

  // ── Ver otra razón ──────────────────────────
  const verOtra = useCallback(() => {
    setIndice((prev) => {
      let next: number;
      do { next = Math.floor(Math.random() * RAZONES.length); } while (next === prev);
      return next;
    });
    setMeImporta(false);
    setGuardado(false);
  }, []);

  // ── Me importa (toggle local + Firestore opcional) ──
  const toggleMeImporta = useCallback(async () => {
    const nuevo = !meImporta;
    setMeImporta(nuevo);
    // TODO Firestore:
    // const uid = auth.currentUser?.uid;
    // if (!uid) return;
    // const ref = doc(db, "usuarios", uid, "meImporta", String(razon.id));
    // if (nuevo) await setDoc(ref, { razonId: razon.id, titulo: razon.titulo, fecha: new Date() });
    // else await deleteDoc(ref);
  }, [meImporta]);

  // ── Compartir (Share nativo de React Native) ──
  const compartir = useCallback(async () => {
    setCargando("compartir");
    try {
      await Share.share({
        title: razon.titulo,
        message: `${razon.titulo}\n${razon.descripcion}\n\n#EcoHéroes`,
      });
    } catch (err) {
      console.error("Error al compartir:", err);
    } finally {
      setCargando(null);
    }
  }, [razon]);

  // ── Guardar en Firestore ──
  const guardarEnFirestore = useCallback(async () => {
    setCargando("guardar");
    try {
      // TODO Firestore:
      // const uid = auth.currentUser?.uid;
      // if (!uid) { Alert.alert("Inicia sesión para guardar"); return; }
      // await setDoc(
      //   doc(db, "usuarios", uid, "razonesGuardadas", String(razon.id)),
      //   { razonId: razon.id, titulo: razon.titulo, categoria: razon.categoria,
      //     iconKey: razon.iconKey, descripcion: razon.descripcion, guardadaEn: new Date() }
      // );
      await new Promise((r) => setTimeout(r, 600)); // simula latencia
      setGuardado(true);
    } catch (err) {
      console.error("Error al guardar:", err);
    } finally {
      setCargando(null);
    }
  }, [razon]);

  const abrirSaberMas = useCallback(() => {
    Linking.openURL(`https://www.google.com/search?q=${encodeURIComponent(razon.titulo)}`);
  }, [razon]);

  return (
    <LinearGradient colors={["#e8f8f2", "#eaf6fd", "#f3e8ff"]} style={styles.page}>
      {/* BOTÓN ATRÁS */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.push("/home")}>
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path d="M15 18l-6-6 6-6" stroke="#2a6b4e" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </TouchableOpacity>

      {/* CABECERA */}
      <LinearGradient colors={["#b5ead7", "#c7e9fb"]} style={styles.header}>
        <View style={styles.headerIconWrap}>
          {renderIcon("leaf", "#2a6b4e", 26)}
        </View>
        <View>
          <Text style={styles.headerTitle}>Razón del día</Text>
          <Text style={styles.headerSub}>365 razones para cuidar la Tierra</Text>
        </View>
      </LinearGradient>

      {/* TARJETA */}
      <View style={styles.card}>
        {/* Burbujas decorativas */}
        <View style={[styles.bubble, { top: -40, right: -40, backgroundColor: paleta.bg }]} />
        <View style={[styles.bubble, { bottom: -30, left: -30, width: 100, height: 100, backgroundColor: paleta.bg }]} />

        {/* Categoría */}
        <View style={styles.categoriaRow}>
          <View style={[styles.categoriaChip, { backgroundColor: paleta.chip }]}>
            <Text style={{ color: paleta.chipText, fontWeight: "700", fontSize: 12, letterSpacing: 0.3 }}>
              → {razon.categoria}
            </Text>
          </View>
          <Text style={styles.contador}>{razon.id} / 365</Text>
        </View>

        {/* Icono vectorizado */}
        <View style={[styles.iconoCirculo, { backgroundColor: paleta.bg }]}>
          {renderIcon(razon.iconKey, paleta.stroke, 56)}
        </View>

        {/* Texto */}
        <Text style={styles.titulo}>{razon.titulo}</Text>
        <Text style={styles.descripcion}>{razon.descripcion}</Text>

        {/* Saber más */}
        <TouchableOpacity
          style={[styles.saberMas, { borderColor: paleta.stroke }]}
          onPress={abrirSaberMas}
        >
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Circle cx={12} cy={12} r={10} stroke={paleta.stroke} strokeWidth={2.2} fill="none" />
            <Line x1={12} y1={8} x2={12} y2={12} stroke={paleta.stroke} strokeWidth={2.2} strokeLinecap="round" />
            <Line x1={12} y1={16} x2={12.01} y2={16} stroke={paleta.stroke} strokeWidth={2.2} strokeLinecap="round" />
          </Svg>
          <Text style={{ color: paleta.stroke, fontWeight: "600", fontSize: 13, marginLeft: 6 }}>
            Saber más
          </Text>
        </TouchableOpacity>

        {/* Dots */}
        <View style={styles.dots}>
          {DOT_COLORS.map((col, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: i === 2 ? paleta.fill : col }]} />
          ))}
          <Text style={styles.dotsMore}>+{365 - DOT_COLORS.length}</Text>
        </View>
      </View>

      {/* VER OTRA */}
      <TouchableOpacity onPress={verOtra}>
        <LinearGradient colors={["#6ecfaa", "#7dc7e8"]} style={styles.btnVerOtra}>
          <Svg width={17} height={17} viewBox="0 0 24 24">
            <Polyline points="17,1 21,5 17,9" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            <Path d="M3 11V9a4 4 0 0 1 4-4h14" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            <Polyline points="7,23 3,19 7,15" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            <Path d="M21 13v2a4 4 0 0 1-4 4H3" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          </Svg>
          <Text style={styles.btnVerOtraTexto}>Ver otra razón</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* ACCIONES */}
      <View style={styles.acciones}>
        {/* Me importa */}
        <TouchableOpacity
          style={[styles.btnAccion, { backgroundColor: meImporta ? "#ffa0c8" : "#ffd4e8" }]}
          onPress={toggleMeImporta}
        >
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              fill={meImporta ? (meImporta ? "#a03060" : "none") : "none"}
              stroke={meImporta ? "#a03060" : "#d4638b"}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </Svg>
          <Text style={[styles.btnAccionTexto, { color: meImporta ? "#a03060" : "#d4638b" }]}>
            Me importa
          </Text>
        </TouchableOpacity>

        {/* Compartir */}
        <TouchableOpacity
          style={[styles.btnAccion, { backgroundColor: "#c7e9fb" }]}
          onPress={compartir}
          disabled={cargando === "compartir"}
        >
          {cargando === "compartir" ? (
            <ActivityIndicator size="small" color="#5aaed4" />
          ) : (
            <>
              <Svg width={14} height={14} viewBox="0 0 24 24">
                <Circle cx={18} cy={5} r={3} stroke="#5aaed4" strokeWidth={2.2} fill="none" />
                <Circle cx={6} cy={12} r={3} stroke="#5aaed4" strokeWidth={2.2} fill="none" />
                <Circle cx={18} cy={19} r={3} stroke="#5aaed4" strokeWidth={2.2} fill="none" />
                <Line x1={8.59} y1={13.51} x2={15.42} y2={17.49} stroke="#5aaed4" strokeWidth={2.2} />
                <Line x1={15.41} y1={6.51} x2={8.59} y2={10.49} stroke="#5aaed4" strokeWidth={2.2} />
              </Svg>
              <Text style={[styles.btnAccionTexto, { color: "#5aaed4" }]}>Compartir</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Guardar */}
        <TouchableOpacity
          style={[styles.btnAccion, { backgroundColor: guardado ? "#b5ead7" : "#e8f8f2" }]}
          onPress={guardarEnFirestore}
          disabled={guardado || cargando === "guardar"}
        >
          {cargando === "guardar" ? (
            <ActivityIndicator size="small" color="#4caf87" />
          ) : guardado ? (
            <Svg width={14} height={14} viewBox="0 0 24 24">
              <Polyline points="20,6 9,17 4,12" stroke="#2a6b4e" strokeWidth={2.5} strokeLinecap="round" fill="none" />
            </Svg>
          ) : (
            <Svg width={14} height={14} viewBox="0 0 24 24">
              <Path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" stroke="#4caf87" strokeWidth={2.2} fill="none" />
              <Polyline points="17,21 17,13 7,13 7,21" stroke="#4caf87" strokeWidth={2.2} fill="none" />
              <Polyline points="7,3 7,8 15,8" stroke="#4caf87" strokeWidth={2.2} fill="none" />
            </Svg>
          )}
          <Text style={[styles.btnAccionTexto, { color: guardado ? "#2a6b4e" : "#4caf87" }]}>
            {guardado ? "¡Guardado!" : "Guardar"}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// ESTILOS (StyleSheet — React Native)
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    paddingTop: 60,
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#d7efe6",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  header: {
    width: "100%",
    maxWidth: 680,
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  headerIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontWeight: "700", color: "#2a6b4e", fontSize: 15 },
  headerSub: { color: "#4a9070", fontSize: 12, marginTop: 2 },

  card: {
    width: "100%",
    maxWidth: 680,
    backgroundColor: "#ffffff",
    borderRadius: 28,
    padding: 24,
    paddingVertical: 28,
    borderWidth: 1.5,
    borderColor: "rgba(181,234,215,0.5)",
    alignItems: "center",
    gap: 14,
    position: "relative",
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
  },

  categoriaRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoriaChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  contador: { color: "#a0b8aa", fontSize: 12, fontWeight: "600" },

  iconoCirculo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 6,
  },

  titulo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3d4a42",
    textAlign: "center",
    lineHeight: 28,
  },
  descripcion: {
    color: "#6b8070",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 420,
  },

  saberMas: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },

  dots: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginTop: 4,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotsMore: { color: "#a0b8aa", fontSize: 12 },

  btnVerOtra: {
    width: "100%",
    maxWidth: 680,
    marginTop: 14,
    padding: 15,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnVerOtraTexto: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.2,
    marginLeft: 8,
  },

  acciones: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
    width: "100%",
    maxWidth: 680,
  },
  btnAccion: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 6,
    borderRadius: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  btnAccionTexto: {
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 5,
  },
});