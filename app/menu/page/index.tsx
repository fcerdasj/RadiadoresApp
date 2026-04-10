import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Cargar los datos de prueba
import radiadoresData from '@/assets/data/radiadores.json';

// Tipo de dato
type Radiador = {
  id: string;
  marca: string;
  modelo: string;
  medida: string;
  precio: number;
  imagen: string;
  codigo: string;
};

export default function CatalogScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSizeSearchEnabled, setIsSizeSearchEnabled] = useState(false);

  // Convierte un string como "20 3/4" o "21" a decimal "20.75" o "21.0"
  const parseFraction = (str: string): number => {
    const parts = str.trim().split(/\s+/);
    let total = 0;
    for (const part of parts) {
      if (part.includes('/')) {
        const [num, den] = part.split('/');
        total += parseInt(num, 10) / parseInt(den, 10);
      } else {
        total += parseInt(part, 10);
      }
    }
    return total;
  };

  // Filtrado inteligente
  const filteredRadiadores = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return radiadoresData;

    return radiadoresData.filter((radiador: Radiador) => {
      // Búsqueda por texto en marca o modelo
      const matchMarca = radiador.marca.toLowerCase().includes(q);
      const matchModelo = radiador.modelo.toLowerCase().includes(q);

      let matchMedida = false;

      if (isSizeSearchEnabled) {
        const targetDim = parseFraction(q);

        // Si el usuario ingresó un número y se pudo parsear
        if (!isNaN(targetDim)) {
          // Separar las dimensiones (ej. "20 3/4 * 15 * 2") usando * o x
          const dims = radiador.medida.split(/[*xX]/);
          for (const d of dims) {
            const val = parseFraction(d);
            // Verificar tolerancia lógica +/- 1
            if (!isNaN(val) && Math.abs(val - targetDim) <= 1) {
              matchMedida = true;
              break;
            }
          }
        } else {
          // En caso de que se escriba algo extraño, igual intentar machear la medida entera a texto suelto
          matchMedida = radiador.medida.toLowerCase().includes(q);
        }
      }

      // Si el switch está activo, podrías querer buscar solo por tamaño.
      // Pero si se quiere buscar en todos, se deja el OR. 
      // Por defecto, si isSizeSearchEnabled es true, medirá las 3 condicionales. Si es false, solo las primeras 2.
      if (isSizeSearchEnabled) {
        return matchMedida; // Si forzamos a que "solo se busque por tamaño"
      }

      return matchMarca || matchModelo;
    });
  }, [searchQuery, isSizeSearchEnabled]);

  // Formateador de divisa costarricense
  const formatPrice = (price: number) => {
    return '₡ ' + price.toLocaleString('es-CR', { maximumFractionDigits: 0 });
  };

  const renderItem = ({ item }: { item: Radiador }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.brandText}>{item.marca}</Text>
        <Text style={styles.modelText}>{item.modelo}</Text>
        <Text style={styles.modelText}>{item.codigo}</Text>
        <View style={styles.infoRow}>
          <IconSymbol name="ruler.fill" size={16} color="#666" />
          <Text style={styles.infoText}>{item.medida}</Text>
        </View>
        <Text style={styles.priceText}>{formatPrice(item.precio)}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Buscador superior */}
      <View style={styles.searchContainer}>
        <IconSymbol name="magnifyingglass" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={isSizeSearchEnabled ? "Buscar medida (ej: 21)" : "Buscar modelo o marca"}
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <IconSymbol name="xmark.circle.fill" size={20} color="#ccc" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Filtrar solo por tamaño</Text>
        <Switch
          value={isSizeSearchEnabled}
          onValueChange={setIsSizeSearchEnabled}
          trackColor={{ false: '#E5E5EA', true: '#34C759' }}
          thumbColor={'#fff'}
        />
      </View>

      {/* Lista de radiadores */}
      <FlatList
        data={filteredRadiadores}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No se encontraron radiadores.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#000',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginRight: 10,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  image: {
    width: 100,
    height: '100%',
    backgroundColor: '#e1e1e1',
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  brandText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  modelText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#3A3A3C',
    marginLeft: 6,
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34C759', // Verde estilo premium
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
  },
});
