// scripts/seedRetos.ts
// Ejecutar UNA sola vez: npx ts-node scripts/seedRetos.ts

import { initializeApp } from "firebase/app";
import { doc, getFirestore, setDoc } from "firebase/firestore";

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

// ─── Retos base ────────────────────────────────────────────────────────────────
// Todos pensados para estudiantes de 9 a 16 años
// Sin necesidad de ayuda de adultos
// Realizables en casa o en la escuela

const retosBase = [
  // ── AGUA ──
  {
    titulo: "Cierra el grifo mientras te lavas los dientes",
    descripcion: "Dejar el grifo abierto al lavarse los dientes gasta hasta 12 litros. ¡Ciérralo mientras cepillas!",
    categoria: "agua",
    icono: "water-pump",
    instruccion: "Toma una foto del grifo cerrado mientras sostienes tu cepillo de dientes.",
    puntosTip: "Cerrar el grifo mientras te cepillas ahorra hasta 4,000 litros de agua al año. ¡Es un súper poder fácil!",
  },
  {
    titulo: "Lleva tu botella reutilizable a la escuela",
    descripcion: "Usar una botella propia evita tirar botellas plásticas de un solo uso.",
    categoria: "agua",
    icono: "bottle-water",
    instruccion: "Toma una foto de tu botella reutilizable llena y lista para ir a la escuela.",
    puntosTip: "Una botella reutilizable puede reemplazar más de 150 botellas plásticas al año.",
  },
  {
    titulo: "Reporta un grifo que gotea en tu casa",
    descripcion: "Un grifo que gotea puede desperdiciar hasta 30 litros al día. ¡Avísale a un adulto!",
    categoria: "agua",
    icono: "water-alert",
    instruccion: "Toma foto del grifo y escríbele un mensaje a tu mamá, papá o encargado avisando del problema.",
    puntosTip: "Solo con reparar un grifo que gotea se ahorran más de 10,000 litros al año.",
  },
  {
    titulo: "Riega las plantas con agua sobrante",
    descripcion: "El agua que sobra en tu vaso o botella puede usarse para regar las plantas en vez de tirarla.",
    categoria: "agua",
    icono: "watering-can",
    instruccion: "Toma una foto regando una planta con el agua sobrante de tu vaso.",
    puntosTip: "Reutilizar el agua de vasos y ollas para las plantas es una costumbre de los verdaderos eco-héroes.",
  },
  {
    titulo: "Dúchate en menos de 5 minutos",
    descripcion: "Las duchas largas gastan mucha agua. ¡Intenta bañarte rápido y eficiente!",
    categoria: "agua",
    icono: "shower",
    instruccion: "Pone un cronómetro antes de ducharte y toma foto cuando marque menos de 5 minutos al terminar.",
    puntosTip: "Reducir la ducha de 10 a 5 minutos ahorra hasta 50 litros de agua por baño.",
  },
  {
    titulo: "No desperdicies agua al lavar frutas",
    descripcion: "Lava las frutas en un recipiente con agua en lugar de dejar el grifo abierto.",
    categoria: "agua",
    icono: "food-apple",
    instruccion: "Toma foto lavando una fruta o verdura en un tazón con agua.",
    puntosTip: "Lavar con tazón en vez de grifo abierto ahorra hasta 8 litros por lavada.",
  },

  // ── ENERGÍA ──
  {
    titulo: "Apaga la luz al salir de tu cuarto",
    descripcion: "Cada vez que sales de un cuarto y apagas la luz, ahorras energía eléctrica.",
    categoria: "energia",
    icono: "lightbulb-off",
    instruccion: "Toma una foto del interruptor apagado al salir de tu cuarto.",
    puntosTip: "Si apagas las luces cada vez que sales, puedes ahorrar hasta un 15% en la factura de electricidad.",
  },
  {
    titulo: "Desconecta el cargador cuando no lo usas",
    descripcion: "Los cargadores conectados sin usar consumen energía aunque no estén cargando nada.",
    categoria: "energia",
    icono: "power-plug-off",
    instruccion: "Toma foto del cargador desconectado del enchufe.",
    puntosTip: "Un cargador 'vampiro' puede consumir hasta 10 kWh al año aunque no cargue nada.",
  },
  {
    titulo: "Baja el brillo de la pantalla de tu celular",
    descripcion: "Reducir el brillo al 50% puede alargar la batería y ahorrar energía.",
    categoria: "energia",
    icono: "brightness-5",
    instruccion: "Toma foto de la pantalla de ajustes mostrando el brillo reducido.",
    puntosTip: "La pantalla es el componente que más batería consume. Bajar el brillo es una de las mejores formas de ahorrar.",
  },
  {
    titulo: "Aprovecha la luz natural en casa",
    descripcion: "Abre cortinas y ventanas para iluminar con luz solar en vez de usar focos.",
    categoria: "energia",
    icono: "weather-sunny",
    instruccion: "Toma foto de un espacio iluminado por luz solar con las cortinas abiertas.",
    puntosTip: "La luz natural es gratuita, no contamina y además mejora tu estado de ánimo.",
  },
  {
    titulo: "Apaga el televisor cuando nadie lo ve",
    descripcion: "Dejar el televisor encendido de fondo desperdicia mucha energía.",
    categoria: "energia",
    icono: "television-off",
    instruccion: "Toma foto del control remoto apagando el televisor que estaba encendido sin nadie viendo.",
    puntosTip: "Un televisor en standby puede consumir hasta 150 kWh al año. ¡Apágalo del todo!",
  },
  {
    titulo: "Usa el ventilador en vez del aire acondicionado",
    descripcion: "El ventilador consume hasta 10 veces menos energía que el aire acondicionado.",
    categoria: "energia",
    icono: "fan",
    instruccion: "Toma foto del ventilador encendido en lugar del aire acondicionado.",
    puntosTip: "El aire acondicionado es uno de los mayores consumidores de energía en el hogar.",
  },

  // ── RECICLAJE ──
  {
    titulo: "Separa el plástico del resto de la basura",
    descripcion: "Poner el plástico en su propio recipiente ayuda a que pueda ser reciclado correctamente.",
    categoria: "reciclaje",
    icono: "recycle",
    instruccion: "Toma foto de una botella o bolsa plástica separada del resto de la basura.",
    puntosTip: "Solo el 9% del plástico del mundo se recicla. Separarlo correctamente hace una gran diferencia.",
  },
  {
    titulo: "Usa los dos lados del papel",
    descripcion: "Antes de botar una hoja, asegúrate de haberla usado por ambos lados.",
    categoria: "reciclaje",
    icono: "file-document",
    instruccion: "Toma foto de una hoja usada por los dos lados.",
    puntosTip: "Si todos usáramos el papel por ambos lados, reduciríamos el consumo de papel a la mitad.",
  },
  {
    titulo: "Lleva tu lonchera reutilizable a la escuela",
    descripcion: "Las loncheras de plástico o tela evitan el uso de bolsas desechables.",
    categoria: "reciclaje",
    icono: "bag-personal",
    instruccion: "Toma foto de tu lonchera reutilizable lista con tu almuerzo adentro.",
    puntosTip: "Una lonchera reutilizable puede reemplazar cientos de fundas plásticas al año.",
  },
  {
    titulo: "Reutiliza un frasco o envase vacío",
    descripcion: "Los frascos de vidrio o plástico pueden usarse para guardar lápices, monedas o plantas.",
    categoria: "reciclaje",
    icono: "bottle-tonic",
    instruccion: "Toma foto del envase reutilizado con su nuevo uso.",
    puntosTip: "Reutilizar es mejor que reciclar. Darle una segunda vida a un objeto ahorra energía y recursos.",
  },
  {
    titulo: "Recoge 5 basuras del patio o la calle",
    descripcion: "Recoger basura del suelo evita que llegue a ríos y océanos.",
    categoria: "reciclaje",
    icono: "trash-can",
    instruccion: "Toma foto de las 5 basuras que recogiste antes de depositarlas en el basurero.",
    puntosTip: "La basura en el suelo puede tardar hasta 500 años en degradarse. ¡Recogerla marca la diferencia!",
  },
  {
    titulo: "No uses pitillos plásticos hoy",
    descripcion: "Los pitillos (pajillas) son uno de los plásticos más dañinos para los animales marinos.",
    categoria: "reciclaje",
    icono: "cup-water",
    instruccion: "Toma foto de tu bebida sin pitillo, o con un pitillo de cartón o metal.",
    puntosTip: "Se usan 500 millones de pitillos al día en el mundo. Rechazarlos es un acto heroico.",
  },

  // ── NATURALEZA ──
  {
    titulo: "Planta una semilla en un vaso",
    descripcion: "Puedes hacer crecer una planta desde una semilla usando solo un vaso con tierra.",
    categoria: "naturaleza",
    icono: "sprout",
    instruccion: "Toma foto de tu vaso con la semilla plantada y la tierra húmeda.",
    puntosTip: "Las plantas purifican el aire y ayudan al planeta. ¡Tú puedes empezar con una semilla!",
  },
  {
    titulo: "Observa y fotografía un animal o planta silvestre",
    descripcion: "Conectar con la naturaleza nos recuerda por qué debemos cuidarla.",
    categoria: "naturaleza",
    icono: "leaf",
    instruccion: "Toma foto de un pájaro, insecto, flor o planta silvestre que encuentres hoy.",
    puntosTip: "Conocer los seres vivos de tu entorno es el primer paso para protegerlos.",
  },
  {
    titulo: "Cuida una planta que ya tienes en casa",
    descripcion: "Riégala, quítale hojas secas o ponla al sol. ¡Las plantas también necesitan atención!",
    categoria: "naturaleza",
    icono: "flower",
    instruccion: "Toma foto de la planta que cuidaste hoy.",
    puntosTip: "Una sola planta puede mejorar el aire de tu cuarto y reducir el estrés.",
  },
  {
    titulo: "No pisotees el pasto ni las plantas al caminar",
    descripcion: "Caminar por los senderos protege la vegetación que hay alrededor.",
    categoria: "naturaleza",
    icono: "walk",
    instruccion: "Toma foto de un camino o sendero que seguiste para no pisar las plantas.",
    puntosTip: "El pasto y las plantas pequeñas son parte del ecosistema. Protegerlos cuesta cero esfuerzo.",
  },
  {
    titulo: "Aprende el nombre de un árbol o planta de tu barrio",
    descripcion: "Identificar las plantas de tu entorno te conecta con la naturaleza local.",
    categoria: "naturaleza",
    icono: "tree",
    instruccion: "Toma foto del árbol o planta y escribe su nombre en un papel que aparezca en la foto.",
    puntosTip: "Ecuador tiene una de las mayores biodiversidades del mundo. ¡Conócela!",
  },
  {
    titulo: "No tires basura cerca de ríos o parques",
    descripcion: "La basura cerca del agua contamina fuentes que usamos todos.",
    categoria: "naturaleza",
    icono: "waves",
    instruccion: "Toma foto de un espacio natural o río cercano sin basura gracias a ti.",
    puntosTip: "El 80% de la basura marina viene de tierra. Cada acción cerca de ríos y parques importa.",
  },

  // ── TRANSPORTE ──
  {
    titulo: "Camina o ve en bici a la tienda más cercana",
    descripcion: "Ir a pie o en bicicleta en distancias cortas evita emisiones de CO2.",
    categoria: "transporte",
    icono: "walk",
    instruccion: "Toma foto de tu llegada caminando o en bici a la tienda o destino.",
    puntosTip: "Si todos camináramos los trayectos cortos, se reducirían millones de toneladas de CO2 al año.",
  },
  {
    titulo: "Usa el transporte público hoy",
    descripcion: "El bus o metro mueve a muchas personas a la vez, contaminando mucho menos que autos individuales.",
    categoria: "transporte",
    icono: "bus",
    instruccion: "Toma foto dentro o fuera del bus o transporte público que usaste.",
    puntosTip: "Un bus sustituye a más de 40 autos en la calle. ¡Cada pasajero ayuda!",
  },
  {
    titulo: "Organiza una caminata al colegio con amigos",
    descripcion: "Ir caminando al colegio en grupo es seguro, saludable y ecológico.",
    categoria: "transporte",
    icono: "account-group",
    instruccion: "Toma foto del grupo caminando hacia el colegio.",
    puntosTip: "Caminar 30 minutos al día mejora tu salud y reduce la huella de carbono.",
  },
  {
    titulo: "No pidas que te lleven en carro si puedes ir a pie",
    descripcion: "Cuando el destino está cerca, caminar es la opción más ecológica.",
    categoria: "transporte",
    icono: "shoe-print",
    instruccion: "Toma foto de tu camino a pie hacia el destino al que normalmente vas en carro.",
    puntosTip: "Los autos en trayectos cortos son los que más contaminan porque el motor no llega a temperatura óptima.",
  },

  // ── ALIMENTACIÓN ──
  {
    titulo: "Come una fruta o verdura de snack hoy",
    descripcion: "Cambiar los snacks procesados por frutas o verduras es mejor para ti y para el planeta.",
    categoria: "alimentacion",
    icono: "food-apple",
    instruccion: "Toma foto de la fruta o verdura que comiste como snack.",
    puntosTip: "Producir frutas y verduras genera muchas menos emisiones que los snacks procesados.",
  },
  {
    titulo: "No desperdicies comida en tu plato",
    descripcion: "Sirve solo lo que puedas comer. El desperdicio de alimentos es uno de los problemas ambientales más grandes.",
    categoria: "alimentacion",
    icono: "food",
    instruccion: "Toma foto de tu plato completamente vacío al terminar de comer.",
    puntosTip: "Un tercio de toda la comida del mundo se desperdicia. Si terminamos el plato, marcamos la diferencia.",
  },
  {
    titulo: "Lleva tu almuerzo de casa en vez de comprar empacado",
    descripcion: "Traer comida de casa en contenedor reutilizable evita plásticos desechables.",
    categoria: "alimentacion",
    icono: "food-variant",
    instruccion: "Toma foto de tu almuerzo casero en su envase reutilizable.",
    puntosTip: "Cada almuerzo en envase reutilizable puede evitar hasta 3 paquetes plásticos.",
  },
  {
    titulo: "Prueba un día sin carne ni pollo",
    descripcion: "La producción de carne genera muchos gases de efecto invernadero. ¡Un día sin carne ayuda!",
    categoria: "alimentacion",
    icono: "food-fork-drink",
    instruccion: "Toma foto de tu comida de hoy sin carne ni pollo.",
    puntosTip: "Comer un día sin carne a la semana reduce tu huella de carbono en un 7%.",
  },
  {
    titulo: "Come en plato de verdad, no en desechable",
    descripcion: "Usar platos y vasos reutilizables evita la basura de los desechables.",
    categoria: "alimentacion",
    icono: "silverware-variant",
    instruccion: "Toma foto de tu comida servida en un plato de cerámica o vidrio.",
    puntosTip: "Un plato reutilizable puede sustituir a miles de platos desechables durante su vida útil.",
  },
  {
    titulo: "Guarda los sobrantes de comida para después",
    descripcion: "Los sobrantes en recipiente pueden ser el almuerzo o cena del día siguiente.",
    categoria: "alimentacion",
    icono: "fridge",
    instruccion: "Toma foto de los sobrantes guardados en un recipiente con tapa en la nevera.",
    puntosTip: "Guardar sobrantes evita cocinar de nuevo y reduce el desperdicio de alimentos.",
  },
];

// ─── Mapeo de iconos por categoría (para completar los 365 días rotando) ──────

const ICONO_SET_CATEGORIA: Record<string, string[]> = {
  agua: ["water-pump", "bottle-water", "water-alert", "watering-can", "shower", "food-apple", "cup-water", "water-outline"],
  energia: ["lightbulb-off", "power-plug-off", "brightness-5", "weather-sunny", "television-off", "fan", "battery-charging", "flash"],
  reciclaje: ["recycle", "file-document", "bag-personal", "bottle-tonic", "trash-can", "cup-water", "delete-sweep", "package-variant"],
  naturaleza: ["sprout", "leaf", "flower", "walk", "tree", "waves", "bee", "butterfly"],
  transporte: ["walk", "bus", "account-group", "shoe-print", "bicycle", "train", "skateboarding", "rollerblade"],
  alimentacion: ["food-apple", "food", "food-variant", "food-fork-drink", "silverware-variant", "fridge", "bowl-mix", "fruit-watermelon"],
};

// ─── Generar los 365 retos ────────────────────────────────────────────────────

async function seedRetos() {
  console.log("🌱 Iniciando carga de 365 retos...");

  for (let dia = 1; dia <= 365; dia++) {
    const retoBase = retosBase[(dia - 1) % retosBase.length];
    const categoria = retoBase.categoria;
    const iconos = ICONO_SET_CATEGORIA[categoria];
    const icono = iconos[(dia - 1) % iconos.length];

    const retoId = `dia_${String(dia).padStart(3, "0")}`;
    const reto = {
      dia,
      titulo: retoBase.titulo,
      descripcion: retoBase.descripcion,
      categoria: retoBase.categoria,
      icono,                        // nombre del ícono de MaterialCommunityIcons
      iconoSet: "MaterialCommunityIcons",
      instruccion: retoBase.instruccion,
      puntosTip: retoBase.puntosTip,
    };

    await setDoc(doc(db, "retos", retoId), reto);
    if (dia % 50 === 0) console.log(`✅ ${dia}/365 retos subidos...`);
  }

  console.log("🎉 ¡365 retos cargados exitosamente en Firestore!");
  process.exit(0);
}

seedRetos().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});