# ✅ PASO 2: CONSUMO DE APIs - COMPLETADO

## 🎯 OBJETIVO ALCANZADO

Creamos un **servicio profesional** que comunica la aplicación con la API FakeStore.

---

## 📋 CHECKLIST - LO QUE HICIMOS

### ✅ Archivo Creado: `src/services/products.service.ts`

Este archivo contiene 5 métodos principales:

```typescript
✓ getProducts()                    → GET /products (todos)
✓ getProductById(id)               → GET /products/{id} (uno)
✓ getProductsByCategory(category)  → GET /products/category/{category}
✓ getCategories()                  → GET /products/categories
✓ getProductsWithRetry()           → GET /products (con reintentos)
```

### ✅ Conceptos Aprendidos

| Concepto         | Significado                                        |
| ---------------- | -------------------------------------------------- |
| `async`          | Función que puede esperar operaciones asincrónicas |
| `await`          | Espera a que una Promise se resuelva               |
| `try/catch`      | Manejo de errores en código asincrónico            |
| `Promise<T>`     | Promesa de devolver tipo T en el futuro            |
| `axios.get<T>()` | Request GET tipado a T                             |
| Interceptadores  | Código que se ejecuta antes/después de requests    |
| Validaciones     | Verificar inputs antes de procesar                 |

### ✅ Actualizado: `src/services/index.ts`

```typescript
export {
  getProducts,
  getProductById,
  getProductsByCategory,
  getCategories,
  getProductsWithRetry,
} from "./products.service";
```

Ahora puedes importar así:

```typescript
import { getProducts, getProductById } from "@/services";
```

---

## 🔑 5 MÉTODOS EXPLICADOS

### Método 1: `getProducts()`

```typescript
export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await api.get<Product[]>(API_CONFIG.ENDPOINTS.PRODUCTS);
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};
```

**Resumen:**

- Obtiene TODOS los productos
- URL: `https://fakestoreapi.com/products`
- Devuelve: Array de Product[]
- Maneja errores: try/catch

---

### Método 2: `getProductById(id)`

```typescript
export const getProductById = async (id: number): Promise<Product> => {
  try {
    if (!id || id < 1) {
      throw new Error("ID de producto inválido");
    }
    const response = await api.get<Product>(
      API_CONFIG.ENDPOINTS.PRODUCT_BY_ID(id),
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    throw error;
  }
};
```

**Resumen:**

- Obtiene UN producto por ID
- Valida que ID sea válido
- URL: `https://fakestoreapi.com/products/5`
- Devuelve: Un Product específico

---

### Método 3: `getProductsByCategory(category)`

```typescript
export const getProductsByCategory = async (
  category: string,
): Promise<Product[]> => {
  try {
    if (!category || category.trim() === "") {
      throw new Error("Categoría inválida");
    }
    const response = await api.get<Product[]>(
      API_CONFIG.ENDPOINTS.PRODUCTS_BY_CATEGORY(category),
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching products by category ${category}:`, error);
    throw error;
  }
};
```

**Resumen:**

- Obtiene productos de UNA categoría
- Valida que categoría no sea vacía
- URL: `https://fakestoreapi.com/products/category/electronics`
- Devuelve: Array de Product[]

---

### Método 4: `getCategories()`

```typescript
export const getCategories = async (): Promise<string[]> => {
  try {
    const response = await api.get<string[]>(API_CONFIG.ENDPOINTS.CATEGORIES);
    return response.data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
};
```

**Resumen:**

- Obtiene lista de categorías disponibles
- URL: `https://fakestoreapi.com/products/categories`
- Devuelve: Array de string[]
- Devuelve: `['electronics', 'jewelery', "men's clothing", "women's clothing"]`

---

### Método 5: `getProductsWithRetry(maxRetries)`

```typescript
export const getProductsWithRetry = async (
  maxRetries: number = API_CONFIG.RETRY_ATTEMPTS,
): Promise<Product[]> => {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const products = await getProducts();
      return products;
    } catch (error) {
      lastError = error as Error;
      console.warn(
        `Intento ${attempt + 1}/${maxRetries} falló. Reintentando...`,
      );

      if (attempt < maxRetries - 1) {
        await new Promise((resolve) =>
          setTimeout(resolve, API_CONFIG.RETRY_DELAY),
        );
      }
    }
  }

  throw lastError || new Error("No se pudieron obtener los productos");
};
```

**Resumen:**

- Intenta 3 veces (configurable)
- Espera 1 segundo entre intentos
- Útil para conexiones lentas/inestables
- Devuelve: Product[] si algún intento funciona

---

## 🌐 FLUJO COMPLETO

```
Usuario abre HomeScreen
           ↓
HomeScreen necesita productos
           ↓
Llama: const products = await getProducts()
           ↓
getProducts() crea request
           ↓
axios.get() hace GET a /products
           ↓
Interceptor REQUEST ejecuta
           ↓
Request viaja por internet
           ↓
FakeStore API recibe y procesa
           ↓
FakeStore devuelve response 200 OK + datos
           ↓
Interceptor RESPONSE valida
           ↓
Devuelve response.data
           ↓
HomeScreen recibe productos
           ↓
HomeScreen actualiza estado
           ↓
React re-renderiza con datos
           ↓
¡Usuario ve los productos! 🎉
```

---

## 💡 DIFERENCIA CLAVE: ANTES vs AHORA

### ANTES (Sin servicio)

```typescript
// HomeScreen.tsx - 30 líneas
const [products, setProducts] = useState([]);

useEffect(() => {
  (async () => {
    try {
      const response = await axios.get("https://fakestoreapi.com/products", {
        timeout: 10000,
      });
      setProducts(response.data);
    } catch (error) {
      // manejo de errores
    }
  })();
}, []);
```

❌ Código duplicado en cada pantalla  
❌ Si API cambia, cambias 5 pantallas  
❌ Difícil de testear

### AHORA (Con servicio)

```typescript
// HomeScreen.tsx - 5 líneas
const [products, setProducts] = useState([]);

useEffect(() => {
  getProducts().then(setProducts).catch(console.error);
}, []);
```

✅ Código centralizado  
✅ Si API cambia, cambias 1 archivo  
✅ Fácil de testear

---

## 🎓 CONCEPTOS PROFESIONALES

### 1. Separación de Responsabilidades

```
HomeScreen     → Solo UI
    ↓
useProducts    → Lógica de datos (en PASO 3)
    ↓
getProducts()  → Request HTTP
    ↓
api.ts         → Configuración axios
```

### 2. Tipado Fuerte

```typescript
// TypeScript detecta errores:
const products = await getProducts();
products.map((p) => p.title); // ✅ Correcto
products.map((p) => p.noExiste); // ❌ Error inmediato
```

### 3. Manejo de Errores Robusto

```typescript
try {
  const data = await getProducts();
} catch (error) {
  // Conexión fallida, timeout, etc
  // Manejamos profesionalmente
}
```

### 4. Validaciones

```typescript
if (!id || id < 1) {
  throw new Error("ID inválido");
}
// Evita requests inútiles a la API
```

### 5. Centralización

```typescript
API_CONFIG.BASE_URL = "https://...";
// Un solo lugar para cambiar URLs
```

---

## 🧪 VALIDACIÓN

Para verificar que todo funciona:

```bash
# Prueba mental:

1. ¿Puedo importar getProducts desde @/services?
   ✓ Sí, está en services/index.ts

2. ¿Está tipado correctamente?
   ✓ Sí, Promise<Product[]>

3. ¿Maneja errores?
   ✓ Sí, try/catch

4. ¿Está centralizado?
   ✓ Sí, un archivo

5. ¿Es reutilizable?
   ✓ Sí, 5+ pantallas lo pueden usar
```

---

## 📊 COMPARACIÓN: MÉTODOS

| Método                                 | Para qué              | URL                                |
| -------------------------------------- | --------------------- | ---------------------------------- |
| `getProducts()`                        | Home (todos)          | GET /products                      |
| `getProductById(5)`                    | Detalle de producto 5 | GET /products/5                    |
| `getProductsByCategory('electronics')` | Filtrar por categoría | GET /products/category/electronics |
| `getCategories()`                      | Llenar dropdown       | GET /products/categories           |
| `getProductsWithRetry()`               | Conexión lenta        | GET /products (con reintentos)     |

---

## ❌ ERRORES COMUNES EN ESTE PASO

### Error 1: Olvidar `await`

```typescript
// ❌ Mal
const response = api.get(...);  // response es Promise
return response.data;  // undefined

// ✅ Bien
const response = await api.get(...);
return response.data;  // datos reales
```

### Error 2: No exportar desde index.ts

```typescript
// ❌ Mal
import { getProducts } from "@/services/products.service";

// ✅ Bien
import { getProducts } from "@/services";
```

### Error 3: Olvidar tipos

```typescript
// ❌ Mal
const getProducts = async () => {...}  // ¿Qué devuelve?

// ✅ Bien
const getProducts = async (): Promise<Product[]> => {...}
```

### Error 4: No manejar errores

```typescript
// ❌ Mal
const getProducts = async () => {
  const response = await api.get(...);  // Si falla → crash
  return response.data;
};

// ✅ Bien
const getProducts = async () => {
  try {
    const response = await api.get(...);
    return response.data;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};
```

---

## ✨ BUENAS PRÁCTICAS APLICADAS

✅ **Separación de responsabilidades**  
✅ **Tipado fuerte con TypeScript**  
✅ **Manejo robusto de errores**  
✅ **Validaciones de inputs**  
✅ **Centralización de URLs**  
✅ **Reutilización de código**  
✅ **Código limpio y legible**

---

## 🎯 PRÓXIMO PASO: PASO 3

En el **PASO 3** crearemos:

1. **Custom Hooks** (`useProducts.ts`, `useProductDetail.ts`)
   - Encapsular lógica de datos
   - useState + useEffect
   - Estados: loading, error, success

2. **Ejemplo de uso en HomeScreen**
   - Cómo usar el hook
   - Manejo de estados
   - Mostrar loading spinner

3. **Documentación**
   - Qué son los hooks
   - Por qué son importantes
   - Cuándo usarlos

**Este es el puente entre el servicio y la UI.**

---

## 📚 ARCHIVOS DE REFERENCIA

```
✅ PASO_2_CONSUMO_DE_APIS.md
   → Explicación completa de cada método
   → Conceptos fundamentales
   → Errores comunes y buenas prácticas

✅ PASO_2_EXPLICACION_DETALLADA.md
   → Diagramas visuales
   → Flujos paso a paso
   → Tablas comparativas
   → Análisis de errores
```

---

## 🎓 LO QUE APRENDISTE

1. ✅ async/await - Operaciones asincrónicas
2. ✅ try/catch - Manejo de errores
3. ✅ Promise<T> - Promesas tipadas
4. ✅ axios.get<T>() - Requests tipados
5. ✅ Validaciones - Verificar inputs
6. ✅ Interceptadores - Ejecutar código automático
7. ✅ Centralización - Un archivo para cambios globales

---

## 🚀 RESUMEN

### Lo que hicimos:

```
products.service.ts
├── getProducts()
├── getProductById()
├── getProductsByCategory()
├── getCategories()
└── getProductsWithRetry()

Todo tipado, validado y con manejo de errores ✅
```

### Cómo funciona:

```
Componente → getProducts() → api.get() → FakeStore → Datos ✅
```

### Para qué sirve:

```
Tener un lugar ÚNICO para toda la lógica de obtener datos.
Si la API cambia, cambias 1 archivo, no 50.
```

---

## 💡 PREGUNTA FINAL

**¿Puedes explicar con tus propias palabras?**

"¿Qué pasa cuando ejecuto `await getProducts()`?"

**Respuesta modelo:**

1. Se llama a getProducts()
2. Hace try, intenta api.get()
3. axios hace GET a /products
4. Interceptor REQUEST valida
5. FakeStore responde
6. Interceptor RESPONSE valida
7. return response.data
8. El componente recibe los productos

---

**🎉 ¡PASO 2 COMPLETADO!**

**¿Listo para PASO 3 donde creamos los HOOKS?**

Los hooks son el último paso antes de tener la app funcionando en pantalla.
