import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Product } from '../types/product';
import { useRouter } from 'expo-router';

interface ProductCardProps {
  product: Product;
  isList?: boolean; // Para cambiar el diseño cuando estemos buscando
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width / 2 - 25; // 2 columnas con padding

export const ProductCard = ({ product, isList = false }: ProductCardProps) => {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/product/${product.id}`); 
  };

  if (isList) {
    // Diseño de lista (Para la vista de búsqueda)
    return (
      <TouchableOpacity style={styles.listCard} onPress={handlePress} activeOpacity={0.8}>
        <View style={styles.listImageContainer}>
          <Image source={{ uri: product.image }} style={styles.listImage} resizeMode="contain" />
        </View>
        <View style={styles.listInfo}>
          <Text style={styles.title} numberOfLines={2}>{product.title}</Text>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  // Diseño de grilla (Para el Home)
  return (
    <TouchableOpacity style={styles.gridCard} onPress={handlePress} activeOpacity={0.8}>
      <View style={styles.gridImageContainer}>
        <Image source={{ uri: product.image }} style={styles.gridImage} resizeMode="contain" />
      </View>
      <View style={styles.gridInfo}>
        <Text style={styles.title} numberOfLines={1}>{product.title}</Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // --- Estilos para la Grilla (Home) ---
  gridCard: {
    width: CARD_WIDTH,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 15,
    marginHorizontal: 5,
    overflow: 'hidden',
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    padding: 15,
  },
  gridImageContainer: {
    height: 120,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridInfo: {
    justifyContent: 'center',
  },
  
  // --- Estilos para la Lista (Búsqueda) ---
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  listImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 5,
    marginRight: 15,
  },
  listImage: {
    width: '100%',
    height: '100%',
  },
  listInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  // --- Estilos Comunes ---
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
});
