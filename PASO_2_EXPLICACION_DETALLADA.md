# 📊 PASO 2: EXPLICACIÓN VISUAL Y DIAGRAMAS

## 1️⃣ DIAGRAMA DE ARQUITECTURA - CÓMO FLUYEN LOS DATOS

```
┌──────────────────────────────────────────────────────────────┐
│                        APLICACIÓN MÓVIL                      │
│                   (Lo que el usuario ve)                     │
└─────────────────────────┬──────────────────────────────────┘
                          ↓
        ┌─────────────────────────────────┐
        │     HomeScreen.tsx (UI)         │
        │  "Necesito mostrar productos"   │
        └──────────────┬──────────────────┘
                       ↓
        ┌──────────────────────────────────────────┐
        │   products.service.ts (Lógica)            │
        │   - getProducts()                         │
        │   - getProductById()                      │
        │   - getProductsByCategory()               │
        │   - getCategories()                       │
        │   - getProductsWithRetry()                │
        └──────────────┬──────────────────────────┘
                       ↓
        ┌──────────────────────────────────────────┐
        │   api.ts (Configuración HTTP)             │
        │   - Base URL: fakestoreapi.com            │
        │   - Timeout: 10 segundos                  │
        │   - Interceptadores de request/response   │
        │   - Manejo centralizado de errores        │
        └──────────────┬──────────────────────────┘
                       ↓
        ┌──────────────────────────────────────────┐
        │   axios (Librería HTTP)                   │
        │   - Hago requests GET                     │
        │   - Recibo respuestas                     │
        └──────────────┬──────────────────────────┘
                       ↓
┌──────────────────────────────────────────────────────────────┐
│               🌐 INTERNET 🌐                                 │
│                                                              │
│   FakeStore API: https://fakestoreapi.com                   │
│                                                              │
│   Métodos disponibles:                                       │
│   GET /products                  → Todos los productos      │
│   GET /products/5                → Producto con ID 5        │
│   GET /products/category/...     → Por categoría           │
│   GET /products/categories       → Lista de categorías      │
└──────────────────────────────────────────────────────────────┘
```

---

## 2️⃣ TABLA COMPARATIVA: CADA MÉTODO

| Método                                 | Request                            | Devuelve    | Caso de uso                         |
| -------------------------------------- | ---------------------------------- | ----------- | ----------------------------------- |
| `getProducts()`                        | GET /products                      | `Product[]` | Pantalla Home (todos los productos) |
| `getProductById(5)`                    | GET /products/5                    | `Product`   | Pantalla de Detalle (un producto)   |
| `getProductsByCategory('electronics')` | GET /products/category/electronics | `Product[]` | Filtro por categoría                |
| `getCategories()`                      | GET /products/categories           | `string[]`  | Dropdown de categorías              |
| `getProductsWithRetry()`               | GET /products (con reintentos)     | `Product[]` | Conexión lenta                      |

---

## 3️⃣ SECUENCIA DE CÓDIGO: PASO A PASO

### Escenario: Usuario abre la app

```
TIEMPO 0ms:
┌─────────────────────────────┐
│ HomeScreen.tsx carga        │
│ "¿Dónde están los datos?"   │
└──────────────┬──────────────┘
               ↓

TIEMPO 5ms:
┌─────────────────────────────┐
│ Llama: getProducts()        │
│ [Espera respuesta...]       │
└──────────────┬──────────────┘
               ↓

TIEMPO 10ms:
┌─────────────────────────────┐
│ try block inicia            │
│ const response = await...   │
│ [Espera...]                 │
└──────────────┬──────────────┘
               ↓

TIEMPO 15-500ms:
┌─────────────────────────────┐
│ axios hace GET a API        │
│ [Request en internet]       │
│ ⏳ Esperando respuesta...   │
└──────────────┬──────────────┘
               ↓

TIEMPO 500-1000ms:
┌─────────────────────────────┐
│ API responde: 200 OK        │
│ response = {                │
│   status: 200,              │
│   data: [Productos]         │
│ }                           │
└──────────────┬──────────────┘
               ↓

TIEMPO 1005ms:
┌─────────────────────────────┐
│ Interceptor RESPONSE ejecuta│
│ Valida: 200 OK ✅          │
│ Continúa...                 │
└──────────────┬──────────────┘
               ↓

TIEMPO 1010ms:
┌─────────────────────────────┐
│ return response.data        │
│ [Devuelve array de productos]
└──────────────┬──────────────┘
               ↓

TIEMPO 1015ms:
┌─────────────────────────────┐
│ HomeScreen recibe productos │
│ const products = [...]      │
│ setProducts(products)       │
└──────────────┬──────────────┘
               ↓

TIEMPO 1020ms:
┌─────────────────────────────┐
│ React re-renderiza          │
│ <FlatList data={products} />│
│ ¡Usuario ve los productos!  │
└─────────────────────────────┘
```

---

## 4️⃣ ANATOMÍA DE UN REQUEST

```
Cuando ejecutas: const products = await getProducts()

┌──────────────────────────────────────────────────────┐
│ PASO 1: Crear el request                              │
├──────────────────────────────────────────────────────┤
│ axios.get('/products')                                │
│           ↓                                           │
│ Crea un objeto así:                                  │
│ {                                                    │
│   method: 'GET',                                     │
│   url: 'https://fakestoreapi.com/products',          │
│   timeout: 10000,                                    │
│   headers: {                                         │
│     'Content-Type': 'application/json'               │
│   }                                                  │
│ }                                                    │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 2: Interceptor REQUEST                           │
├──────────────────────────────────────────────────────┤
│ api.interceptors.request.use((config) => {           │
│   // Aquí puedes:                                    │
│   // - Agregar headers                               │
│   // - Loguear qué se envía                          │
│   // - Validaciones                                  │
│   return config;  // Continuar con el request       │
│ })                                                   │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 3: ENVIAR REQUEST                               │
├──────────────────────────────────────────────────────┤
│ [Internet] GET https://fakestoreapi.com/products    │
│                                                      │
│ Se envía:                                           │
│ - Headers configurados                              │
│ - Parámetros (si hay)                              │
│ - Body (si es POST)                                │
│                                                      │
│ La API recibe y procesa...                         │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 4: RECIBIR RESPONSE                             │
├──────────────────────────────────────────────────────┤
│ API devuelve:                                        │
│ {                                                    │
│   status: 200,                                       │
│   statusText: 'OK',                                 │
│   headers: {...},                                   │
│   data: [                                            │
│     {                                                │
│       id: 1,                                         │
│       title: 'Fjallraven - Foldsack No. 1 Backpack', │
│       price: 109.95,                                 │
│       ...                                            │
│     },                                               │
│     {...},                                           │
│     {...}                                            │
│   ]                                                  │
│ }                                                    │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 5: Interceptor RESPONSE                         │
├──────────────────────────────────────────────────────┤
│ api.interceptors.response.use((response) => {       │
│   // Aquí puedes:                                   │
│   // - Validar status (¿200? ¿401? ¿500?)          │
│   // - Transformar datos                            │
│   // - Loguear respuesta                            │
│   return response;  // Continuar                    │
│ })                                                  │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 6: Devolver datos a getProducts()               │
├──────────────────────────────────────────────────────┤
│ return response.data                                 │
│        ↓                                             │
│ Devuelve SOLO el array de productos                │
│ [{id:1, title:'...', price:...}, ...]              │
└──────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────┐
│ PASO 7: Disponible en el componente                 │
├──────────────────────────────────────────────────────┤
│ const products = await getProducts()                │
│ products = [{id:1, ...}, {...}]  ✅                │
└──────────────────────────────────────────────────────┘
```

---

## 5️⃣ ESTADOS POSIBLES

```
Cuando haces un request, puede ocurrir uno de estos:

CASO 1: ✅ ÉXITO
┌─────────────────────────────┐
│ status: 200 OK              │
│ data: [productos...]        │
│ → return response.data       │
│ → Componente recibe datos    │
│ → ¡A renderizar!             │
└─────────────────────────────┘

CASO 2: ❌ ERROR 404
┌─────────────────────────────┐
│ status: 404 Not Found       │
│ Error: Recurso no existe    │
│ → catch (error) {...}       │
│ → console.error(...)        │
│ → throw error               │
│ → Componente maneja error   │
└─────────────────────────────┘

CASO 3: ❌ ERROR 500
┌─────────────────────────────┐
│ status: 500 Server Error    │
│ Error: API rota             │
│ → catch (error) {...}       │
│ → throw error               │
│ → Componente muestra "Error"│
└─────────────────────────────┘

CASO 4: ⏱️ TIMEOUT
┌─────────────────────────────┐
│ Espera > 10 segundos        │
│ Error: ECONNABORTED         │
│ → catch (error) {...}       │
│ → throw error               │
│ → Componente muestra aviso  │
└─────────────────────────────┘

CASO 5: 🌐 SIN INTERNET
┌─────────────────────────────┐
│ Error: ENOTFOUND            │
│ Error: Sin conexión         │
│ → catch (error) {...}       │
│ → throw error               │
│ → Componente muestra aviso  │
└─────────────────────────────┘
```

---

## 6️⃣ COMPARACIÓN: SIN SERVICIO vs CON SERVICIO

### ❌ SIN SERVICIO (Código duplicado)

```typescript
// HomeScreen.tsx
const HomeScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(
          'https://fakestoreapi.com/products',
          { timeout: 10000 }
        );
        setProducts(response.data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// SearchScreen.tsx
const SearchScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(
          'https://fakestoreapi.com/products',  // REPETIDO
          { timeout: 10000 }  // REPETIDO
        );
        setProducts(response.data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// FavoritesScreen.tsx
const FavoritesScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(
          'https://fakestoreapi.com/products',  // REPETIDO OTRA VEZ
          { timeout: 10000 }  // REPETIDO OTRA VEZ
        );
        setProducts(response.data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// PROBLEMAS:
// ❌ 40+ líneas de código repetidas
// ❌ Si cambias URL, cambias 3 pantallas
// ❌ Si cambias manejo de errores, cambias 3 pantallas
// ❌ Código duplicado es fuente de bugs
```

### ✅ CON SERVICIO (DRY)

```typescript
// products.service.ts
export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await api.get<Product[]>(
      API_CONFIG.ENDPOINTS.PRODUCTS
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// HomeScreen.tsx
const HomeScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getProducts();  // ← Una línea!
        setProducts(data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// SearchScreen.tsx
const SearchScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getProducts();  // ← Una línea!
        setProducts(data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// FavoritesScreen.tsx
const FavoritesScreen = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getProducts();  // ← Una línea!
        setProducts(data);
      } catch (error) {
        console.error('Error:', error);
      }
    })();
  }, []);

  return <FlatList data={products} />;
};

// VENTAJAS:
// ✅ Lógica centralizada
// ✅ Si cambias URL, cambias 1 archivo
// ✅ Más mantenible
// ✅ Menos bugs
// ✅ Fácil de probar
```

---

## 7️⃣ ANÁLISIS DE ERRORES

```
┌─────────────────────────────────────────────────┐
│ Diferentes tipos de ERRORES y cómo axios        │
│ los clasifica en los interceptadores             │
└─────────────────────────────────────────────────┘

ERROR TIPO 1: Sin conexión a Internet
┌──────────────────────────────┐
│ Error: ENOTFOUND             │
│ Mensaje: "Network Error"     │
│ Status: undefined            │
│ Causa: No hay internet       │
└──────────────────────────────┘
     ↓
Interceptor de respuesta:
if (!error.response) {
  console.error(API_ERRORS.NETWORK_ERROR);
}

ERROR TIPO 2: Timeout (tarda más de 10s)
┌──────────────────────────────┐
│ Error: ECONNABORTED          │
│ Mensaje: "Timeout"           │
│ Status: undefined            │
│ Causa: API muy lenta         │
└──────────────────────────────┘
     ↓
Interceptor de respuesta:
if (error.code === 'ECONNABORTED') {
  console.error(API_ERRORS.TIMEOUT);
}

ERROR TIPO 3: 404 Not Found
┌──────────────────────────────┐
│ Error: Request failed        │
│ Status: 404                  │
│ Mensaje: Recurso no existe   │
│ Causa: URL incorrecta        │
└──────────────────────────────┘
     ↓
Interceptor de respuesta:
if (error.response.status === 404) {
  console.error(API_ERRORS.NOT_FOUND);
}

ERROR TIPO 4: 500 Server Error
┌──────────────────────────────┐
│ Error: Request failed        │
│ Status: 500                  │
│ Mensaje: Error en servidor   │
│ Causa: API rota              │
└──────────────────────────────┘
     ↓
Interceptor de respuesta:
if (error.response.status >= 500) {
  console.error(API_ERRORS.SERVER_ERROR);
}
```

---

## 8️⃣ FLUJO CON RETRY (Reintentos)

Cuando usas `getProductsWithRetry()`:

```
INTENTO 1:
try {
  const products = await getProducts();  ← Falla ❌
} catch {
  console.warn("Intento 1/3 falló");
  ⏳ Espera 1 segundo...
}

INTENTO 2:
try {
  const products = await getProducts();  ← Falla ❌
} catch {
  console.warn("Intento 2/3 falló");
  ⏳ Espera 1 segundo...
}

INTENTO 3:
try {
  const products = await getProducts();  ← ¡Éxito! ✅
  return products;
} catch {
  // No volvemos a intentar
}

RESULTADO: ✅ Función devuelve datos
```

Vs sin retry:

```
INTENTO 1:
try {
  const products = await getProducts();  ← Falla ❌
} catch (error) {
  throw error;  ← Error inmediato
}

RESULTADO: ❌ Error inmediato
```

---

## 9️⃣ MAPA MENTAL: STRUCTURE DEL SERVICIO

```
products.service.ts
│
├─ getProducts()
│  ├─ GET /products
│  ├─ Return: Product[]
│  ├─ Error: try/catch
│  └─ Uso: Home screen
│
├─ getProductById(id)
│  ├─ GET /products/{id}
│  ├─ Validar: id > 0
│  ├─ Return: Product
│  ├─ Error: try/catch
│  └─ Uso: Product detail screen
│
├─ getProductsByCategory(category)
│  ├─ GET /products/category/{category}
│  ├─ Validar: category no vacía
│  ├─ Return: Product[]
│  ├─ Error: try/catch
│  └─ Uso: Filter screen
│
├─ getCategories()
│  ├─ GET /products/categories
│  ├─ Return: string[]
│  ├─ Error: try/catch
│  └─ Uso: Category dropdown
│
└─ getProductsWithRetry()
   ├─ Llamar getProducts() 3 veces
   ├─ Esperar 1s entre intentos
   ├─ Return: Product[]
   ├─ Error: try/catch
   └─ Uso: Conexiones lentas
```

---

## 🔟 TESTING MENTAL

Imagina cada escenario:

### Escenario 1: Usuario abre Home con buena conexión

```
HomeScreen carga
  ↓
useProducts llama getProducts()
  ↓
api.get() hace request (rápido)
  ↓
FakeStore responde en 300ms
  ↓
response.data = [productos...]
  ↓
HomeScreen renderiza productos
  ↓
✅ Usuario ve lista completa
```

### Escenario 2: Usuario abre detalle de producto

```
ProductDetailScreen carga con ID=5
  ↓
useProductDetail llama getProductById(5)
  ↓
Valida: 5 > 0 ✅
  ↓
api.get(/products/5)
  ↓
FakeStore responde
  ↓
response.data = {id:5, title:'...', ...}
  ↓
ProductDetailScreen renderiza detalles
  ↓
✅ Usuario ve producto específico
```

### Escenario 3: Usuario sin internet

```
HomeScreen carga
  ↓
getProducts() intenta
  ↓
api.get() → ❌ ENOTFOUND
  ↓
catch (error) captura
  ↓
console.error('Error de conexión')
  ↓
throw error
  ↓
Componente maneja error
  ↓
❌ "Error de conexión. Verifica tu internet."
```

### Escenario 4: API muy lenta (timeout)

```
HomeScreen carga
  ↓
getProducts() intenta
  ↓
api.get() espera... 5s... 8s... 10s+
  ↓
Timeout activado (10s limit)
  ↓
catch (error) captura ECONNABORTED
  ↓
throw error
  ↓
❌ "La solicitud tardó demasiado"
```

---

**¿Entiendes cómo funciona cada método? ¡Perfecto para el PASO 3!**
