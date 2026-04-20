import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem("vendorhub_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("vendorhub_cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product) => {
    setItems((prev) => {
      // [Elite Phase G] ตรวจสอบความซ้ำโดยพิจารณาจาก ID และ Variant ที่เลือก
      const existing = prev.find((item) => 
        item.id === product.id && 
        JSON.stringify(item.selectedVariant) === JSON.stringify(product.selectedVariant)
      );

      if (existing) {
        console.log(`🛒 Updated quantity: ${product.name} (${existing.qty + 1})`);
        return prev.map((item) =>
          (item.id === product.id && JSON.stringify(item.selectedVariant) === JSON.stringify(product.selectedVariant))
            ? { ...item, qty: item.qty + 1 } 
            : item
        );
      }
      console.log(`🛒 Added to cart: ${product.name}`);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (productId, variant = null) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === productId && JSON.stringify(i.selectedVariant) === JSON.stringify(variant));
      if (item) console.log(`🗑️ Removed from cart: ${item.name}`);
      return prev.filter((item) => 
        !(item.id === productId && JSON.stringify(item.selectedVariant) === JSON.stringify(variant))
      );
    });
  };

  const updateQty = (productId, qty, variant = null) => {
    if (qty <= 0) return removeFromCart(productId, variant);
    setItems((prev) =>
      prev.map((item) => (
        (item.id === productId && JSON.stringify(item.selectedVariant) === JSON.stringify(variant))
          ? { ...item, qty } 
          : item
      ))
    );
  };

  const clearCart = () => {
    console.log("🧹 Cart cleared");
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQty, clearCart, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
