import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductColor } from '@/types';
import { calculateUnitPrice, calculateLineTotal } from '@/lib/pricing';

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (product: Product, selectedColor: ProductColor, quantity: number) => void;
  updateQuantity: (productId: string, colorName: string, newQuantity: number) => void;
  removeItem: (productId: string, colorName: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      addItem: (product: Product, selectedColor: ProductColor, quantity: number) => {
        const qty = Math.max(1, Math.floor(quantity || 1));
        const currentItems = get().items;

        const existingIndex = currentItems.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.selectedColor.color_name === selectedColor.color_name
        );

        if (existingIndex > -1) {
          const updatedItems = [...currentItems];
          const existingItem = updatedItems[existingIndex];
          const newQty = existingItem.quantity + qty;
          const appliedUnitPrice = calculateUnitPrice(
            product.base_price,
            product.has_tiered_pricing,
            product.price_tiers,
            newQty
          );
          const lineTotal = calculateLineTotal(newQty, appliedUnitPrice);

          updatedItems[existingIndex] = {
            ...existingItem,
            quantity: newQty,
            appliedUnitPrice,
            lineTotal,
          };

          set({ items: updatedItems, isDrawerOpen: true });
        } else {
          const appliedUnitPrice = calculateUnitPrice(
            product.base_price,
            product.has_tiered_pricing,
            product.price_tiers,
            qty
          );
          const lineTotal = calculateLineTotal(qty, appliedUnitPrice);

          const newItem: CartItem = {
            product,
            selectedColor,
            quantity: qty,
            appliedUnitPrice,
            lineTotal,
          };

          set({ items: [...currentItems, newItem], isDrawerOpen: true });
        }
      },

      updateQuantity: (productId: string, colorName: string, newQuantity: number) => {
        const qty = Math.max(1, Math.floor(newQuantity));
        const currentItems = get().items;

        const updatedItems = currentItems.map((item) => {
          if (
            item.product.id === productId &&
            item.selectedColor.color_name === colorName
          ) {
            const appliedUnitPrice = calculateUnitPrice(
              item.product.base_price,
              item.product.has_tiered_pricing,
              item.product.price_tiers,
              qty
            );
            const lineTotal = calculateLineTotal(qty, appliedUnitPrice);
            return {
              ...item,
              quantity: qty,
              appliedUnitPrice,
              lineTotal,
            };
          }
          return item;
        });

        set({ items: updatedItems });
      },

      removeItem: (productId: string, colorName: string) => {
        set({
          items: get().items.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.selectedColor.color_name === colorName
              )
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        return get().items.reduce((total, item) => total + item.lineTotal, 0);
      },

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'jewelry_packaging_cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
