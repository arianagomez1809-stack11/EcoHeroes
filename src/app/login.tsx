import { ModernAntiqua_400Regular, useFonts } from "@expo-google-fonts/modern-antiqua";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ellipse, Path, Svg } from "react-native-svg";
import { auth } from "./config/firebase";

const Butterfly = ({ x = 0, y = 0, size = 30, color = "#FFB3C6" }: any) => (
  <Svg width={size} height={size} viewBox="0 0 30 30" style={{ position: "absolute", left: x, top: y }}>
    <Ellipse cx="10" cy="13" rx="9" ry="7" fill={color} opacity="0.7" transform="rotate(-20 10 13)" />
    <Ellipse cx="20" cy="13" rx="9" ry="7" fill={color} opacity="0.7" transform="rotate(20 20 13)" />
    <Ellipse cx="10" cy="18" rx="6" ry="5" fill={color} opacity="0.5" transform="rotate(10 10 18)" />
    <Ellipse cx="20" cy="18" rx="6" ry="5" fill={color} opacity="0.5" transform="rotate(-10 20 18)" />
    <Ellipse cx="15" cy="15" rx="2" ry="5" fill="#7B5EA7" />
    <Path d="M13 10 Q15 8 17 10" stroke="#7B5EA7" strokeWidth="1" fill="none" />
  </Svg>
);

const GoogleIcon = () => (
  <Svg width="20" height="20" viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </Svg>
);

export default function LoginScreen() {
  const [fontsLoaded] = useFonts({ ModernAntiqua_400Regular });
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const plantBounce = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(60)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const butterflyX1 = useRef(new Animated.Value(0)).current;
  const butterflyX2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(plantBounce, { toValue: -10, duration: 900, useNativeDriver: true }),
        Animated.timing(plantBounce, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
    Animated.parallel([
      Animated.timing(cardSlide, { toValue: 0, duration: 700, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(butterflyX1, { toValue: 20, duration: 2000, useNativeDriver: true }),
        Animated.timing(butterflyX1, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(butterflyX2, { toValue: -15, duration: 2500, useNativeDriver: true }),
        Animated.timing(butterflyX2, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleEmailAuth = async () => {
    if (!email || !password) return Alert.alert("¡Ups!", "Por favor completa todos los campos 🌱");
    if (isRegister && password !== confirmPassword)
      return Alert.alert("¡Ups!", "Las contraseñas no coinciden 🌸");
    setLoading(true);
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      router.replace("/home")
    } catch (e: any) {
      const msg =
        e.code === "auth/user-not-found" ? "No encontramos esa cuenta 🌿" :
        e.code === "auth/wrong-password" ? "Contraseña incorrecta 🍃" :
        e.code === "auth/email-already-in-use" ? "Ese correo ya está registrado 🌺" :
        e.code === "auth/invalid-email" ? "Correo no válido 🌼" :
        "Algo salió mal, intenta de nuevo 🌱";
      Alert.alert("¡Ups!", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      router.replace("/home") 
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded) return null;

  return (
    <LinearGradient colors={["#E8F5E9", "#B3E5FC", "#F8BBD9"]} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Animated.View style={{ transform: [{ translateX: butterflyX1 }] }}>
        <Butterfly x={20} y={80} size={35} color="#FFB3C6" />
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: butterflyX2 }] }}>
        <Butterfly x={300} y={120} size={28} color="#B3E5FC" />
      </Animated.View>
      <Butterfly x={60} y={200} size={20} color="#A8E6CF" />
      <Butterfly x={320} y={280} size={25} color="#FFE0B2" />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Flor animada */}
          <Animated.View style={[styles.plantContainer, { transform: [{ translateY: plantBounce }] }]}>
            <Image
              source={require("../../assets/flor.png")}
              style={{ width: 100, height: 100 }}
              resizeMode="contain"
            />
          </Animated.View>

          <View style={styles.titleRow}>
            <Text style={[styles.titleEco, { fontFamily: "ModernAntiqua_400Regular" }]}>Eco</Text>
            <Text style={[styles.titleHeroes, { fontFamily: "ModernAntiqua_400Regular" }]}>Héroes</Text>
          </View>

          {/* Subtítulo con hojita.png */}
          <View style={styles.subtitleRow}>
            <Text style={styles.subtitle}>
              {isRegister ? "¡Únete a la aventura! " : "¡Bienvenido de vuelta! "}
            </Text>
            <Image
              source={require("../../assets/hojita.png")}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </View>

          <Animated.View style={[styles.card, { transform: [{ translateY: cardSlide }], opacity: cardOpacity }]}>

            {/* Correo */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>
                <Ionicons name="mail" size={15} color="#546E7A" /> Correo electrónico
              </Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="tu@correo.com"
                  placeholderTextColor="#B0BEC5"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Contraseña */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>
                <Ionicons name="lock-closed" size={15} color="#546E7A" /> Contraseña
              </Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                <TextInput
                  style={[styles.inputWithIcon, { flex: 1 }]}
                  placeholder="••••••••"
                  placeholderTextColor="#B0BEC5"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#80CBC4"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirmar contraseña */}
            {isRegister && (
              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>
                  <Ionicons name="lock-closed" size={15} color="#546E7A" /> Confirmar contraseña
                </Text>
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="••••••••"
                    placeholderTextColor="#B0BEC5"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                  />
                </View>
              </View>
            )}

            {/* Botón principal */}
            <TouchableOpacity style={styles.mainBtn} onPress={handleEmailAuth} disabled={loading}>
              <LinearGradient colors={["#66BB6A", "#26A69A"]} style={styles.mainBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Image
                      source={
                        isRegister
                          ? require("../../assets/brote - cambiarcuenta.png")
                          : require("../../assets/cohete.png")
                      }
                      style={styles.btnIcon}
                      resizeMode="contain"
                    />
                    <Text style={styles.mainBtnText}>
                      {isRegister ? "¡Crear cuenta!" : "¡Entrar!"}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Divisor */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google */}
            <TouchableOpacity style={styles.googleBtn} disabled={loading}>
              <GoogleIcon />
              <Text style={styles.googleBtnText}>Continuar con Google (próximamente)</Text>
            </TouchableOpacity>

            {/* Invitado */}
            <TouchableOpacity style={styles.guestBtn} onPress={handleGuest} disabled={loading}>
              <Image
                source={require("../../assets/huellitas.png")}
                style={styles.btnIcon}
                resizeMode="contain"
              />
              <Text style={styles.guestBtnText}>Continuar como invitado</Text>
            </TouchableOpacity>

            {/* Toggle */}
            <TouchableOpacity onPress={() => setIsRegister(!isRegister)} style={styles.toggleRow}>
              <Text style={styles.toggleText}>
                {isRegister ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
                <Text style={styles.toggleLink}>
                  {isRegister ? "Inicia sesión" : "Regístrate"}
                </Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { alignItems: "center", paddingTop: 60, paddingHorizontal: 20 },
  plantContainer: { marginBottom: 8 },
  titleRow: { flexDirection: "row", alignItems: "baseline", marginBottom: 4 },
  titleEco: { fontSize: 42, color: "#2E7D32", letterSpacing: 1 },
  titleHeroes: { fontSize: 42, color: "#1565C0", letterSpacing: 1 },
  subtitleRow: { flexDirection: "row", alignItems: "center", marginBottom: 28 },
  subtitle: { fontSize: 16, color: "#546E7A", fontStyle: "italic" },
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 28,
    padding: 24,
    shadowColor: "#80DEEA",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  inputWrapper: { marginBottom: 16 },
  inputLabel: { fontSize: 13, color: "#546E7A", marginBottom: 6, fontWeight: "600" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F8E9",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#C8E6C9",
    paddingHorizontal: 12,
  },
  inputIcon: { marginRight: 8 },
  inputWithIcon: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#37474F",
  },
  eyeBtn: { padding: 6 },
  passwordRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  mainBtn: { borderRadius: 18, overflow: "hidden", marginTop: 4 },
  mainBtnGrad: {
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  btnIcon: { width: 50, height: 50 },
  mainBtnText: { color: "#fff", fontSize: 17, fontWeight: "700", letterSpacing: 0.5 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 18 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E0F2F1" },
  dividerText: { marginHorizontal: 12, color: "#90A4AE", fontSize: 13 },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#fff",
    marginBottom: 12,
    opacity: 0.6,
  },
  googleBtnText: { fontSize: 14, color: "#37474F", fontWeight: "600" },
  guestBtn: {
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#C8E6C9",
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  guestBtnText: { fontSize: 14, color: "#388E3C", fontWeight: "600" },
  toggleRow: { alignItems: "center" },
  toggleText: { fontSize: 14, color: "#78909C" },
  toggleLink: { color: "#26A69A", fontWeight: "700" },
});