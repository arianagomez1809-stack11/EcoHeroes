// seedTrivia.ts
// Ejecutar una sola vez: npx ts-node seedTrivia.ts
// Puebla Firestore con 35 preguntas variadas sobre medio ambiente

import { initializeApp } from "firebase/app";
import { addDoc, collection, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC7cGfGrgil5TN4VbzqdYP51AiM8Emmfjk",
  authDomain: "ecoheroes-571d9.firebaseapp.com",
  projectId: "ecoheroes-571d9",
  storageBucket: "ecoheroes-571d9.firebasestorage.app",
  messagingSenderId: "161908137055",
  appId: "1:161908137055:web:9db8bf27932bcbea2a4fea",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

type Pregunta =
  | {
      tipo: "opcion_multiple";
      pregunta: string;
      opciones: string[];
      respuesta_correcta: number; // índice 0-based
      explicacion: string;
      nivel: "facil" | "medio" | "dificil";
    }
  | {
      tipo: "verdadero_falso";
      pregunta: string;
      respuesta_correcta: boolean;
      explicacion: string;
      nivel: "facil" | "medio" | "dificil";
    };

const preguntas: Pregunta[] = [
  // ── OPCIÓN MÚLTIPLE ─────────────────────────────────────────────────────────
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cuánto tiempo tarda una bolsa de plástico en descomponerse?",
    opciones: ["10 años", "100 años", "400 años", "10.000 años"],
    respuesta_correcta: 2,
    explicacion:
      "Una bolsa plástica tarda entre 400 y 1.000 años en descomponerse en la naturaleza.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué gas es el principal responsable del efecto invernadero?",
    opciones: ["Oxígeno", "Nitrógeno", "Dióxido de carbono (CO₂)", "Helio"],
    respuesta_correcta: 2,
    explicacion:
      "El CO₂ liberado al quemar combustibles fósiles atrapa el calor en la atmósfera.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta:
      "¿Qué porcentaje del agua en la Tierra es agua dulce disponible para beber?",
    opciones: ["50 %", "10 %", "3 %", "Menos del 1 %"],
    respuesta_correcta: 3,
    explicacion:
      "Solo el 2,5 % del agua es dulce, y de esa, menos del 1 % está accesible en ríos y lagos.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cuál de estos animales está en peligro de extinción?",
    opciones: ["Paloma común", "Tigre de Bengala", "Gorrión", "Gallina"],
    respuesta_correcta: 1,
    explicacion:
      "Quedan menos de 2.500 tigres de Bengala en estado salvaje debido a la caza y pérdida de hábitat.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué significa las siglas 'ODS' en ecología?",
    opciones: [
      "Organización De Selvas",
      "Objetivos de Desarrollo Sostenible",
      "Océano De Sustancias",
      "Orden Del Sistema",
    ],
    respuesta_correcta: 1,
    explicacion:
      "Los ODS son 17 metas de la ONU para lograr un mundo más justo y sostenible antes de 2030.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué hace el proceso de fotosíntesis?",
    opciones: [
      "Convierte CO₂ y luz solar en oxígeno y azúcar",
      "Descompone hojas caídas en tierra fértil",
      "Purifica el agua de los ríos",
      "Produce lluvia en los bosques",
    ],
    respuesta_correcta: 0,
    explicacion:
      "Las plantas absorben CO₂ y luz para producir oxígeno y glucosa, la base de toda cadena alimentaria.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cuál es la principal causa de la deforestación en el mundo?",
    opciones: [
      "Construcción de casas",
      "Expansión agrícola y ganadería",
      "Recolección de madera para muebles",
      "Incendios naturales",
    ],
    respuesta_correcta: 1,
    explicacion:
      "Más del 70 % de la deforestación se debe a la conversión de bosques en tierras de cultivo y pasto.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué animal poliniza la mayoría de las plantas que comemos?",
    opciones: ["Mariposa", "Abeja", "Colibrí", "Hormiga"],
    respuesta_correcta: 1,
    explicacion:
      "Las abejas polinizan alrededor del 70 % de los cultivos que alimentan al mundo.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta:
      "¿Cuántos años tarda una botella de vidrio en descomponerse si se tira a la basura?",
    opciones: ["50 años", "500 años", "1.000 años", "4.000 años"],
    respuesta_correcta: 2,
    explicacion:
      "El vidrio puede tardar hasta 1 millón de años según el ambiente; en promedio se estima en 1.000 años.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué es la 'huella de carbono'?",
    opciones: [
      "La sombra que deja el carbón en el suelo",
      "La cantidad de CO₂ que genera una persona, empresa o producto",
      "El rastro que dejan los autos en la carretera",
      "El color del smog en las ciudades",
    ],
    respuesta_correcta: 1,
    explicacion:
      "Mide todos los gases de efecto invernadero emitidos directa e indirectamente por una actividad.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cuál de estas energías es renovable?",
    opciones: ["Petróleo", "Gas natural", "Carbón mineral", "Energía solar"],
    respuesta_correcta: 3,
    explicacion:
      "La energía solar es inagotable a escala humana; el sol seguirá brillando unos 5.000 millones de años más.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta:
      "¿En qué continente se encuentra la selva amazónica, el 'pulmón del planeta'?",
    opciones: ["África", "Asia", "América del Sur", "Oceanía"],
    respuesta_correcta: 2,
    explicacion:
      "La Amazonía se extiende por 9 países sudamericanos y produce el 20 % del oxígeno mundial.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué regla ecológica resume el principio básico del reciclaje?",
    opciones: [
      "Reducir, Reutilizar, Reciclar",
      "Romper, Renovar, Reemplazar",
      "Recoger, Reparar, Revender",
      "Rechazar, Rotar, Restaurar",
    ],
    respuesta_correcta: 0,
    explicacion:
      "Las 3R priorizan reducir primero (consumir menos), luego reutilizar, y finalmente reciclar.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta:
      "¿Qué océano concentra la mayor 'isla de basura' de plástico del mundo?",
    opciones: [
      "Océano Atlántico",
      "Océano Índico",
      "Océano Pacífico",
      "Océano Ártico",
    ],
    respuesta_correcta: 2,
    explicacion:
      "El Gran Parche de Basura del Pacífico Norte tiene el doble del tamaño de Texas.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cómo se llama la capa que protege a la Tierra de los rayos UV?",
    opciones: ["Troposfera", "Estratosfera", "Capa de ozono", "Ionosfera"],
    respuesta_correcta: 2,
    explicacion:
      "La capa de ozono está en la estratosfera y filtra el 97-99 % de la radiación ultravioleta dañina.",
    nivel: "facil",
  },
  {
    tipo: "opcion_multiple",
    pregunta:
      "¿Cuál de estas acciones ahorra más agua en el hogar?",
    opciones: [
      "Cerrar el grifo mientras te cepillas los dientes",
      "Ducharse en lugar de bañarse en tina",
      "Regar el jardín de noche",
      "Usar lavadora solo cuando está llena",
    ],
    respuesta_correcta: 1,
    explicacion:
      "Una ducha de 5 min usa ~35 L; una tina llena usa ~150 L. ¡Cambiarse es un ahorro enorme!",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué animal es considerado 'ingeniero de ecosistemas' por construir represas naturales?",
    opciones: ["Nutria marina", "Castor", "Oso hormiguero", "Ornitorrinco"],
    respuesta_correcta: 1,
    explicacion:
      "Los castores construyen represas que crean humedales, hogar de cientos de otras especies.",
    nivel: "medio",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Cuál es la principal fuente de energía renovable usada en el mundo actualmente?",
    opciones: ["Solar", "Eólica", "Hidroeléctrica", "Geotérmica"],
    respuesta_correcta: 2,
    explicacion:
      "La energía hidroeléctrica representa cerca del 16 % de la electricidad mundial, la mayor fuente renovable.",
    nivel: "dificil",
  },
  {
    tipo: "opcion_multiple",
    pregunta: "¿Qué país produce más residuos plásticos por persona al año?",
    opciones: ["China", "India", "Estados Unidos", "Brasil"],
    respuesta_correcta: 2,
    explicacion:
      "EE. UU. genera unos 130 kg de plástico por persona al año, el más alto per cápita del mundo.",
    nivel: "dificil",
  },

  // ── VERDADERO / FALSO ──────────────────────────────────────────────────────
  {
    tipo: "verdadero_falso",
    pregunta: "El papel reciclado usa un 70 % menos de agua que el papel nuevo.",
    respuesta_correcta: true,
    explicacion:
      "¡Verdad! Reciclar papel ahorra agua, energía y árboles en comparación con fabricarlo desde cero.",
    nivel: "medio",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Los océanos producen más del 50 % del oxígeno que respiramos.",
    respuesta_correcta: true,
    explicacion:
      "El fitoplancton marino genera entre el 50 % y 80 % del oxígeno terrestre. ¡El mar nos da la vida!",
    nivel: "medio",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Apagar las luces al salir de un cuarto no tiene ningún impacto real en el medio ambiente.",
    respuesta_correcta: false,
    explicacion:
      "Falso. Si 1 millón de personas apagan una bombilla innecesaria, se ahorran toneladas de CO₂ al año.",
    nivel: "facil",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "El coral es un animal, no una planta.",
    respuesta_correcta: true,
    explicacion:
      "¡Correcto! Los corales son animales (pólipos) que viven en colonias y forman los arrecifes.",
    nivel: "medio",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Plantar un árbol cancela instantáneamente la huella de carbono de un viaje en avión.",
    respuesta_correcta: false,
    explicacion:
      "Falso. Un árbol puede tardar décadas en absorber la misma cantidad de CO₂ que emite un vuelo.",
    nivel: "dificil",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Los vehículos eléctricos no emiten ningún tipo de contaminación.",
    respuesta_correcta: false,
    explicacion:
      "Falso. Su huella depende de cómo se genera la electricidad que los carga; también generan polvo de frenos y neumáticos.",
    nivel: "dificil",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Ecuador es uno de los países con mayor biodiversidad por kilómetro cuadrado del planeta.",
    respuesta_correcta: true,
    explicacion:
      "¡Verdad! Ecuador tiene más de 1.600 especies de aves, 4.000 de orquídeas y miles de plantas únicas.",
    nivel: "facil",
  },
  {
    tipo: "verdadero_falso",
    pregunta:
      "El agua del grifo de las ciudades ecuatorianas es siempre segura para beber sin filtrar.",
    respuesta_correcta: false,
    explicacion:
      "Depende del sistema de cada ciudad. En muchas zonas rurales o periurbanas el agua requiere tratamiento adicional.",
    nivel: "medio",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Separar la basura en orgánica e inorgánica ayuda a reducir los gases del relleno sanitario.",
    respuesta_correcta: true,
    explicacion:
      "Cierto. Los residuos orgánicos mezclados producen metano; si se compostan por separado, se reduce ese gas.",
    nivel: "medio",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Una computadora en modo suspensión no consume nada de electricidad.",
    respuesta_correcta: false,
    explicacion:
      "Falso. El modo suspensión consume entre 1 y 6 vatios; apagar o hibernar consume mucho menos.",
    nivel: "facil",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "Los glaciares del Ecuador han perdido más de la mitad de su masa en el último siglo.",
    respuesta_correcta: true,
    explicacion:
      "Verdad. El Cotacachi ya no tiene glaciar y el Antisana y Cotopaxi han perdido entre 40 % y 60 % de su hielo.",
    nivel: "dificil",
  },
  {
    tipo: "verdadero_falso",
    pregunta: "La lluvia ácida es causada principalmente por la actividad de los volcanes.",
    respuesta_correcta: false,
    explicacion:
      "Aunque los volcanes contribuyen, la lluvia ácida es causada principalmente por emisiones industriales de SO₂ y NOₓ.",
    nivel: "dificil",
  },
];

async function seed() {
  const col = collection(db, "preguntas_trivia");
  let count = 0;
  for (const p of preguntas) {
    await addDoc(col, { ...p, activa: true, createdAt: new Date() });
    count++;
    console.log(`✅ ${count}/${preguntas.length} — ${p.pregunta.slice(0, 50)}…`);
  }
console.log(`\n🎉 ¡Listo! ${count} preguntas guardadas en Firestore.`);
} // ← agrega esta llave

seed().catch((err) => {
  console.error("❌ Error al poblar Firestore:", err);
  // process.exit(1);
});