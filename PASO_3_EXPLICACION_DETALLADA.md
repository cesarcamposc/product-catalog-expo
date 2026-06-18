# 📊 PASO 3: EXPLICACIÓN VISUAL Y DIAGRAMAS

## 1️⃣ ANATOMÍA DE UN CUSTOM HOOK

```
┌─────────────────────────────────────────────────────────────┐
│                    useProducts()                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ENTRADA:                                                   │
│  (Nada - no toma parámetros)                               │
│                                                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │ ESTADOS INTERNOS:                                   │   │
│  │ - products: Product[] = []                          │   │
│  │ - loading: boolean = true                           │   │
│  │ - error: string | null = null                       │   │
│  │ - isRefreshing: boolean = false                     │   │
│  └────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │ LÓGICA (useEffect):                                │   │
│  │ 1. Componente monta                                │   │
│  │ 2. Ejecuta loadProducts()                          │   │
│  │ 3. Llama getProducts()                             │   │
│  │ 4. Espera respuesta                                │   │
│  │ 5. Actualiza estados                               │   │
│  │ 6. Componente re-renderiza                         │   │
│  └────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌────────────────────────────────────────────────────┐   │
│  │ FUNCIÓN: refetch()                                 │   │
│  │ Para refrescar manualmente                         │   │
│  └────────────────────────────────────────────────────┘   │
│                                                              │
│  SALIDA (return):                                          │
│  {                                                          │
│    products: Product[],                                    │
│    loading: boolean,                                       │
│    error: string | null,                                  │
│    isRefreshing: boolean,                                 │
│    refetch: () => Promise<void>                           │
│  }                                                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2️⃣ COMPARACIÓN: ANTES vs DESPUÉS

### ❌ ANTES (Sin hooks - duplicación)

```
HomeScreen.tsx
├─ useState: products, loading, error
├─ useEffect: loadProducts
└─ return: renderizar

SearchScreen.tsx
├─ useState: products, loading, error
├─ useEffect: loadProducts (REPETIDO)
└─ return: renderizar

FavoritesScreen.tsx
├─ useState: products, loading, error
├─ useEffect: loadProducts (REPETIDO)
└─ return: renderizar

CategoriesScreen.tsx
├─ useState: products, loading, error
├─ useEffect: loadProducts (REPETIDO)
└─ return: renderizar

LÍNEAS DE CÓDIGO:
30 + 30 + 30 + 30 = 120 líneas de lógica duplicada
```

### ✅ DESPUÉS (Con hooks - reutilizable)

```
useProducts.ts
├─ useState: products, loading, error
├─ useEffect: loadProducts
└─ return: { products, loading, error }

HomeScreen.tsx
└─ const { products, loading, error } = useProducts()

SearchScreen.tsx
└─ const { products, loading, error } = useProducts()

FavoritesScreen.tsx
└─ const { products, loading, error } = useProducts()

CategoriesScreen.tsx
└─ const { products, loading, error } = useProducts()

LÍNEAS DE CÓDIGO:
40 + 1 + 1 + 1 + 1 = 44 líneas (¡63% menos!)
```

---

## 3️⃣ CICLO DE VIDA: PASO A PASO

```
TIEMPO 0ms:
┌─────────────────────────────────────────┐
│ Componente monta en pantalla             │
│ const { products } = useProducts()      │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 1ms:
┌─────────────────────────────────────────┐
│ Estados iniciales:                       │
│ - products = []                          │
│ - loading = true                         │
│ - error = null                           │
│ - isRefreshing = false                   │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 5ms:
┌─────────────────────────────────────────┐
│ useEffect se ejecuta                    │
│ (porque dependencias = [])              │
│ Llama: loadProducts()                    │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 10ms:
┌─────────────────────────────────────────┐
│ try {                                    │
│   setLoading(true)                       │
│   const data = await getProducts()       │
│   [Espera en la API...]                  │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 50-500ms:
┌─────────────────────────────────────────┐
│ 🌐 INTERNET                             │
│ getProducts() → api.get() → FakeStore   │
│ FakeStore responde con datos             │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 505ms:
┌─────────────────────────────────────────┐
│ Data llega                               │
│ setProducts(data)                        │
│ setError(null)                           │
│ } catch {                                │
│ // No hay error                          │
│ } finally {                              │
│   setLoading(false)                      │
│ }                                        │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 510ms:
┌─────────────────────────────────────────┐
│ Estados actualizados:                    │
│ - products = [producto1, producto2, ...]│
│ - loading = false ✅                    │
│ - error = null ✅                       │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 515ms:
┌─────────────────────────────────────────┐
│ React detecta cambio de estado            │
│ Re-renderiza el componente                │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 520ms:
┌─────────────────────────────────────────┐
│ Componente renderiza:                    │
│ if (loading) → NO (loading = false)     │
│ if (error) → NO (error = null)          │
│ return <FlatList data={products} />     │
└────────────────┬────────────────────────┘
                 ↓

TIEMPO 525ms:
┌─────────────────────────────────────────┐
│ ¡Usuario ve los productos en pantalla! 🎉│
└─────────────────────────────────────────┘
```

---

## 4️⃣ FLUJO DE DATOS: HOOK COMPLETO

```
┌─────────────────────────────────────────────────────────────┐
│                    COMPONENTE                                │
│                                                              │
│  const HomeScreen = () => {                                 │
│    const { products, loading, error } = useProducts()       │
│                       ↑↑↑                                    │
│                      RETORNO DEL HOOK                        │
│                                                              │
│    if (loading) return <Spinner />;                         │
│    if (error) return <Error msg={error} />;                 │
│    return <FlatList data={products} />;                     │
│  };                                                          │
└────────────────────────┬────────────────────────────────────┘
                         ↓ (Usa el hook)
┌─────────────────────────────────────────────────────────────┐
│                   CUSTOM HOOK                               │
│                                                              │
│  export const useProducts = () => {                         │
│    const [products, setProducts] = useState([]);             │
│    const [loading, setLoading] = useState(true);             │
│    const [error, setError] = useState(null);                │
│                                                              │
│    useEffect(() => {                                        │
│      const load = async () => {                             │
│        try {                                                │
│          setLoading(true);                                   │
│          const data = await getProducts();                  │
│          setProducts(data);                                 │
│        } catch (err) {                                      │
│          setError(err.message);                             │
│        } finally {                                          │
│          setLoading(false);                                 │
│        }                                                    │
│      };                                                     │
│      load();                                                │
│    }, []);                                                  │
│                                                              │
│    return { products, loading, error };                     │
│  };                                                          │
└────────────────────────┬────────────────────────────────────┘
                         ↓ (Usa el servicio)
┌─────────────────────────────────────────────────────────────┐
│                   SERVICIO                                  │
│                                                              │
│  export const getProducts = async () => {                   │
│    const response = await api.get(API_CONFIG.ENDPOINTS...); │
│    return response.data;                                    │
│  };                                                          │
└────────────────────────┬────────────────────────────────────┘
                         ↓ (Usa axios)
┌─────────────────────────────────────────────────────────────┐
│                   AXIOS                                     │
│                                                              │
│  api.get(url) {                                             │
│    // GET request a https://fakestoreapi.com/products       │
│  }                                                          │
└────────────────────────┬────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                   🌐 INTERNET                              │
│                                                              │
│  FakeStore API responde:                                    │
│  [{id: 1, title: '...', ...}, {...}]                        │
└────────────────────────┬────────────────────────────────────┘
                         ↓ (Vuelve la respuesta)
DATOS VIAJAN HACIA ARRIBA:
API Response → Servicio → Hook → Componente → UI

USUARIO VE LOS DATOS EN PANTALLA ✅
```

---

## 5️⃣ TABLA: DIFERENCIAS ENTRE HOOKS

| Hook                   | Para                | Parámetros   | Devuelve                         |
| ---------------------- | ------------------- | ------------ | -------------------------------- |
| `useProducts()`        | Todos los productos | Ninguno      | `{products[], loading, error}`   |
| `useProductDetail(id)` | Un producto         | `id: number` | `{product, loading, error}`      |
| `useCategories()`      | Lista de categorías | Ninguno      | `{categories[], loading, error}` |

---

## 6️⃣ ESTADOS EN UN HOOK: MÁQUINA DE ESTADOS

```
El hook puede estar en estos estados:

┌──────────────────────────────────────────────────┐
│ ESTADO 1: CARGANDO INICIAL                        │
├──────────────────────────────────────────────────┤
│ - products: []                                    │
│ - loading: true                                   │
│ - error: null                                     │
│ - Mostrar: <ActivityIndicator />                │
└──────────────────────────────────────────────────┘
           ↓
┌──────────────────────────────────────────────────┐
│ ESTADO 2: ÉXITO                                   │
├──────────────────────────────────────────────────┤
│ - products: [producto1, producto2, ...]           │
│ - loading: false                                  │
│ - error: null                                     │
│ - Mostrar: <FlatList data={products} />          │
└──────────────────────────────────────────────────┘
           ↓
O
           ↓
┌──────────────────────────────────────────────────┐
│ ESTADO 3: ERROR                                   │
├──────────────────────────────────────────────────┤
│ - products: []                                    │
│ - loading: false                                  │
│ - error: "Error de conexión"                     │
│ - Mostrar: <Text>Error: {error}</Text>           │
└──────────────────────────────────────────────────┘
           ↓
┌──────────────────────────────────────────────────┐
│ ESTADO 4: REFRESCANDO                             │
├──────────────────────────────────────────────────┤
│ - products: [datos previos]                       │
│ - loading: false                                  │
│ - error: null                                     │
│ - isRefreshing: true                              │
│ - Mostrar: <FlatList refreshing={isRefreshing} />
└──────────────────────────────────────────────────┘
```

---

## 7️⃣ DEPENDENCIAS EN USEEFFECT

```
┌─────────────────────────────────────────────────────┐
│ CASO 1: SIN DEPENDENCIAS (nunca ejecutar)           │
├─────────────────────────────────────────────────────┤
│ useEffect(() => {                                   │
│   console.log('Ejecutar 1 sola vez');              │
│ });  // ← Sin dependencias                          │
│                                                     │
│ RESULTADO: Ejecuta INFINITAS VECES ❌              │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ CASO 2: DEPENDENCIAS VACÍAS (al montar)             │
├─────────────────────────────────────────────────────┤
│ useEffect(() => {                                   │
│   console.log('Ejecutar al montar');               │
│ }, []);  // ← Array vacío                           │
│                                                     │
│ RESULTADO: Ejecuta 1 sola vez ✅                  │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ CASO 3: CON DEPENDENCIA (cuando cambia)             │
├─────────────────────────────────────────────────────┤
│ useEffect(() => {                                   │
│   loadProduct(id);                                 │
│ }, [id]);  // ← Cuando ID cambia                    │
│                                                     │
│ RESULTADO: Ejecuta cuando ID cambia ✅            │
│                                                     │
│ Ejemplo:                                            │
│ - ID = 5 → Ejecuta loadProduct(5)                 │
│ - ID = 5 → No ejecuta (igual)                     │
│ - ID = 10 → Ejecuta loadProduct(10)               │
└─────────────────────────────────────────────────────┘
```

---

## 8️⃣ MANEJO DE ERRORES: ÁRBOL DE DECISIONES

```
try {
  ↓
  ¿Éxito?
  ↙     ↘
SÍ       NO
↓        ↓
OK   catch { ... }
     ↓
     ¿Error de conexión?
     ↙             ↘
    SÍ              NO
    ↓               ↓
NETWORK_ERROR    ¿404?
                 ↙    ↘
                SÍ      NO
                ↓       ↓
             NOT_FOUND ¿500?
                       ↙    ↘
                      SÍ      NO
                      ↓       ↓
                 SERVER_ERROR UNKNOWN

Siempre:
↓
finally {
  setLoading(false)
}
```

---

## 9️⃣ REFETCH: REINTENTO MANUAL

```
┌──────────────────────────────────────┐
│ Usuario ve error                     │
│ "Error de conexión"                  │
│ <Button onPress={refetch} />         │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│ Llama: refetch()                     │
│ (Función que devuelve el hook)       │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│ setIsRefreshing(true)                │
│ Intenta getProducts() de nuevo       │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│ ¿Éxito?                              │
├────────────────────────────────────┬─┤
│ SÍ                         NO      │ │
│ setProducts(data)      setError()  │ │
│ ↓                      ↓           │ │
│ finally                finally     │ │
│ setIsRefreshing(false) ✓          │ │
│                                    │ │
└─────────────────────────────────────┘

Diferencia:
- getProducts(): automático al montar
- refetch(): manual cuando usuario presiona botón
```

---

## 🔟 MINI COMPARACIÓN: 3 HOOKS

```
useProducts()              useProductDetail(id)         useCategories()
─────────────────          ──────────────────           ───────────────
const [products] = []      const [product] = null       const [categories] = []
const [loading] = true     const [loading] = true       const [loading] = true
const [error] = null       const [error] = null         const [error] = null

useEffect(() {             useEffect(() {               useEffect(() {
  getProducts()              if (id) {                    getCategories()
}, [])                       getProductById(id)         }, [])
                           }
                          }, [id])

return {                   return {                      return {
  products,                product,                      categories,
  loading,                 loading,                      loading,
  error,                   error,                        error,
  isRefreshing,            refetch                       refetch
  refetch                 }                            }
}
```

---

**¿Entiendes los Custom Hooks? ¡Perfecto para PASO 4!**
