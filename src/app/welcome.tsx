import { useRouter } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

function HojaKawaii({ color = '#66bb6a' }) {
  return (
    <Svg width="35" height="35" viewBox="0 0 40 40">
      <Path d="M20 4 Q34 8 34 22 Q34 36 20 38 Q6 36 6 22 Q6 8 20 4Z" fill={color} />
      <Path d="M20 4 Q18 20 20 38" stroke="#388e3c" strokeWidth="1.5" fill="none" />
      <Path d="M20 15 Q26 18 28 24" stroke="#388e3c" strokeWidth="1" fill="none" strokeLinecap="round" />
      <Path d="M20 15 Q14 18 12 24" stroke="#388e3c" strokeWidth="1" fill="none" strokeLinecap="round" />
      <Circle cx="14" cy="18" r="2.5" fill="white" opacity="0.5" />
      <Circle cx="15" cy="19" r="1.2" fill="#2e7d32" />
      <Path d="M13 23 Q15 25 17 23" stroke="#2e7d32" strokeWidth="1" fill="none" strokeLinecap="round" />
      <Circle cx="12" cy="17" r="2" fill="#f48fb1" opacity="0.5" />
    </Svg>
  );
}

function FlorKawaii() {
  return (
    <Svg width="35" height="35" viewBox="0 0 40 40">
      <Ellipse cx="20" cy="10" rx="7" ry="9" fill="#f48fb1" />
      <Ellipse cx="30" cy="20" rx="9" ry="7" fill="#f48fb1" />
      <Ellipse cx="20" cy="30" rx="7" ry="9" fill="#f48fb1" />
      <Ellipse cx="10" cy="20" rx="9" ry="7" fill="#f48fb1" />
      <Circle cx="20" cy="20" r="9" fill="#ffeb3b" />
      <Circle cx="17" cy="19" r="2" fill="#555" />
      <Circle cx="23" cy="19" r="2" fill="#555" />
      <Circle cx="17.5" cy="18.5" r="0.8" fill="white" />
      <Circle cx="23.5" cy="18.5" r="0.8" fill="white" />
      <Path d="M16 24 Q20 27 24 24" stroke="#555" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <Circle cx="15" cy="17" r="2.5" fill="#f06292" opacity="0.5" />
    </Svg>
  );
}

function OlaKawaii() {
  return (
    <Svg width="35" height="35" viewBox="0 0 40 40">
      <Path d="M4 18 Q9 8 18 18 Q27 28 36 18" stroke="#4fc3f7" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Path d="M4 26 Q9 16 18 26 Q27 36 36 26" stroke="#80deea" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Circle cx="8" cy="14" r="3" fill="#b3e5fc" opacity="0.6" />
      <Circle cx="32" cy="14" r="2" fill="#b3e5fc" opacity="0.6" />
    </Svg>
  );
}

function EstrellaKawaii() {
  return (
    <Svg width="32" height="32" viewBox="0 0 40 40">
      <Path d="M20 3 L24 14 L36 14 L27 22 L30 34 L20 27 L10 34 L13 22 L4 14 L16 14 Z" fill="#ffeb3b" stroke="#f9a825" strokeWidth="1" />
      <Circle cx="16" cy="18" r="2" fill="#555" />
      <Circle cx="24" cy="18" r="2" fill="#555" />
      <Circle cx="16.5" cy="17.5" r="0.8" fill="white" />
      <Circle cx="24.5" cy="17.5" r="0.8" fill="white" />
      <Path d="M15 23 Q20 27 25 23" stroke="#555" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <Circle cx="13" cy="16" r="2.5" fill="#fff176" opacity="0.6" />
    </Svg>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.cloud1} />
      <View style={styles.cloud2} />
      <View style={styles.cloud3} />

      <View style={styles.content}>
        <View style={styles.planetContainer}>
          <Image
            source={require('../../../assets/planeta.png')}
            style={styles.planeta}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.titulo}>EcoHéroes</Text>
        <Text style={styles.eslogan}>"Pequeñas acciones,{'\n'}grandes cambios"</Text>

        <View style={styles.decoRow}>
          <HojaKawaii color="#66bb6a" />
          <FlorKawaii />
          <OlaKawaii />
          <EstrellaKawaii />
          <HojaKawaii color="#81c784" />
        </View>

        <TouchableOpacity style={styles.boton} onPress={() => router.push('/login')}>
          <Text style={styles.botonTexto}>¡Comenzar aventura!</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomWave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e0f7fa' },
  cloud1: { position: 'absolute', top: 40, left: -20, width: 130, height: 65, backgroundColor: 'white', borderRadius: 33, opacity: 0.7 },
  cloud2: { position: 'absolute', top: 20, left: 60, width: 90, height: 45, backgroundColor: 'white', borderRadius: 23, opacity: 0.5 },
  cloud3: { position: 'absolute', top: 60, right: -10, width: 110, height: 55, backgroundColor: 'white', borderRadius: 28, opacity: 0.6 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  planetContainer: { marginBottom: 10 },
  planeta: { width: 180, height: 180 },
  titulo: { fontSize: 42, fontWeight: '900', color: '#1a237e', letterSpacing: 1 },
  eslogan: { fontSize: 15, color: '#4a148c', textAlign: 'center', marginTop: 8, fontStyle: 'italic', lineHeight: 22 },
  decoRow: { flexDirection: 'row', gap: 8, marginVertical: 18, alignItems: 'center' },
  boton: { backgroundColor: '#ce93d8', paddingVertical: 16, paddingHorizontal: 50, borderRadius: 30, elevation: 8 },
  botonTexto: { color: 'white', fontSize: 18, fontWeight: '800' },
  bottomWave: { height: 80, backgroundColor: '#80deea', borderTopLeftRadius: 50, borderTopRightRadius: 50 },
});