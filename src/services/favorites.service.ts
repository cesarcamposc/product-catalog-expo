import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/product';

const FAVORITES_KEY = '@my_app_favorites';

export const FavoritesService = {
  async getFavorites(): Promise<Product[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Error al leer favoritos', e);
      return [];
    }
  },

  async toggleFavorite(product: Product): Promise<Product[]> {
    try {
      let currentFavorites = await this.getFavorites();
      const exists = currentFavorites.some(item => item.id === product.id);

      if (exists) {
        currentFavorites = currentFavorites.filter(item => item.id !== product.id);
      } else {
        currentFavorites.push(product);
      }

      const jsonValue = JSON.stringify(currentFavorites);
      await AsyncStorage.setItem(FAVORITES_KEY, jsonValue);

      return currentFavorites;
    } catch (e) {
      console.error('Error al guardar favorito', e);
      throw e;
    }
  }
};
