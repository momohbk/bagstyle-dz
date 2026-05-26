import React, { createContext, useState, useContext, useEffect } from 'react';
import API from '../utils/axios';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [selectedWilaya, setSelectedWilaya] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try { setItems(JSON.parse(saved)); } catch { }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, variant = null) => {
    setItems(prev => {
      const key = variant ? `${product._id}-${variant.name}` : product._id;
      const existing = prev.find(i => {
        const itemKey = i.variantName ? `${i.product}-${i.variantName}` : i.product;
        return itemKey === key;
      });
      if (existing) {
        return prev.map(i => {
          const itemKey = i.variantName ? `${i.product}-${i.variantName}` : i.product;
          return itemKey === key ? { ...i, quantity: i.quantity + quantity } : i;
        });
      }
      return [...prev, {
        product: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: variant?.price || product.price,
        quantity,
        variantName: variant?.name || '',
        stock: variant?.stock || product.stock,
        discountPercent: product.discountPercent || 0,
        bulkDiscount: product.bulkDiscount,
        bulkDiscountQty: product.bulkDiscountQty,
        bulkDiscountPercent: product.bulkDiscountPercent,
        flashSaleActive: product.flashSaleActive,
        flashSaleDiscount: product.flashSaleDiscount
      }];
    });
  };

  const removeItem = (productId, variantName = '') => {
    setItems(prev => prev.filter(i => {
      const key = variantName ? `${i.product}-${i.variantName}` : i.product;
      return key !== (variantName ? `${productId}-${variantName}` : productId);
    }));
  };

  const updateQuantity = (productId, quantity, variantName = '') => {
    setItems(prev => prev.map(i => {
      const key = variantName ? `${i.product}-${i.variantName}` : i.product;
      return key === (variantName ? `${productId}-${variantName}` : productId) ? { ...i, quantity: Math.max(1, quantity) } : i;
    }));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem('cart');
  };

  const fetchDeliveryFee = async (wilaya) => {
    if (!wilaya) { setDeliveryFee(0); return 0; }
    try {
      const { data } = await API.get(`/wilayas/delivery-fee?wilaya=${encodeURIComponent(wilaya)}`);
      const fee = data.fee || 0;
      setDeliveryFee(fee);
      return fee;
    } catch {
      setDeliveryFee(0);
      return 0;
    }
  };

  const subtotal = items.reduce((sum, i) => {
    let price = i.price;
    if (i.flashSaleActive && i.flashSaleDiscount) price *= (1 - i.flashSaleDiscount / 100);
    else if (i.discountPercent) price *= (1 - i.discountPercent / 100);
    if (i.bulkDiscount && i.quantity >= (i.bulkDiscountQty || 5)) price *= (1 - (i.bulkDiscountPercent || 5) / 100);
    return sum + price * i.quantity;
  }, 0);

  const freeShippingThreshold = 3000;
  const effectiveDeliveryFee = subtotal >= freeShippingThreshold ? 0 : deliveryFee;
  const total = subtotal + effectiveDeliveryFee;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, itemCount, subtotal, total, deliveryFee: effectiveDeliveryFee,
      addItem, removeItem, updateQuantity, clearCart,
      selectedWilaya, setSelectedWilaya, fetchDeliveryFee, freeShippingThreshold
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
