import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../lib/api';

interface Product {
    id: number;
    product_name: string;
    price: string;
    suggested_price?: string; // Price Intelligence
    category: string;
    unit: string;
    quantity_available: string;
    seller_name: string;
    seller_id: string;
    seller_location: string;
    district: string;
    chiefdom?: string;
    is_verified?: boolean; // Trust Factor
    description?: string;
    image_url?: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string;
}

interface TrustScore {
    rating: number;
    completed_tx: number;
    delivery_success: number;
    is_id_verified: boolean;
}

interface Order {
    id: string;
    product_id: number;
    product_name: string;
    buyer_id: string;
    seller_id: string;
    amount: number; // Subtotal (Product Price)
    service_fee: number; // 5% Platform Fee
    total_amount: number; // Subtotal + Fee
    status: 'PENDING' | 'ESCROW' | 'SHIPPED' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
    date: string;
}

interface MarketplaceState {
    products: Product[];
    orders: Order[];
    lastUpdated: number | null;
    loading: boolean;
    error: string | null;
    fetchProducts: () => Promise<void>;
    setProducts: (products: Product[]) => void;
    placeOrder: (order: Omit<Order, 'id' | 'date' | 'service_fee' | 'total_amount'>) => void;
    updateOrderStatus: (orderId: string, status: Order['status']) => void;
    addProduct: (product: Omit<Product, 'id' | 'status'>) => void;
    updateProductStatus: (productId: number, status: Product['status'], reason?: string) => void;
    getTrustScore: (sellerId: string) => TrustScore;
}

export const useMarketplaceStore = create<MarketplaceState>()(
    persist(
        (set, get) => ({
            products: [],
            orders: [],
            lastUpdated: null,
            loading: false,
            error: null,

            setProducts: (products) => set({ products, lastUpdated: Date.now() }),

            fetchProducts: async () => {
                set({ loading: true, error: null });
                try {
                    const data = await apiClient.getProducts();
                    // Auto-approve mock data for demo purposes if status is missing
                    const processedData = data.map((p: any) => ({
                        ...p,
                        status: p.status || 'approved'
                    }));
                    set({
                        products: processedData,
                        lastUpdated: Date.now(),
                        loading: false
                    });
                } catch (error: any) {
                    console.error('Error fetching products in store:', error);
                    set({
                        error: 'Failed to fetch products. Showing cached data.',
                        loading: false
                    });
                    // Note: If fetch fails, we keep the previous 'products' in state (offline support)
                }
            },

            placeOrder: (orderData) => {
                const subtotal = orderData.amount;
                const serviceFee = subtotal * 0.05; // 5% Fee
                const total = subtotal + serviceFee;

                const newOrder: Order = {
                    ...orderData,
                    service_fee: serviceFee,
                    total_amount: total,
                    id: Math.random().toString(36).substring(7).toUpperCase(),
                    date: new Date().toISOString(),
                };
                set((state) => ({
                    orders: [newOrder, ...state.orders]
                }));
            },

            updateOrderStatus: (orderId, status) => {
                set((state) => ({
                    orders: state.orders.map((o) => o.id === orderId ? { ...o, status } : o)
                }));
            },

            addProduct: (productData) => {
                const newProduct: Product = {
                    ...productData,
                    id: Math.floor(Math.random() * 10000), // Temp ID
                    status: 'pending', // Default to pending for verification
                };
                set((state) => ({
                    // Add to top of list
                    products: [newProduct, ...state.products],
                    lastUpdated: Date.now()
                }));
            },

            updateProductStatus: (productId, status, reason) => {
                set((state) => ({
                    products: state.products.map((p) =>
                        p.id === productId ? { ...p, status, rejection_reason: reason } : p
                    ),
                    lastUpdated: Date.now()
                }));
            },

            getTrustScore: (sellerId) => {
                const sellerOrders = get().orders.filter(o => o.seller_id === sellerId);
                const completed = sellerOrders.filter(o => o.status === 'COMPLETED').length;
                const total = sellerOrders.length;

                // Return a deterministic score for demo purposes if no history
                if (total === 0) return { rating: 4.5, completed_tx: 12, delivery_success: 100, is_id_verified: true };

                return {
                    rating: 4.0 + (completed / (total || 1)) * 1.0,
                    completed_tx: completed,
                    delivery_success: total > 0 ? (completed / total) * 100 : 100,
                    is_id_verified: true
                };
            }
        }),
        {
            name: 'marketplace-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
