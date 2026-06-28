import { ModernAntiqua_400Regular, useFonts } from "@expo-google-fonts/modern-antiqua";
import { Ionicons } from "@expo/vector-icons";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { Circle, Ellipse, Path, Svg } from "react-native-svg";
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

// Ícono SVG de cuenta existente (persona con check)
const IconoCuentaExiste = () => (
  <Svg width="16" height="16" viewBox="0 0 24 24">
    <Circle cx="12" cy="8" r="4" fill="#388E3C" />
    <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="#388E3C" />
    <Path d="M16 11 l2 2 l4-4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// Ícono SVG de cuenta nueva (persona con +)
const IconoCuentaNueva = () => (
  <Svg width="16" height="16" viewBox="0 0 24 24">
    <Circle cx="10" cy="8" r="4" fill="#1565C0" />
    <Path d="M2 20c0-4 3.6-7 8-7s8 3 8 7" fill="#1565C0" />
    <Path d="M19 11 v6 M16 14 h6" stroke="#1565C0" strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

// Ícono SVG de nueva cuenta para el botón "Regístrate"
const IconoRegistro = () => (
  <Svg width="18" height="18" viewBox="0 0 24 24">
    <Path d="M12 2C9.24 2 7 4.24 7 7s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5z" fill="#26A69A" />
    <Path d="M12 14c-5.33 0-8 2.67-8 4v2h11v-2c0-1.33-.67-2.67-2-3.33" fill="#26A69A" />
    <Path d="M18 14 v6 M15 17 h6" stroke="#26A69A" strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

type AuthStep = "inicio" | "password" | "register" | "forgotPassword";

export default function LoginScreen() {
  const [fontsLoaded] = useFonts({ ModernAntiqua_400Regular });
  const [step, setStep] = useState<AuthStep>("inicio");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [emailExists, setEmailExists] = useState<boolean | null>(null);

  const plantBounce = useRef(new Animated.Value(0)).current;
  const butterflyX1 = useRef(new Animated.Value(0)).current;
  const butterflyX2 = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "161908137055-o76ehm28oanfuduhra3jqm2h324d76ni.apps.googleusercontent.com",
    });
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(plantBounce, { toValue: -10, duration: 900, useNativeDriver: true }),
        Animated.timing(plantBounce, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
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

  const animateTransition = (fn: () => void) => {
    Animated.sequence([
      Animated.timing(cardOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    setTimeout(fn, 150);
  };

  const handleEmailChange = (t: string) => {
    setEmail(t);
    setError("");
    setEmailExists(null);
  };

  const handleEmailBlur = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) return;
    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      setEmailExists(methods.length > 0);
    } catch {
      setEmailExists(null);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try {
      await GoogleSignin.hasPlayServices();
      const { data } = await GoogleSignin.signIn();
      const credential = GoogleAuthProvider.credential(data?.idToken ?? null);
      await signInWithCredential(auth, credential);
      router.replace("/home");
    } catch (e: any) {
      setError("Error al iniciar con Google");
    } finally {
      setLoading(false);
    }
  };

  const handleContinuarEmail = async () => {
    if (!email) { setError("Ingresa tu correo electrónico"); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError("Correo no válido"); return; }
    setError("");
    setLoading(true);
    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      setLoading(false);
      if (methods.length > 0) {
        animateTransition(() => setStep("password"));
      } else {
        animateTransition(() => setStep("register"));
      }
    } catch (e: any) {
      setLoading(false);
      if (e.code === "auth/invalid-email") {
        setError("Correo no válido");
      } else {
        setError("Algo salió mal, intenta de nuevo");
      }
    }
  };

  const handleLogin = async () => {
    if (!password) { setError("Ingresa tu contraseña"); return; }
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/home");
    } catch (e: any) {
      if (e.code === "auth/wrong-password" || e.code === "auth/invalid-credential") {
        setError("Contraseña incorrecta. Inténtalo de nuevo");
      } else {
        setError("Algo salió mal, intenta de nuevo");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email) { setError("Ingresa tu correo electrónico"); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError("Correo no válido"); return; }
    if (!password) { setError("Crea una contraseña"); return; }
    if (password.length < 6) { setError("La contraseña debe tener al menos 6 caracteres"); return; }
    if (password !== confirmPassword) { setError("Las contraseñas no coinciden"); return; }
    setError("");
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.replace("/home");
    } catch (e: any) {
      if (e.code === "auth/email-already-in-use") {
        setError("Este correo ya está registrado");
      } else {
        setError("Algo salió mal, intenta de nuevo");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      router.replace("/home");
    } catch (e: any) {
      setError("Error al entrar como invitado");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) { setError("Ingresa tu correo electrónico"); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError("Correo no válido"); return; }
    setError("");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (e: any) {
      if (e.code === "auth/user-not-found") {
        setError("No encontramos una cuenta con ese correo");
      } else if (e.code === "auth/invalid-email") {
        setError("Correo no válido");
      } else {
        setError("Algo salió mal, intenta de nuevo");
      }
    } finally {
      setLoading(false);
    }
  };

  const volverAInicio = () => {
    setError("");
    setPassword("");
    setConfirmPassword("");
    setEmail("");
    setResetSent(false);
    setEmailExists(null);
    animateTransition(() => setStep("inicio"));
  };

  const irAOlvidoPassword = () => {
    setError("");
    setResetSent(false);
    animateTransition(() => setStep("forgotPassword"));
  };

  if (!fontsLoaded) return null;

  return (
    <LinearGradient
      colors={["#E8F5E9", "#B3E5FC", "#F8BBD9"]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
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

          <Animated.View style={[styles.plantContainer, { transform: [{ translateY: plantBounce }] }]}>
            <Image source={require("../../assets/flor.png")} style={{ width: 100, height: 100 }} resizeMode="contain" />
          </Animated.View>

          <View style={styles.titleRow}>
            <Text style={[styles.titleEco, { fontFamily: "ModernAntiqua_400Regular" }]}>Eco</Text>
            <Text style={[styles.titleHeroes, { fontFamily: "ModernAntiqua_400Regular" }]}>Héroes</Text>
          </View>

          <Animated.View style={[styles.card, { opacity: cardOpacity }]}>

            {/* ── INICIO ── */}
            {step === "inicio" && (
              <>
                <TouchableOpacity style={styles.googleBtn} onPress={handleGoogle} disabled={loading}>
                  {loading ? <ActivityIndicator color="#555" /> : (
                    <>
                      <GoogleIcon />
                      <Text style={styles.googleBtnText}>Continuar con Google</Text>
                    </>
                  )}
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>o</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.inputRow}>
                  <Ionicons name="mail-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="Introduce tu email"
                    placeholderTextColor="#B0BEC5"
                    value={email}
                    onChangeText={handleEmailChange}
                    onBlur={handleEmailBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                {/* Hint dinámico con íconos SVG */}
                {emailExists === true && (
                  <View style={styles.emailHintRow}>
                    <IconoCuentaExiste />
                    <Text style={styles.emailHintExiste}> Este correo ya tiene una cuenta.</Text>
                  </View>
                )}
                {emailExists === false && (
                  <View style={styles.emailHintRow}>
                    <IconoCuentaNueva />
                    <Text style={styles.emailHintNuevo}> Correo nuevo, puedes crear una cuenta.</Text>
                  </View>
                )}

                {error !== "" && <Text style={styles.errorText}>{error}</Text>}

                <TouchableOpacity style={styles.mainBtn} onPress={handleContinuarEmail} disabled={loading}>
                  <LinearGradient colors={["#1a1a2e", "#16213e"]} style={styles.mainBtnGrad}>
                    {loading
                      ? <ActivityIndicator color="#fff" />
                      : <Text style={styles.mainBtnText}>Continuar con correo electrónico</Text>
                    }
                  </LinearGradient>
                </TouchableOpacity>

                {/* Botón directo a registro SIN necesitar correo */}
                <TouchableOpacity
                  style={styles.registerLinkBtn}
                  onPress={() => animateTransition(() => setStep("register"))}
                  disabled={loading}
                >
                  <IconoRegistro />
                  <Text style={styles.registerLinkText}>
                    ¿No tienes cuenta?{" "}
                    <Text style={styles.registerLinkAccent}>Regístrate aquí</Text>
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.guestBtn} onPress={handleGuest} disabled={loading}>
                  <Image source={require("../../assets/huellitas.png")} style={styles.btnIconSmall} resizeMode="contain" />
                  <Text style={styles.guestBtnText}>Continuar como invitado</Text>
                </TouchableOpacity>

                <Text style={styles.legalText}>
                  Al continuar, aceptas los{" "}
                  <Text style={styles.legalLink}>Términos de uso</Text>
                </Text>
              </>
            )}

            {/* ── CONTRASEÑA ── */}
            {step === "password" && (
              <>
                <TouchableOpacity onPress={volverAInicio} style={styles.backRow}>
                  <Ionicons name="arrow-back" size={18} color="#546E7A" />
                  <Text style={styles.backText}>Volver</Text>
                </TouchableOpacity>

                <Text style={styles.stepTitle}>¡Bienvenido de vuelta!</Text>
                <Text style={styles.stepEmail}>{email}</Text>

                <View style={[styles.inputRow, { marginTop: 16 }]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.inputWithIcon, { flex: 1 }]}
                    placeholder="Contraseña"
                    placeholderTextColor="#B0BEC5"
                    value={password}
                    onChangeText={(t) => { setPassword(t); setError(""); }}
                    secureTextEntry={!showPassword}
                    autoFocus
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#80CBC4" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={irAOlvidoPassword} style={styles.forgotRow} disabled={loading}>
                  <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                </TouchableOpacity>

                {error !== "" && <Text style={styles.errorText}>{error}</Text>}

                <TouchableOpacity style={styles.mainBtn} onPress={handleLogin} disabled={loading}>
                  <LinearGradient colors={["#66BB6A", "#26A69A"]} style={styles.mainBtnGrad}>
                    {loading
                      ? <ActivityIndicator color="#fff" />
                      : <>
                          <Image source={require("../../assets/cohete.png")} style={styles.btnIconSmall} resizeMode="contain" />
                          <Text style={styles.mainBtnText}>¡Entrar!</Text>
                        </>
                    }
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}

            {/* ── REGISTRO ── */}
            {step === "register" && (
              <>
                <TouchableOpacity onPress={volverAInicio} style={styles.backRow}>
                  <Ionicons name="arrow-back" size={18} color="#546E7A" />
                  <Text style={styles.backText}>Volver</Text>
                </TouchableOpacity>

                <Text style={styles.stepTitle}>¡Crea tu cuenta!</Text>
                <Text style={styles.stepSubtitle}>Ingresa tus datos para registrarte</Text>

                {/* Correo en el registro */}
                <View style={[styles.inputRow, { marginTop: 16 }]}>
                  <Ionicons name="mail-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#B0BEC5"
                    value={email}
                    onChangeText={(t) => { setEmail(t); setError(""); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoFocus
                  />
                </View>

                <View style={[styles.inputRow, { marginTop: 12 }]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.inputWithIcon, { flex: 1 }]}
                    placeholder="Crea una contraseña"
                    placeholderTextColor="#B0BEC5"
                    value={password}
                    onChangeText={(t) => { setPassword(t); setError(""); }}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#80CBC4" />
                  </TouchableOpacity>
                </View>

                <View style={[styles.inputRow, { marginTop: 12 }]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.inputWithIcon, { flex: 1 }]}
                    placeholder="Confirma tu contraseña"
                    placeholderTextColor="#B0BEC5"
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); setError(""); }}
                    secureTextEntry={!showConfirmPassword}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#80CBC4" />
                  </TouchableOpacity>
                </View>

                {error !== "" && <Text style={styles.errorText}>{error}</Text>}

                <TouchableOpacity style={styles.mainBtn} onPress={handleRegister} disabled={loading}>
                  <LinearGradient colors={["#66BB6A", "#26A69A"]} style={styles.mainBtnGrad}>
                    {loading
                      ? <ActivityIndicator color="#fff" />
                      : <>
                          <Image source={require("../../assets/brote - cambiarcuenta.png")} style={styles.btnIconSmall} resizeMode="contain" />
                          <Text style={styles.mainBtnText}>¡Crear cuenta!</Text>
                        </>
                    }
                  </LinearGradient>
                </TouchableOpacity>

                {/* Enlace para quien ya tiene cuenta */}
                <TouchableOpacity
                  style={styles.registerLinkBtn}
                  onPress={() => animateTransition(() => setStep("inicio"))}
                >
                  <Ionicons name="person-outline" size={16} color="#26A69A" />
                  <Text style={styles.registerLinkText}>
                    ¿Ya tienes cuenta?{" "}
                    <Text style={styles.registerLinkAccent}>Inicia sesión</Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── OLVIDÉ MI CONTRASEÑA ── */}
            {step === "forgotPassword" && (
              <>
                <TouchableOpacity onPress={volverAInicio} style={styles.backRow}>
                  <Ionicons name="arrow-back" size={18} color="#546E7A" />
                  <Text style={styles.backText}>Volver</Text>
                </TouchableOpacity>

                {!resetSent ? (
                  <>
                    <Text style={styles.stepTitle}>Recupera tu contraseña</Text>
                    <Text style={styles.stepSubtitle}>
                      Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.
                    </Text>

                    <View style={[styles.inputRow, { marginTop: 16 }]}>
                      <Ionicons name="mail-outline" size={20} color="#80CBC4" style={styles.inputIcon} />
                      <TextInput
                        style={styles.inputWithIcon}
                        placeholder="Introduce tu email"
                        placeholderTextColor="#B0BEC5"
                        value={email}
                        onChangeText={(t) => { setEmail(t); setError(""); }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoFocus
                      />
                    </View>

                    {error !== "" && <Text style={styles.errorText}>{error}</Text>}

                    <TouchableOpacity style={styles.mainBtn} onPress={handleForgotPassword} disabled={loading}>
                      <LinearGradient colors={["#66BB6A", "#26A69A"]} style={styles.mainBtnGrad}>
                        {loading
                          ? <ActivityIndicator color="#fff" />
                          : <Text style={styles.mainBtnText}>Enviar enlace de recuperación</Text>
                        }
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text style={styles.stepTitle}>¡Revisa tu correo!</Text>
                    <Text style={styles.stepSubtitle}>
                      Te enviamos un enlace a {email} para restablecer tu contraseña. Si no lo ves, revisa también la carpeta de spam.
                    </Text>

                    <TouchableOpacity style={styles.mainBtn} onPress={volverAInicio}>
                      <LinearGradient colors={["#1a1a2e", "#16213e"]} style={styles.mainBtnGrad}>
                        <Text style={styles.mainBtnText}>Volver al inicio</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}

          </Animated.View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { alignItems: "center", paddingTop: 60, paddingHorizontal: 24 },
  plantContainer: { marginBottom: 8 },
  titleRow: { flexDirection: "row", alignItems: "baseline", marginBottom: 28 },
  titleEco: { fontSize: 42, color: "#2E7D32", letterSpacing: 1 },
  titleHeroes: { fontSize: 42, color: "#1565C0", letterSpacing: 1 },
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 28,
    padding: 24,
    shadowColor: "#80DEEA",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#fff",
    marginBottom: 4,
  },
  googleBtnText: { fontSize: 15, color: "#37474F", fontWeight: "600" },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E0F2F1" },
  dividerText: { marginHorizontal: 12, color: "#90A4AE", fontSize: 13 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  inputIcon: { marginRight: 8 },
  inputWithIcon: { flex: 1, paddingVertical: 14, fontSize: 15, color: "#37474F" },
  eyeBtn: { padding: 6 },
  errorText: { color: "#E53935", fontSize: 13, marginTop: 6, marginBottom: 4, marginLeft: 4 },
  emailHintRow: { flexDirection: "row", alignItems: "center", marginTop: 6, marginBottom: 2, marginLeft: 4 },
  emailHintExiste: { color: "#388E3C", fontSize: 12 },
  emailHintNuevo: { color: "#1565C0", fontSize: 12 },
  mainBtn: { borderRadius: 16, overflow: "hidden", marginTop: 16 },
  mainBtnGrad: {
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  mainBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  btnIconSmall: { width: 28, height: 28 },
  registerLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
  },
  registerLinkText: { fontSize: 13, color: "#90A4AE" },
  registerLinkAccent: { color: "#26A69A", fontWeight: "700" },
  guestBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: "#E8F5E9",
    borderWidth: 1.5,
    borderColor: "#C8E6C9",
    marginTop: 12,
  },
  guestBtnText: { fontSize: 14, color: "#388E3C", fontWeight: "600" },
  legalText: { fontSize: 12, color: "#90A4AE", textAlign: "center", marginTop: 16 },
  legalLink: { color: "#26A69A", fontWeight: "600" },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 },
  backText: { fontSize: 14, color: "#546E7A", fontWeight: "600" },
  stepTitle: { fontSize: 22, fontWeight: "700", color: "#2E7D32", marginBottom: 4 },
  stepSubtitle: { fontSize: 14, color: "#78909C", marginBottom: 4, lineHeight: 20 },
  stepEmail: { fontSize: 14, color: "#78909C", marginBottom: 4 },
  forgotRow: { alignSelf: "flex-end", marginTop: 8, marginBottom: 4 },
  forgotText: { fontSize: 13, color: "#26A69A", fontWeight: "600" },
});