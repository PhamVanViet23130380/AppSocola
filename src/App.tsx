import "./App.css";
import AppRoutes from "./routes/AppRoutes";
import WishlistProvider from "./hooks/WishlistProvider";

function App() {
  return (
      <WishlistProvider>
        <AppRoutes />
      </WishlistProvider>
  )
}

export default App;
