import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="leaf" size={70} color="white" />
        <Text style={styles.titulo}>EcoHéroes</Text>
        <Text style={styles.subtitulo}>Aprende a cuidar el planeta</Text>
      </View>

      {/* Lecciones */}
      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>Lecciones</Text>

        <TouchableOpacity style={styles.tarjeta}>
          <Ionicons name="water" size={40} color="#2d7a2d" />
          <View style={styles.tarjetaTexto}>
            <Text style={styles.tarjetaTitulo}>Ahorro de Agua</Text>
            <Text style={styles.tarjetaDesc}>Aprende a usar el agua responsablemente</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tarjeta}>
          <Ionicons name="refresh-circle" size={40} color="#2d7a2d" />
          <View style={styles.tarjetaTexto}>
            <Text style={styles.tarjetaTitulo}>Reciclaje</Text>
            <Text style={styles.tarjetaDesc}>Separa y recicla correctamente</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tarjeta}>
          <Ionicons name="flash" size={40} color="#2d7a2d" />
          <View style={styles.tarjetaTexto}>
            <Text style={styles.tarjetaTitulo}>Energía Limpia</Text>
            <Text style={styles.tarjetaDesc}>Reduce tu huella de carbono</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tarjeta}>
          <Ionicons name="earth" size={40} color="#2d7a2d" />
          <View style={styles.tarjetaTexto}>
            <Text style={styles.tarjetaTitulo}>Biodiversidad</Text>
            <Text style={styles.tarjetaDesc}>Protege los ecosistemas naturales</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Reto del día */}
      <View style={styles.reto}>
        <Ionicons name="trophy" size={40} color="white" />
        <Text style={styles.retoTitulo}>Reto del día</Text>
        <Text style={styles.retoDesc}>No uses bolsas plásticas hoy</Text>
        <TouchableOpacity style={styles.retoBoton}>
          <Text style={styles.retoBotonTexto}>¡Lo acepto!</Text>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f7f0' },
  header: { alignItems: 'center', padding: 40, backgroundColor: '#2d7a2d' },
  titulo: { fontSize: 32, fontWeight: 'bold', color: 'white', marginTop: 10 },
  subtitulo: { fontSize: 16, color: '#c8e6c8', marginTop: 5 },
  seccion: { padding: 20 },
  seccionTitulo: { fontSize: 20, fontWeight: 'bold', color: '#2d7a2d', marginBottom: 15 },
  tarjeta: { backgroundColor: 'white', borderRadius: 12, padding: 15, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  tarjetaTexto: { marginLeft: 15, flex: 1 },
  tarjetaTitulo: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  tarjetaDesc: { fontSize: 13, color: '#666', marginTop: 3 },
  reto: { margin: 20, backgroundColor: '#2d7a2d', borderRadius: 12, padding: 20, alignItems: 'center' },
  retoTitulo: { fontSize: 18, fontWeight: 'bold', color: 'white', marginTop: 10 },
  retoDesc: { fontSize: 14, color: '#c8e6c8', marginTop: 8, textAlign: 'center' },
  retoBoton: { backgroundColor: 'white', borderRadius: 25, paddingVertical: 10, paddingHorizontal: 30, marginTop: 15 },
  retoBotonTexto: { color: '#2d7a2d', fontWeight: 'bold', fontSize: 16 },
});