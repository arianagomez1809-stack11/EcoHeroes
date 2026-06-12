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
import LeccionModal, { Leccion } from "../components/LeccionModal";

// ─── DATOS ────────────────────────────────────────────────────────────────────

const CATEGORIAS_BASE = [
  {
    id: 1,
    titulo: "💧 Agua",
    color: "#1565C0",
    colorClaro: "#E3F2FD",
    lecciones: [
      {
        id: "agua-1",
        titulo: "¿Por qué el agua es tan valiosa?",
        duracion: "3 min",
        concepto:
          "El agua es el recurso más importante del planeta. Solo el 3% del agua en la Tierra es dulce, y de ese porcentaje, la mayor parte está congelada en los polos.\n\n🌍 Cada persona necesita al menos 50 litros de agua al día para vivir de forma saludable.\n\n💡 Un grifo goteando puede desperdiciar hasta 30 litros de agua por día.",
        videoYouTubeId: "HsGBBass1T0",
        quiz: {
          pregunta: "¿Qué porcentaje del agua en la Tierra es agua dulce?",
          opciones: ["3%", "30%", "50%", "70%"],
          correcta: 0,
          retroalimentacion: "¡Exacto! Solo el 3% del agua en la Tierra es dulce. Por eso es tan importante cuidarla — es un recurso muy escaso.",
        },
        datoCurioso: "🐘 Un elefante adulto bebe hasta 200 litros de agua al día. ¡Eso es lo mismo que 4 personas en una semana!",
      },
      {
        id: "agua-2",
        titulo: "Cómo ahorrar agua en casa",
        duracion: "4 min",
        concepto:
          "Pequeñas acciones en casa pueden ahorrar miles de litros de agua al año:\n\n🚿 Ducharse en 5 minutos en lugar de 10 ahorra 50 litros.\n🦷 Cerrar el grifo al cepillarse los dientes ahorra 12 litros por vez.\n🌱 Regar las plantas por la mañana reduce la evaporación.",
        videoYouTubeId: "VBQ1sSBrEEg",
        quiz: {
          pregunta: "¿Cuántos litros se ahorran al cerrar el grifo al cepillarse los dientes?",
          opciones: ["2 litros", "6 litros", "12 litros", "20 litros"],
          correcta: 2,
          retroalimentacion: "Cerrar el grifo al cepillarse los dientes ahorra 12 litros por vez. Si lo haces dos veces al día, ¡son 24 litros diarios!",
        },
        datoCurioso: "🧴 Para producir un jean se necesitan aproximadamente 8,000 litros de agua. ¡La ropa también tiene una huella hídrica!",
      },
      {
        id: "agua-3",
        titulo: "El ciclo del agua",
        duracion: "5 min",
        concepto:
          "El ciclo del agua es el viaje continuo del agua a través de la Tierra:\n\n☀️ Evaporación: El sol calienta el agua y la convierte en vapor.\n☁️ Condensación: El vapor sube y forma nubes.\n🌧️ Precipitación: El agua cae como lluvia o nieve.\n🏞️ Escorrentía: El agua fluye hacia ríos, lagos y océanos.",
        videoYouTubeId: "al-do-HGuIk",
        quiz: {
          pregunta: "¿Qué proceso convierte el agua líquida en vapor?",
          opciones: ["Condensación", "Precipitación", "Evaporación", "Escorrentía"],
          correcta: 2,
          retroalimentacion: "La evaporación es el proceso por el cual el calor del sol convierte el agua líquida en vapor de agua que sube a la atmósfera.",
        },
        datoCurioso: "💧 La misma agua que bebemos hoy puede haber sido bebida por un dinosaurio hace millones de años. ¡El ciclo del agua recicla el agua eternamente!",
      },
      {
        id: "agua-4",
        titulo: "Contaminación del agua",
        duracion: "4 min",
        concepto:
          "El agua se contamina cuando sustancias dañinas entran en ríos, lagos y mares:\n\n🏭 Residuos industriales\n🧪 Pesticidas agrícolas\n🗑️ Basura plástica\n💊 Medicamentos mal desechados\n\nEl agua contaminada afecta a millones de personas y animales cada año.",
        videoYouTubeId: "Tpg9y7o8Cxk",
        quiz: {
          pregunta: "¿Cuál de estos NO es una causa de contaminación del agua?",
          opciones: ["Residuos industriales", "Plantar árboles", "Pesticidas agrícolas", "Basura plástica"],
          correcta: 1,
          retroalimentacion: "¡Plantar árboles ayuda al ambiente! Los árboles filtran el agua y previenen la erosión del suelo. Las otras opciones sí contaminan el agua.",
        },
        datoCurioso: "🐠 El Océano Pacífico tiene una isla de plástico del tamaño de Texas. Se llama el Gran Parche de Basura del Pacífico.",
      },
      {
        id: "agua-5",
        titulo: "Agua y biodiversidad",
        duracion: "3 min",
        concepto:
          "Los ecosistemas acuáticos son hogar de millones de especies:\n\n🐟 El 50% de las especies del planeta viven en o cerca del agua.\n🌿 Los humedales filtran el agua naturalmente.\n🦈 Los océanos producen el 50% del oxígeno que respiramos.\n\nCuidar el agua es cuidar la vida en la Tierra.",
        videoYouTubeId: "GgSAMp7wH-M",
        quiz: {
          pregunta: "¿Qué porcentaje del oxígeno que respiramos producen los océanos?",
          opciones: ["10%", "25%", "50%", "80%"],
          correcta: 2,
          retroalimentacion: "Los océanos producen el 50% del oxígeno de la Tierra, principalmente gracias al fitoplancton. ¡Por eso son tan vitales para la vida!",
        },
        datoCurioso: "🦑 El calamar gigante puede medir hasta 13 metros de longitud. ¡Es uno de los animales más grandes del océano y casi nunca lo vemos!",
      },
    ],
  },
  {
    id: 2,
    titulo: "♻️ Reciclaje",
    color: "#2E7D32",
    colorClaro: "#E8F5E9",
    lecciones: [
      {
        id: "recicla-1",
        titulo: "¿Qué es reciclar?",
        duracion: "3 min",
        concepto:
          "Reciclar significa convertir materiales usados en nuevos productos, reduciendo el uso de recursos naturales.\n\n🟡 Amarillo: plástico y metales\n🔵 Azul: papel y cartón\n🟢 Verde: vidrio\n🔴 Rojo: residuos peligrosos\n\nCada material reciclado es un árbol o recurso que no necesitamos extraer.",
        videoYouTubeId: "thf3HKyxPa8",
        quiz: {
          pregunta: "¿En qué contenedor va el papel y el cartón?",
          opciones: ["Amarillo", "Azul", "Verde", "Rojo"],
          correcta: 1,
          retroalimentacion: "El papel y cartón van en el contenedor azul. Recuerda: amarillo para plásticos y metales, verde para vidrio.",
        },
        datoCurioso: "📰 Reciclar una tonelada de papel salva 17 árboles y ahorra 26,000 litros de agua. ¡Una pila de periódicos puede salvar un bosque!",
      },
      {
        id: "recicla-2",
        titulo: "Plástico: el enemigo invisible",
        duracion: "5 min",
        concepto:
          "El plástico es uno de los materiales más usados y más difíciles de eliminar:\n\n⏳ Una bolsa de plástico tarda 500 años en degradarse.\n🌊 8 millones de toneladas de plástico llegan al mar cada año.\n🐢 El plástico afecta a más de 700 especies marinas.\n\nLa solución: reducir, reutilizar y luego reciclar.",
        videoYouTubeId: "RS7IzU2VJIQ",
        quiz: {
          pregunta: "¿Cuánto tiempo tarda una bolsa de plástico en degradarse?",
          opciones: ["10 años", "50 años", "200 años", "500 años"],
          correcta: 3,
          retroalimentacion: "Una bolsa de plástico tarda aproximadamente 500 años en degradarse. Por eso es tan importante reducir su uso y usar bolsas reutilizables.",
        },
        datoCurioso: "🦢 Se calcula que para el año 2050 habrá más plástico que peces en los océanos si no cambiamos nuestros hábitos.",
      },
      {
        id: "recicla-3",
        titulo: "Compostaje en casa",
        duracion: "4 min",
        concepto:
          "El compostaje convierte residuos orgánicos en abono natural:\n\n✅ Puedes compostar: cáscaras de fruta, verduras, hojas secas, café\n❌ No compostes: carnes, lácteos, aceites\n\nEl compost resultante es perfecto para plantas y jardines, y reduce la basura hasta un 30%.",
        videoYouTubeId: "egyNJ_3PPMI",
        quiz: {
          pregunta: "¿Cuál de estos SÍ se puede compostar?",
          opciones: ["Carne de pollo", "Cáscaras de naranja", "Aceite de cocina", "Leche"],
          correcta: 1,
          retroalimentacion: "Las cáscaras de naranja y cualquier residuo de frutas y verduras son perfectos para compostar. Las carnes, lácteos y aceites no van al compost.",
        },
        datoCurioso: "🪱 Un kilo de lombrices puede procesar medio kilo de basura orgánica al día. ¡Las lombrices son las mejores recicladoras del mundo!",
      },
      {
        id: "recicla-4",
        titulo: "Upcycling: creatividad sostenible",
        duracion: "3 min",
        concepto:
          "El upcycling es transformar objetos viejos en algo nuevo y valioso:\n\n🎨 Convertir botellas en macetas\n👜 Hacer bolsas con camisetas viejas\n🏮 Crear lámparas con tarros de vidrio\n\nA diferencia del reciclaje tradicional, el upcycling no requiere energía industrial y da vida nueva a los objetos.",
        videoYouTubeId: "FfFEm4zjgE4",
        quiz: {
          pregunta: "¿Qué diferencia al upcycling del reciclaje tradicional?",
          opciones: ["El upcycling usa más energía", "El upcycling no necesita energía industrial", "El upcycling solo aplica al plástico", "El upcycling produce más basura"],
          correcta: 1,
          retroalimentacion: "El upcycling transforma objetos directamente sin procesos industriales, lo que lo hace aún más sostenible que el reciclaje convencional.",
        },
        datoCurioso: "👟 La marca Adidas fabrica zapatillas hechas con plástico del océano. ¡Han reciclado millones de botellas en ropa deportiva!",
      },
      {
        id: "recicla-5",
        titulo: "Economía circular",
        duracion: "5 min",
        concepto:
          "La economía circular es un modelo donde nada se desperdicia:\n\n🔄 Diseñar productos para que duren más\n🔧 Reparar en lugar de desechar\n🤝 Compartir recursos y herramientas\n♻️ Reciclar cuando ya no sea posible reparar\n\nEs la alternativa sostenible al modelo lineal: fabricar → usar → tirar.",
        videoYouTubeId: "zCRKvDyyHmI",
        quiz: {
          pregunta: "¿Cuál es el último recurso en la economía circular?",
          opciones: ["Diseñar", "Reparar", "Compartir", "Reciclar"],
          correcta: 3,
          retroalimentacion: "En la economía circular, reciclar es el último recurso. Primero se intenta diseñar para que dure, luego reparar, luego compartir, y solo al final reciclar.",
        },
        datoCurioso: "🏗️ Los Países Bajos planean ser 100% circulares para 2050. ¡Ya están remodelando ciudades enteras bajo este modelo!",
      },
    ],
  },
  {
    id: 3,
    titulo: "⚡ Energía",
    color: "#F57F17",
    colorClaro: "#FFF9C4",
    lecciones: [
      {
        id: "energia-1",
        titulo: "Energías renovables",
        duracion: "5 min",
        concepto:
          "Las energías renovables provienen de fuentes naturales que se reponen solas:\n\n☀️ Solar: del sol\n💨 Eólica: del viento\n💧 Hidráulica: del agua\n🌋 Geotérmica: del calor de la Tierra\n\nA diferencia de los combustibles fósiles, no se agotan ni contaminan el aire.",
        videoYouTubeId: "1kUE0BZtTRc",
        quiz: {
          pregunta: "¿Cuál de estas NO es una energía renovable?",
          opciones: ["Solar", "Eólica", "Carbón", "Hidráulica"],
          correcta: 2,
          retroalimentacion: "El carbón es un combustible fósil que tarda millones de años en formarse. Las energías renovables como la solar, eólica e hidráulica se reponen naturalmente.",
        },
        datoCurioso: "☀️ En una hora, el sol envía a la Tierra más energía de la que toda la humanidad usa en un año entero.",
      },
      {
        id: "energia-2",
        titulo: "Ahorro energético en casa",
        duracion: "3 min",
        concepto:
          "Pequeños cambios en casa reducen mucho el consumo de energía:\n\n💡 Usar bombillas LED (usan 80% menos energía)\n🌡️ Regular el termostato a 20°C en invierno\n🔌 Desenchufar aparatos en standby\n🌅 Aprovechar la luz natural\n\nUna casa eficiente puede reducir su consumo hasta un 40%.",
        videoYouTubeId: "9e5qjuuYDrg",
        quiz: {
          pregunta: "¿Cuánta energía menos consumen las bombillas LED respecto a las tradicionales?",
          opciones: ["20% menos", "50% menos", "80% menos", "95% menos"],
          correcta: 2,
          retroalimentacion: "Las bombillas LED consumen aproximadamente un 80% menos de energía que las bombillas incandescentes tradicionales. ¡Un cambio pequeño con gran impacto!",
        },
        datoCurioso: "📺 Un televisor en modo standby puede consumir hasta el 10% de su energía total anual. ¡Apagarlo del todo importa!",
      },
      {
        id: "energia-3",
        titulo: "Los combustibles fósiles",
        duracion: "4 min",
        concepto:
          "Los combustibles fósiles (petróleo, gas y carbón) se formaron hace millones de años:\n\n🦕 Se forman de restos de seres vivos bajo presión durante millones de años\n🏭 Al quemarlos, liberan CO₂ que calienta el planeta\n⚠️ Son limitados: se agotarán en los próximos siglos\n\nSu uso excesivo es la principal causa del cambio climático.",
        videoYouTubeId: "zaXBVYr9Iy0",
        quiz: {
          pregunta: "¿Cuál es el principal problema de los combustibles fósiles?",
          opciones: ["Son muy costosos", "Son difíciles de transportar", "Liberan CO₂ y son limitados", "Solo funcionan de noche"],
          correcta: 2,
          retroalimentacion: "Los combustibles fósiles liberan CO₂ al quemarse, causando el efecto invernadero, y además son limitados — se agotarán. Por eso debemos transitar a renovables.",
        },
        datoCurioso: "🛢️ Se estima que el mundo usa en un año la misma cantidad de petróleo que tardó 1 millón de años en formarse. ¡Así de rápido los consumimos!",
      },
      {
        id: "energia-4",
        titulo: "El futuro: ciudades sostenibles",
        duracion: "5 min",
        concepto:
          "Las ciudades del futuro serán muy diferentes a las de hoy:\n\n🏢 Edificios que generan su propia energía solar\n🚲 Transporte eléctrico y bicicletas\n🌳 Más áreas verdes y techos jardín\n🔋 Almacenamiento de energía en baterías comunitarias\n\nAlgunas ciudades como Copenhague ya están camino a ser carbono neutro.",
        videoYouTubeId: "5EATs9Gc4P4",
        quiz: {
          pregunta: "¿Qué ciudad está camino a ser carbono neutro?",
          opciones: ["Nueva York", "Copenhague", "Tokio", "Buenos Aires"],
          correcta: 1,
          retroalimentacion: "Copenhague, la capital de Dinamarca, tiene como meta ser la primera ciudad carbono neutro del mundo. ¡Ya lleva años trabajando en ello!",
        },
        datoCurioso: "🌿 Los techos jardín de una ciudad pueden reducir la temperatura urbana hasta 3°C y absorber lluvia para evitar inundaciones.",
      },
    ],
  },
  {
    id: 4,
    titulo: "🌫️ Contaminación",
    color: "#6D4C41",
    colorClaro: "#EFEBE9",
    lecciones: [
      {
        id: "contam-1",
        titulo: "Tipos de contaminación",
        duracion: "4 min",
        concepto:
          "La contaminación afecta diferentes partes del planeta:\n\n🌬️ Aire: gases, humo y partículas\n💧 Agua: químicos, plásticos y bacterias\n🌱 Suelo: pesticidas, metales y basura\n🔊 Sonora: ruido excesivo que daña la salud\n🔆 Lumínica: luz artificial que altera animales nocturnos",
        videoYouTubeId: "e6rouB-C-2Q",
        quiz: {
          pregunta: "¿Cuál de estos es un ejemplo de contaminación sonora?",
          opciones: ["Humo de fábricas", "Pesticides en el suelo", "Ruido excesivo del tráfico", "Plástico en el mar"],
          correcta: 2,
          retroalimentacion: "La contaminación sonora es el exceso de ruido, como el tráfico intenso o la maquinaria. Afecta la salud humana y el comportamiento de los animales.",
        },
        datoCurioso: "🐦 La contaminación lumínica hace que millones de aves migratorias se desorientes cada año. ¡Las luces de las ciudades confunden su brújula natural!",
      },
      {
        id: "contam-2",
        titulo: "Smog y calidad del aire",
        duracion: "3 min",
        concepto:
          "El smog es una mezcla de humo y niebla que contamina el aire de las ciudades:\n\n🚗 Gases de vehículos\n🏭 Emisiones industriales\n🔥 Quema de basura\n\nRespirar aire contaminado puede causar asma, problemas cardíacos y cáncer de pulmón. Las ciudades con más smog tienen hasta 3 veces más enfermedades respiratorias.",
        videoYouTubeId: "GVBeY1jSG9k",
        quiz: {
          pregunta: "¿Qué enfermedad se relaciona directamente con respirar aire contaminado?",
          opciones: ["Gripe", "Asma", "Diabetes", "Artritis"],
          correcta: 1,
          retroalimentacion: "El asma es una de las enfermedades más directamente relacionadas con la contaminación del aire. Las partículas finas irritan los pulmones y dificultan la respiración.",
        },
        datoCurioso: "😷 La ciudad de Delhi en India tiene días en que el aire es tan contaminado que equivale a fumar 10 cigarrillos solo por respirar. ¡El aire limpio es un lujo!",
      },
      {
        id: "contam-3",
        titulo: "Pesticidas y suelo",
        duracion: "4 min",
        concepto:
          "Los pesticidas son químicos usados en agricultura para eliminar plagas, pero tienen efectos secundarios:\n\n🐝 Matan insectos polinizadores como las abejas\n🌱 Dañan la microbiota del suelo\n💧 Se filtran al agua subterránea\n\nLa agricultura orgánica evita pesticidas y usa métodos naturales para proteger los cultivos.",
        videoYouTubeId: "hFCsqSqfE14",
        quiz: {
          pregunta: "¿Qué animales polinizadores se ven más afectados por los pesticidas?",
          opciones: ["Pájaros", "Abejas", "Peces", "Tortugas"],
          correcta: 1,
          retroalimentacion: "Las abejas son los principales polinizadores del planeta y son muy vulnerables a los pesticidas. Sin abejas, el 75% de los cultivos de alimentos no podría reproducirse.",
        },
        datoCurioso: "🍎 Sin abejas, desaparecerían almendras, manzanas, fresas y cientos de frutas. ¡Un tercio de nuestra comida depende de su trabajo de polinización!",
      },
      {
        id: "contam-4",
        titulo: "Qué podemos hacer",
        duracion: "3 min",
        concepto:
          "Cada persona puede reducir la contaminación con acciones cotidianas:\n\n🚶 Caminar o usar bicicleta en vez de auto\n🛍️ Llevar bolsa propia al mercado\n🌿 Comprar productos locales y orgánicos\n💡 Reportar focos de contaminación en tu comunidad\n📢 Hablar con familiares sobre el tema\n\n¡El cambio empieza en casa y en la escuela!",
        videoYouTubeId: "pHnFNwrpCy8",
        quiz: {
          pregunta: "¿Cuál de estas acciones reduce la contaminación del aire?",
          opciones: ["Usar el auto para distancias cortas", "Andar en bicicleta", "Quemar basura en casa", "Dejar el motor encendido"],
          correcta: 1,
          retroalimentacion: "Usar la bicicleta en lugar del auto elimina emisiones de CO₂ y otros gases contaminantes. Para distancias cortas, ¡la bici es más rápida, barata y limpia!",
        },
        datoCurioso: "🚴 Si el 10% de los viajes cortos en auto se hicieran en bicicleta, las ciudades reducirían su contaminación del aire hasta en un 11%.",
      },
    ],
  },
  {
    id: 5,
    titulo: "🦋 Biodiversidad",
    color: "#7B1FA2",
    colorClaro: "#F3E5F5",
    lecciones: [
      {
        id: "bio-1",
        titulo: "¿Qué es la biodiversidad?",
        duracion: "3 min",
        concepto:
          "La biodiversidad es la variedad de vida en la Tierra:\n\n🌿 Diversidad de especies: plantas, animales, hongos, bacterias\n🧬 Diversidad genética: variación dentro de cada especie\n🌎 Diversidad de ecosistemas: selvas, océanos, desiertos\n\nActualmente, el planeta tiene entre 8 y 10 millones de especies, ¡y solo conocemos el 20% de ellas!",
        videoYouTubeId: "GK_vRtHJZu4",
        quiz: {
          pregunta: "¿Cuántas especies se estima que existen en la Tierra?",
          opciones: ["Menos de 1 millón", "Entre 8 y 10 millones", "Exactamente 5 millones", "Más de 50 millones"],
          correcta: 1,
          retroalimentacion: "Se estima que existen entre 8 y 10 millones de especies en la Tierra, pero los científicos solo han identificado alrededor del 20% de ellas. ¡El planeta aún guarda muchos secretos!",
        },
        datoCurioso: "🦠 Hay más bacterias en tu cuerpo que células humanas. ¡La biodiversidad empieza literalmente dentro de ti!",
      },
      {
        id: "bio-2",
        titulo: "Especies en peligro",
        duracion: "4 min",
        concepto:
          "Actualmente, más de 40,000 especies están en peligro de extinción:\n\n🐼 Panda gigante\n🦁 León africano\n🐋 Ballena azul\n🦜 Guacamayo azul\n\nLas principales causas son la destrucción del hábitat, la caza ilegal y el cambio climático. Perder una especie rompe cadenas alimentarias enteras.",
        videoYouTubeId: "RE5wFEWfOeM",
        quiz: {
          pregunta: "¿Cuántas especies están actualmente en peligro de extinción?",
          opciones: ["Más de 1,000", "Más de 5,000", "Más de 40,000", "Más de 1 millón"],
          correcta: 2,
          retroalimentacion: "Más de 40,000 especies están en peligro según la Lista Roja de la UICN. Cada especie perdida afecta a muchas otras con las que convive en el ecosistema.",
        },
        datoCurioso: "🐸 Los anfibios como las ranas son los vertebrados más amenazados del mundo. Son tan sensibles a los cambios del ambiente que actúan como alarmas del ecosistema.",
      },
      {
        id: "bio-3",
        titulo: "Los bosques tropicales",
        duracion: "5 min",
        concepto:
          "Los bosques tropicales son el ecosistema con mayor biodiversidad:\n\n🌳 Cubren solo el 7% de la superficie terrestre\n🐦 Albergan el 50% de las especies del planeta\n💨 Producen el 20% del oxígeno global\n🌧️ Regulan el ciclo del agua\n\nCada año se destruye una superficie equivalente a un campo de fútbol cada segundo.",
        videoYouTubeId: "ip_6gHMOa0U",
        quiz: {
          pregunta: "¿Qué porcentaje de las especies terrestres viven en bosques tropicales?",
          opciones: ["10%", "25%", "50%", "90%"],
          correcta: 2,
          retroalimentacion: "A pesar de cubrir solo el 7% del planeta, los bosques tropicales albergan el 50% de todas las especies terrestres conocidas. Son el núcleo de la biodiversidad mundial.",
        },
        datoCurioso: "🍃 En un solo árbol del Amazonas pueden vivir más especies de hormigas que en toda Gran Bretaña. ¡La selva tropical es una megaciudad de vida!",
      },
      {
        id: "bio-4",
        titulo: "Cómo proteger la naturaleza",
        duracion: "3 min",
        concepto:
          "Todos podemos ayudar a proteger la biodiversidad:\n\n🌱 Plantar árboles nativos\n🐝 Crear jardines para polinizadores\n🚫 No comprar productos de especies protegidas\n🤝 Apoyar reservas naturales\n📸 Documentar y reportar especies en apps como iNaturalist\n\n¡La conservación empieza en tu barrio y jardín!",
        videoYouTubeId: "P7oGRi2JsQo",
        quiz: {
          pregunta: "¿Qué tipo de árboles es mejor plantar para ayudar a la biodiversidad local?",
          opciones: ["Árboles exóticos importados", "Árboles de plástico decorativos", "Árboles nativos de la región", "Cualquier árbol es igual"],
          correcta: 2,
          retroalimentacion: "Los árboles nativos son los que más benefician a la biodiversidad local porque los animales e insectos de la región ya están adaptados a ellos.",
        },
        datoCurioso: "🦔 En Reino Unido, los ciudadanos que dejaron crecer el pasto sin cortar durante un mes ayudaron a recuperar poblaciones de erizos y abejas silvestres.",
      },
    ],
  },
  {
    id: 6,
    titulo: "🌡️ Huella de Carbono",
    color: "#E91E63",
    colorClaro: "#FCE4EC",
    lecciones: [
      {
        id: "carbono-1",
        titulo: "¿Qué es la huella de carbono?",
        duracion: "3 min",
        concepto:
          "La huella de carbono es la cantidad de CO₂ que generamos con nuestras actividades:\n\n✈️ Un vuelo transatlántico: ~1.5 toneladas de CO₂\n🥩 Comer carne de res al año: ~600 kg de CO₂\n🚗 Usar auto un año: ~2.4 toneladas de CO₂\n💻 Usar internet: ~300 kg de CO₂ al año\n\nEl promedio global es 4 toneladas por persona. Para frenar el cambio climático debería ser menos de 2.",
        videoYouTubeId: "8q7_aV8eLUE",
        quiz: {
          pregunta: "¿Cuál es el promedio global de huella de carbono por persona al año?",
          opciones: ["1 tonelada", "4 toneladas", "10 toneladas", "20 toneladas"],
          correcta: 1,
          retroalimentacion: "El promedio global actual es de 4 toneladas de CO₂ por persona al año. Para limitar el calentamiento global debería bajar a menos de 2 toneladas.",
        },
        datoCurioso: "📧 Enviar 65 correos electrónicos tiene la misma huella de carbono que conducir 1 km en auto. ¡Hasta los emails tienen impacto ambiental!",
      },
      {
        id: "carbono-2",
        titulo: "Cambio climático explicado",
        duracion: "5 min",
        concepto:
          "El cambio climático ocurre porque atrapamos más calor en la atmósfera:\n\n🌍 El efecto invernadero natural es necesario para la vida\n🏭 Las emisiones humanas lo intensifican demasiado\n🌡️ La temperatura global ha subido 1.1°C desde 1850\n🌊 Los mares suben, los glaciares se derriten\n\nCada décima de grado importa: 1.5°C vs 2°C de calentamiento hace una diferencia enorme.",
        videoYouTubeId: "G4H1N_yXBiA",
        quiz: {
          pregunta: "¿Cuánto ha subido la temperatura global desde 1850?",
          opciones: ["0.1°C", "0.5°C", "1.1°C", "3°C"],
          correcta: 2,
          retroalimentacion: "La temperatura global ha subido aproximadamente 1.1°C desde la era preindustrial. Aunque parece poco, este cambio ya está causando eventos climáticos extremos en todo el mundo.",
        },
        datoCurioso: "🏔️ El glaciar del Kilimanjaro en África ha perdido el 85% de su hielo desde 1912. Si continúa el ritmo actual, desaparecerá completamente antes del 2040.",
      },
      {
        id: "carbono-3",
        titulo: "Tu huella en la comida",
        duracion: "4 min",
        concepto:
          "Lo que comemos tiene un gran impacto en nuestra huella de carbono:\n\n🥩 1 kg de carne de res = 27 kg de CO₂\n🍗 1 kg de pollo = 6.9 kg de CO₂\n🥛 1 litro de leche = 3.2 kg de CO₂\n🍎 1 kg de manzanas = 0.4 kg de CO₂\n🥦 1 kg de vegetales = 0.2 kg de CO₂\n\nComer menos carne roja es una de las formas más efectivas de reducir tu huella.",
        videoYouTubeId: "nUnJQWO4YJY",
        quiz: {
          pregunta: "¿Cuál alimento tiene menor huella de carbono por kilo?",
          opciones: ["Carne de res", "Pollo", "Leche", "Vegetales"],
          correcta: 3,
          retroalimentacion: "Los vegetales tienen la huella de carbono más baja, alrededor de 0.2 kg de CO₂ por kilo. La carne de res es la más alta con 27 kg. ¡Comer más verduras es una de las mejores acciones climáticas!",
        },
        datoCurioso: "🌱 Si toda la humanidad fuera vegetariana un día a la semana, reduciríamos las emisiones en el equivalente a sacar 273 millones de autos de circulación.",
      },
      {
        id: "carbono-4",
        titulo: "Compensar mi huella",
        duracion: "3 min",
        concepto:
          "Además de reducir emisiones, podemos compensar las que no podemos evitar:\n\n🌳 Plantar árboles (1 árbol absorbe ~22 kg de CO₂ al año)\n🌊 Restaurar manglares (almacenan 5x más carbono que los bosques)\n💨 Apoyar proyectos de energía limpia\n🌾 Financiar agricultura regenerativa\n\nLa meta es llegar a cero emisiones netas: lo que emitimos = lo que absorbemos.",
        videoYouTubeId: "VNG-oA6LTU0",
        quiz: {
          pregunta: "¿Cuánto CO₂ absorbe un árbol al año aproximadamente?",
          opciones: ["1 kg", "5 kg", "22 kg", "100 kg"],
          correcta: 2,
          retroalimentacion: "Un árbol adulto absorbe aproximadamente 22 kg de CO₂ al año. Para compensar la huella promedio de una persona se necesitarían plantar unos 180 árboles.",
        },
        datoCurioso: "🌊 Los manglares cubren menos del 1% de los océanos pero almacenan hasta 10 veces más carbono que los bosques tropicales. ¡Son los superhéroes del clima!",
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
  const [categoriaAbierta, setCategoriaAbierta] = useState<number | null>(null);
  const [leccionActiva, setLeccionActiva] = useState<{
    lecciones: Leccion[];
    indice: number;
  } | null>(null);
  const [categorias, setCategorias] = useState<CategoriaConProgreso[]>([]);
  const [cargando, setCargando] = useState(true);

  // Cargar progreso desde Firebase
  const cargarProgreso = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      let completadasIds: Set<string> = new Set();

      if (user) {
        const db = getFirestore();
        const snap = await getDocs(
          collection(db, "usuarios", user.uid, "leccionesCompletadas")
        );
        snap.forEach((doc) => completadasIds.add(doc.id));
      }

      // Calcular progreso real por categoría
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
      // Si falla Firebase, mostrar datos sin progreso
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

  // Recargar progreso al cerrar el modal
  const handleCerrarModal = () => {
    setLeccionActiva(null);
    cargarProgreso();
  };

  const toggleCategoria = (id: number) => {
    setCategoriaAbierta(categoriaAbierta === id ? null : id);
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient
        colors={["#B3E5FC", "#E8BBD9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/home");
          }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#1565C0" />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>📚 Aprender</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      {/* INTRODUCCIÓN */}
      <View style={styles.introBox}>
        <Text style={styles.introTexto}>
          🌱 Explora temas ambientales, ve videos, responde quizzes y desbloquea datos curiosos
        </Text>
      </View>

      {/* LISTA */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {cargando ? (
          <View style={styles.cargandoBox}>
            <Text style={styles.cargandoTexto}>Cargando progreso... 🌱</Text>
          </View>
        ) : (
          categorias.map((cat) => (
            <View key={cat.id} style={styles.categoriaCard}>
              {/* CABECERA */}
              <TouchableOpacity
                style={[styles.categoriaHeader, { borderLeftColor: cat.color }]}
                onPress={() => toggleCategoria(cat.id)}
                activeOpacity={0.8}
              >
                <View style={styles.categoriaHeaderLeft}>
                  <Text style={styles.categoriaTitulo}>{cat.titulo}</Text>
                  <Text style={styles.categoriaSubtitulo}>
                    {cat.leccionesCompletadas}/{cat.totalLecciones} lecciones
                  </Text>
                </View>
                <View style={styles.categoriaHeaderRight}>
                  <View style={styles.progresoCirculo}>
                    <Text style={[styles.progresoNumero, { color: cat.color }]}>
                      {cat.progreso}%
                    </Text>
                  </View>
                  <Ionicons
                    name={categoriaAbierta === cat.id ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#666"
                  />
                </View>
              </TouchableOpacity>

              {/* BARRA DE PROGRESO */}
              <View style={styles.barraFondo}>
                <View
                  style={[
                    styles.barraRelleno,
                    { width: `${cat.progreso}%`, backgroundColor: cat.color },
                  ]}
                />
              </View>

              {/* LECCIONES */}
              {categoriaAbierta === cat.id && (
                <View style={styles.leccionesContainer}>
                  {cat.lecciones.map(
                    (
                      leccion: CategoriaConProgreso["lecciones"][number],
                      index
                    ) => (
                    <TouchableOpacity
                      key={leccion.id}
                      style={[
                        styles.leccionItem,
                        leccion.completada && { backgroundColor: cat.colorClaro },
                      ]}
                      onPress={() =>
                        setLeccionActiva({
                          lecciones: cat.lecciones as Leccion[],
                          indice: index,
                        })
                      }
                      activeOpacity={0.75}
                    >
                      <View style={styles.leccionLeft}>
                        <View
                          style={[
                            styles.leccionNumero,
                            { backgroundColor: leccion.completada ? cat.color : "#E0E0E0" },
                          ]}
                        >
                          {leccion.completada ? (
                            <Ionicons name="checkmark" size={14} color="#fff" />
                          ) : (
                            <Text style={[styles.leccionNumeroTexto, { color: "#666" }]}>
                              {index + 1}
                            </Text>
                          )}
                        </View>
                        <View style={styles.leccionInfo}>
                          <Text
                            style={[
                              styles.leccionTitulo,
                              leccion.completada && { color: cat.color },
                            ]}
                          >
                            {leccion.titulo}
                          </Text>
                          <Text style={styles.leccionDuracion}>
                            ⏱ {leccion.duracion}
                            {leccion.completada ? " · ✅ Completada" : ""}
                          </Text>
                        </View>
                      </View>
                      <Ionicons name="play-circle-outline" size={24} color={cat.color} />
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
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
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitulo: { fontSize: 20, fontWeight: "700", color: "#1565C0" },
  introBox: {
    backgroundColor: "#E3F2FD",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    borderRadius: 12,
    padding: 12,
  },
  introTexto: { fontSize: 13, color: "#1565C0", textAlign: "center", lineHeight: 18 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },
  cargandoBox: { padding: 40, alignItems: "center" },
  cargandoTexto: { fontSize: 15, color: "#1565C0" },
  categoriaCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  categoriaHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderLeftWidth: 5,
  },
  categoriaHeaderLeft: { flex: 1 },
  categoriaTitulo: { fontSize: 16, fontWeight: "700", color: "#212121" },
  categoriaSubtitulo: { fontSize: 12, color: "#757575", marginTop: 2 },
  categoriaHeaderRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  progresoCirculo: {
    backgroundColor: "#F5F5F5",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  progresoNumero: { fontSize: 13, fontWeight: "700" },
  barraFondo: { height: 4, backgroundColor: "#F0F0F0", marginHorizontal: 16, marginBottom: 4, borderRadius: 2 },
  barraRelleno: { height: 4, borderRadius: 2 },
  leccionesContainer: { paddingHorizontal: 12, paddingBottom: 12, paddingTop: 8, gap: 8 },
  leccionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 12,
  },
  leccionLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 12 },
  leccionNumero: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  leccionNumeroTexto: { fontSize: 12, fontWeight: "700" },
  leccionInfo: { flex: 1 },
  leccionTitulo: { fontSize: 14, fontWeight: "600", color: "#212121" },
  leccionDuracion: { fontSize: 11, color: "#9E9E9E", marginTop: 2 },
});