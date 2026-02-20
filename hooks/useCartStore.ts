import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CartItem {
    id: number;
    product_name: string;
    price: string;
    quantity: number;
    image_url?: string;
    unit: string;
    seller_id: string;
}

interface CartState {
    items: CartItem[];
    addToCart: (product: any) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addToCart: (product) => {
                const existing = get().items.find((i) => i.id === product.id);
                if (existing) {
                    set({
                        items: get().items.map((i) =>
                            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
                        ),
                    });
                } else {
                    set({
                        items: [
                            ...get().items,
                            {
                                id: product.id,
                                product_name: product.product_name,
                                price: product.price,
                                quantity: 1,
                                image_url: product.image_url,
                                unit: product.unit,
                                seller_id: product.seller_id,
                            },
                        ],
                    });
                }
            },
            removeFromCart: (id) => {
                set({ items: get().items.filter((i) => i.id !== id) });
            },
            updateQuantity: (id, quantity) => {
                if (quantity <= 0) {
                    get().removeFromCart(id);
                } else {
                    set({
                        items: get().items.map((i) =>
                            i.id === id ? { ...i, quantity } : i
                        ),
                    });
                }
            },
            clearCart: () => set({ items: [] }),
            getTotal: () => {
                return get().items.reduce((acc, item) => acc + parseFloat(item.price) * item.quantity, 0);
            },
        }),
        {
            name: 'cart-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
