import { ModernAntiqua_400Regular, useFonts } from '@expo-google-fonts/modern-antiqua';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    ImageBackground,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');
const W = Math.min(width, 800);
const PLANET_SIZE = Math.min(W * 0.42, 280);
const BEE_SIZE = Math.min(W * 0.10, 50);
const CARD_IMG = Math.min(W * 0.13, 60);
const ROBOT_SIZE = Math.min(W * 0.15, 55);
const BTN_HEIGHT = Math.min(W * 0.14, 58);
const TITLE_SIZE = Math.min(W * 0.11, 72);

function Destello({ x, y, delay, size = 14 }: { x: number; y: number; delay: number; size?: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = setTimeout(() => {
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ])).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.85] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.2] });
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, opacity, transform: [{ scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 20 20">
        <Path d="M10 0 L11.5 8.5 L20 10 L11.5 11.5 L10 20 L8.5 11.5 L0 10 L8.5 8.5 Z" fill="#fff9c4" />
      </Svg>
    </Animated.View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({ ModernAntiqua_400Regular });

  const floatAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const beeLeftAnim = useRef(new Animated.Value(0)).current;
  const beeRightAnim = useRef(new Animated.Value(0)).current;
  const robotFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(floatAnim, { toValue: -12, duration: 2000, useNativeDriver: true }),
      Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(rotateAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: -1, duration: 2200, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: 0, duration: 1100, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(btnScale, { toValue: 1.04, duration: 900, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1, duration: 900, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(beeLeftAnim, { toValue: -6, duration: 900, useNativeDriver: true }),
      Animated.timing(beeLeftAnim, { toValue: 4, duration: 900, useNativeDriver: true }),
      Animated.timing(beeLeftAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(beeRightAnim, { toValue: 6, duration: 1000, useNativeDriver: true }),
      Animated.timing(beeRightAnim, { toValue: -4, duration: 1000, useNativeDriver: true }),
      Animated.timing(beeRightAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(robotFloat, { toValue: -3, duration: 800, useNativeDriver: true }),
      Animated.timing(robotFloat, { toValue: 3, duration: 800, useNativeDriver: true }),
    ])).start();
  }, []);

  if (!fontsLoaded) return null;

  const planetRotate = rotateAnim.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] });

  const features = [
    { img: require('../../assets/mariposa.png'), color: '#7c3aed', label: 'Misiones', desc: 'Completa retos\ny ayuda al planeta' },
    { img: require('../../assets/brote.png'), color: '#059669', label: 'Aprender', desc: 'Descubre y aprende\nsobre el medio ambiente' },
    { img: require('../../assets/trofeo.png'), color: '#b45309', label: 'Logros', desc: 'Gana medallas\ny desbloquea logros' },
  ];

  return (
    <ImageBackground
      source={require('../../assets/fondo.png')}
      style={styles.bg}
      resizeMode="cover"
    >
      <Destello x={width * 0.06} y={height * 0.10} delay={0} />
      <Destello x={width * 0.82} y={height * 0.08} delay={400} />
      <Destello x={width * 0.12} y={height * 0.45} delay={600} size={10} />
      <Destello x={width * 0.88} y={height * 0.38} delay={300} size={10} />
      <Destello x={width * 0.45} y={height * 0.05} delay={500} size={10} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Planeta */}
        <Animated.View style={{ transform: [{ translateY: floatAnim }, { rotate: planetRotate }] }}>
          <Image
            source={require('../../assets/planeta.png')}
            style={{ width: PLANET_SIZE, height: PLANET_SIZE }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Título */}
        <View style={styles.tituloRow}>
          <Text style={[styles.tituloEco, { fontSize: TITLE_SIZE }]}>Eco</Text>
          <Text style={[styles.tituloHeroes, { fontSize: TITLE_SIZE }]}>Héroes</Text>
        </View>

        {/* Eslogan */}
        <View style={styles.esloganRow}>
          <Animated.Image
            source={require('../../assets/abejamirizq.png')}
            style={[{ width: BEE_SIZE, height: BEE_SIZE }, { transform: [{ translateY: beeLeftAnim }] }]}
            resizeMode="contain"
          />
          <View style={styles.esloganBox}>
            <Text style={[styles.esloganText, { fontSize: Math.min(W * 0.036, 16) }]}>
              Pequeñas acciones, grandes cambios
            </Text>
          </View>
          <Animated.Image
            source={require('../../assets/abejamiderecha.png')}
            style={[{ width: BEE_SIZE, height: BEE_SIZE }, { transform: [{ translateY: beeRightAnim }] }]}
            resizeMode="contain"
          />
        </View>

        <Text style={[styles.subSlogan, { fontSize: Math.min(W * 0.033, 15) }]}>
          ¡Aprende jugando y protege nuestro hogar!
        </Text>

        {/* Tarjetas */}
        <View style={[styles.cardsRow, { gap: W * 0.025 }]}>
          {features.map((f) => (
            <View key={f.label} style={[styles.card, { borderRadius: W * 0.045 }]}>
              <Image source={f.img} style={{ width: CARD_IMG, height: CARD_IMG, marginBottom: 6 }} resizeMode="contain" />
              <Text style={[styles.cardLabel, { color: f.color, fontSize: Math.min(W * 0.032, 14) }]}>{f.label}</Text>
              <Text style={[styles.cardDesc, { fontSize: Math.min(W * 0.026, 12) }]}>{f.desc}</Text>
            </View>
          ))}
        </View>

        {/* Botón */}
        <Animated.View style={[styles.btnWrapper, { width: Math.min(W * 0.88, 420), transform: [{ scale: btnScale }] }]}>
          <TouchableOpacity
            onPress={() => router.push('/login')}
            activeOpacity={0.85}
            style={[styles.botonTouch, { borderRadius: BTN_HEIGHT / 2 }]}
          >
            <LinearGradient
              colors={['#6366f1', '#38bdf8', '#818cf8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.botonGradient, { height: BTN_HEIGHT, borderRadius: BTN_HEIGHT / 2 }]}
            >
              <Animated.Image
                source={require('../../assets/robot.png')}
                style={{
                  width: ROBOT_SIZE,
                  height: ROBOT_SIZE,
                  marginLeft: W * 0.02,
                  transform: [{ translateY: robotFloat }],
                }}
                resizeMode="contain"
              />
              <Text style={[styles.botonTexto, { fontSize: Math.min(W * 0.048, 22) }]}>
                ¡Comenzar aventura!
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: W * 0.06 }} />
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, width: '100%', height: '100%' },
  scroll: {
    alignItems: 'center',
    paddingTop: height * 0.04,
    paddingHorizontal: width * 0.04,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -PLANET_SIZE * 0.12,
    marginBottom: 4,
  },
  tituloEco: {
    fontFamily: 'ModernAntiqua_400Regular',
    color: '#16a34a',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  tituloHeroes: {
    fontFamily: 'ModernAntiqua_400Regular',
    color: '#2563eb',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  esloganRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  esloganBox: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  esloganText: {
    color: '#166534',
    fontWeight: '700',
    textAlign: 'center',
  },
  subSlogan: {
    color: '#1e3a5f',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
    textShadowColor: 'rgba(255,255,255,0.9)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  cardsRow: {
    flexDirection: 'row',
    marginTop: 12,
    width: '100%',
    maxWidth: 500,
  },
  card: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },
  cardLabel: { fontWeight: '800', textAlign: 'center', marginBottom: 3 },
  cardDesc: { color: '#4b5563', textAlign: 'center', lineHeight: 15 },
  btnWrapper: {
    marginTop: 16,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.40,
    shadowRadius: 16,
    elevation: 10,
  },
  botonTouch: { width: '100%', overflow: 'hidden' },
  botonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 20,
  },
  botonTexto: {
    color: 'white',
    fontWeight: '900',
    letterSpacing: 0.5,
    flex: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});