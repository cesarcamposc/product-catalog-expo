# ✅ PASO 3: CUSTOM HOOKS - COMPLETADO

## 🎯 OBJETIVO ALCANZADO

Creamos **3 Custom Hooks** profesionales que encapsulan toda la lógica de obtener datos y manejar estados.

---

## 📋 CHECKLIST - LO QUE HICIMOS

### ✅ Hooks Creados

| Hook               | Archivo               | Propósito                   | Parámetros   |
| ------------------ | --------------------- | --------------------------- | ------------ |
| `useProducts`      | `useProducts.ts`      | Obtener todos los productos | Ninguno      |
| `useProductDetail` | `useProductDetail.ts` | Obtener un producto por ID  | `id: number` |
| `useCategories`    | `useCategories.ts`    | Obtener categorías          | Ninguno      |

### ✅ Características Implementadas

```
useProducts()
├─ useState: products[], loading, error, isRefreshing
├─ useEffect: carga al montar
├─ Manejo de errores: try/catch/finally
├─ Función refetch para recargar
└─ Devuelve: {products, loading, error, isRefreshing, refetch}

useProductDetail(id)
├─ useState: product, loading, error
├─ useEffect: carga cuando ID cambia
├─ Validación de ID
├─ Manejo de errores: try/catch/finally
├─ Función refetch
└─ Devuelve: {product, loading, error, refetch}

useCategories()
├─ useState: categories[], loading, error
├─ useEffect: carga al montar
├─ Manejo de errores: try/catch/finally
├─ Función refetch
└─ Devuelve: {categories, loading, error, refetch}
```

### ✅ Actualizado: `src/hooks/index.ts`

```typescript
export { useProducts } from "./useProducts";
export { useProductDetail } from "./useProductDetail";
export { useCategories } from "./useCategories";
```

---

## 🎓 CONCEPTOS CLAVE

### 1️⃣ ¿Qué es un Custom Hook?

Un custom hook es una **función de JavaScript** que:

- ✅ Reutiliza lógica de React (useState, useEffect)
- ✅ Es reutilizable en múltiples componentes
- ✅ Devuelve datos y funciones
- ✅ Debe empezar con `use`

**Diferencia:**

```typescript
// ❌ Función normal
function getData() {
  return "datos";
}

// ✅ Custom Hook (usa React)
function useData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    // ...
  }, []);
  return data;
}
```

### 2️⃣ useState - Guardar estado

```typescript
const [products, setProducts] = useState<Product[]>([]);
//   ^^^^^^^^                   ^^^^^^^^
//   Lee el estado             Actualiza el estado
```

**¿Cómo funciona?**

```
Inicialmente: products = []

Cuando cambias:
setProducts([producto1, producto2])

React detecta cambio
↓
Re-renderiza componente
↓
products = [producto1, producto2]
```

### 3️⃣ useEffect - Efectos secundarios

```typescript
useEffect(() => {
  // Ejecutar código
}, dependencies);

// SI dependencies = []
// → Ejecutar UNA sola vez (cuando monta)

// SI dependencies = [id]
// → Ejecutar cuando ID cambia

// SI dependencies omitido
// → Ejecutar SIEMPRE
```

### 4️⃣ try/catch/finally

```typescript
try {
  // Intenta hacer esto
  const data = await getProducts();
  setProducts(data);
} catch (error) {
  // Si falla
  setError(error.message);
} finally {
  // Siempre ejecutar (éxito o error)
  setLoading(false);
}
```

---

## 🔄 FLUJO DE CADA HOOK

### `useProducts()` Flujo

```
Componente monta
       ↓
useEffect ejecuta (dependencias = [])
       ↓
try {
  setLoading(true)
  const data = await getProducts()
  setProducts(data)
  setError(null)
}
       ↓
catch (error) {
  setError(error.message)
  setProducts([])
}
       ↓
finally {
  setLoading(false)
}
       ↓
Componente re-renderiza con datos
       ↓
Usuario ve lista de productos
```

### `useProductDetail(id)` Flujo

```
Componente monta con ID = 5
       ↓
Valida: if (!id || id < 1) return error
       ↓
useEffect ejecuta (dependencias = [id])
       ↓
try {
  setLoading(true)
  const data = await getProductById(id)
  setProduct(data)
  setError(null)
}
       ↓
catch (error) {
  setError(error.message)
  setProduct(null)
}
       ↓
finally {
  setLoading(false)
}
       ↓
Componente re-renderiza con datos
       ↓
Usuario ve detalles del producto

Si ID cambia (5 → 10):
useEffect ejecuta de nuevo automáticamente
```

### `useCategories()` Flujo

```
Componente monta
       ↓
useEffect ejecuta (dependencias = [])
       ↓
try {
  setLoading(true)
  const data = await getCategories()
  setCategories(data)
  setError(null)
}
       ↓
catch (error) {
  setError(error.message)
  setCategories([])
}
       ↓
finally {
  setLoading(false)
}
       ↓
Componente re-renderiza con categorías
       ↓
Usuario ve dropdown/filtro de categorías
```

---

## 💡 VENTAJAS DE LOS HOOKS

### ✅ DRY (Don't Repeat Yourself)

```
SIN HOOKS:
30 líneas en HomeScreen
30 líneas en SearchScreen
30 líneas en FavoritesScreen
= 90 líneas de código duplicado

CON HOOKS:
40 líneas en useProducts
1 línea en HomeScreen
1 línea en SearchScreen
1 línea en FavoritesScreen
= 44 líneas (¡51% menos!)
```

### ✅ Fácil de mantener

```
¿Cambiar formato de error?

SIN HOOKS: Cambias en 5 componentes
CON HOOKS: Cambias 1 archivo
```

### ✅ Fácil de testear

```
SIN HOOKS: Testear cada componente
CON HOOKS: Testear 1 hook
```

### ✅ Separación de responsabilidades

```
Hook (lógica) → Componente (UI)
```

---

## 🚀 CÓMO USAR CADA HOOK

### Usar `useProducts()`

```typescript
const HomeScreen = () => {
  const { products, loading, error } = useProducts();

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error}</Text>;

  return (
    <FlatList
      data={products}
      renderItem={({ item }) => (
        <Text>{item.title}</Text>
      )}
    />
  );
};
```

### Usar `useProductDetail(id)`

```typescript
const ProductDetailScreen = ({ route }) => {
  const { id } = route.params;
  const { product, loading, error, refetch } = useProductDetail(id);

  if (loading) return <ActivityIndicator />;
  if (error) return (
    <View>
      <Text>Error: {error}</Text>
      <Button onPress={refetch} title="Reintentar" />
    </View>
  );
  if (!product) return <Text>No encontrado</Text>;

  return (
    <View>
      <Image source={{uri: product.image}} />
      <Text>{product.title}</Text>
      <Text>${product.price}</Text>
    </View>
  );
};
```

### Usar `useCategories()`

```typescript
const FilterScreen = () => {
  const { categories, loading } = useCategories();

  if (loading) return <Text>Cargando...</Text>;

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

## 📊 RESUMEN: ESTADOS EN UN HOOK

```
Un hook puede estar en estos estados:

ESTADO 1: CARGANDO
├─ products: []
├─ loading: true
├─ error: null
└─ Mostrar: <ActivityIndicator />

ESTADO 2: ÉXITO
├─ products: [...]
├─ loading: false
├─ error: null
└─ Mostrar: <FlatList />

ESTADO 3: ERROR
├─ products: []
├─ loading: false
├─ error: "Mensaje"
└─ Mostrar: <Text>Error</Text>

ESTADO 4: REFRESCANDO
├─ products: [...] (datos previos)
├─ isRefreshing: true
├─ loading: false
└─ Mostrar: <FlatList refreshing={true} />
```

---

## ❌ ERRORES COMUNES

### Error 1: Olvidar dependencias

```typescript
// ❌ Malo: Ejecuta infinitas veces
useEffect(() => {
  loadProduct(id);
});

// ✅ Correcto: Ejecuta cuando ID cambia
useEffect(() => {
  loadProduct(id);
}, [id]);
```

### Error 2: No manejar null

```typescript
// ❌ Malo: Crash si producto es null
<Text>{product.title}</Text>

// ✅ Correcto: Validar primero
<Text>{product?.title}</Text>
// O
if (!product) return <Text>No encontrado</Text>;
<Text>{product.title}</Text>
```

### Error 3: Olvidar el estado de error

```typescript
// ❌ Malo: No mostrar errores
const { products, loading } = useProducts();

// ✅ Correcto: Mostrar errores
const { products, loading, error } = useProducts();
if (error) return <Text>Error: {error}</Text>;
```

### Error 4: No usar refetch

```typescript
// ❌ Malo: Usuario no puede reintentar
if (error) return <Text>Error</Text>;

// ✅ Correcto: Permitir reintento
if (error) return (
  <View>
    <Text>Error: {error}</Text>
    <Button onPress={refetch} title="Reintentar" />
  </View>
);
```

---

## ✅ BUENAS PRÁCTICAS

### 1. Manejo completo de errores

```typescript
✅ if (loading) return <Spinner />;
✅ if (error) return <Error />;
✅ if (data.length === 0) return <Empty />;
✅ return <Content data={data} />;
```

### 2. Devolver funciones útiles

```typescript
✅ return {
  data,
  loading,
  error,
  refetch,      // Para reintentos
  isRefreshing  // Para pull-to-refresh
};
```

### 3. Validaciones en hooks

```typescript
✅ if (!id || id < 1) {
  setError('ID inválido');
  return;
}
```

### 4. Nombres descriptivos

```typescript
✅ useProducts()           (Qué hace)
✅ useProductDetail(id)    (Qué hace + parámetro)
✅ useCategories()         (Qué hace)

❌ useData()               (Muy vago)
❌ useAPI()                (Muy vago)
❌ useFetch()              (Muy vago)
```

---

## 📈 ARQUITECTURA HASTA AHORA

```
PASO 1: Configuración ✅
├─ Constantes
├─ Tipos
├─ Axios
└─ Utilidades

PASO 2: Servicios ✅
├─ getProducts()
├─ getProductById()
├─ getProductsByCategory()
├─ getCategories()
└─ getProductsWithRetry()

PASO 3: Custom Hooks ✅
├─ useProducts()
├─ useProductDetail()
└─ useCategories()

PASO 4: Componentes (PRÓXIMO)
├─ ProductCard
├─ ProductSkeleton
├─ EmptyState
└─ ErrorState

PASO 5: Pantallas (Después)
├─ HomeScreen
├─ ProductDetailScreen
├─ SearchScreen
└─ FavoritesScreen
```

---

## 🧪 VALIDACIÓN

Verifica que puedas:

```typescript
// ✅ Importar los hooks
import { useProducts, useProductDetail, useCategories } from "@/hooks";

// ✅ Usar en un componente
const { products, loading, error } = useProducts();

// ✅ Recibir datos tipados
// products es Product[]
// loading es boolean
// error es string | null

// ✅ Usar refetch
const { refetch } = useProducts();
await refetch(); // Funciona

// ✅ Datos siempre disponibles
products.map((p) => p.title); // TypeScript no se queja
```

---

## 🎓 LO QUE APRENDISTE

1. ✅ **Custom Hooks** - Reutilizar lógica
2. ✅ **useState** - Guardar datos en componentes
3. ✅ **useEffect** - Efectos secundarios
4. ✅ **Dependencias** - Cuándo re-ejecutar
5. ✅ **try/catch/finally** - Manejo de errores
6. ✅ **Refetch** - Reintentos manuales
7. ✅ **Máquinas de estado** - Estados posibles
8. ✅ **Separación de responsabilidades** - Hooks vs UI

---

## 🎯 PRÓXIMO PASO: PASO 4

En el **PASO 4** crearemos **Componentes reutilizables**:

### Componentes a crear:

1. **ProductCard.tsx**
   - Tarjeta de producto
   - Muestra: imagen, título, precio, rating
   - Toca para ir a detalle

2. **ProductSkeleton.tsx**
   - Esqueleto de carga (placeholder)
   - Mientras se cargan datos

3. **EmptyState.tsx**
   - Cuando no hay productos
   - Mensaje amigable

4. **ErrorState.tsx**
   - Cuando hay error
   - Botón para reintentar

**Los componentes USARÁN los datos de los hooks.**

```
Hook (trae datos) → Componente (muestra datos)
```

---

## 📚 ARCHIVOS DE REFERENCIA

```
✅ PASO_3_CUSTOM_HOOKS.md
   - Explicación completa
   - Los 3 hooks detallados
   - Casos de uso
   - Buenas prácticas
   - Mini retos

✅ PASO_3_EXPLICACION_DETALLADA.md
   - Diagramas visuales
   - Comparación antes/después
   - Ciclo de vida paso a paso
   - Máquinas de estado
   - Referencia de dependencias

✅ PASO_3_COMPLETADO.md
   - Este archivo
   - Resumen ejecutivo
```

---

## 🎉 ESTADÍSTICAS

```
Hooks Creados:           3
Líneas de Código:        150+ (bien documentado)
Estados por Hook:        3-4 (loading, error, data, refetch)
Características:         ✅ Completas y profesionales
Documentación:           ✅ Extremadamente detallada
Tipado TypeScript:       ✅ 100%
Manejo de errores:       ✅ Robusto
Reutilizable:            ✅ En múltiples componentes
```

---

## ✨ LO QUE LOGRASTE

Acabas de crear:

- ✅ 3 Custom Hooks profesionales
- ✅ Lógica reutilizable
- ✅ Tipado completo
- ✅ Manejo robusto de errores
- ✅ Estados manejados automáticamente
- ✅ Código limpio y mantenible

**Lo que significa:**

- 🚀 Los componentes serán simples (solo UI)
- 📱 La app está casi lista para mostrar datos
- 💼 Aprendiste patrones de level profesional
- 🎓 Estás en el camino para ser senior developer

---

**🎉 ¡PASO 3 COMPLETADO PERFECTAMENTE!**

**¿Listo para PASO 4 con los Componentes Reutilizables?**

Los componentes finales que harán que la app sea hermosa.
