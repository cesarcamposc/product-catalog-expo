# 🪝 PASO 3: CUSTOM HOOKS - LÓGICA REUTILIZABLE

## 📌 OBJETIVO DEL MÓDULO

Crear **Hooks personalizados** que encapsulen la lógica de obtener datos y manejar estados, para que los componentes sean limpios y reutilizables.

---

## 🌍 PROBLEMA DEL MUNDO REAL

### Imaginemos sin hooks:

Necesitas mostrar productos en 5 pantallas diferentes:

1. HomeScreen - Todos los productos
2. SearchScreen - Productos filtrados
3. FavoritesScreen - Productos guardados
4. CategoriesScreen - Productos por categoría
5. RecommendedScreen - Productos recomendados

**¿Qué pasa?**

Cada pantalla necesita:

```typescript
// HomeScreen.tsx (30 líneas)
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  const load = async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  load();
}, []);

// SearchScreen.tsx (30 líneas - REPETIDAS)
// FavoritesScreen.tsx (30 líneas - REPETIDAS)
// ... más pantallas
```

**Resultado:** 150 líneas de código duplicado ❌

### Con hooks:

```typescript
// useProducts.ts (40 líneas UNA sola vez)
export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // ... lógica
  }, []);

  return { products, loading, error };
};

// HomeScreen.tsx (3 líneas)
const { products, loading, error } = useProducts();

// SearchScreen.tsx (3 líneas)
const { products, loading, error } = useProducts();

// ... más pantallas (3 líneas cada una)
```

**Resultado:** 40 + 15 = 55 líneas (¡73% menos!) ✅

---

## 🏗️ FLUJO PROFESIONAL

```
┌────────────────────────────────────────────────┐
│ PASO 1: Identificar código repetido            │
│ (Estado + efecto aparecen en 5 pantallas)      │
└─────────────────────┬──────────────────────────┘
                      ↓
┌────────────────────────────────────────────────┐
│ PASO 2: Extraer en un custom hook              │
│ (useProducts.ts encapsula la lógica)           │
└─────────────────────┬──────────────────────────┘
                      ↓
┌────────────────────────────────────────────────┐
│ PASO 3: Usar el hook en componentes            │
│ (const { products } = useProducts())           │
└─────────────────────┬──────────────────────────┘
                      ↓
┌────────────────────────────────────────────────┐
│ PASO 4: Cambios automáticos en todos lados     │
│ (Modificas 1 archivo, toda la app se actualiza)
└────────────────────────────────────────────────┘
```

---

## 📚 CONCEPTOS CLAVE

### 1️⃣ ¿Qué es un Custom Hook?

Un custom hook es una **función de JavaScript** que:

- Llama a otros hooks (useState, useEffect)
- Encapsula lógica reutilizable
- Devuelve datos y funciones
- Reutilizable en múltiples componentes

```typescript
// ❌ NO es un hook (función normal)
function getData() {
  return "datos";
}

// ✅ SÍ es un hook (usa useState)
function useData() {
  const [data, setData] = useState(null);
  // ...
  return data;
}
```

**Regla de oro:** Los hooks deben empezar con `use` (useProducts, useCategories)

### 2️⃣ useState - Guardar datos

```typescript
const [products, setProducts] = useState<Product[]>([]);
//   ^^^^^^^^                   ^^^^^^^^
//   Variable                   Función para actualizar

// Inicialmente products = []
// Para actualizar: setProducts([...])
```

**Analogía:** Como una caja que contiene datos. Puedes leer lo que hay, o poner nuevos datos.

### 3️⃣ useEffect - Ejecutar cuando algo cambia

```typescript
useEffect(() => {
  // Este código ejecuta cuando el componente monta
  const load = async () => {
    const data = await getProducts();
    setProducts(data);
  };
  load();
}, []); // Dependencias vacías = ejecutar UNA sola vez
```

**¿Qué significa?**

- Si dependencias = `[]` → Ejecutar cuando monta
- Si dependencias = `[id]` → Ejecutar cuando `id` cambia
- Si dependencias = omitido → Ejecutar SIEMPRE

### 4️⃣ try/catch/finally

```typescript
try {
  // Intenta hacer esto
  const data = await getProducts();
  setProducts(data);
} catch (err) {
  // Si falla
  setError(err.message);
} finally {
  // Siempre ejecutar (éxito o error)
  setLoading(false);
}
```

**Flujo:**

```
Intento → try
   ↓
¿Éxito? → Ejecutar try
   ↓
No → Ejecutar catch
   ↓
Siempre → Ejecutar finally
```

---

## 🎯 LOS 3 HOOKS QUE CREAMOS

### Hook 1: `useProducts()`

```typescript
export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
        setError(null);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const refetch = async () => {
    try {
      setIsRefreshing(true);
      const data = await getProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    products, // Array de productos
    loading, // ¿Cargando?
    error, // Mensaje de error (o null)
    isRefreshing, // ¿Refrescando?
    refetch, // Función para refrescar
  };
};
```

**Para qué sirve:**

- Obtener TODOS los productos
- Se ejecuta cuando el componente monta
- Maneja loading, error, refetch automáticamente

**Cómo usarlo:**

```typescript
const HomeScreen = () => {
  const { products, loading, error } = useProducts();

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error}</Text>;

  return <FlatList data={products} />;
};
```

---

### Hook 2: `useProductDetail(id)`

```typescript
export const useProductDetail = (id: number) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || id <= 0) {
      setError("ID inválido");
      setLoading(false);
      return;
    }

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]); // Recargar cuando ID cambia

  const refetch = async () => {
    if (!id || id <= 0) return;

    try {
      setLoading(true);
      const data = await getProductById(id);
      setProduct(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    product, // El producto (o null)
    loading, // ¿Cargando?
    error, // Mensaje de error (o null)
    refetch, // Función para refrescar
  };
};
```

**Para qué sirve:**

- Obtener UN producto específico por ID
- Se recargar cuando el ID cambia
- Valida que el ID sea válido

**Cómo usarlo:**

```typescript
const ProductDetailScreen = ({ route }) => {
  const { id } = route.params; // ID viene de la ruta
  const { product, loading, error } = useProductDetail(id);

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error}</Text>;
  if (!product) return <Text>Producto no encontrado</Text>;

  return (
    <View>
      <Image source={{uri: product.image}} />
      <Text>{product.title}</Text>
      <Text>${product.price}</Text>
    </View>
  );
};
```

---

### Hook 3: `useCategories()`

```typescript
export const useCategories = () => {
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    categories, // Array de categorías
    loading, // ¿Cargando?
    error, // Mensaje de error (o null)
    refetch, // Función para refrescar
  };
};
```

**Para qué sirve:**

- Obtener lista de categorías disponibles
- Se ejecuta UNA sola vez
- Útil para filtros, dropdowns

**Cómo usarlo:**

```typescript
const FilterScreen = () => {
  const { categories, loading } = useCategories();

  if (loading) return <Text>Cargando categorías...</Text>;

  return (
    <ScrollView horizontal>
      {categories.map(cat => (
        <TouchableOpacity key={cat}>
          <Text>{cat}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};
```

---

## 🔄 FLUJO COMPLETO CON HOOKS

```
┌─────────────────────────────────────────────────────────┐
│ 1. Usuario abre HomeScreen                              │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 2. HomeScreen ejecuta: const { products } = useProducts()
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 3. useProducts INICIA:                                   │
│    - products = []                                       │
│    - loading = true                                      │
│    - error = null                                        │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 4. useEffect ejecuta (monta el componente)               │
│    - Llama: const data = await getProducts()            │
│    - [Espera respuesta...]                              │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 5. getProducts() hace request                            │
│    → Servicio → Axios → API → FakeStore                │
│    [300ms esperando...]                                 │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 6. API responde:                                         │
│    [{id:1, title:'...', price:109.95}, {...}]           │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 7. Hook ejecuta:                                         │
│    - setProducts(data)                                   │
│    - setError(null)                                      │
│    - setLoading(false) en finally                        │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 8. React detecta cambio de estado                        │
│    - Re-renderiza HomeScreen                            │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 9. HomeScreen ahora tiene:                               │
│    - products = [producto1, producto2, ...]             │
│    - loading = false                                     │
│    - error = null                                        │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 10. HomeScreen renderiza <FlatList data={products} />   │
└────────────────────┬────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 11. ¡Usuario ve la lista de productos en pantalla! 🎉   │
└─────────────────────────────────────────────────────────┘
```

---

## 💡 DIFERENCIA CLAVE: ESTADOS

```
ANTES (Sin hook):

const HomeScreen = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Lógica
  }, []);

  return ...;
};

// 30 líneas en HomeScreen
// + 30 líneas en SearchScreen (repetidas)
// + 30 líneas en FavoritesScreen (repetidas)
```

```
AHORA (Con hook):

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Lógica
  }, []);

  return { products, loading, error };
};

const HomeScreen = () => {
  const { products, loading, error } = useProducts();
  return ...;
};

// 40 líneas en el hook
// + 3 líneas en HomeScreen
// + 3 líneas en SearchScreen
// + 3 líneas en FavoritesScreen
```

**Resultado:** Menos código, más limpio, más mantenible ✅

---

## ❌ ERRORES COMUNES

### Error 1: Olvidar dependencias en useEffect

```typescript
// ❌ Malo: Sin dependencias
useEffect(() => {
  loadProduct(id);
  // Ejecuta INFINITAS veces
});

// ✅ Correcto: Con dependencias
useEffect(() => {
  loadProduct(id);
}, [id]); // Solo cuando ID cambia
```

### Error 2: No manejar el caso de error

```typescript
// ❌ Malo
const { product, loading } = useProductDetail(id);
return <View>{product.title}</View>;  // Crash si error!

// ✅ Correcto
const { product, loading, error } = useProductDetail(id);
if (error) return <Text>Error: {error}</Text>;
return <View>{product?.title}</View>;
```

### Error 3: Olvidar el tipo de retorno

```typescript
// ❌ Malo: ¿Qué devuelve?
const useData = () => {
  const [data, setData] = useState(null);
  return { data };
};

// ✅ Correcto: Tipo explícito
const useData = () => {
  const [data, setData] = useState<Product | null>(null);
  // ...
  return { data };
};
```

### Error 4: No usar refetch cuando falla

```typescript
// ❌ Malo: El usuario no puede reintentar
const { product, error } = useProductDetail(id);
if (error) return <Text>Error</Text>;

// ✅ Correcto: Permitir reintento
const { product, error, refetch } = useProductDetail(id);
if (error) return (
  <View>
    <Text>Error: {error}</Text>
    <Button onPress={refetch} title="Reintentar" />
  </View>
);
```

---

## ✅ BUENAS PRÁCTICAS

### 1. Siempre manejo de errores

```typescript
// ✅ Bueno
try {
  const data = await getProducts();
  setProducts(data);
} catch (err) {
  setError((err as Error).message);
}
```

### 2. Siempre dependencias explícitas

```typescript
// ✅ Bueno
useEffect(() => {
  // ...
}, [id]); // Explícito: ejecutar cuando ID cambia
```

### 3. Siempre finally para cleanup

```typescript
// ✅ Bueno
try {
  // ...
} finally {
  setLoading(false); // Siempre desactivar loading
}
```

### 4. Devolver una interfaz clara

```typescript
// ✅ Bueno: Fácil de entender
return {
  products, // ¿Qué es?
  loading, // ¿Cargando?
  error, // Mensaje de error
  isRefreshing, // ¿Refrescando?
  refetch, // Función para refrescar
};
```

---

## 🎯 MINI RETOS

### Desafío 1: Crear un hook para búsqueda

```typescript
export const useSearchProducts = (query: string) => {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const search = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        // Filtrar por query
        const filtered = data.filter((p) =>
          p.title.toLowerCase().includes(query.toLowerCase()),
        );
        setResults(filtered);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    search();
  }, [query]);

  return { results, loading, error };
};
```

### Desafío 2: Usar el hook de categorías

Crea un componente que muestre un dropdown de categorías usando `useCategories()`.

### Desafío 3: Detectar error en useProductDetail

En un componente, atrapa el error de `useProductDetail` y muestra un botón para reintentar.

---

## 📋 CHECKLIST

```
✅ Creamos useProducts()
✅ Creamos useProductDetail()
✅ Creamos useCategories()
✅ Exportamos desde index.ts
✅ Tipado completo con TypeScript
✅ Manejo robusto de errores
✅ Estados: loading, error, refetch
✅ Lógica centralizada y reutilizable
```

---

## 🎓 CONCEPTOS APRENDIDOS

1. ✅ Custom Hooks - Reutilizar lógica
2. ✅ useState - Guardar datos en componentes
3. ✅ useEffect - Efectos secundarios
4. ✅ Dependencias - Cuándo ejecutar
5. ✅ try/catch/finally - Manejo de errores
6. ✅ Refetch - Reintentar manualmente
7. ✅ Separación de responsabilidades

---

## 🚀 PRÓXIMO PASO: PASO 4

En el PASO 4 crearemos:

1. **ProductCard.tsx** - Componente reutilizable
2. **ProductSkeleton.tsx** - Esqueleto de carga
3. **EmptyState.tsx** - "Sin productos"
4. **ErrorState.tsx** - "Error al cargar"

**Los componentes usarán los datos que traen los hooks.**

```
Hook (trae datos) → Componente (muestra datos) → UI
```

---

**¿Entiendes cómo funcionan los hooks? ¡Perfecto! Estás listo para PASO 4.**
