import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useVideoPlayer, VideoView } from "expo-video";
import { getAuth } from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSonido } from "../context/SonidoContext";

// ─── TIPOS ────────────────────────────────────────────────────────────────────

export type PreguntaQuiz = {
  pregunta: string;
  opciones: string[];
  correcta: number;
  retroalimentacion: string;
};

export type Leccion = {
  id: string;
  titulo: string;
  duracion: string;
  concepto: string;
  videoLocal: ReturnType<typeof require>;
  quiz: PreguntaQuiz[];
  datoCurioso: string;
};

type Props = {
  lecciones: Leccion[];
  indiceInicial: number;
  visible: boolean;
  onClose: () => void;
};

// ─── PASOS ────────────────────────────────────────────────────────────────────

type Paso = "concepto" | "video" | "quiz" | "dato" | "fin";
const PASOS: Paso[] = ["concepto", "video", "quiz", "dato", "fin"];

const PASO_IONICONS: Record<Paso, keyof typeof Ionicons.glyphMap> = {
  concepto: "book-outline",
  video:    "play-circle-outline",
  quiz:     "help-circle-outline",
  dato:     "sparkles-outline",
  fin:      "trophy-outline",
};

const PASO_LABELS: Record<Paso, string> = {
  concepto: "Aprender",
  video: "Video",
  quiz: "Quiz",
  dato: "¿Sabías que...?",
  fin: "¡Completado!",
};

// ─── QUITAR EMOJIS ────────────────────────────────────────────────────────────

const quitarEmojis = (texto: string): string =>
  texto
    .replace(/[\u{1F000}-\u{1FFFF}]/gu, "")
    .replace(/[\u2600-\u27BF]/gu, "")
    .replace(/[\uFE00-\uFE0F]/gu, "")
    .trim();

// ─── BANCO DE PREGUNTAS POR CATEGORÍA ───────────────────────────────────────

const BANCO_PREGUNTAS: Record<string, PreguntaQuiz[]> = {
  Agua: [
    { pregunta: "¿Qué porcentaje del agua de la Tierra está disponible para beber?", opciones: ["El 30%", "El 10%", "Menos del 1%", "El 50%"], correcta: 2, retroalimentacion: "Solo menos del 1% del agua del planeta es dulce y accesible. ¡Por eso cada gota cuenta!" },
    { pregunta: "¿Cuál de estos procesos forma parte del ciclo del agua?", opciones: ["Fotosíntesis", "Evaporación", "Combustión", "Fermentación"], correcta: 1, retroalimentacion: "La evaporación convierte el agua en vapor que sube a la atmósfera y luego regresa como lluvia." },
    { pregunta: "¿Qué debemos hacer al lavarnos los dientes para ahorrar agua?", opciones: ["Dejar el grifo abierto", "Usar una manguera", "Cerrar el grifo mientras nos cepillamos", "Llenar el lavabo"], correcta: 2, retroalimentacion: "Cerrar el grifo al cepillarte ahorra hasta 12 litros por minuto. ¡Un pequeño gesto, gran impacto!" },
    { pregunta: "¿Qué es la contaminación del agua?", opciones: ["Cuando el agua está muy fría", "Cuando tiene sustancias dañinas que la hacen peligrosa", "Cuando tiene minerales naturales", "Cuando es salada"], correcta: 1, retroalimentacion: "La contaminación ocurre cuando químicos o basura llegan al agua, haciéndola peligrosa para todos." },
    { pregunta: "¿De dónde viene el agua que tomamos en casa?", opciones: ["Del mar directamente", "De ríos, lagos y acuíferos", "Solo de la lluvia", "De fábricas de agua"], correcta: 1, retroalimentacion: "El agua de casa proviene de ríos, lagos y acuíferos, y se purifica antes de llegar a nosotros." },
    { pregunta: "¿Qué animal marino se ve más afectado por el plástico en el agua?", opciones: ["El pez payaso", "La tortuga marina", "El cangrejo ermitaño", "El caballito de mar"], correcta: 1, retroalimentacion: "Las tortugas confunden bolsas plásticas con medusas. ¡Reduzcamos el plástico para salvarlas!" },
    { pregunta: "¿Cuánta agua cubre la superficie de la Tierra?", opciones: ["El 30%", "El 50%", "El 71%", "El 90%"], correcta: 2, retroalimentacion: "¡El 71% de la Tierra es agua! Por eso se ve azul desde el espacio. Pero la mayoría es salada." },
    { pregunta: "¿Qué pasa con el agua cuando la calentamos mucho?", opciones: ["Se convierte en hielo", "Se vuelve más pesada", "Se evapora y sube al aire", "Cambia de color"], correcta: 2, retroalimentacion: "Al calentar el agua sus moléculas escapan al aire como vapor. ¡Así funciona la evaporación!" },
    { pregunta: "¿Qué acción en casa ayuda a no desperdiciar agua?", opciones: ["Ducharse 30 minutos", "Regar plantas al mediodía", "Reparar llaves que gotean", "Lavar el auto con manguera diario"], correcta: 2, retroalimentacion: "Una llave que gotea desperdicia hasta 30 litros al día. ¡Repararla es un acto heroico!" },
    { pregunta: "¿Por qué es importante proteger los ríos y lagos?", opciones: ["Solo para que vivan los peces", "Son fuente de agua, hogar de animales y regulan el clima", "Solo para deportes acuáticos", "Solo producen electricidad"], correcta: 1, retroalimentacion: "Los ríos y lagos dan agua a millones de personas, albergan miles de especies y regulan el clima." },
  ],
  Reciclaje: [
    { pregunta: "¿Qué significa reciclar?", opciones: ["Tirar la basura al río", "Transformar residuos en nuevos materiales útiles", "Quemar la basura", "Enterrar los desechos"], correcta: 1, retroalimentacion: "Reciclar transforma residuos en materiales nuevos, reduciendo la contaminación y ahorrando recursos." },
    { pregunta: "¿De qué color es el contenedor para papel y cartón?", opciones: ["Verde", "Amarillo", "Azul", "Rojo"], correcta: 2, retroalimentacion: "¡El contenedor azul es para papel y cartón! Separar bien los residuos hace que el reciclaje sea efectivo." },
    { pregunta: "¿Cuántos árboles se salvan al reciclar una tonelada de papel?", opciones: ["2 árboles", "7 árboles", "17 árboles", "50 árboles"], correcta: 2, retroalimentacion: "Reciclar una tonelada de papel salva aproximadamente 17 árboles. ¡El papel tiene mucho poder!" },
    { pregunta: "¿Qué material tarda más en descomponerse en la naturaleza?", opciones: ["Una hoja de árbol", "Una cáscara de naranja", "Una botella de plástico", "Un periódico"], correcta: 2, retroalimentacion: "Una botella de plástico puede tardar hasta 500 años en descomponerse. ¡Por eso debemos reducir su uso!" },
    { pregunta: "¿Qué podemos hacer con los residuos orgánicos como cáscaras y restos de comida?", opciones: ["Tirarlos a la basura normal", "Quemarlos", "Hacer compost para abonar plantas", "Echarlos al desagüe"], correcta: 2, retroalimentacion: "El compost convierte restos orgánicos en abono natural. ¡Es reciclar con la ayuda de la naturaleza!" },
    { pregunta: "¿Cuál de estas acciones forma parte de las 3R del medio ambiente?", opciones: ["Reciclar, Reutilizar, Reducir", "Recoger, Romper, Regalar", "Reparar, Rellenar, Revender", "Residuo, Reciclaje, Ropa"], correcta: 0, retroalimentacion: "Las 3R son Reducir, Reutilizar y Reciclar. Aplicarlas en orden es la mejor estrategia ambiental." },
    { pregunta: "¿Qué objeto de uso diario podemos reutilizar fácilmente?", opciones: ["Una bolsa de plástico desechable", "Una botella de vidrio", "Un vaso de plástico de un solo uso", "Una servilleta de papel"], correcta: 1, retroalimentacion: "Las botellas de vidrio se pueden lavar y reutilizar muchas veces. ¡El vidrio es un material genial!" },
    { pregunta: "¿Cuántas veces se puede reciclar el aluminio?", opciones: ["Solo una vez", "Hasta 5 veces", "Hasta 10 veces", "Infinitas veces sin perder calidad"], correcta: 3, retroalimentacion: "El aluminio se puede reciclar infinitamente sin perder calidad y usando solo el 5% de la energía original." },
    { pregunta: "¿Qué pasa si mezclamos residuos reciclables con basura orgánica?", opciones: ["Se recicla mejor todo junto", "Los materiales se contaminan y no se pueden reciclar", "No importa, igual se separa después", "Acelera el proceso de reciclaje"], correcta: 1, retroalimentacion: "Al mezclar residuos, los materiales reciclables se contaminan y ya no pueden recuperarse. ¡Separa bien!" },
    { pregunta: "¿Qué significa la flecha triangular que aparece en los envases plásticos?", opciones: ["Que el producto es caro", "Que es frágil", "Que el material es reciclable", "Que contiene líquido"], correcta: 2, retroalimentacion: "El triángulo de flechas indica que el material puede reciclarse. Los números dentro indican el tipo de plástico." },
  ],
  Energía: [
    { pregunta: "¿Cuál de estas es una fuente de energía renovable?", opciones: ["Carbón", "Petróleo", "Energía solar", "Gas natural"], correcta: 2, retroalimentacion: "La energía solar es renovable porque el sol nunca se agota. ¡Es limpia y disponible todos los días!" },
    { pregunta: "¿Qué dispositivo convierte la luz solar en electricidad?", opciones: ["Turbina de viento", "Panel solar fotovoltaico", "Presa hidroeléctrica", "Generador de gas"], correcta: 1, retroalimentacion: "Los paneles solares fotovoltaicos capturan la luz del sol y la convierten directamente en electricidad." },
    { pregunta: "¿Qué acción simple en casa ahorra más energía eléctrica?", opciones: ["Dejar las luces encendidas siempre", "Apagar los aparatos que no usamos", "Usar aparatos viejos", "Cargar el celular toda la noche"], correcta: 1, retroalimentacion: "Apagar luces y desenchufar aparatos en desuso puede reducir hasta un 10% tu consumo eléctrico." },
    { pregunta: "¿Qué es la energía eólica?", opciones: ["Energía del agua", "Energía del sol", "Energía del viento", "Energía del fuego"], correcta: 2, retroalimentacion: "La energía eólica se produce usando el viento para mover turbinas que generan electricidad limpia." },
    { pregunta: "¿Por qué los combustibles fósiles dañan el medio ambiente?", opciones: ["Porque son muy caros", "Porque al quemarse liberan gases que calientan el planeta", "Porque son difíciles de transportar", "Porque producen mucha luz"], correcta: 1, retroalimentacion: "Al quemar carbón, petróleo o gas se libera CO₂ que atrapa el calor en la atmósfera y calienta el planeta." },
    { pregunta: "¿Qué tipo de bombilla consume menos energía?", opciones: ["Bombilla incandescente", "Bombilla halógena", "Bombilla LED", "Todas consumen igual"], correcta: 2, retroalimentacion: "Las bombillas LED consumen hasta un 80% menos energía que las incandescentes y duran mucho más." },
    { pregunta: "¿Cómo se genera la energía hidroeléctrica?", opciones: ["Con paneles en el techo", "Con la fuerza del agua al caer", "Quemando madera", "Con el calor del sol"], correcta: 1, retroalimentacion: "Las centrales hidroeléctricas usan la fuerza del agua que cae para mover turbinas y generar electricidad." },
    { pregunta: "¿Qué es el ahorro energético?", opciones: ["Usar más energía de la necesaria", "Guardar dinero en el banco", "Usar la energía de forma eficiente sin desperdiciarla", "Apagar todo en casa"], correcta: 2, retroalimentacion: "El ahorro energético significa usar solo la energía necesaria, reduciendo costos y contaminación." },
    { pregunta: "¿Cuál de estas acciones NO ahorra energía?", opciones: ["Desconectar el cargador al terminar", "Usar transporte público", "Dejar el televisor en standby toda la noche", "Aprovechar la luz natural del día"], correcta: 2, retroalimentacion: "El modo standby consume energía constantemente. ¡Apagar completamente los aparatos marca la diferencia!" },
    { pregunta: "¿Qué ventaja tiene la energía solar sobre el petróleo?", opciones: ["Es más barata siempre", "No produce gases contaminantes al usarse", "Solo funciona en países calientes", "Produce más energía por hora"], correcta: 1, retroalimentacion: "La energía solar no emite gases contaminantes al generar electricidad, a diferencia de los combustibles fósiles." },
  ],
  Contaminación: [
    { pregunta: "¿Qué es la contaminación ambiental?", opciones: ["El ruido de los pájaros", "La presencia de sustancias dañinas en el ambiente", "Las nubes en el cielo", "El viento fuerte"], correcta: 1, retroalimentacion: "La contaminación ocurre cuando sustancias dañinas entran al aire, agua o suelo, afectando a todos los seres vivos." },
    { pregunta: "¿Cuál es la principal causa de la contaminación del aire en las ciudades?", opciones: ["Los árboles", "Los animales domésticos", "Los vehículos y fábricas", "La lluvia"], correcta: 2, retroalimentacion: "Los vehículos y fábricas emiten gases tóxicos que contaminan el aire que respiramos cada día." },
    { pregunta: "¿Qué efectos tiene la contaminación del aire en la salud?", opciones: ["Mejora la vista", "Causa problemas respiratorios y enfermedades", "No tiene efectos en humanos", "Ayuda al sistema inmune"], correcta: 1, retroalimentacion: "El aire contaminado causa asma, alergias y problemas cardíacos. ¡Proteger el aire es proteger nuestra salud!" },
    { pregunta: "¿Qué es la lluvia ácida?", opciones: ["Lluvia que sabe dulce", "Lluvia contaminada con gases industriales que daña plantas y suelos", "Lluvia que cae en el desierto", "Lluvia de agua pura"], correcta: 1, retroalimentacion: "La lluvia ácida se forma cuando gases como el SO₂ se mezclan con el vapor de agua, dañando ecosistemas enteros." },
    { pregunta: "¿Cuál de estas acciones contamina el suelo?", opciones: ["Plantar árboles", "Compostar residuos orgánicos", "Tirar pilas y baterías al suelo", "Regar con agua limpia"], correcta: 2, retroalimentacion: "Las pilas contienen metales pesados tóxicos que contaminan el suelo y el agua subterránea por años." },
    { pregunta: "¿Qué es el smog?", opciones: ["Un tipo de nube natural", "Mezcla de humo y niebla contaminada por gases", "El vapor del mar", "Polvo del desierto"], correcta: 1, retroalimentacion: "El smog es una mezcla tóxica de humo industrial y gases de vehículos que forma una nube peligrosa sobre las ciudades." },
    { pregunta: "¿Qué podemos hacer para reducir la contaminación al movernos por la ciudad?", opciones: ["Usar el auto solo", "Usar bicicleta, caminar o transporte público", "Comprar más autos", "Viajar siempre en avión"], correcta: 1, retroalimentacion: "Usar bicicleta, caminar o el transporte público reduce enormemente las emisiones contaminantes." },
    { pregunta: "¿Qué tipo de contaminación produce el ruido excesivo?", opciones: ["Contaminación del agua", "Contaminación lumínica", "Contaminación acústica", "Contaminación del suelo"], correcta: 2, retroalimentacion: "La contaminación acústica afecta la salud mental y física de personas y animales. ¡El silencio también es salud!" },
    { pregunta: "¿Qué ocurre cuando los plásticos llegan al océano?", opciones: ["Se disuelven rápido en el agua", "Se convierten en microplásticos que afectan la vida marina", "Alimentan a los peces", "Desaparecen solos"], correcta: 1, retroalimentacion: "Los plásticos se fragmentan en microplásticos que entran en la cadena alimentaria marina y llegan hasta nosotros." },
    { pregunta: "¿Cuál es la capa de la atmósfera que nos protege de la radiación solar?", opciones: ["La troposfera", "La ionosfera", "La capa de ozono", "La estratosfera baja"], correcta: 2, retroalimentacion: "La capa de ozono filtra la radiación UV del sol. Algunos contaminantes la dañan, poniendo en riesgo la vida en la Tierra." },
  ],
  Biodiversidad: [
    { pregunta: "¿Qué significa biodiversidad?", opciones: ["Solo la variedad de plantas", "La variedad de todos los seres vivos en la Tierra", "Solo los animales salvajes", "Las diferentes razas humanas"], correcta: 1, retroalimentacion: "Biodiversidad incluye todos los seres vivos: plantas, animales, hongos y microorganismos, y sus ecosistemas." },
    { pregunta: "¿Cuántas especies animales se estima que existen en la Tierra?", opciones: ["Unas 1.000", "Unas 10.000", "Más de 8 millones", "Exactamente 500.000"], correcta: 2, retroalimentacion: "Se estima que existen más de 8 millones de especies, ¡y muchas aún no han sido descubiertas por la ciencia!" },
    { pregunta: "¿Qué es una especie en peligro de extinción?", opciones: ["Una especie muy común", "Una especie cuya población ha disminuido tanto que podría desaparecer", "Una especie nueva descubierta", "Una especie muy peligrosa"], correcta: 1, retroalimentacion: "Una especie en peligro puede desaparecer para siempre si no la protegemos. ¡La extinción es irreversible!" },
    { pregunta: "¿Por qué son importantes las abejas para el ecosistema?", opciones: ["Solo para producir miel", "Son esenciales para la polinización de plantas y cultivos", "Son peligrosas y no aportan nada bueno", "Solo decoran los jardines"], correcta: 1, retroalimentacion: "Las abejas polinizan el 70% de los cultivos que comemos. Sin ellas, muchas plantas no podrían reproducirse." },
    { pregunta: "¿Cuál es la principal causa de pérdida de biodiversidad?", opciones: ["El cambio de estaciones", "La destrucción del hábitat por actividades humanas", "Las tormentas naturales", "La migración de animales"], correcta: 1, retroalimentacion: "La deforestación, la contaminación y la expansión urbana destruyen hábitats, amenazando a miles de especies." },
    { pregunta: "¿Qué es un ecosistema?", opciones: ["Solo el conjunto de animales de un lugar", "Solo las plantas de una región", "La comunidad de seres vivos y su ambiente físico interactuando", "Los ríos y lagos de una zona"], correcta: 2, retroalimentacion: "Un ecosistema es la red de relaciones entre todos los seres vivos y su entorno. ¡Todo está conectado!" },
    { pregunta: "¿Qué función cumplen los bosques para la biodiversidad?", opciones: ["Solo producen madera", "Solo dan sombra", "Son hogar de millones de especies y regulan el clima", "Solo sirven para el turismo"], correcta: 2, retroalimentacion: "Los bosques albergan el 80% de la biodiversidad terrestre y son esenciales para el ciclo del agua y el clima." },
    { pregunta: "¿Qué es una especie invasora?", opciones: ["Una especie nativa en peligro", "Una especie introducida en un nuevo lugar que desplaza a las nativas", "Un animal muy agresivo", "Una especie que vive en el mar"], correcta: 1, retroalimentacion: "Las especies invasoras compiten con las nativas por recursos y pueden destruir ecosistemas enteros." },
    { pregunta: "¿Cómo podemos ayudar a proteger la biodiversidad desde casa?", opciones: ["Comprando animales exóticos", "Plantando flores nativas y evitando pesticidas", "Cortando todos los árboles del jardín", "Usando muchos productos químicos"], correcta: 1, retroalimentacion: "Plantar especies nativas atrae polinizadores y animales locales, creando pequeños refugios de biodiversidad." },
    { pregunta: "¿Por qué es importante la biodiversidad para los seres humanos?", opciones: ["Solo por razones estéticas", "Nos provee de alimentos, medicinas, aire limpio y agua", "No es importante para nosotros", "Solo tiene valor científico"], correcta: 1, retroalimentacion: "La biodiversidad nos da alimentos, medicamentos, regula el clima y purifica el agua. ¡Nuestra vida depende de ella!" },
  ],
  "Huella de Carbono": [
    { pregunta: "¿Qué es la huella de carbono?", opciones: ["La marca que deja el carbón en las manos", "La cantidad de gases de efecto invernadero que genera una persona o actividad", "El rastro de un auto en la nieve", "El color negro del humo"], correcta: 1, retroalimentacion: "La huella de carbono mide cuánto CO₂ y otros gases producimos con nuestras actividades diarias." },
    { pregunta: "¿Cuál de estas actividades produce más huella de carbono?", opciones: ["Montar bicicleta", "Caminar", "Viajar en avión", "Usar transporte público"], correcta: 2, retroalimentacion: "Los aviones emiten grandes cantidades de CO₂ por pasajero. Son el medio de transporte con mayor huella de carbono." },
    { pregunta: "¿Qué es el efecto invernadero?", opciones: ["El frío que produce un invernadero de plantas", "El calentamiento de la Tierra por gases que atrapan el calor solar", "La sombra que dan los árboles", "El reflejo del sol en el mar"], correcta: 1, retroalimentacion: "El efecto invernadero ocurre cuando gases como el CO₂ atrapan el calor del sol, calentando el planeta." },
    { pregunta: "¿Qué alimento tiene menor huella de carbono?", opciones: ["Carne de res", "Frutas y verduras locales", "Productos importados de otros continentes", "Mariscos de criadero"], correcta: 1, retroalimentacion: "Las frutas y verduras locales requieren menos transporte y producción, generando mucho menos CO₂." },
    { pregunta: "¿Qué acción reduce más la huella de carbono al transportarse?", opciones: ["Comprar un auto más grande", "Usar el auto solo cada día", "Compartir el auto o usar transporte público", "Tomar un taxi individual"], correcta: 2, retroalimentacion: "Compartir vehículo o usar transporte público reparte las emisiones entre más personas, reduciendo la huella individual." },
    { pregunta: "¿Cuál de estos gases contribuye más al calentamiento global?", opciones: ["Oxígeno", "Nitrógeno", "Dióxido de carbono CO₂", "Vapor de agua puro"], correcta: 2, retroalimentacion: "El CO₂ es el principal gas de efecto invernadero producido por humanos, principalmente al quemar combustibles fósiles." },
    { pregunta: "¿Qué significa ser carbono neutral?", opciones: ["No usar electricidad", "Compensar todas las emisiones de CO₂ que produces", "Vivir sin tecnología", "Solo usar carbón como combustible"], correcta: 1, retroalimentacion: "Ser carbono neutral significa equilibrar las emisiones que produces plantando árboles o usando energías limpias." },
    { pregunta: "¿Cómo ayuda plantar árboles a reducir la huella de carbono?", opciones: ["No ayuda en nada", "Los árboles absorben CO₂ del aire durante su crecimiento", "Solo dan sombra", "Producen más CO₂ que absorben"], correcta: 1, retroalimentacion: "Los árboles absorben CO₂ y liberan oxígeno. Un árbol adulto puede absorber hasta 22 kg de CO₂ al año." },
    { pregunta: "¿Qué tipo de energía tiene la menor huella de carbono?", opciones: ["Energía del carbón", "Energía del petróleo", "Energía solar y eólica", "Energía del gas natural"], correcta: 2, retroalimentacion: "La energía solar y eólica casi no emite CO₂ durante su funcionamiento. ¡Son las más limpias del planeta!" },
    { pregunta: "¿Cuál de estos hábitos cotidianos reduce la huella de carbono?", opciones: ["Comprar ropa nueva cada semana", "Comer carne en todas las comidas", "Reducir, reutilizar y reciclar", "Dejar los aparatos en standby siempre"], correcta: 2, retroalimentacion: "Reducir, reutilizar y reciclar disminuye la energía y recursos usados, reduciendo directamente nuestra huella de carbono." },
  ],
};

const detectarCategoria = (titulo: string): string => {
  const t = titulo.toLowerCase();
  if (t.includes("agua") || t.includes("water") || t.includes("ciclo del agua") || t.includes("río") || t.includes("lago")) return "Agua";
  if (t.includes("recicl") || t.includes("residuo") || t.includes("basura") || t.includes("3r")) return "Reciclaje";
  if (t.includes("energ") || t.includes("solar") || t.includes("eólica") || t.includes("electricidad") || t.includes("combustible")) return "Energía";
  if (t.includes("contaminac") || t.includes("smog") || t.includes("polución") || t.includes("tóxico")) return "Contaminación";
  if (t.includes("biodiversidad") || t.includes("especie") || t.includes("ecosistema") || t.includes("fauna") || t.includes("flora") || t.includes("abeja")) return "Biodiversidad";
  if (t.includes("carbono") || t.includes("huella") || t.includes("efecto invernadero") || t.includes("clima") || t.includes("co2")) return "Huella de Carbono";
  return "Agua";
};

// ─── VIDEOS LOCALES POR CATEGORÍA ────────────────────────────────────────────

const VIDEOS_LOCALES: Record<string, ReturnType<typeof require>> = {
  Agua:                require("../../assets/videos/agua.mp4"),
  Reciclaje:           require("../../assets/videos/reciclaje.mp4"),
  Energía:             require("../../assets/videos/energia.mp4"),
  Biodiversidad:       require("../../assets/videos/biodiversidad.mp4"),
  Contaminación:       require("../../assets/videos/contaminacion.mp4"),
  "Huella de Carbono": require("../../assets/videos/huella_de_carbono.mp4"),
};

// ─── ÍCONOS SVG VECTORIALES ────────────────────────────────────────────

const ICONOS_CATEGORIA: Record<string, Array<{ name: keyof typeof Ionicons.glyphMap; color: string }>> = {
  Agua: [
    { name: "water-outline",      color: "#5BA8D8" },
    { name: "rainy-outline",      color: "#A8C5F0" },
    { name: "fish-outline",       color: "#6BBFA0" },
    { name: "leaf-outline",       color: "#87D4B0" },
    { name: "cloudy-outline",     color: "#C9A0DC" },
  ],
  Reciclaje: [
    { name: "refresh-circle-outline", color: "#6BBFA0" },
    { name: "trash-outline",          color: "#C9A0DC" },
    { name: "leaf-outline",           color: "#87D4B0" },
    { name: "earth-outline",          color: "#A8C5F0" },
    { name: "flower-outline",         color: "#F4A7B9" },
  ],
  Energía: [
    { name: "flash-outline",            color: "#F9C84A" },
    { name: "sunny-outline",            color: "#F4A7B9" },
    { name: "bulb-outline",             color: "#C9A0DC" },
    { name: "battery-charging-outline", color: "#6BBFA0" },
    { name: "sparkles-outline",         color: "#A8C5F0" },
  ],
  Contaminación: [
    { name: "warning-outline",          color: "#F4A7B9" },
    { name: "earth-outline",            color: "#6BBFA0" },
    { name: "leaf-outline",             color: "#87D4B0" },
    { name: "shield-checkmark-outline", color: "#A8C5F0" },
    { name: "flower-outline",           color: "#C9A0DC" },
  ],
  Biodiversidad: [
    { name: "paw-outline",    color: "#C9A0DC" },
    { name: "flower-outline", color: "#F4A7B9" },
    { name: "leaf-outline",   color: "#6BBFA0" },
    { name: "earth-outline",  color: "#A8C5F0" },
    { name: "bug-outline",    color: "#87D4B0" },
  ],
  "Huella de Carbono": [
    { name: "footsteps-outline", color: "#C9A0DC" },
    { name: "car-outline",       color: "#F4A7B9" },
    { name: "leaf-outline",      color: "#6BBFA0" },
    { name: "planet-outline",    color: "#A8C5F0" },
    { name: "sunny-outline",     color: "#F9C84A" },
  ],
};

function IconoDato({ titulo }: { titulo: string }) {
  const categoria = detectarCategoria(titulo);
  const iconos = ICONOS_CATEGORIA[categoria] ?? ICONOS_CATEGORIA["Biodiversidad"];
  return (
    <View style={styles.datoIconRow}>
      {iconos.map((ic, i) => (
        <Ionicons key={i} name={ic.name} size={i === 2 ? 28 : 22} color={ic.color} />
      ))}
    </View>
  );
}

function detectarIconoRetro(texto: string): keyof typeof Ionicons.glyphMap {
  const t = texto.toLowerCase();
  if (t.includes("agua") || t.includes("gota") || t.includes("lluvia") || t.includes("río") || t.includes("mar") || t.includes("océano") || t.includes("litro")) return "water-outline";
  if (t.includes("sol") || t.includes("solar") || t.includes("luz") || t.includes("panel")) return "sunny-outline";
  if (t.includes("viento") || t.includes("eólica") || t.includes("turbina")) return "cloudy-outline";
  if (t.includes("árbol") || t.includes("bosque") || t.includes("planta") || t.includes("hoja") || t.includes("flor") || t.includes("jardín")) return "leaf-outline";
  if (t.includes("animal") || t.includes("especie") || t.includes("tortuga") || t.includes("abeja") || t.includes("pez") || t.includes("fauna") || t.includes("pájaro") || t.includes("insect")) return "paw-outline";
  if (t.includes("plástico") || t.includes("basura") || t.includes("residuo") || t.includes("recicl") || t.includes("aluminio") || t.includes("botella") || t.includes("envase")) return "refresh-circle-outline";
  if (t.includes("energía") || t.includes("electricidad") || t.includes("bombilla") || t.includes("led") || t.includes("batería") || t.includes("enchufe")) return "flash-outline";
  if (t.includes("co₂") || t.includes("gas") || t.includes("carbono") || t.includes("emisión") || t.includes("combustible") || t.includes("huella")) return "footsteps-outline";
  if (t.includes("aire") || t.includes("smog") || t.includes("contamina") || t.includes("tóxico") || t.includes("químico")) return "warning-outline";
  if (t.includes("avión") || t.includes("auto") || t.includes("vehículo") || t.includes("transporte") || t.includes("bicicleta")) return "car-outline";
  if (t.includes("tierra") || t.includes("planeta") || t.includes("ecosistema") || t.includes("mundo") || t.includes("ozono")) return "earth-outline";
  if (t.includes("calor") || t.includes("temperatura") || t.includes("clima") || t.includes("invernadero")) return "thermometer-outline";
  if (t.includes("suelo") || t.includes("pila") || t.includes("metal") || t.includes("batería")) return "layers-outline";
  if (t.includes("comida") || t.includes("alimento") || t.includes("vegetal") || t.includes("fruta") || t.includes("carne") || t.includes("vegetarian")) return "nutrition-outline";
  if (t.includes("ruido") || t.includes("acústic") || t.includes("sonido")) return "volume-mute-outline";
  return "sparkles-outline";
}

function IconoRetroCorrecta({ texto }: { texto: string }) {
  const icono = detectarIconoRetro(texto);
  return (
    <View style={{ flexDirection: "row", gap: 4, alignItems: "center", flexShrink: 0 }}>
      <Ionicons name="checkmark-circle" size={20} color="#1B6B4A" />
      <Ionicons name={icono} size={16} color="#5BAD8F" />
    </View>
  );
}

function IconoRetroIncorrecta({ texto }: { texto: string }) {
  const icono = detectarIconoRetro(texto);
  return (
    <View style={{ flexDirection: "row", gap: 4, alignItems: "center", flexShrink: 0 }}>
      <Ionicons name="close-circle" size={20} color="#A0203C" />
      <Ionicons name={icono} size={16} color="#E07090" />
    </View>
  );
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────

export default function LeccionModal({ lecciones, indiceInicial, visible, onClose }: Props) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isLandscape = screenWidth > screenHeight;

  const [indiceLeccion, setIndiceLeccion] = useState(indiceInicial);
  const [paso, setPaso] = useState<Paso>("concepto");

  const [indicePregunta, setIndicePregunta] = useState(0);
  const [respuestasGuardadas, setRespuestasGuardadas] = useState<(number | null)[]>([]);
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(null);
  const [respondido, setRespondido] = useState(false);

  const [guardando, setGuardando] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const leccion = lecciones[indiceLeccion];


  const quizArray = useMemo<PreguntaQuiz[]>(() => {
    if (!leccion) return [];
    const quizBase: PreguntaQuiz[] = Array.isArray(leccion.quiz)
      ? leccion.quiz
      : leccion.quiz && typeof leccion.quiz === "object"
      ? [leccion.quiz as unknown as PreguntaQuiz]
      : [];
    const categoria = detectarCategoria(leccion.titulo);
    const bancoCat = BANCO_PREGUNTAS[categoria] ?? BANCO_PREGUNTAS["Agua"];
    return quizBase.length >= 10
      ? quizBase
      : [...quizBase, ...bancoCat.slice(quizBase.length, 10)];
  }, [leccion]);

  useEffect(() => {
    if (visible) {
      setIndiceLeccion(indiceInicial);
      setPaso("concepto");
      resetQuiz();
    }
  }, [visible, indiceInicial]);

  const resetQuiz = () => {
    setIndicePregunta(0);
    setRespuestasGuardadas([]);
    setOpcionSeleccionada(null);
    setRespondido(false);
  };

  const animarCambio = (callback: () => void) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      callback();
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };

  const animarOpcion = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  const irSiguientePaso = () => {
    const indiceActual = PASOS.indexOf(paso);
    const siguientePaso = PASOS[indiceActual + 1];
    if (siguientePaso) {
      animarCambio(() => {
        setPaso(siguientePaso);
        if (siguientePaso === "concepto" || siguientePaso === "video") {
          resetQuiz();
        }
      });
    }
  };

  const irSiguientePregunta = () => {
    const nuevasRespuestas = [...respuestasGuardadas, opcionSeleccionada];
    setRespuestasGuardadas(nuevasRespuestas);

    const siguienteIndice = indicePregunta + 1;

    if (siguienteIndice < quizArray.length) {
      animarCambio(() => {
        setIndicePregunta(siguienteIndice);
        setOpcionSeleccionada(null);
        setRespondido(false);
      });
    } else {
      animarCambio(() => {
        setPaso("dato");
        setOpcionSeleccionada(null);
        setRespondido(false);
      });
    }
  };

  const marcarCompletada = async () => {
    if (guardando || !leccion) return;
    setGuardando(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (user) {
        const db = getFirestore();
        await setDoc(
          doc(db, "usuarios", user.uid, "leccionesCompletadas", leccion.id),
          { completadaEn: new Date().toISOString() }
        );
      }
    } catch (e) {
      console.error("Error guardando lección:", e);
    } finally {
      setGuardando(false);
      onClose();
    }
  };

  if (!leccion) return null;

  const preguntaActual: PreguntaQuiz | undefined = quizArray[indicePregunta];
  const esCorrecta = opcionSeleccionada === preguntaActual?.correcta;
  const totalPreguntas = quizArray.length;
  const aciertos = respuestasGuardadas.filter((r, i) => r === quizArray[i]?.correcta).length;
  const indicePasoNum = PASOS.indexOf(paso);
  const progresoPasos = (indicePasoNum / (PASOS.length - 1)) * 100;

  // ─── RENDER POR PASO ──────────────────────────────────────────────────────

  const renderContenido = () => {
    switch (paso) {
      case "concepto":
        return (
          <View style={styles.pasoContainer}>
            <PasoHeader paso="concepto" />
            <Text style={styles.pasoTitulo}>{leccion.titulo}</Text>
            <ScrollView style={styles.conceptoScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.conceptoTexto}>{leccion.concepto}</Text>
            </ScrollView>
            <BtnPrimario label="Ver video" icon="play-circle" onPress={irSiguientePaso} />
          </View>
        );

      case "video": {
        const categoria = detectarCategoria(leccion.titulo);
        const fuenteVideo = VIDEOS_LOCALES[categoria] ?? VIDEOS_LOCALES["Agua"];
        return (
          <View style={styles.pasoContainer}>
            <PasoHeader paso="video" />
            <Text style={styles.pasoTitulo}>{leccion.titulo}</Text>
            <View style={styles.videoWrapper}>
              <VideoReproductor key={leccion.id} fuente={fuenteVideo} />
            </View>
            <BtnPrimario label="Empezar quiz" icon="help-circle" onPress={irSiguientePaso} />
          </View>
        );
      }

      case "quiz":
        if (!preguntaActual) return null;
        return (
          <View style={styles.pasoContainer}>
            <View style={styles.quizHeader}>
              <PasoHeader paso="quiz" />
              <View style={styles.quizContador}>
                {quizArray.map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.quizDot,
                      i < indicePregunta && styles.quizDotDone,
                      i === indicePregunta && styles.quizDotActual,
                    ]}
                  />
                ))}
              </View>
            </View>

            <Text style={styles.quizPregunta}>{preguntaActual.pregunta}</Text>

            <Animated.View style={[styles.opcionesContainer, { transform: [{ scale: scaleAnim }] }]}>
              {preguntaActual.opciones.map((opcion, i) => {
                let estiloBtn = styles.opcionBtn;
                let estiloTexto = styles.opcionTexto;
                let icono: keyof typeof Ionicons.glyphMap | null = null;

                if (respondido) {
                  if (i === preguntaActual.correcta) {
                    estiloBtn = { ...styles.opcionBtn, ...styles.opcionCorrecta };
                    estiloTexto = { ...styles.opcionTexto, color: "#fff" };
                    icono = "checkmark-circle";
                  } else if (i === opcionSeleccionada) {
                    estiloBtn = { ...styles.opcionBtn, ...styles.opcionIncorrecta };
                    estiloTexto = { ...styles.opcionTexto, color: "#fff" };
                    icono = "close-circle";
                  }
                } else if (i === opcionSeleccionada) {
                  estiloBtn = { ...styles.opcionBtn, ...styles.opcionSeleccionada };
                  estiloTexto = { ...styles.opcionTexto, color: "#fff" };
                }

                return (
                  <TouchableOpacity
                    key={i}
                    style={estiloBtn}
                    onPress={() => {
                      if (!respondido) {
                        setOpcionSeleccionada(i);
                        animarOpcion();
                      }
                    }}
                    activeOpacity={respondido ? 1 : 0.75}
                  >
                    <View style={styles.opcionFila}>
                      <View style={styles.opcionLetraBox}>
                        <Text style={[
                          styles.opcionLetra,
                          respondido && i === preguntaActual.correcta && { color: "#fff" },
                          respondido && i === opcionSeleccionada && i !== preguntaActual.correcta && { color: "#fff" },
                          !respondido && i === opcionSeleccionada && { color: "#fff" },
                        ]}>
                          {["A", "B", "C", "D", "E"][i]}
                        </Text>
                      </View>
                      <Text style={[estiloTexto, { flex: 1 }]}>{opcion}</Text>
                      {icono && <Ionicons name={icono} size={20} color="#fff" />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </Animated.View>

            {respondido && (
              <View style={[styles.retroBox, esCorrecta ? styles.retroCorrecta : styles.retroIncorrecta]}>
                {esCorrecta
                  ? <IconoRetroCorrecta texto={preguntaActual.retroalimentacion} />
                  : <IconoRetroIncorrecta texto={preguntaActual.retroalimentacion} />}
                <Text style={[styles.retroTexto, { color: esCorrecta ? "#1B6B4A" : "#A0203C" }]}>
                  {quitarEmojis(preguntaActual.retroalimentacion)}
                </Text>
              </View>
            )}

            {!respondido && opcionSeleccionada !== null && (
              <BtnPrimario label="Comprobar" icon="checkmark-done" onPress={() => setRespondido(true)} />
            )}
            {respondido && (
              <BtnPrimario
                label={indicePregunta + 1 < totalPreguntas ? "Siguiente pregunta" : "Ver resultado"}
                icon="arrow-forward"
                onPress={irSiguientePregunta}
              />
            )}
          </View>
        );

      case "dato":
        return (
          <View style={styles.pasoContainer}>
            <PasoHeader paso="dato" />
            <LinearGradient
              colors={["#C8F0E2", "#B8D8F5", "#F5C8E0", "#DDD0F5"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.datoBox}
            >
              <IconoDato titulo={leccion.titulo} />
              <Text style={styles.datoTexto}>
                {quitarEmojis(leccion.datoCurioso)}
              </Text>
              <View style={styles.datoIconRowBottom}>
                <Ionicons name="star" size={16} color="#C9A0DC" />
                <Ionicons name="ellipse" size={8} color="#F4A7B9" />
                <Ionicons name="diamond-outline" size={16} color="#A8C5F0" />
                <Ionicons name="ellipse" size={8} color="#87D4B0" />
                <Ionicons name="star" size={16} color="#F4A7B9" />
              </View>
            </LinearGradient>
            <BtnPrimario label="Finalizar lección" icon="checkmark-circle" onPress={irSiguientePaso} />
          </View>
        );

      case "fin": {
        const porcentaje = totalPreguntas > 0 ? Math.round((aciertos / totalPreguntas) * 100) : 0;
        const numEstrellas = porcentaje >= 80 ? 3 : porcentaje >= 50 ? 2 : 1;
        return (
          <View style={styles.pasoContainer}>
            <LinearGradient
              colors={["#C8F0E2", "#B8D8F5", "#F5C8E0", "#DDD0F5"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.finGradient}
            >
              <View style={styles.finIconRow}>
                <Ionicons name="sparkles" size={28} color="#C9A0DC" />
                <Ionicons name="trophy" size={52} color="#6BBFA0" />
                <Ionicons name="sparkles" size={28} color="#F4A7B9" />
              </View>
              <Text style={styles.finTitulo}>¡Lección completada!</Text>
              <Text style={styles.finSubtitulo}>{leccion.titulo}</Text>
              <View style={styles.finPuntaje}>
                <Text style={styles.finPuntajeNum}>{aciertos}/{totalPreguntas}</Text>
                <Text style={styles.finPuntajeLabel}>respuestas correctas</Text>
                <View style={styles.finEstrellas}>
                  {[1, 2, 3].map((n) => (
                    <Ionicons
                      key={n}
                      name={n <= numEstrellas ? "star" : "star-outline"}
                      size={24}
                      color={n <= numEstrellas ? "#F9A825" : "#C9A0DC"}
                    />
                  ))}
                </View>
              </View>
              <View style={styles.finDecoRow}>
                <Ionicons name="heart" size={14} color="#F4A7B9" />
                <Ionicons name="flower-outline" size={14} color="#87D4B0" />
                <Ionicons name="heart" size={14} color="#C9A0DC" />
                <Ionicons name="flower-outline" size={14} color="#A8C5F0" />
                <Ionicons name="heart" size={14} color="#F4A7B9" />
              </View>
            </LinearGradient>
            <TouchableOpacity
              style={[styles.btnPrimario, guardando && { opacity: 0.6 }]}
              onPress={marcarCompletada}
              disabled={guardando}
            >
              <Text style={styles.btnPrimarioTexto}>
                {guardando ? "Guardando..." : "Guardar progreso"}
              </Text>
              <Ionicons name="save-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        );
      }
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.container}>
        <LinearGradient
          colors={["#C8F0E2", "#B8D8F5", "#F5C8E0", "#DDD0F5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#7A6FA0" />
          </TouchableOpacity>
          <Text style={styles.headerTitulo} numberOfLines={1}>
            {leccion.titulo}
          </Text>
          <Text style={styles.headerDuracion}>{leccion.duracion}</Text>
        </LinearGradient>

        <LinearGradient
          colors={["#C8F0E2", "#B8D8F5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.barraFondo}
        >
          <Animated.View style={[styles.barraRelleno, { width: `${progresoPasos}%` }]} />
        </LinearGradient>

        <Animated.View style={[styles.contenido, { opacity: fadeAnim }]}>
          {renderContenido()}
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── SUB-COMPONENTES ──────────────────────────────────────────────────────────

function VideoReproductor({ fuente }: { fuente: ReturnType<typeof require> }) {
  const { musicaActiva, setMusica } = useSonido();
  // Guarda si la música estaba sonando ANTES de entrar al video, para saber
  // si hay que reanudarla después. Si el usuario ya la tenía apagada, no la
  // encendemos nosotros al salir.
  const musicaEstabaActivaRef = useRef(musicaActiva);

  const player = useVideoPlayer(fuente, (p) => {
    p.loop = false;
  });

  useEffect(() => {
    musicaEstabaActivaRef.current = musicaActiva;

    const subPlaying = player.addListener("playingChange", (e: { isPlaying: boolean }) => {
      if (e.isPlaying && musicaActiva) {
        setMusica(false);
      }
    });

    // Pausar la música apenas se monta este paso (antes de que el usuario
    // le dé play manualmente al video).
    if (musicaActiva) setMusica(false);

    return () => {
      subPlaying.remove();
      // Al salir de este paso, reanudar la música SOLO si estaba activa
      // antes de entrar al video.
      if (musicaEstabaActivaRef.current) setMusica(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  return (
    <VideoView
      style={styles.video}
      player={player}
      allowsFullscreen
      nativeControls
    />
  );
}

function PasoHeader({ paso }: { paso: Paso }) {
  return (
    <View style={styles.pasoHeaderRow}>
      <LinearGradient
        colors={
          paso === "concepto" ? ["#C8F0E2", "#B8D8F5"] :
          paso === "video"    ? ["#B8D8F5", "#DDD0F5"] :
          paso === "quiz"     ? ["#DDD0F5", "#F5C8E0"] :
          paso === "dato"     ? ["#F5C8E0", "#C8F0E2"] :
                                ["#C8F0E2", "#DDD0F5"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.pasoIcono}
      >
        <Ionicons name={PASO_IONICONS[paso]} size={24} color="#7A6FA0" />
      </LinearGradient>
      <Text style={styles.pasoLabel}>{PASO_LABELS[paso]}</Text>
    </View>
  );
}

function BtnPrimario({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.btnPrimario} onPress={onPress} activeOpacity={0.82}>
      <Text style={styles.btnPrimarioTexto}>{label}</Text>
      <Ionicons name={icon} size={18} color="#fff" />
    </TouchableOpacity>
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F5FF" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.70)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitulo: { flex: 1, fontSize: 15, fontWeight: "800", color: "#2D1F4A" },
  headerDuracion: { fontSize: 12, color: "#4A3070", fontWeight: "600" },

  barraFondo: { height: 5, backgroundColor: "#EDE8FF" },
  barraRelleno: { height: 5, backgroundColor: "#C9A0DC", borderRadius: 3 },

  contenido: { flex: 1, padding: 20 },

pasoContainer: { flex: 1, gap: 8 },

pasoHeaderRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  pasoLabel: {
    fontSize: 13, fontWeight: "800", color: "#4A3070",
    textTransform: "uppercase", letterSpacing: 0.8,
  },
  pasoTitulo: { fontSize: 18, fontWeight: "800", color: "#1E1340", lineHeight: 24 },

  conceptoScroll: { flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 14 },
  conceptoTexto: { fontSize: 14.5, lineHeight: 24, color: "#1A1A2E" },

videoWrapper: {
  width: "100%",
  maxWidth: 700,
  alignSelf: "center",
  marginTop: 8,
  marginBottom: 4,
},

video: {
  width: "70%",
  maxWidth: 700,
  aspectRatio: 16 / 9,
  borderRadius: 16,
  alignSelf: "center",
},

  quizHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  quizContador: { flexDirection: "row", gap: 5, alignItems: "center" },
  quizDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#E8E0FF" },
  quizDotDone: { backgroundColor: "#87D4B0" },
  quizDotActual: { backgroundColor: "#C9A0DC", width: 18, borderRadius: 4 },
  quizPregunta: { fontSize: 16, fontWeight: "800", color: "#1E1340", lineHeight: 24 },

  opcionesContainer: { gap: 10 },
  opcionBtn: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 13,
    borderWidth: 1.5,
    borderColor: "#E8E0FF",
  },
  opcionFila: { flexDirection: "row", alignItems: "center", gap: 10 },
  opcionLetraBox: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: "#F0EAFF",
    alignItems: "center", justifyContent: "center",
  },
  opcionLetra: { fontSize: 12, fontWeight: "700", color: "#4A3070" },
  opcionSeleccionada: { backgroundColor: "#A8C5F0", borderColor: "#A8C5F0" },
  opcionCorrecta:    { backgroundColor: "#87D4B0", borderColor: "#87D4B0" },
  opcionIncorrecta:  { backgroundColor: "#F4A7B9", borderColor: "#F4A7B9" },
  opcionTexto: { fontSize: 14, color: "#1E1340", fontWeight: "600" },

  retroBox: {
    flexDirection: "row", alignItems: "flex-start",
    gap: 8, borderRadius: 14, padding: 12,
  },
  retroCorrecta:   { backgroundColor: "#DFF5EC" },
  retroIncorrecta: { backgroundColor: "#FDE8EF" },
  retroTexto: { flex: 1, fontSize: 13.5, lineHeight: 20, fontWeight: "600" },

  datoBox: {
    flex: 1, borderRadius: 20, padding: 24,
    alignItems: "center", justifyContent: "center", gap: 16,
  },
  datoIconRow: {
    flexDirection: "row", gap: 10,
    alignItems: "center", justifyContent: "center",
  },
  datoIconRowBottom: {
    flexDirection: "row", gap: 8,
    alignItems: "center", justifyContent: "center", marginTop: 4,
  },
  datoTexto: {
    fontSize: 15.5, lineHeight: 26, color: "#2D1F4A",
    fontWeight: "700", textAlign: "center",
    textShadowColor: "rgba(255,255,255,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  finGradient: {
    flex: 1, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
    gap: 12, padding: 30,
  },
  finIconRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  finTitulo: { fontSize: 22, fontWeight: "800", color: "#2D1F4A", textAlign: "center" },
  finSubtitulo: { fontSize: 14, color: "#4A3070", textAlign: "center", fontWeight: "600" },
  finPuntaje: {
    alignItems: "center", marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.65)", borderRadius: 16,
    paddingHorizontal: 24, paddingVertical: 12, gap: 2,
  },
  finPuntajeNum:   { fontSize: 28, fontWeight: "800", color: "#2D1F4A" },
  finPuntajeLabel: { fontSize: 13, color: "#4A3070", fontWeight: "600" },
  finEstrellas:    { flexDirection: "row", gap: 4, marginTop: 4 },
  finDecoRow: {
    flexDirection: "row", gap: 10,
    alignItems: "center", justifyContent: "center", marginTop: 4,
  },

  btnPrimario: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: "#B0A0D8", borderRadius: 16,
    paddingVertical: 15, marginTop: 4,
  },
  btnPrimarioTexto: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
