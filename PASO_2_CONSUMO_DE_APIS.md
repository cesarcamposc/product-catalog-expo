# 🚀 PASO 2: CONSUMO DE APIs - SERVICIO DE PRODUCTOS

## 📌 OBJETIVO DEL MÓDULO

Crear un **servicio profesional** que se comunique con la API FakeStore y traiga datos de productos a la aplicación.

---

## 🌍 PROBLEMA DEL MUNDO REAL

### Imaginemos:

Trabajas en **Amazon** y necesitas mostrar productos en la pantalla Home.

**¿Cómo llegan los productos a la pantalla?**

1. Usuario abre la app
2. La pantalla Home aparece
3. Home dice: "¡Necesito productos!"
4. Home NO va directamente a internet (eso sería caótico)
5. Home pide al **Servicio** que traiga productos
6. El Servicio va a la API y trae los datos
7. El Servicio devuelve los datos a Home
8. Home muestra los productos al usuario

**¿Por qué separar esto?**

```
MALO (Sin servicio):
  Home.tsx hace request a FakeStore
  Search.tsx hace request a FakeStore
  Favorites.tsx hace request a FakeStore
  Carrito.tsx hace request a FakeStore

  → Código duplicado
  → Si la API cambia, cambias 4 pantallas
  → Difícil de probar

BIEN (Con servicio):
  Home.tsx pide datos al Servicio
  Search.tsx pide datos al Servicio
  Favorites.tsx pide datos al Servicio
  Carrito.tsx pide datos al Servicio

  → Código centralizado
  → Si la API cambia, cambias 1 archivo
  → Fácil de probar
```

---

## 🏗️ FLUJO DE TRABAJO PROFESIONAL

```
┌────────────────────────────────────────────────────────┐
│ PASO 1: Decidir qué datos necesitamos                  │
│ (¿Todos los productos? ¿Por ID? ¿Por categoría?)       │
└─────────────────────┬──────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ PASO 2: Definir métodos en el servicio                 │
│ (getProducts, getProductById, etc)                     │
└─────────────────────┬──────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ PASO 3: Usar axios para hacer requests                 │
│ (GET requests a endpoints de la API)                   │
└─────────────────────┬──────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ PASO 4: Manejo de errores (try/catch)                  │
│ (¿Qué pasa si la API falla? ¿Timeout?)                │
└─────────────────────┬──────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ PASO 5: Devolver datos tipados                         │
│ (Promise<Product[]>, Promise<Product>, etc)            │
└─────────────────────┬──────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ PASO 6: Exportar desde index.ts                        │
│ (Para importaciones limpias)                           │
└────────────────────────────────────────────────────────┘
```

---

## 📚 CONCEPTOS CLAVE

### 1️⃣ async/await - Esperar respuestas

```typescript
// ❌ Antiguo (Callbacks - confuso)
function getProducts(callback) {
  axios.get(url, function (response) {
    callback(response.data);
  });
}

// ✅ Moderno (async/await - limpio y legible)
async function getProducts() {
  const response = await axios.get(url);
  return response.data;
}
```

**¿Qué significa `await`?**

"Espera a que axios termine el request, luego continúa"

```
Sin await:
  Línea 1: Inicio request
  Línea 2: Procesando datos (¡Los datos no llegaron aún!) ❌
  Línea 3: ...

Con await:
  Línea 1: Inicio request
           ⏳ Espera (hasta que termina el request)
  Línea 2: Procesando datos (¡Los datos YA llegaron!) ✅
  Línea 3: ...
```

### 2️⃣ try/catch - Capturar errores

```typescript
try {
  // Intentar hacer algo que puede fallar
  const response = await api.get("/products");
  return response.data;
} catch (error) {
  // Si falla, capturamos el error aquí
  console.error("Error:", error);
  throw error; // Lanzar el error hacia arriba
}
```

**¿Por qué importante?**

Si la API no responde, sin try/catch la app se rompe. Con try/catch, manejamos el error profesionalmente.

### 3️⃣ Promise - Promesas (garantías futuras)

```typescript
// Una Promise dice:
// "Te prometo que en el futuro (cuando lleguen los datos),
//  te daré un resultado o un error"

export const getProducts = async (): Promise<Product[]> => {
  //                                      ↑↑↑
  //        Prometo devolverte un Product[]
  const response = await api.get(API_CONFIG.ENDPOINTS.PRODUCTS);
  return response.data; // ✅ Cumplí la promesa
};
```

### 4️⃣ Tipado con TypeScript

```typescript
// ❌ Sin tipos (peligroso)
const getProducts = async () => {
  const response = await api.get("/products");
  return response.data; // ¿Qué tipo es esto?
};

// ✅ Con tipos (seguro)
const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<Product[]>("/products");
  return response.data; // ¡Sabemos que es Product[]!
};
```

---

## 🎯 LOS 5 MÉTODOS QUE CREAMOS

### Método 1: `getProducts()` - Todos los productos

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

**¿Cómo se usa?**

```typescript
// En HomeScreen.tsx
const products = await getProducts();
console.log(products[0].title); // "Fjallraven - Foldsack No. 1 Backpack"
```

**¿Qué hace?**

1. Hace GET a `https://fakestoreapi.com/products`
2. Obtiene TODOS los productos
3. Devuelve un array de Product[]

---

### Método 2: `getProductById(id)` - Un producto específico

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

**¿Cómo se usa?**

```typescript
// En ProductDetailScreen.tsx
const product = await getProductById(5);
console.log(product.title); // Producto con ID 5
```

**¿Qué hace?**

1. Valida que el ID sea válido (>0)
2. Hace GET a `https://fakestoreapi.com/products/5`
3. Devuelve UN producto específico

---

### Método 3: `getProductsByCategory(category)` - Filtrado por categoría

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

**¿Cómo se usa?**

```typescript
// En SearchScreen.tsx
const electronics = await getProductsByCategory("electronics");
const clothing = await getProductsByCategory("women's clothing");
```

**¿Qué hace?**

1. Valida que la categoría sea válida
2. Hace GET a `https://fakestoreapi.com/products/category/electronics`
3. Devuelve productos de esa categoría

---

### Método 4: `getCategories()` - Lista de categorías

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

**¿Cómo se usa?**

```typescript
// En FilterComponent.tsx
const categories = await getCategories();
console.log(categories);
// ['electronics', 'jewelery', "men's clothing", "women's clothing"]
```

**¿Qué hace?**

1. Hace GET a `https://fakestoreapi.com/products/categories`
2. Devuelve lista de categorías disponibles

---

### Método 5: `getProductsWithRetry()` - Con reintentos automáticos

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

**¿Cómo se usa?**

```typescript
// En HomeScreen.tsx con conexión lenta
const products = await getProductsWithRetry();
// Si falla, reintenta automáticamente 3 veces
```

**¿Qué hace?**

1. Intenta obtener productos
2. Si falla, espera 1 segundo
3. Reintenta (máximo 3 veces)
4. Si todos fallan, lanza error

---

## 🔄 FLUJO COMPLETO DE DATOS

Veamos exactamente qué pasa cuando ejecutamos una línea de código:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. HomeScreen.tsx ejecuta:                                  │
│    const products = await getProducts();                    │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Entra a products.service.ts, función getProducts()       │
│    try {                                                     │
│      const response = await api.get(...)                    │
│    }                                                         │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Llama a api.ts (instancia de axios)                      │
│    axios.get() hace una solicitud HTTP GET                  │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Interceptor REQUEST (antes de enviar)                    │
│    - Agregar headers                                         │
│    - Loguear request                                         │
│    - Validaciones                                            │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. INTERNET 🌐                                              │
│    GET https://fakestoreapi.com/products                    │
│                                                              │
│    FakeStore API procesa la solicitud                       │
│    "Dame todos los productos"                               │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. Respuesta llega desde FakeStore                          │
│    Status: 200 OK                                            │
│    Body: [{id:1, title:"...", price:...}, {...}]            │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. Interceptor RESPONSE (después de recibir)                │
│    - Validar respuesta                                       │
│    - Transformar datos                                       │
│    - Loguear respuesta                                       │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 8. Vuelve a products.service.ts                             │
│    response.data = [{id:1, title:"...", ...}, {...}]        │
│    return response.data;                                     │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 9. Vuelve a HomeScreen.tsx                                  │
│    const products = <-- [{id:1, title:"...", ...}, {...}]   │
│    products ahora tiene los datos ✅                         │
└─────────────────┬───────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────────────────────────┐
│ 10. HomeScreen actualiza el estado                          │
│     setProducts(products);                                   │
│     La pantalla se re-renderiza                             │
│     ¡Usuario ve los productos! 🎉                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 💡 EXPLICACIÓN LÍNEA POR LÍNEA

### Línea 1-2: Importaciones

```typescript
import api from "./api";
import { Product } from "@/types";
```

**¿Qué significa?**

- `api` = instancia de axios que ya configuramos
- `Product` = interfaz TypeScript (contrato de datos)

### Línea 10: async

```typescript
export const getProducts = async (): Promise<Product[]> => {
                           ^^^^^
```

**¿Qué significa `async`?**
"Esta función puede esperar resultados de operaciones asincrónicas"

```typescript
// ❌ Sin async
const getProducts = (): Promise<Product[]> => {
  await api.get(...); // ❌ Error: await solo en funciones async
}

// ✅ Con async
const getProducts = async (): Promise<Product[]> => {
  await api.get(...); // ✅ Correcto
}
```

### Línea 11: Promise<Product[]>

```typescript
export const getProducts = async (): Promise<Product[]> => {
                                      ^^^^^^^^^^^^^^^^^^^^^
```

**¿Qué significa?**
"Esta función promete devolver un array de Product"

```
Si prometemos devolver Promise<Product[]>:
  ✅ getProducts() → [producto1, producto2, ...]
  ❌ getProducts() → "error"
  ❌ getProducts() → 123
  ❌ getProducts() → undefined
```

### Línea 14: api.get

```typescript
const response = await api.get<Product[]>(
                         ^^^
```

**¿Qué significa?**

- `api.get()` = hacer request GET (obtener datos)
- `<Product[]>` = los datos que espero recibir

```typescript
// Sin <Product[]>
const response = await api.get("/products");
// response.data es cualquier tipo (peligroso)

// Con <Product[]>
const response = await api.get<Product[]>("/products");
// response.data es Product[] (seguro)
```

### Línea 16: return response.data

```typescript
return response.data;
       ^^^^^^^^^^^^^^^^
```

**¿Qué es `response.data`?**

axios estructura la respuesta así:

```typescript
response = {
  data: [{id:1, title:"...", ...}, {...}],  // ← Los productos
  status: 200,                               // HTTP status
  statusText: "OK",
  headers: {...},
  config: {...}
}
```

`response.data` = el array de productos

### Línea 19-21: try/catch

```typescript
try {
  const response = await api.get(...);
  return response.data;
} catch (error) {
  console.error('Error:', error);
  throw error;
}
```

**¿Qué significa?**

```
try:
  Intenta ejecutar estas líneas

catch:
  Si algo falla (error en api.get, timeout, etc),
  captura el error aquí

throw:
  Lanza el error hacia arriba (el componente lo maneja)
```

**Analogía:** Es como un seguro. Si algo sale mal, lo manejamos.

---

## ❌ ERRORES COMUNES

### Error 1: Olvidar `await`

```typescript
// ❌ Malo
const getProducts = async () => {
  const response = api.get("/products"); // ❌ Sin await
  return response.data; // response es una Promise, no los datos
};

// Resultado:
// products = Promise { <pending> } ❌

// ✅ Correcto
const getProducts = async () => {
  const response = await api.get("/products"); // ✅ Con await
  return response.data; // response es la respuesta completa
};
```

### Error 2: Olvidar tipos

```typescript
// ❌ Malo
const getProducts = async () => {
  const response = await api.get("/products");
  return response.data; // ¿Qué tipo es esto?
};

// ✅ Correcto
const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<Product[]>("/products");
  return response.data; // Sabemos que es Product[]
};
```

### Error 3: No manejar errores

```typescript
// ❌ Malo (sin try/catch)
const getProducts = async () => {
  const response = await api.get("/products");
  return response.data; // Si falla aquí, la app se rompe
};

// ✅ Correcto
const getProducts = async () => {
  try {
    const response = await api.get("/products");
    return response.data;
  } catch (error) {
    console.error("Error:", error); // Manejo el error
    throw error; // Lo propago hacia arriba
  }
};
```

### Error 4: Olvidar validaciones

```typescript
// ❌ Malo
const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
  // ¿Qué pasa si id = 99999? ¿Si id = -1?
};

// ✅ Correcto
const getProductById = async (id: number): Promise<Product> => {
  try {
    if (!id || id < 1) {
      // ← Validación
      throw new Error("ID inválido");
    }
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
```

---

## ✅ BUENAS PRÁCTICAS

### 1. Siempre tipear responses

```typescript
// ✅ Bueno
const response = await api.get<Product[]>("/products");

// ❌ Malo
const response = await api.get("/products");
```

### 2. Siempre usar try/catch

```typescript
// ✅ Bueno
try {
  const data = await getProducts();
} catch (error) {
  console.error(error);
}

// ❌ Malo
const data = await getProducts(); // Sin manejo de errores
```

### 3. Validar inputs

```typescript
// ✅ Bueno
if (!id || id < 1) throw new Error("ID inválido");

// ❌ Malo
// Usar directamente sin validar
```

### 4. Usar constantes para URLs

```typescript
// ✅ Bueno
const response = await api.get(API_CONFIG.ENDPOINTS.PRODUCTS);

// ❌ Malo
const response = await api.get("/products"); // Hardcodeado
```

### 5. Separar lógica de componentes

```typescript
// ✅ Bueno
// products.service.ts
export const getProducts = async () => {...};

// HomeScreen.tsx
const products = await getProducts();

// ❌ Malo
// HomeScreen.tsx (todo mezclado)
const response = await axios.get('/products');
const products = response.data;
// ... más código
```

---

## 🎯 MINI RETO

### Desafío 1: Usar el método getProductById

Copia este código en tu mente y explica qué hace:

```typescript
const ProductDetailScreen = async ({ productId }) => {
  try {
    const product = await getProductById(productId);
    console.log(product.title);
  } catch (error) {
    console.error("Error:", error);
  }
};
```

**Respuesta:** Obtiene un producto por su ID. Si falla, maneja el error.

### Desafío 2: Agregar validación

Modifica `getProductsByCategory` para validar que category no sea vacía.

### Desafío 3: Crear un nuevo método

Crea un método `searchProducts(query: string)` que filtre productos.

---

## 📋 CHECKLIST

```
✅ Creamos products.service.ts
✅ Implementamos 5 métodos diferentes
✅ Tipamos todas las respuestas
✅ Manejamos errores con try/catch
✅ Validamos inputs
✅ Exportamos desde index.ts
✅ Seguimos buenas prácticas
```

---

## 🎓 CONCEPTOS APRENDIDOS

1. ✅ async/await - Esperar respuestas
2. ✅ try/catch - Manejo de errores
3. ✅ Typado de Promises
4. ✅ Separación de responsabilidades
5. ✅ Validaciones de inputs
6. ✅ Centralización de APIs
7. ✅ Buenas prácticas profesionales

---

## 🚀 PRÓXIMO PASO: PASO 3

En el PASO 3 crearemos:

1. **Hook personalizado** (`useProducts.ts`)
   - useState para productos
   - useEffect para cargar datos
   - Manejo de loading/error/success

2. **Hook para detalle** (`useProductDetail.ts`)
   - Obtener un producto por ID
   - Estados similares

3. **Documentación**
   - Por qué los hooks
   - Cómo funcionan
   - Cuándo usarlos

**Este es el puente entre el Servicio y la UI.**

---

**¿Entiendes cómo funciona products.service.ts? ¡Perfecto! Estás listo para PASO 3.**
