import { recordProduct } from "../api/behaviorApi";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { addCartItem, deleteCartItem, getCartItems, updateCartQuantity, type CartItem } from "../api/cartApi";
import type { Product } from "../types/product";
import { layCurrentUser } from "../api/authApi";

type CartState = {
    items: CartItem[];
    selectedIds: number[];
    userId: number | string | null;
    status: "idle" | "loading" | "ready" | "error";
    saving: boolean;
    error: string;
    requestId: string | null;
};

const initialState: CartState = {
    items: [],
    selectedIds: [],
    userId: null,
    status: "idle",
    saving: false,
    error: "",
    requestId: null,
};

type CartRoot = { cart: CartState };
type CartThunkConfig = { state: CartRoot };

export const loadCart = createAsyncThunk<CartItem[], number | string, CartThunkConfig>("cart/load", getCartItems, {
    condition(userId, { getState }) {
        const cart = getState().cart;
        return cart.userId === userId && cart.status !== "loading" && !cart.saving;
    },
});

const saveOptions = {
    condition(_: unknown, { getState }: { getState: () => CartRoot }) {
        const cart = getState().cart;
        return !cart.saving && cart.status === "ready" && cart.userId === layCurrentUser()?.id;
    },
};

type AddToCartArgs = { product: Product; quantity: number };
type ChangeQuantityArgs = { id: number; quantity: number };

export const addToCart = createAsyncThunk<CartItem, AddToCartArgs, CartThunkConfig>(
    "cart/add",
    async ({ product, quantity }) => {
        const userId = layCurrentUser()?.id;
        const item = await addCartItem(product, quantity);
        if (userId !== undefined && layCurrentUser()?.id === userId) recordProduct("cart", product.id);
        return item;
    },
    saveOptions
);

export const changeQuantity = createAsyncThunk<CartItem, ChangeQuantityArgs, CartThunkConfig>(
    "cart/changeQuantity",
    ({ id, quantity }) => updateCartQuantity(id, quantity),
    saveOptions
);

export const removeFromCart = createAsyncThunk<number, number, CartThunkConfig>(
    "cart/remove", deleteCartItem, saveOptions
);

const cartSlice = createSlice({
    name: "cart", initialState,
    reducers: {
        resetCart(_state, action: PayloadAction<number | string | null>) {
            return { ...initialState, userId: action.payload };
        },
        toggleItem(state, action: PayloadAction<number>) {
            const id = action.payload;
            if (state.selectedIds.includes(id)) {
                state.selectedIds = state.selectedIds.filter((itemId) => itemId !== id);
            } else if (state.items.some((item) => item.id === id)) {
                state.selectedIds.push(id);
            }
        },
        toggleAll(state) {
            state.selectedIds = state.selectedIds.length === state.items.length ? [] : state.items.map((item) => item.id);
        },
    },
    extraReducers(builder) {
        builder
            .addCase(loadCart.pending, (state, action) => {
                state.status = "loading";
                state.requestId = action.meta.requestId;
                state.error = "";
            })
            .addCase(loadCart.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.items = action.payload;
                state.selectedIds = action.payload.map((item) => item.id);
                state.status = "ready";
                state.requestId = null;
            })
            .addCase(loadCart.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.status = "error";
                state.error = action.error.message || "Không thể tải giỏ hàng.";
                state.requestId = null;
            })
            .addCase(addToCart.pending, (state, action) => {
                state.saving = true;
                state.requestId = action.meta.requestId;
                state.error = "";
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                const item = action.payload;
                const index = state.items.findIndex((current) => current.id === item.id);
                if (index === -1) {
                    state.items.push(item);
                } else {
                    state.items[index] = item;
                }
                if (!state.selectedIds.includes(item.id)) {
                    state.selectedIds.push(item.id);
                }
                state.saving = false;
                state.requestId = null;
            })
            .addCase(addToCart.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.error = action.error.message || "Không thể cập nhật giỏ hàng.";
                state.saving = false;
                state.requestId = null;
            })
            .addCase(changeQuantity.pending, (state, action) => {
                state.saving = true;
                state.requestId = action.meta.requestId;
                state.error = "";
            })
            .addCase(changeQuantity.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                const item = action.payload;
                const index = state.items.findIndex((current) => current.id === item.id);
                if (index === -1) {
                    state.items.push(item);
                } else {
                    state.items[index] = item;
                }
                state.saving = false;
                state.requestId = null;
            })
            .addCase(changeQuantity.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.error = action.error.message || "Không thể cập nhật số lượng.";
                state.saving = false;
                state.requestId = null;
            })
            .addCase(removeFromCart.pending, (state, action) => {
                state.saving = true;
                state.requestId = action.meta.requestId;
                state.error = "";
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.items = state.items.filter((item) => item.id !== action.payload);
                state.selectedIds = state.selectedIds.filter((id) => id !== action.payload);
                state.saving = false;
                state.requestId = null;
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.error = action.error.message || "Không thể xóa sản phẩm khỏi giỏ hàng.";
                state.saving = false;
                state.requestId = null;
            });
    },
});

export const { resetCart, toggleItem, toggleAll } = cartSlice.actions;
export default cartSlice.reducer;
