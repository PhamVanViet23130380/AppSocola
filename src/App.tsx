import { startBehavior } from "./api/behaviorApi";
import "./App.css";
import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import WishlistProvider from "./hooks/WishlistProvider";
import { layCurrentUser } from "./api/authApi";
import { loadCart, resetCart } from "./store/cartSlice";
import { store } from "./store/store";

function App() {
    useEffect(() => startBehavior(), []);
    useEffect(() => {
        function syncCart() {
            const userId = layCurrentUser()?.id ?? null;
            if (store.getState().cart.userId === userId) return;

            store.dispatch(resetCart(userId));
            if (userId !== null) store.dispatch(loadCart(userId));
        }

        window.addEventListener("auth-change", syncCart);
        window.addEventListener("storage", syncCart);
        syncCart();
        return () => {
            window.removeEventListener("auth-change", syncCart);
            window.removeEventListener("storage", syncCart);
        };
    }, []);
  return (
      <WishlistProvider>
        <AppRoutes />
      </WishlistProvider>
  )
}

export default App;
