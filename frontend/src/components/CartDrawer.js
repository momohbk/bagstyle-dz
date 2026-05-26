import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiMinus, FiPlus, FiTrash2, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { t, getCurrentLang } from '../i18n/i18n';

const CartDrawer = ({ isOpen, onClose }) => {
  const { items, itemCount, subtotal, total, deliveryFee, updateQuantity, removeItem } = useCart();
  const lang = getCurrentLang();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const formatPrice = (val) => {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-US').format(val);
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <div className="absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <FiShoppingCart className="w-5 h-5 text-[#7C3AED]" />
                <h2 className="text-lg font-semibold text-gray-900">{t('cart.title')}</h2>
                {itemCount > 0 && (
                  <span className="bg-[#7C3AED] text-white text-xs font-bold px-2 py-0.5 rounded-full">{itemCount}</span>
                )}
              </div>
              <button onClick={onClose} className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
                  <FiShoppingCart className="w-16 h-16" />
                  <p className="text-sm font-medium">{t('cart.empty')}</p>
                  <button onClick={onClose} className="px-6 py-2 bg-[#7C3AED] text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
                    {t('cart.continueShopping')}
                  </button>
                </div>
              ) : (
                <div className="divide-y">
                  {items.map((item, idx) => {
                    const itemPrice = item.flashSaleActive && item.flashSaleDiscount
                      ? item.price * (1 - item.flashSaleDiscount / 100)
                      : item.discountPercent
                        ? item.price * (1 - item.discountPercent / 100)
                        : item.price;
                    const imageUrl = item.image
                      ? item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`
                      : '';
                    return (
                      <div key={`${item.product}-${item.variantName || ''}`} className="flex gap-3 p-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border">
                          {imageUrl ? (
                            <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">{item.name?.charAt(0)}</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium text-gray-900 truncate">{item.name}</h3>
                          {item.variantName && (
                            <p className="text-xs text-gray-500 mt-0.5">{item.variantName}</p>
                          )}
                          <p className="text-sm font-semibold text-[#7C3AED] mt-1">
                            {formatPrice(itemPrice)} {t('common.dzd')}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1 border rounded-lg">
                              <button onClick={() => updateQuantity(item.product, item.quantity - 1, item.variantName)} className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors">
                                <FiMinus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-sm font-medium text-gray-900">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.product, item.quantity + 1, item.variantName)} className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors">
                                <FiPlus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button onClick={() => removeItem(item.product, item.variantName)} className="p-1.5 text-gray-400 hover:text-violet-500 hover:bg-violet-50 rounded-lg transition-colors">
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('cart.subtotal')}</span>
                  <span className="font-medium text-gray-900">{formatPrice(subtotal)} {t('common.dzd')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('cart.delivery')}</span>
                  <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                    {deliveryFee === 0 ? t('product.freeShipping') : `${formatPrice(deliveryFee)} ${t('common.dzd')}`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold border-t pt-3">
                  <span className="text-gray-900">{t('cart.total')}</span>
                  <span className="text-[#7C3AED]">{formatPrice(total)} {t('common.dzd')}</span>
                </div>
                <div className="flex gap-3 pt-2">
                  <Link to="/cart" onClick={onClose} className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    {t('cart.title')}
                  </Link>
                  <Link to="/checkout" onClick={onClose} className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-white bg-[#7C3AED] rounded-lg hover:bg-violet-700 transition-colors">
                    {t('cart.checkout')}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CartDrawer;
