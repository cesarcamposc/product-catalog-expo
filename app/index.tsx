import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, TextInput, RefreshControl, Alert } from 'react-native';
import { ProductCard } from '../src/components/ProductCard';
import { ProductService } from '../src/services/product.service';
import { Product } from '../src/types/product';
import { useNavigation } from 'expo-router';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    // Esconder el header nativo para usar nuestro propio diseño limpio
    navigation.setOptions({ headerShown: false });
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setError(null);
      const data = await ProductService.getProducts();
      setProducts(data);
      setFilteredProducts(data); 
    } catch (err) {
      setError('Hubo un problema al cargar los productos.');
      Alert.alert("Ups", "No pudimos actualizar la lista.");
    } finally {
      setLoading(false);
      setRefreshing(false); 
    }
  };

  const onRefresh = () => {
    setRefreshing(true); 
    setSearchQuery(''); 
    fetchProducts();    
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text); 
    if (text.trim() === '') {
      setFilteredProducts(products);
      return;
    }
    const filtered = products.filter(product => 
      product.title.toLowerCase().includes(text.toLowerCase()) || 
      product.category.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Cargando catálogo...</Text>
      </View>
    );
  }

  // Si hay búsqueda activa, mostramos formato de lista 1 columna
  const isSearching = searchQuery.trim().length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{isSearching ? 'Buscar Productos' : 'Productos'}</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar productos..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearch}
            autoCorrect={false}
          />
        </View>
      </View>

      {error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : filteredProducts.length === 0 && !loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay resultados para "{searchQuery}"</Text>
        </View>
      ) : (
        <FlatList
          key={isSearching ? 'list' : 'grid'} // Forzamos re-render si cambia de grilla a lista
          data={filteredProducts} 
          keyExtractor={(item) => item.id.toString()}
          numColumns={isSearching ? 1 : 2}
          renderItem={({ item }) => <ProductCard product={item} isList={isSearching} />}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={!isSearching ? styles.row : undefined}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              tintColor="#6366f1" 
              colors={['#6366f1']} 
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFC', // Fondo más claro y limpio
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FAFAFC',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F5', // Gris claro
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
    fontSize: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
  listContainer: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  }
});
