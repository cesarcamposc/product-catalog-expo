# 📦 ESTRUCTURA DEL PROYECTO

## Guía Completa de Carpetas

### 🔴 `/app` - Sistema de Rutas (Expo Router)

```
app/
├── _layout.tsx       → Plantilla principal (navegación)
├── index.tsx         → Página principal (HOME)
├── search.tsx        → Página de búsqueda
├── favorites.tsx     → Página de favoritos
└── product/
    └── [id].tsx      → Detalle dinámico (id = número del producto)
```

**¿Cómo funciona Expo Router?**

Expo Router lee automáticamente esta carpeta y crea las rutas.

- `index.tsx` → URL: `/` (home)
- `search.tsx` → URL: `/search` (búsqueda)
- `product/[id].tsx` → URL: `/product/5` (detalle del producto 5)

---

### 🔵 `/src/components` - Componentes Reutilizables

**Componentes que verás en MÚLTIPLES pantallas**

```
src/components/
├── ProductCard.tsx       → Una tarjeta de producto
├── ProductSkeleton.tsx   → Esqueleto de carga
├── EmptyState.tsx        → "No hay productos"
├── ErrorState.tsx        → "Algo salió mal"
└── index.ts              → Exporta todos
```

**¿Cuándo crear un componente?**

✅ Lo necesitas en 2+ pantallas  
✅ Tiene su propia lógica clara  
✅ Es una unidad visual reutilizable

❌ Lógica específica de una pantalla  
❌ Solo lo usas en un lugar

**Analogía:** Son como piezas de LEGO que puedes combinar.

---

### 🔵 `/src/screens` - Pantallas Completas

**Lógica compleja de pantallas enteras**

```
src/screens/
├── HomeScreen.tsx          → Lógica de la pantalla Home
├── ProductDetailScreen.tsx → Lógica del detalle
├── SearchScreen.tsx        → Lógica de búsqueda
└── FavoritesScreen.tsx     → Lógica de favoritos
```

**Diferencia entre Screen y Component:**

| Component    | Screen               |
| ------------ | -------------------- |
| Reutilizable | Usado en 1-2 rutas   |
| Simple       | Más lógica           |
| Props claros | useState + useEffect |

---

### 🔵 `/src/services` - Comunicación con APIs

**El "camarero" que trae datos de internet**

```
src/services/
├── api.ts              → Configuración de axios
├── products.service.ts → Métodos para traer productos
└── index.ts            → Exporta todo
```

**Flujo:**

```
Tu componente: "Necesito los productos"
       ↓
products.service.ts: "Espera, voy a buscar"
       ↓
api.ts: "Haciendo request a FakeStore..."
       ↓
FakeStore API: "Aquí están: [{id:1, name:'...'}]"
       ↓
products.service.ts: "Aquí tienes"
       ↓
Tu componente: "Gracias!"
```

---

### 🔵 `/src/types` - Definiciones TypeScript

**El "contrato" de los datos**

```
src/types/
├── product.ts  → Define qué es un Product
└── index.ts    → Exporta todo
```

**Ejemplo:**

```typescript
interface Product {
  id: number;
  title: string;
  price: number;
  // ...
}
```

**Beneficio:** Typescript te avisa si usas un campo que no existe.

---

### 🔵 `/src/hooks` - Lógica Reutilizable

**"Recetas" que puedes usar en varios componentes**

```
src/hooks/
├── useProducts.ts   → Lógica para obtener productos
├── useFavorites.ts  → Lógica de favoritos
└── index.ts         → Exporta todo
```

**¿Por qué?**

Sin hooks, cada pantalla repite el mismo código:

```typescript
// SIN HOOKS (Repetido en 3 pantallas)
const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  // Código para traer productos...
}, []);
```

**CON HOOKS (Reutilizable):**

```typescript
// En un archivo: useProducts.ts
export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Código para traer productos...
  }, []);

  return { products, loading, error };
};

// En cualquier componente:
const { products, loading, error } = useProducts();
```

---

### 🔵 `/src/store` - Estado Persistente

**Datos que deben existir incluso después de cerrar la app**

```
src/store/
├── favorites.store.ts → Favoritos guardados en AsyncStorage
└── index.ts           → Exporta todo
```

**¿Por qué?**

Sin persistencia: cierras la app → pierdes los favoritos  
Con persistencia: los favoritos quedan guardados

---

### 🔵 `/src/constants` - Valores Constantes

**La "configuración central" de la app**

```
src/constants/
├── colors.ts      → Todos los colores (#6366F1, etc)
├── spacing.ts     → Tamaños (padding, margin, etc)
├── api.ts         → URLs y configuración de API
└── index.ts       → Exporta todo
```

**¿Por qué aquí?**

❌ **Mal:**

```typescript
// Disperso en el código
const color = "#6366F1"; // En ProductCard.tsx
const color = "#6366F1"; // En Button.tsx
const color = "#6366F1"; // En Header.tsx
```

✅ **Bien:**

```typescript
// En constants/colors.ts
export const COLORS = { PRIMARY: "#6366F1" };

// En ProductCard.tsx
import { COLORS } from "@/constants";
```

Si cambias el color, cambias UN lugar, no 50.

---

### 🔵 `/src/utils` - Funciones Auxiliares

**Pequeñas funciones que reutilizas**

```
src/utils/
├── format.ts  → formatPrice(), formatRating(), etc
└── index.ts   → Exporta todo
```

**Ejemplo:**

```typescript
// En constants/utils/format.ts
export const formatPrice = (price) => `$${price.toFixed(2)}`;

// En ProductCard.tsx
import { formatPrice } from "@/utils";
const display = formatPrice(29.99); // → "$29.99"
```

---

## 🗂️ Árbol Completo

```
product-catalog-expo/
│
├── 📂 app/                    ← Rutas (Expo Router)
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── search.tsx
│   ├── favorites.tsx
│   └── product/
│       └── [id].tsx
│
├── 📂 src/                    ← Lógica de la app
│   ├── components/            ← Componentes reutilizables
│   ├── screens/               ← Pantallas complejas
│   ├── services/              ← Comunicación API
│   ├── types/                 ← Definiciones TypeScript
│   ├── hooks/                 ← Lógica reutilizable
│   ├── store/                 ← Estado persistente
│   ├── constants/             ← Valores constantes
│   └── utils/                 ← Funciones auxiliares
│
├── 📂 assets/                 ← Imágenes, iconos
│
├── 📄 package.json            ← Dependencias
├── 📄 tsconfig.json           ← Configuración TypeScript
├── 📄 app.json                ← Configuración Expo
└── 📄 .env.example            ← Variables de entorno
```

---

## 📨 Importaciones Limpias

**Gracias a los alias en tsconfig.json:**

✅ **Limpio:**

```typescript
import { Product } from "@/types";
import { COLORS } from "@/constants";
import { formatPrice } from "@/utils";
```

❌ **Sucio:**

```typescript
import { Product } from "../../../types/product";
import { COLORS } from "../../../constants/colors";
import { formatPrice } from "../../../utils/format";
```

---

## 🎯 Resumen: ¿Dónde pongo cada cosa?

| Qué necesito                | Dónde va          |
| --------------------------- | ----------------- |
| Una pantalla nueva          | `/app`            |
| Un componente reutilizable  | `/src/components` |
| Lógica de una pantalla      | `/src/screens`    |
| Hacer un request a la API   | `/src/services`   |
| Definir tipos               | `/src/types`      |
| Lógica reutilizable (hooks) | `/src/hooks`      |
| Guardar datos localmente    | `/src/store`      |
| Colores, espaciado          | `/src/constants`  |
| Funciones auxiliares        | `/src/utils`      |

---

## ✅ Próximos Pasos

En el Paso 2, crearemos el servicio para traer productos de la API FakeStore.

**¿Entiendes la estructura? ¡Perfecto! Confirmá cuando estés listo para el Paso 2.**
