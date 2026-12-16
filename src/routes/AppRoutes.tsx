import { Route, Routes } from "react-router";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home/Home";
import About from "../pages/About/About";
import Contact from "../pages/Contact/Contact";
import Collections from "../pages/Collections/Collections";
import Offers from "../pages/Offers/Offers";
import Profile from "../pages/Profile/Profile";
import Address from "../pages/Profile/Address";
import ProductDetail from "../pages/ProductDetail/ProductDetail";
import Products from "../pages/Products/Products";
import ChangePassword from "../pages/Profile/ChangePassword";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import Checkout from "../pages/Checkout/Checkout";
import OrderSuccess from "../pages/Checkout/Success";
import News from "../pages/News/News";
import NewsDetail from "../pages/NewsDetail/NewsDetail";
import AuthLayout from "../layouts/AuthLayout";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";
import Orders from "../pages/Profile/Orders";
import NotFound from "../pages/NotFound/NotFound";
import SearchResults from "../pages/SearchResults/SearchResults";
import Wishlist from "../pages/Profile/Wishlist";
import AccountGuard from "./AccountGuard";
import CloudinaryMigration from "../pages/CloudinaryMigration/CloudinaryMigration";
import BuyingGuide from "../pages/Support/BuyingGuide";
import ShippingPolicy from "../pages/Support/ShippingPolicy";
import FAQ from "../pages/Support/FAQ";


function AppRoutes() {
    return (
        <Routes>
            {import.meta.env.DEV && <Route path="/chuyen-anh-cloudinary" element={<CloudinaryMigration />} />}
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/gioi-thieu" element={<About />} />
                <Route path="/lien-he" element={<Contact />} />
                <Route path="/huong-dan-mua-hang" element={<BuyingGuide />} />
                <Route path="/chinh-sach-giao-hang" element={<ShippingPolicy />} />
                <Route path="/cau-hoi-thuong-gap" element={<FAQ />} />
                <Route path="/bo-suu-tap" element={<Collections />} />
                <Route path="/uu-dai" element={<Offers />} />
                <Route element={<AccountGuard />}>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/profile/address" element={<Address />} />
                    <Route path="/profile/orders" element={<Orders />} />
                    <Route path="/profile/orders/:id" element={<Orders />} />
                    <Route path="/profile/yeu-thich" element={<Wishlist />} />
                    <Route path="/profile/password" element={<ChangePassword />} />
                    <Route path="/order" element={<Checkout />} />
                    <Route path="/order/success" element={<OrderSuccess />} />
                </Route>
                <Route path="/san-pham" element={<Products />} />
                <Route path="/tin-tuc" element={<News />} />
                <Route path="/tin-tuc/:slug" element={<NewsDetail />} />
                <Route path="/san-pham/:slug" element={<ProductDetail />}/>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                </Route>
                <Route path="*" element={<NotFound />} />
                <Route path="/tim-kiem" element={<SearchResults />} />

            </Route>
        </Routes>
    );
}

export default AppRoutes;
