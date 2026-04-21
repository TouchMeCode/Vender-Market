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
      // Normalize ID to handle both id and _id from backend
      const productId = product.id || product._id;
      const variantToMatch = product.selectedVariant || null;
      
      const existing = prev.find((item) => 
        (item.id === productId || item._id === productId) && 
        JSON.stringify(item.selectedVariant || null) === JSON.stringify(variantToMatch)
      );

      if (existing) {
        return prev.map((item) =>
          ((item.id === productId || item._id === productId) && JSON.stringify(item.selectedVariant || null) === JSON.stringify(variantToMatch))
            ? { ...item, qty: item.qty + 1 } 
            : item
        );
      }
      // Store with both identifiers for total robustness
      return [...prev, { ...product, id: productId, _id: productId, selectedVariant: variantToMatch, qty: 1 }];
    });
  };

  const removeFromCart = (productId, variant = null) => {
    const variantToMatch = variant || null;
    setItems((prev) => 
      prev.filter((item) => 
        !((item.id === productId || item._id === productId) && JSON.stringify(item.selectedVariant || null) === JSON.stringify(variantToMatch))
      )
    );
  };

  const updateQty = (productId, qty, variant = null) => {
    const variantToMatch = variant || null;
    if (qty <= 0) return removeFromCart(productId, variantToMatch);
    
    setItems((prev) =>
      prev.map((item) => (
        ((item.id === productId || item._id === productId) && JSON.stringify(item.selectedVariant || null) === JSON.stringify(variantToMatch))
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
