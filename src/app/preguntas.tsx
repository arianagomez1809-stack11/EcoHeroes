import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { preguntas } from "../data/preguntas";

export default function PreguntasScreen() {
  const preguntaActual = preguntas[0];

  const pregunta = preguntaActual.pregunta;
  const correcta = preguntaActual.correcta;
  const opciones = preguntaActual.opciones;

  const [mensaje, setMensaje] = useState("");
  const [esCorrecta, setEsCorrecta] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  const responder = async (respuesta: string) => {
    try {
      const hoy = new Date().toDateString();

      const ultimaFecha = await AsyncStorage.getItem("ultimaPregunta");

      if (ultimaFecha === hoy) {
        setMensaje("Ya respondiste la pregunta de hoy. Regresa mañana.");
        setEsCorrecta(false);
        return;
      }

      if (respuesta === correcta) {
        const total =
          Number(await AsyncStorage.getItem("respuestasCorrectas")) || 0;

        await AsyncStorage.setItem("respuestasCorrectas", String(total + 1));
        await AsyncStorage.setItem("ultimaPregunta", hoy);

        setMensaje("¡Correcto! Tu Árbol Guardián ha crecido.");
        setEsCorrecta(true);
        setBloqueado(true);
      } else {
        await AsyncStorage.setItem("ultimaPregunta", hoy);
        setMensaje("Incorrecto. Inténtalo nuevamente mañana.");
        setEsCorrecta(false);
        setBloqueado(true);
      }
    } catch (error) {
      console.log(error);
      setMensaje("Ocurrió un error al guardar la respuesta.");
      setEsCorrecta(false);
    }
  };

  return (
    <LinearGradient
      colors={["#DDF4FF", "#E6FFF5", "#FBEAFF"]}
      style={styles.container}
    >
      <TouchableOpacity
        style={styles.botonVolver}
        onPress={() => router.push("/arbol")}
      >
        <Ionicons name="arrow-back" size={28} color="#4A5D8F" />
      </TouchableOpacity>

      <Text style={styles.titulo}>Pregunta del Día</Text>

      <View style={styles.cardPregunta}>
        <Text style={styles.pregunta}>{pregunta}</Text>
      </View>

      {opciones.map((opcion, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.boton, bloqueado && styles.botonBloqueado]}
          disabled={bloqueado}
          onPress={() => responder(opcion)}
        >
          <Text style={styles.textoBoton}>{opcion}</Text>
        </TouchableOpacity>
      ))}

      {mensaje !== "" && (
        <View
          style={[
            styles.resultado,
            { backgroundColor: esCorrecta ? "#DDF7E5" : "#FFE1E1" },
          ]}
        >
          <Text
            style={[
              styles.textoResultado,
              { color: esCorrecta ? "#1E7A43" : "#C0392B" },
            ]}
          >
            {mensaje}
          </Text>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  botonVolver: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#D8F5E4",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
    alignSelf: "flex-start",
  },

  titulo: {
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    color: "#3F63A8",
    marginBottom: 25,
  },

  cardPregunta: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },

  pregunta: {
    textAlign: "center",
    fontSize: 20,
    color: "#2D3E50",
    fontWeight: "600",
  },

  boton: {
    backgroundColor: "#CFE8F7",
    padding: 18,
    borderRadius: 20,
    marginBottom: 12,
  },

  botonBloqueado: {
    opacity: 0.6,
  },

  textoBoton: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    color: "#2D3E50",
  },

  resultado: {
    marginTop: 25,
    padding: 18,
    borderRadius: 20,
  },

  textoResultado: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
});