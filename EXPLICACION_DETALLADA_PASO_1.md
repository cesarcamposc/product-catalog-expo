# 🎓 EXPLICACIÓN DETALLADA - PASO 1

## 1️⃣ FLUJO DE DATOS EN NUESTRA ARQUITECTURA

Este diagrama muestra cómo fluyen los datos en la aplicación:

```
┌────────────────────────────────────────────────────────────────┐
│                    USUARIO ABRE LA APP                          │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│              PANTALLA (app/index.tsx)                           │
│  "Necesito mostrar productos"                                  │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│            HOOK CUSTOM (useProducts)                            │
│  "Voy a obtener los productos"                                 │
│  - useState para datos                                          │
│  - useEffect para cargar                                        │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│          SERVICE (src/services/products.service.ts)             │
│  "Voy a pedirle a la API"                                      │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│      AXIOS CONFIGURADO (src/services/api.ts)                   │
│  ✓ URL base: https://fakestoreapi.com                          │
│  ✓ Timeout: 10 segundos                                        │
│  ✓ Manejo de errores automático                                │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│         FAKESTORE API (En internet)                             │
│  Recibe: GET /products                                         │
│  Devuelve: [{id: 1, title: "...", price: 29.99, ...}]          │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│    Respuesta llega a axios → interceptor de response            │
│  "Datos recibidos correctamente"                               │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│    Service procesa datos y devuelve                             │
│  "Aquí están los productos formateados"                        │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│    Hook recibe datos y actualiza estado                         │
│  setProducts(data)                                              │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│    Pantalla se re-renderiza con los datos                       │
│  "¡Usuarios ven los productos!"                                │
└────────────────────────┬─────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────────────┐
│    Componente ProductCard recibe datos                          │
│  Usa COLORS, SPACING, utils para renderizar                    │
│  "${formatPrice(product.price)}"                               │
└────────────────────────────────────────────────────────────────┘
```

---

## 2️⃣ ¿CÓMO FUNCIONA CADA CARPETA?

### 📁 `/app` - Expo Router

```
Usuario abre app
       ↓
Expo Router lee la carpeta /app
       ↓
"¿Cuál es la ruta?"
       ↓
Si es: /                → Carga app/index.tsx
Si es: /search          → Carga app/search.tsx
Si es: /product/5       → Carga app/product/[id].tsx con {id: 5}
Si es: /favorites       → Carga app/favorites.tsx
       ↓
Se renderiza el componente
```

**Ventaja:** No necesitas configurar rutas manualmente. Expo Router ¡lo hace automático!

---

### 📁 `/src/components` - LEGO Blocks

```
ProductCard es como un LEGO block reutilizable

HomeScreen.tsx
├── ProductCard (datos del producto 1)
├── ProductCard (datos del producto 2)
└── ProductCard (datos del producto 3)

SearchScreen.tsx
├── ProductCard (resultado búsqueda 1)
└── ProductCard (resultado búsqueda 2)

El ProductCard es el MISMO en todas partes
Solo cambían los datos (props)
```

**Sin componentes reutilizables:**

```typescript
// HomeScreen.tsx - 50 líneas de código
<View>
  <Image source={{uri: product.image}} />
  <Text>{product.title}</Text>
  <Text>${product.price}</Text>
  <TouchableOpacity>
    <Text>Agregar</Text>
  </TouchableOpacity>
</View>

// SearchScreen.tsx - Las mismas 50 líneas REPETIDAS
<View>
  <Image source={{uri: product.image}} />
  <Text>{product.title}</Text>
  <Text>${product.price}</Text>
  <TouchableOpacity>
    <Text>Agregar</Text>
  </TouchableOpacity>
</View>
```

**Con componentes:**

```typescript
// ProductCard.tsx - 50 líneas una sola vez
export const ProductCard = ({ product }) => (
  <View>
    <Image source={{uri: product.image}} />
    <Text>{product.title}</Text>
    <Text>${product.price}</Text>
    <TouchableOpacity>
      <Text>Agregar</Text>
    </TouchableOpacity>
  </View>
);

// HomeScreen.tsx - 3 líneas
<ProductCard product={product1} />
<ProductCard product={product2} />

// SearchScreen.tsx - 2 líneas
<ProductCard product={searchResult1} />
```

**Diferencia:** 100 líneas de código vs 5. ¡Y más fácil de mantener!

---

### 📁 `/src/services` - El "Camarero" de la API

**SIN servicios:**

```typescript
// En ProductCard.tsx
const fetchProducts = async () => {
  try {
    const response = await axios.get("https://fakestoreapi.com/products", {
      timeout: 10000,
    });
    setProducts(response.data);
  } catch (error) {
    // Manejo de errores
  }
};

// En SearchScreen.tsx (repetido)
const fetchProducts = async () => {
  try {
    const response = await axios.get("https://fakestoreapi.com/products", {
      timeout: 10000,
    });
    setProducts(response.data);
  } catch (error) {
    // Manejo de errores
  }
};
```

**CON servicios:**

```typescript
// services/products.service.ts (UNA sola vez)
export const getProducts = async () => {
  const response = await api.get(API_CONFIG.ENDPOINTS.PRODUCTS);
  return response.data;
};

// En ProductCard.tsx
const data = await getProducts();

// En SearchScreen.tsx
const data = await getProducts();
```

**Beneficio:** Código DRY (Don't Repeat Yourself)

---

### 📁 `/src/types` - TypeScript al Rescate

**SIN tipos:**

```typescript
// Alguien usa "nombrr" en lugar de "name"
const price = product.nombrr; // ❌ Error en runtime

// Nadie se da cuenta hasta que los usuarios ven el error
```

**CON tipos:**

```typescript
// Definimos una interfaz
interface Product {
  id: number;
  title: string; // Aquí está el nombre correcto
  price: number;
}

// Si usas "nombrr"
const price = product.nombrr; // ❌ Error INMEDIATO en VS Code

// VS Code te avisa:
// "Property 'nombrr' does not exist on type 'Product'"
```

**Ventaja:** Errores detectados ANTES de ejecutar el código.

---

### 📁 `/src/hooks` - Recetas Reutilizables

**¿Qué es un hook?** Una función que encapsula lógica de React.

```typescript
// useProducts.ts (receta reutilizable)
export const useProducts = () => {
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

  return { products, loading, error };
};

// Ahora cualquier componente puede usarlo:
const HomeScreen = () => {
  const { products, loading, error } = useProducts();
  // ... renderizar
};

const SearchScreen = () => {
  const { products, loading, error } = useProducts();
  // ... renderizar
};
```

**Sin hooks:** Duplicas esta lógica en TODOS los componentes.  
**Con hooks:** Una sola vez, reutilizable.

---

### 📁 `/src/constants` - Configuración Centralizada

**¿Por qué centralizar?**

```
ANTES:
ProductCard.tsx tiene color #6366F1
Header.tsx tiene color #6366F1
Button.tsx tiene color #6366F1

Diseño cambia: "El púrpura ahora es #FF00FF"

Necesitas cambiar 50 archivos ❌

DESPUÉS:
constants/colors.ts: PRIMARY: '#6366F1'

Todos usan:
  import { COLORS } from '@/constants'
  color={COLORS.PRIMARY}

Diseño cambia:
  Cambias UN archivo ✅
```

**Ventaja:** Cambios rápidos, sin errores.

---

## 3️⃣ BUENAS PRÁCTICAS PROFESIONALES

### ✅ Separación de Responsabilidades

Cada archivo tiene **UNA responsabilidad:**

```
ProductCard.tsx          → Solo renderizar tarjeta
useProducts.ts           → Solo obtener datos
api.ts                   → Solo configurar axios
colors.ts                → Solo definir colores
```

### ✅ DRY (Don't Repeat Yourself)

No repetir código:

```typescript
// ❌ Malo: código repetido
const HomeScreen = () => {
  const [products, setProducts] = useState([]);
  useEffect(() => { /* obtener datos */ }, []);
  return <FlatList data={products} />;
};

const SearchScreen = () => {
  const [products, setProducts] = useState([]);
  useEffect(() => { /* obtener datos */ }, []);
  return <FlatList data={products} />;
};

// ✅ Bueno: código reutilizado
const HomeScreen = () => {
  const { products } = useProducts();
  return <FlatList data={products} />;
};

const SearchScreen = () => {
  const { products } = useProducts();
  return <FlatList data={products} />;
};
```

### ✅ KISS (Keep It Simple, Stupid)

Cada función tiene una responsabilidad clara:

```typescript
// ✅ Bueno: función simple
export const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

// ❌ Malo: función hace demasiado
export const processProduct = (product) => {
  // Formatear precio
  const price = `$${product.price.toFixed(2)}`;

  // Obtener rating
  const rating = `⭐ ${product.rating.rate}`;

  // Checar si está en favoritos
  const isFav = checkFavorite(product.id);

  // Agregar al carrito
  addToCart(product);

  // ... más cosas
  return something;
};
```

### ✅ Type Safety (Seguridad de Tipos)

TypeScript previene errores:

```typescript
// Con tipos definidos
interface Product {
  id: number;
  price: number;
}

const card: Product = {
  id: "string", // ❌ Error: debe ser number
  price: "abc", // ❌ Error: debe ser number
};

// Sin tipos (JavaScript puro)
const card = {
  id: "string", // ✅ Válido... hasta que se rompe
  price: "abc",
};
// Error detectado cuando usuario divide price / 2
```

---

## 4️⃣ ERRORES COMUNES Y CÓMO EVITARLOS

### ❌ Error 1: Componentes muy grandes

```typescript
// ❌ Malo: ProductCard hace demasiado
const ProductCard = ({ product }) => {
  const [favorite, setFavorite] = useState(false);
  const [cart, setCart] = useState(0);
  const [images, setImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);

  // 200 líneas más...
  return <View>...</View>;
};

// ✅ Bueno: componentes pequeños y claros
const ProductCard = ({ product, onFavorite, onAddCart }) => {
  return (
    <View>
      <Image source={{uri: product.image}} />
      <Text>{product.title}</Text>
      <Button onPress={onFavorite} title="❤️" />
      <Button onPress={onAddCart} title="🛒" />
    </View>
  );
};
```

### ❌ Error 2: Mezclar lógica con presentación

```typescript
// ❌ Malo
const HomeScreen = () => {
  // Mezcla de lógica Y presentación
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts(); // Lógica
  }, []);

  return (
    // Presentación
    <FlatList data={products} renderItem={...} />
  );
};

// ✅ Bueno: separar
const HomeScreen = () => {
  const { products } = useProducts();  // Hook con lógica
  return <FlatList data={products} />;  // Solo presentación
};
```

### ❌ Error 3: Importaciones con rutas relativas largas

```typescript
// ❌ Malo: difícil de leer
import { Product } from "../../../types/product";
import { COLORS } from "../../../constants/colors";

// ✅ Bueno: con path alias
import { Product } from "@/types";
import { COLORS } from "@/constants";
```

---

## 5️⃣ PREGUNTAS PARA TI (Para reflexionar)

1. **¿Por qué no ponemos todo en un solo archivo?**
   - Respuesta: Porque sería imposible mantener, debug, y reutilizar código.

2. **¿Por qué TypeScript si JavaScript "funciona"?**
   - Respuesta: TypeScript atrapa errores temprano. JavaScript los descubre cuando los usuarios los encuentran.

3. **¿Por qué AsyncStorage?**
   - Respuesta: Para que los favoritos persistan después de cerrar la app.

4. **¿Por qué axios en lugar de fetch?**
   - Respuesta: Porque axios tiene mejores interceptadores, manejo de errores y timeout automático.

5. **¿Cuál es la diferencia entre un hook y un componente?**
   - Respuesta: Hook = lógica reutilizable. Componente = UI reutilizable.

---

## 6️⃣ DIAGRAMA DE DECISIONES

```
¿Cómo sé dónde poner el código?

                       ¿Es una función pequeña?
                              |
                    ┌─────────┴─────────┐
                   SÍ                   NO
                    |                    |
           ¿Se repite en varios lugares?  ¿Es una pantalla completa?
                    |                     |
                  SÍ                       SÍ
                    |                      |
               Crea en /utils      Crea en /screens
                    |                      |
           ¿Manipula estados React?         |
                    |                       |
                  SÍ                        |
                    |                       |
               Crea en /hooks              |
                    |                       |
         ¿Es parte de la UI?                |
                    |                       |
                  SÍ                        |
                    |                       |
              Crea en /components          |
                    |                       |
                ¿Es una llamada a API?      |
                    |                       |
                  SÍ                        |
                    |                       |
              Crea en /services           /app
                    |                       |
                  Resto                    |
                    |                       |
              Crea en /constants           |
```

---

## ✨ RESUMEN VISUAL DEL PASO 1

```
🎯 OBJETIVO: Crear estructura profesional

ANTES:
  - Proyecto desorganizado
  - Código repetido
  - Sin tipado
  - URLs hardcodeadas

      ↓ ↓ ↓

DESPUÉS:
  - Estructura clara
  - Código reutilizable
  - TypeScript everywhere
  - Configuración centralizada
  - Listo para escalar

RESULTADO:
  ✓ Proyecto profesional
  ✓ Mantenible
  ✓ Escalable
  ✓ Tipado
  ✓ Documentado
```

---

**¿Tienes dudas de este paso? ¡Pregunta!**

**¿Listo para PASO 2? ¡Adelante!**
