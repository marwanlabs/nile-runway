import React, { createContext, useContext, useMemo, useState } from 'react';
import { CartItem, GarmentPiece, RunwayLook } from '../types/runway';

interface CartContextValue {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addPiece: (look: RunwayLook, piece: GarmentPiece, size?: string) => void;
  addWholeLook: (look: RunwayLook, sizeOverrides?: Record<string, string>) => void;
  updateQuantity: (key: string, delta: number) => void;
  updateSize: (key: string, newSize: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  isPieceInCart: (pieceId: string) => boolean;
  totalCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addPiece = (look: RunwayLook, piece: GarmentPiece, size?: string) => {
    const selectedSize = size ?? piece.defaultSize;
    const key = `${piece.id}__${selectedSize}`;
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          pieceId: piece.id,
          lookId: look.id,
          lookTitle: look.title,
          lookNumber: look.number,
          piece,
          selectedSize,
          quantity: 1,
        },
      ];
    });
  };

  const addWholeLook = (look: RunwayLook, sizeOverrides?: Record<string, string>) => {
    setItems((prev) => {
      const next = [...prev];
      for (const piece of look.pieces) {
        const selectedSize = sizeOverrides?.[piece.id] ?? piece.defaultSize;
        const key = `${piece.id}__${selectedSize}`;
        const idx = next.findIndex((item) => item.key === key);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({
            key,
            pieceId: piece.id,
            lookId: look.id,
            lookTitle: look.title,
            lookNumber: look.number,
            piece,
            selectedSize,
            quantity: 1,
          });
        }
      }
      return next;
    });
  };

  const updateQuantity = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const updateSize = (key: string, newSize: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.key === key);
      if (!target || target.selectedSize === newSize) return prev;
      const newKey = `${target.pieceId}__${newSize}`;
      const existingNew = prev.find((item) => item.key === newKey);
      if (existingNew) {
        return prev
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === newKey
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }
      return prev.map((item) =>
        item.key === key ? { ...item, key: newKey, selectedSize: newSize } : item
      );
    });
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const isPieceInCart = (pieceId: string) =>
    items.some((item) => item.pieceId === pieceId);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.piece.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addPiece,
        addWholeLook,
        updateQuantity,
        updateSize,
        removeItem,
        clearCart,
        isPieceInCart,
        totalCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
