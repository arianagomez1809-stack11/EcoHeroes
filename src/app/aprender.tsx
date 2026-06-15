import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { getAuth } from "firebase/auth";
import { collection, getDocs, getFirestore } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle, Ellipse, Line, Path, Rect } from "react-native-svg";
import LeccionModal, { Leccion } from "../components/LeccionModal";

// ─── ICONOS SVG ───────────────────────────────────────────────────────────────

const IconoAgua = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Path d="M14 3C14 3 6 12 6 17.5C6 21.6 9.6 25 14 25C18.4 25 22 21.6 22 17.5C22 12 14 3 14 3Z" fill="#64B5F6" />
    <Path d="M14 6C14 6 8 13.5 8 17.5C8 20.5 10.7 23 14 23C17.3 23 20 20.5 20 17.5C20 13.5 14 6 14 6Z" fill="#90CAF9" />
    <Path d="M10 17C10 14.5 13 10 14 8.5" stroke="#BBDEFB" strokeWidth="1.2" strokeLinecap="round" />
    <Ellipse cx="17" cy="20" rx="2" ry="1.2" fill="#BBDEFB" opacity="0.6" />
  </Svg>
);

const IconoReciclaje = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Path d="M14 5L17.5 11H10.5L14 5Z" fill="#66BB6A" />
    <Path d="M7 19L3.5 13L10.5 13L7 19Z" fill="#4CAF50" />
    <Path d="M21 19L17.5 13L24.5 13L21 19Z" fill="#81C784" />
    <Path d="M7 19H21" stroke="#388E3C" strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M10.5 11C8.5 11 7 13 7 13" stroke="#388E3C" strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M17.5 11C19.5 11 21 13 21 13" stroke="#388E3C" strokeWidth="1.5" strokeLinecap="round" />
    <Circle cx="14" cy="14" r="2.5" fill="#A5D6A7" />
    <Circle cx="14" cy="14" r="1.2" fill="#66BB6A" />
  </Svg>
);

const IconoEnergia = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Circle cx="14" cy="14" r="8" fill="#FFD54F" />
    <Circle cx="14" cy="14" r="5" fill="#FFCA28" />
    <Circle cx="14" cy="14" r="2.5" fill="#FFF176" />
    <Line x1="14" y1="2.5" x2="14" y2="5.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="14" y1="22.5" x2="14" y2="25.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="2.5" y1="14" x2="5.5" y2="14" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="22.5" y1="14" x2="25.5" y2="14" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="5.5" y1="5.5" x2="7.5" y2="7.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="20.5" y1="20.5" x2="22.5" y2="22.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="22.5" y1="5.5" x2="20.5" y2="7.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
    <Line x1="7.5" y1="20.5" x2="5.5" y2="22.5" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const IconoContaminacion = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Rect x="10" y="15" width="8" height="8" rx="1" fill="#8D6E63" />
    <Rect x="12" y="12" width="4" height="4" rx="0.5" fill="#A1887F" />
    <Rect x="13.5" y="9" width="1" height="3.5" rx="0.5" fill="#795548" />
    <Path d="M13.5 9C13 7 11 6.5 11 5C11 5 13 5.5 14 7C15 5.5 17 5 17 5C17 6.5 15 7 14.5 9" fill="#9E9E9E" opacity="0.7" />
    <Path d="M11 9C10.5 7.5 9 7 9 5.5C9 5.5 11 6 11.5 8" fill="#9E9E9E" opacity="0.5" />
    <Path d="M17 9C17.5 7.5 19 7 19 5.5C19 5.5 17 6 16.5 8" fill="#9E9E9E" opacity="0.5" />
    <Rect x="6" y="22" width="16" height="2" rx="1" fill="#6D4C41" />
  </Svg>
);

const IconoBiodiversidad = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Path d="M14 22C14 22 6 18 6 12C6 8.7 9.7 6 14 6C18.3 6 22 8.7 22 12C22 18 14 22 14 22Z" fill="#CE93D8" />
    <Path d="M14 22C14 22 14 14 14 10" stroke="#AB47BC" strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M14 14C14 14 10 12 8 9" stroke="#AB47BC" strokeWidth="1.2" strokeLinecap="round" />
    <Path d="M14 12C14 12 18 10 20 7" stroke="#AB47BC" strokeWidth="1.2" strokeLinecap="round" />
    <Circle cx="14" cy="10" r="1.5" fill="#F3E5F5" />
    <Circle cx="9" cy="9.5" r="1.2" fill="#F3E5F5" opacity="0.8" />
    <Circle cx="19.5" cy="7.5" r="1.2" fill="#F3E5F5" opacity="0.8" />
  </Svg>
);

const IconoCarbono = ({ size = 28 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    <Path d="M5 20C7 20 8 18 10 18C12 18 13 20 15 20C17 20 18 18 20 18C22 18 23 20 25 20" stroke="#F48FB1" strokeWidth="2" strokeLinecap="round" />
    <Path d="M5 16C7 16 8 14 10 14C12 14 13 16 15 16C17 16 18 14 20 14C22 14 23 16 25 16" stroke="#F06292" strokeWidth="2" strokeLinecap="round" />
    <Path d="M8 12V8L14 5L20 8V12" stroke="#E91E63" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M11 12V9.5L14 8L17 9.5V12" fill="#F48FB1" />
    <Circle cx="14" cy="8" r="1.5" fill="#E91E63" />
  </Svg>
);

// ─── DESCRIPCIONES POR CATEGORÍA ─────────────────────────────────────────────

const DESCRIPCIONES_CATEGORIAS: Record<number, string> = {
  1: "El agua es el recurso más esencial para toda forma de vida en nuestro planeta.\nSolo el 3% del agua en la Tierra es dulce y la mayor parte está congelada en los polos.\nAprenderás el ciclo del agua, su contaminación y cómo los ecosistemas dependen de ella.\nDescubrirás hábitos simples para ahorrar litros de agua en tu hogar cada día.\nLos océanos producen el 50% del oxígeno que respiramos: cuidar el agua es cuidar el aire.\nPequeñas decisiones cotidianas pueden salvar este recurso vital para las generaciones futuras.",
  2: "Reciclar es transformar materiales usados en nuevos recursos, reduciendo el desperdicio.\nAprenderás a separar correctamente plástico, papel, vidrio y residuos orgánicos en casa.\nEl plástico tarda 500 años en degradarse: reducir su uso es más poderoso que reciclarlo.\nEl compostaje convierte tus restos de comida en abono natural para plantas y jardines.\nEl upcycling y la economía circular te muestran cómo crear valor a partir de lo descartado.\nCon creatividad puedes convertirte en un agente de cambio real desde tu propio hogar.",
  3: "La energía mueve el mundo, pero no toda se produce con el mismo impacto ambiental.\nConoce las fuentes renovables: solar, eólica, hidráulica y geotérmica, y cómo nos benefician.\nEntenderás por qué los combustibles fósiles son la principal causa del cambio climático actual.\nCambiar a bombillas LED puede reducir el consumo energético de tu casa hasta un 80%.\nLas ciudades del futuro ya se diseñan con techos solares, bicicletas y baterías comunitarias.\nTú puedes ser parte de la transición energética tomando decisiones más limpias cada día.",
  4: "La contaminación afecta el aire, el agua, el suelo y hasta el silencio que nos rodea.\nDescubrirás los tipos de contaminación: smog, pesticidas, plásticos y contaminación sonora.\nRespirar aire contaminado aumenta hasta 3 veces el riesgo de enfermedades respiratorias.\nLos pesticidas amenazan a las abejas, responsables del 75% de nuestra producción de alimentos.\nCada persona tiene el poder de reducir su impacto con decisiones cotidianas y conscientes.\nJuntos podemos mejorar la calidad del aire, el suelo y el agua para el futuro del planeta.",
  5: "La biodiversidad es la red de vida que sostiene todos los ecosistemas de la Tierra.\nExisten entre 8 y 10 millones de especies, pero solo conocemos el 20% de ellas.\nMás de 40,000 especies están en peligro: aprende qué las amenaza y cómo ayudar.\nLos bosques tropicales cubren el 7% del planeta pero albergan el 50% de las especies.\nPlantar árboles nativos y crear jardines para abejas tiene un impacto local enorme.\nConservar la naturaleza empieza en tu barrio y se extiende a todo el planeta vivo.",
  6: "La huella de carbono mide el impacto real de nuestras actividades sobre el clima global.\nDesde lo que comemos hasta cómo nos movemos, todo genera emisiones de CO₂ acumulables.\nEl promedio global es 4 toneladas por persona, pero debería bajar a menos de 2 toneladas.\nConocerás cómo compensar tus emisiones: árboles, manglares y energías limpias son clave.\nEntender el cambio climático te ayuda a tomar decisiones más informadas en tu vida diaria.\nReducir tu huella es uno de los gestos más poderosos para el futuro de nuestro planeta.",
};

const ICONOS_CATEGORIAS: Record<number, JSX.Element> = {
  1: <IconoAgua size={32} />,
  2: <IconoReciclaje size={32} />,
  3: <IconoEnergia size={32} />,
  4: <IconoContaminacion size={32} />,
  5: <IconoBiodiversidad size={32} />,
  6: <IconoCarbono size={32} />,
};

// ─── DATOS: UNA SOLA LECCIÓN POR CATEGORÍA ───────────────────────────────────

const CATEGORIAS_BASE = [
  {
    id: 1,
    titulo: "Agua",
    color: "#5BA4CF",
    colorClaro: "#E8F4FD",
    colorTexto: "#1A5C8A",
    lecciones: [
      {
        id: "agua-completa",
        titulo: "Todo sobre el Agua",
        duracion: "8 min",
        concepto:
          "El agua es el recurso más valioso del planeta. Sin ella, ninguna forma de vida sería posible.\n\nSolo el 3% del agua en la Tierra es dulce, y la mayor parte está congelada en glaciares y polos. El agua disponible para beber y usar es menos del 1% de toda el agua existente.\n\nEl ciclo del agua es el viaje continuo que recorre este recurso: el sol calienta el agua y la evapora, el vapor sube y forma nubes, luego cae como lluvia o nieve, y fluye hacia ríos, lagos y océanos para empezar de nuevo.\n\nCada persona necesita al menos 50 litros de agua al día para vivir de forma saludable. Sin embargo, millones de personas en el mundo no tienen acceso a agua limpia.\n\nSi el agua se agotara, las consecuencias serían devastadoras: no habría cultivos, los animales morirían, las ciudades colapsarían y la vida humana sería imposible en pocas semanas.\n\nAhorrar agua es más fácil de lo que parece: cerrar el grifo al cepillarte los dientes ahorra 12 litros por vez, ducharse 5 minutos en lugar de 10 ahorra 50 litros, y regar las plantas de madrugada reduce la evaporación.",
        videoYouTubeId: "al-do-HGuIk",
        quiz: {
          pregunta: "¿Qué porcentaje del agua de la Tierra está disponible para beber y usar?",
          opciones: ["El 3%", "El 30%", "Menos del 1%", "El 10%"],
          correcta: 2,
          retroalimentacion: "Aunque el 3% del agua es dulce, la mayor parte está congelada. Solo menos del 1% está disponible para el uso humano. Por eso cada gota cuenta.",
        },
        datoCurioso: "Un grifo goteando desperdicia hasta 30 litros de agua al día. En un año, eso equivale a más de 10,000 litros: suficiente para que una persona beba durante 5 años.",
      },
    ],
  },
  {
    id: 2,
    titulo: "Reciclaje",
    color: "#6BBF8E",
    colorClaro: "#E8F8EF",
    colorTexto: "#1A6B3C",
    lecciones: [
      {
        id: "reciclaje-completo",
        titulo: "Todo sobre el Reciclaje",
        duracion: "8 min",
        concepto:
          "Reciclar significa convertir materiales usados en nuevos productos, reduciendo la cantidad de basura y el uso de recursos naturales.\n\nLos residuos se separan por colores: el contenedor amarillo es para plásticos y metales, el azul para papel y cartón, el verde para vidrio, y el rojo para residuos peligrosos como pilas y medicamentos.\n\nUna bolsa de plástico tarda hasta 500 años en degradarse. Cada año, 8 millones de toneladas de plástico llegan a los océanos, afectando a más de 700 especies marinas.\n\nEl compostaje es otra forma poderosa de reciclar: convierte cáscaras de fruta, restos de verduras y hojas secas en abono natural para plantas. Puede reducir hasta un 30% los residuos de un hogar.\n\nEl upcycling va un paso más allá: transforma objetos viejos en algo nuevo y valioso sin necesidad de procesos industriales. Convertir una botella en maceta o una camiseta vieja en bolsa es upcycling.\n\nLa economía circular plantea un modelo donde nada se desperdicia: primero diseñar productos duraderos, luego repararlos, luego compartirlos, y solo al final reciclarlos.",
        videoYouTubeId: "thf3HKyxPa8",
        quiz: {
          pregunta: "¿En qué contenedor van las latas y botellas de plástico?",
          opciones: ["Azul", "Verde", "Amarillo", "Rojo"],
          correcta: 2,
          retroalimentacion: "Las latas y botellas de plástico van en el contenedor amarillo. El azul es para papel y cartón, el verde para vidrio, y el rojo para residuos peligrosos.",
        },
        datoCurioso: "Reciclar una sola lata de aluminio ahorra suficiente energía para mantener encendida una bombilla LED durante 20 horas. ¡Una lata marca la diferencia!",
      },
    ],
  },
  {
    id: 3,
    titulo: "Energía",
    color: "#E8A838",
    colorClaro: "#FEF6E4",
    colorTexto: "#8A5A00",
    lecciones: [
      {
        id: "energia-completa",
        titulo: "Todo sobre la Energía",
        duracion: "8 min",
        concepto:
          "La energía mueve el mundo: enciende nuestras casas, mueve los autos y hace funcionar las fábricas. Pero no toda la energía se produce de la misma manera ni con el mismo impacto.\n\nLos combustibles fósiles (petróleo, gas y carbón) se formaron hace millones de años a partir de restos de seres vivos. Al quemarlos liberan CO₂, el principal gas que calienta el planeta. Además, son limitados: en algunos siglos se agotarán.\n\nLas energías renovables provienen de fuentes que se reponen solas: la solar aprovecha la luz del sol, la eólica usa el viento, la hidráulica aprovecha el agua, y la geotérmica usa el calor interior de la Tierra.\n\nEn una sola hora, el sol envía a la Tierra más energía de la que toda la humanidad usa en un año entero. Sin embargo, aún dependemos en gran parte de los fósiles.\n\nEn casa podemos hacer mucho: usar bombillas LED (que consumen 80% menos energía), desenchufar los aparatos en standby, regular la temperatura del hogar y aprovechar la luz natural.\n\nLas ciudades del futuro ya se están construyendo con techos solares, transporte eléctrico, áreas verdes y baterías comunitarias. Copenhague planea ser carbono neutro antes del 2025.",
        videoYouTubeId: "1kUE0BZtTRc",
        quiz: {
          pregunta: "¿Cuánta energía menos consumen las bombillas LED respecto a las tradicionales?",
          opciones: ["20% menos", "50% menos", "80% menos", "95% menos"],
          correcta: 2,
          retroalimentacion: "Las bombillas LED consumen un 80% menos de energía que las incandescentes y duran hasta 25 veces más. Cambiar una bombilla es un pequeño gesto con gran impacto.",
        },
        datoCurioso: "Un televisor en modo standby puede consumir hasta el 10% de su energía anual total sin que nadie lo esté usando. Apagarlo del todo del enchufe sí importa.",
      },
    ],
  },
  {
    id: 4,
    titulo: "Contaminación",
    color: "#A0856A",
    colorClaro: "#F5EDE5",
    colorTexto: "#5C3A1E",
    lecciones: [
      {
        id: "contaminacion-completa",
        titulo: "Todo sobre la Contaminación",
        duracion: "8 min",
        concepto:
          "La contaminación ocurre cuando sustancias dañinas entran en el aire, el agua, el suelo o el entorno de forma que perjudican a los seres vivos.\n\nExisten varios tipos: la contaminación del aire viene de gases de vehículos y fábricas, la del agua de químicos y plásticos, la del suelo de pesticidas y basura. También existe la contaminación sonora (ruido excesivo) y la lumínica (luz artificial que desorienta a animales nocturnos).\n\nEl smog es la mezcla de humo y niebla que cubre muchas ciudades. Respirar aire contaminado puede causar asma, problemas cardíacos y hasta cáncer de pulmón. Las ciudades con más smog tienen hasta 3 veces más enfermedades respiratorias.\n\nLos pesticidas usados en agricultura matan plagas pero también dañan a las abejas, responsables de la polinización del 75% de nuestros cultivos. Sin abejas, perderíamos manzanas, fresas, almendras y cientos de alimentos.\n\nCada uno de nosotros puede reducir la contaminación: caminar o ir en bici en distancias cortas, llevar bolsa propia al mercado, comprar productos locales y evitar quemar basura.\n\nSi la contaminación no se controla, las consecuencias son graves: ecosistemas destruidos, enfermedades masivas, extinción de especies y un planeta cada vez menos habitable.",
        videoYouTubeId: "e6rouB-C-2Q",
        quiz: {
          pregunta: "¿Qué consecuencia tiene la pérdida de abejas por los pesticidas?",
          opciones: [
            "Más flores en el campo",
            "Se pierde el 75% de la polinización de cultivos",
            "Los ríos se limpian solos",
            "Bajan los precios de los alimentos",
          ],
          correcta: 1,
          retroalimentacion: "Las abejas polinizan el 75% de nuestros cultivos de alimentos. Sin ellas, perderíamos frutas, verduras y semillas. Los pesticidas son una amenaza directa a nuestra cadena alimentaria.",
        },
        datoCurioso: "En Delhi, India, hay días en que el aire está tan contaminado que respirar equivale a fumar 10 cigarrillos. El aire limpio es un lujo que millones de personas no tienen.",
      },
    ],
  },
  {
    id: 5,
    titulo: "Biodiversidad",
    color: "#B07ACC",
    colorClaro: "#F5EEF9",
    colorTexto: "#5C2D7A",
    lecciones: [
      {
        id: "biodiversidad-completa",
        titulo: "Todo sobre la Biodiversidad",
        duracion: "8 min",
        concepto:
          "La biodiversidad es la variedad de vida en la Tierra: incluye todas las especies de plantas, animales, hongos y bacterias, la diversidad genética dentro de cada especie, y la diversidad de ecosistemas como selvas, océanos y desiertos.\n\nSe estima que existen entre 8 y 10 millones de especies en el planeta, pero los científicos solo han identificado el 20% de ellas. La mayor parte de la vida en la Tierra aún es desconocida.\n\nLos bosques tropicales son el ecosistema más biodiverso: aunque cubren solo el 7% de la superficie terrestre, albergan el 50% de todas las especies conocidas. Un solo árbol del Amazonas puede tener más especies de hormigas que toda Gran Bretaña.\n\nActualmente, más de 40,000 especies están en peligro de extinción. Las principales causas son la destrucción del hábitat, la caza ilegal, la contaminación y el cambio climático.\n\nPerder una especie rompe cadenas enteras: si desaparece una planta, desaparecen los insectos que la polinizan, luego los pájaros que comen esos insectos, y así sucesivamente.\n\nPodemos ayudar plantando árboles nativos, creando jardines para polinizadores, no comprando productos de especies protegidas y apoyando reservas naturales cercanas.",
        videoYouTubeId: "GK_vRtHJZu4",
        quiz: {
          pregunta: "¿Qué porcentaje de las especies terrestres viven en bosques tropicales?",
          opciones: ["10%", "25%", "50%", "90%"],
          correcta: 2,
          retroalimentacion: "A pesar de cubrir solo el 7% del planeta, los bosques tropicales albergan el 50% de todas las especies terrestres conocidas. Son el corazón de la biodiversidad mundial.",
        },
        datoCurioso: "Las ranas son consideradas el indicador más sensible de la salud de un ecosistema. Si las ranas de una zona desaparecen, es señal de que algo está muy mal en ese ambiente.",
      },
    ],
  },
  {
    id: 6,
    titulo: "Huella de Carbono",
    color: "#E07A9E",
    colorClaro: "#FCEEF4",
    colorTexto: "#7A1E42",
    lecciones: [
      {
        id: "carbono-completo",
        titulo: "Todo sobre la Huella de Carbono",
        duracion: "8 min",
        concepto:
          "La huella de carbono es la cantidad de CO₂ y otros gases de efecto invernadero que generamos con nuestras actividades diarias: lo que comemos, cómo nos transportamos, qué compramos y cómo usamos la energía.\n\nEl efecto invernadero es natural y necesario: sin él, la Tierra sería demasiado fría para la vida. El problema es que las emisiones humanas lo están intensificando demasiado, atrapando más calor del necesario.\n\nDesde 1850, la temperatura global ha subido 1.1°C. Aunque parece poco, este cambio ya está causando eventos climáticos extremos: inundaciones, sequías, huracanes más intensos y derretimiento de glaciares.\n\nEl promedio global de huella de carbono es de 4 toneladas de CO₂ por persona al año. Para frenar el cambio climático, debería bajar a menos de 2 toneladas.\n\nLo que comemos tiene un gran impacto: 1 kg de carne de res genera 27 kg de CO₂, mientras que 1 kg de vegetales genera solo 0.2 kg. Reducir el consumo de carne roja es una de las acciones más efectivas a nivel individual.\n\nPodemos compensar nuestra huella plantando árboles (cada árbol absorbe 22 kg de CO₂ al año), apoyando energías limpias y restaurando manglares, que almacenan hasta 10 veces más carbono que los bosques.",
        videoYouTubeId: "G4H1N_yXBiA",
        quiz: {
          pregunta: "¿Cuánto CO₂ genera producir 1 kg de carne de res comparado con 1 kg de vegetales?",
          opciones: [
            "Es igual para ambos",
            "La carne genera 5 veces más",
            "La carne genera 27 kg vs 0.2 kg de vegetales",
            "Los vegetales generan más CO₂",
          ],
          correcta: 2,
          retroalimentacion: "1 kg de carne de res genera 27 kg de CO₂, mientras que 1 kg de vegetales genera apenas 0.2 kg. Comer menos carne roja es una de las acciones climáticas más poderosas que puedes tomar.",
        },
        datoCurioso: "Si toda la humanidad fuera vegetariana un día a la semana, reduciríamos las emisiones globales en el equivalente a sacar 273 millones de autos de circulación durante un año.",
      },
    ],
  },
];

// ─── TIPOS ────────────────────────────────────────────────────────────────────

type CategoriaConProgreso = typeof CATEGORIAS_BASE[0] & {
  progreso: number;
  leccionesCompletadas: number;
  totalLecciones: number;
  lecciones: (typeof CATEGORIAS_BASE[0]["lecciones"][0] & { completada: boolean })[];
};

// ─── COMPONENTE ───────────────────────────────────────────────────────────────

export default function AprenderScreen() {
  const [leccionActiva, setLeccionActiva] = useState<{
    lecciones: Leccion[];
    indice: number;
  } | null>(null);
  const [categorias, setCategorias] = useState<CategoriaConProgreso[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarProgreso = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      let completadasIds: Set<string> = new Set();

      if (user) {
        const db = getFirestore();

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Timeout")), 5000)
        );

        const fetchPromise = getDocs(
          collection(db, "usuarios", user.uid, "leccionesCompletadas")
        );

        const snap = await Promise.race([fetchPromise, timeoutPromise]);
        snap.forEach((doc) => completadasIds.add(doc.id));
      }

      const conProgreso: CategoriaConProgreso[] = CATEGORIAS_BASE.map((cat) => {
        const leccionesConEstado = cat.lecciones.map((lec) => ({
          ...lec,
          completada: completadasIds.has(lec.id),
        }));
        const completadas = leccionesConEstado.filter((l) => l.completada).length;
        const total = leccionesConEstado.length;
        const progreso = total > 0 ? Math.round((completadas / total) * 100) : 0;
        return {
          ...cat,
          lecciones: leccionesConEstado,
          leccionesCompletadas: completadas,
          totalLecciones: total,
          progreso,
        };
      });

      setCategorias(conProgreso);
    } catch (error) {
      console.error("Error cargando progreso:", error);
      setCategorias(
        CATEGORIAS_BASE.map((cat) => ({
          ...cat,
          lecciones: cat.lecciones.map((l) => ({ ...l, completada: false })),
          leccionesCompletadas: 0,
          totalLecciones: cat.lecciones.length,
          progreso: 0,
        }))
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProgreso();
  }, []);

  const handleCerrarModal = () => {
    setLeccionActiva(null);
    cargarProgreso();
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient
        colors={["#B8E8D8", "#C5DCF5", "#F2C4DE", "#D9C8F0"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/home");
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color="#4A7C6F" />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>Aprender</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* INTRODUCCIÓN */}
      <LinearGradient
        colors={["#EAF6F1", "#EDF4FC", "#FAF0F6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.introBox}
      >
        <Text style={styles.introTexto}>
          Explora temas ambientales, ve videos, responde quizzes y descubre datos curiosos del planeta
        </Text>
      </LinearGradient>

      {/* LISTA */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {cargando ? (
          <View style={styles.cargandoBox}>
            <Text style={styles.cargandoTexto}>Cargando progreso...</Text>
          </View>
        ) : (
          categorias.map((cat) => {
            const leccion = cat.lecciones[0];
            const completada = leccion?.completada ?? false;

            return (
              <View key={cat.id} style={styles.categoriaCard}>
                {/* CABECERA */}
                <View style={[styles.categoriaHeader, { borderLeftColor: cat.color }]}>
                  <View style={[styles.iconoContainer, { backgroundColor: cat.colorClaro }]}>
                    {ICONOS_CATEGORIAS[cat.id]}
                  </View>

                  <View style={styles.categoriaHeaderLeft}>
                    <Text style={styles.categoriaTitulo}>{cat.titulo}</Text>
                    <Text style={styles.categoriaSubtitulo}>
                      {completada ? "Completada" : "Sin completar"} · {leccion?.duracion ?? ""}
                    </Text>
                  </View>

                  {completada ? (
                    <View style={[styles.badgeCompletado, { backgroundColor: cat.colorClaro }]}>
                      <Ionicons name="checkmark-circle" size={16} color={cat.color} />
                      <Text style={[styles.badgeCompletadoTexto, { color: cat.color }]}>
                        Hecho
                      </Text>
                    </View>
                  ) : (
                    <View style={[styles.badgePendiente, { backgroundColor: cat.colorClaro }]}>
                      <Text style={[styles.badgePendienteTexto, { color: cat.color }]}>
                        Pendiente
                      </Text>
                    </View>
                  )}
                </View>

                {/* BARRA DE PROGRESO */}
                <View style={styles.barraFondo}>
                  <View
                    style={[
                      styles.barraRelleno,
                      { width: completada ? "100%" : "0%", backgroundColor: cat.color },
                    ]}
                  />
                </View>

                {/* DESCRIPCIÓN */}
                <View style={[styles.descripcionBox, { backgroundColor: cat.colorClaro }]}>
                  <View style={[styles.descripcionBorde, { backgroundColor: cat.color }]} />
                  <Text style={[styles.descripcionTexto, { color: cat.colorTexto }]}>
                    {DESCRIPCIONES_CATEGORIAS[cat.id] ?? ""}
                  </Text>
                </View>

                {/* BOTÓN INICIAR / REPASAR */}
                <TouchableOpacity
                  style={[
                    styles.iniciarBtn,
                    { backgroundColor: completada ? cat.colorClaro : cat.color },
                  ]}
                  onPress={() =>
                    setLeccionActiva({
                      lecciones: cat.lecciones as Leccion[],
                      indice: 0,
                    })
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={completada ? "refresh" : "play"}
                    size={16}
                    color={completada ? cat.color : "#fff"}
                  />
                  <Text
                    style={[
                      styles.iniciarBtnTexto,
                      { color: completada ? cat.color : "#fff" },
                    ]}
                  >
                    {completada ? "Repasar lección" : "Iniciar lección"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
        <View style={{ height: 50 }} />
      </ScrollView>

      {/* MODAL */}
      <LeccionModal
        lecciones={leccionActiva?.lecciones ?? []}
        indiceInicial={leccionActiva?.indice ?? 0}
        visible={!!leccionActiva}
        onClose={handleCerrarModal}
      />
    </View>
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F8FA" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 54,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitulo: {
    fontSize: 19,
    fontWeight: "700",
    color: "#2E6B5E",
    letterSpacing: 0.3,
  },

  introBox: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    borderRadius: 14,
    padding: 14,
  },
  introTexto: {
    fontSize: 13,
    color: "#4A7C6F",
    textAlign: "center",
    lineHeight: 19,
    fontWeight: "500",
  },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 14 },

  cargandoBox: { padding: 50, alignItems: "center" },
  cargandoTexto: { fontSize: 15, color: "#6BBF8E" },

  categoriaCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#B0C8E8",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },

  categoriaHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderLeftWidth: 5,
    gap: 12,
  },
  iconoContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoriaHeaderLeft: { flex: 1 },
  categoriaTitulo: { fontSize: 15.5, fontWeight: "700", color: "#2D2D2D" },
  categoriaSubtitulo: { fontSize: 11.5, color: "#9E9E9E", marginTop: 2 },

  badgeCompletado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeCompletadoTexto: { fontSize: 12, fontWeight: "700" },
  badgePendiente: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgePendienteTexto: { fontSize: 12, fontWeight: "600", opacity: 0.7 },

  barraFondo: {
    height: 4,
    backgroundColor: "#F0F0F0",
    marginHorizontal: 16,
    borderRadius: 2,
  },
  barraRelleno: { height: 4, borderRadius: 2 },

  descripcionBox: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginTop: 12,
    marginBottom: 12,
    borderRadius: 12,
    overflow: "hidden",
    padding: 12,
    gap: 10,
  },
  descripcionBorde: {
    width: 3,
    borderRadius: 3,
    alignSelf: "stretch",
    opacity: 0.6,
  },
  descripcionTexto: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 21,
    fontWeight: "400",
  },

  iniciarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 13,
    paddingVertical: 13,
  },
  iniciarBtnTexto: {
    fontSize: 14.5,
    fontWeight: "700",
  },
});