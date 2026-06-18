import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/product';

export interface CartItem {
  product: Product;
  quantity: number;
}

const CART_KEY = '@my_app_cart';

export const CartService = {
  async getCart(): Promise<CartItem[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(CART_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Error al leer el carrito', e);
      return [];
    }
  },

  async addToCart(product: Product, quantity: number): Promise<void> {
    try {
      const cart = await this.getCart();
      const existingItemIndex = cart.findIndex(item => item.product.id === product.id);

      if (existingItemIndex >= 0) {
        cart[existingItemIndex].quantity += quantity;
      } else {
        cart.push({ product, quantity });
      }

      await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Error al agregar al carrito', e);
      throw e;
    }
  },
  
  async clearCart(): Promise<void> {
    await AsyncStorage.removeItem(CART_KEY);
  }
};
