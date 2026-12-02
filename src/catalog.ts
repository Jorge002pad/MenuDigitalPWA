export type Product = {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  tag?: string
}

export const categories = ['Todo', 'Favoritos', 'Tacos', 'Antojitos', 'Bebidas']

// Catálogo de muestra. Más adelante esta función puede leer del backend sin cambiar la vista.
export async function getCatalog(): Promise<Product[]> {
  return [
    { id: 'taco-pastor', name: 'Taco al pastor', description: 'Piña asada, cilantro, cebolla y nuestra salsa de la casa.', price: 32, category: 'Tacos', image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=85', tag: 'Favorito' },
    { id: 'taco-carnitas', name: 'Taco de carnitas', description: 'Carnitas suaves, cebolla morada y un toque de limón.', price: 35, category: 'Tacos', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
    { id: 'quesadilla', name: 'Quesadilla de maíz', description: 'Tortilla recién hecha, queso Oaxaca y guiso a elegir.', price: 58, category: 'Antojitos', image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&w=900&q=85', tag: 'Hecha al momento' },
    { id: 'esquites', name: 'Esquites de la casa', description: 'Maíz tierno, mayonesa, queso, chilito y limón.', price: 49, category: 'Antojitos', image: 'https://images.unsplash.com/photo-1623595119708-26b1f62b9b53?auto=format&fit=crop&w=900&q=85' },
    { id: 'agua-jamaica', name: 'Agua de jamaica', description: 'Natural, fresca y preparada aquí todos los días.', price: 28, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85' },
    { id: 'agua-horchata', name: 'Agua de horchata', description: 'Cremosa, con canela y un montón de hielo.', price: 30, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=900&q=85', tag: 'Favorito' },
  ]
}

export const money = (amount: number) => amount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
