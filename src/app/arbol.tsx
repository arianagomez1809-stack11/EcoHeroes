import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity } from "react-native";

export default function ArbolScreen() {
  const [respuestasCorrectas, setRespuestasCorrectas] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const cargarDatos = async () => {
        const total = Number(await AsyncStorage.getItem("respuestasCorrectas")) || 0;
        setRespuestasCorrectas(total);
      };
      cargarDatos();
    }, [])
  );

  let imagenArbol = require("../../assets/semilla.png");
  let estado = "Semilla";
  let siguiente = "Brote (15 respuestas)";

  if (respuestasCorrectas >= 15) {
    imagenArbol = require("../../assets/brote.png");
    estado = "Brote";
    siguiente = "Árbol Adulto (30 respuestas)";
  }
  if (respuestasCorrectas >= 30) {
    imagenArbol = require("../../assets/arbol_adulto.png");
    estado = "Árbol Adulto";
    siguiente = "Árbol Fondoso (50 respuestas)";
  }
  if (respuestasCorrectas >= 50) {
    imagenArbol = require("../../assets/arbol_fondoso.png");
    estado = "Árbol Fondoso";
    siguiente = "Árbol Sabio (75 respuestas)";
  }
  if (respuestasCorrectas >= 75) {
    imagenArbol = require("../../assets/arbol_sabio.png");
    estado = "Árbol Sabio";
    siguiente = "¡Nivel máximo alcanzado!";
  }

  return (
    <LinearGradient
      colors={["#D9F5FF", "#F4FCFF", "#F9FFF9"]}
      style={styles.container}
    >
      <TouchableOpacity style={styles.btnVolver} onPress={() => router.push("/home")}>
        <MaterialCommunityIcons name="arrow-left" size={22} color="#4A5D8F" />
      </TouchableOpacity>

      <Image source={imagenArbol} style={styles.arbol} resizeMode="contain" />

      <Text style={styles.titulo}>Mi Árbol Guardián</Text>
      <Text style={styles.subtitulo}>Cuida el planeta y haz crecer tu árbol</Text>

      <TouchableOpacity activeOpacity={0.9} style={[styles.card, styles.cardMenta]}>
        <Text style={styles.tituloCard}>Estado actual</Text>
        <Text style={styles.valorCard}>{estado}</Text>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.9} style={[styles.card, styles.cardAzul]}>
        <Text style={styles.tituloCard}>Respuestas correctas</Text>
        <Text style={styles.valorCard}>{respuestasCorrectas}</Text>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.9} style={[styles.card, styles.cardLila]}>
        <Text style={styles.tituloCard}>Próxima evolución</Text>
        <Text style={styles.valorCard}>{siguiente}</Text>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.9} style={[styles.card, styles.cardRosa]}>
        <Text style={styles.tituloCard}>Misión diaria</Text>
        <Text style={styles.textoInfo}>
          Responde una pregunta ambiental cada día para ayudar a crecer tu árbol.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonPregunta}
        onPress={() => router.push("/preguntas")}
      >
        <LinearGradient colors={["#84D8FF", "#9DE6D0"]} style={styles.botonGradiente}>
          <Text style={styles.textoBoton}>Responder pregunta del día</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  btnVolver: {
    position: "absolute",
    top: 55,
    left: 20,
    backgroundColor: "#D8F5E4",
    borderRadius: 14,
    padding: 10,
    zIndex: 10,
  },
  arbol: { width: 280, height: 280, marginBottom: 10 },
  titulo: { fontSize: 32, fontWeight: "bold", color: "#4A6FA5", marginBottom: 4 },
  subtitulo: { fontSize: 15, color: "#6B7280", marginBottom: 20 },
  card: {
    width: "88%",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 28,
    marginTop: 14,
    alignItems: "center",
    shadowColor: "#A5D8FF",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
  cardMenta: { backgroundColor: "#DDF8EA" },
  cardAzul:  { backgroundColor: "#DFF2FF" },
  cardLila:  { backgroundColor: "#EEE5FF" },
  cardRosa:  { backgroundColor: "#FFE6F3" },
  tituloCard: {
    fontSize: 14,
    fontWeight: "700",
    color: "#5E6C84",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  valorCard: { fontSize: 22, fontWeight: "bold", color: "#374151" },
  textoInfo: { fontSize: 16, color: "#4B5563", textAlign: "center", lineHeight: 22 },
  botonPregunta: { width: "88%", marginTop: 26 },
  botonGradiente: {
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    shadowColor: "#84D8FF",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  textoBoton: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
});