import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import StockPage from "./pages/StockPage";
import WatchlistPage from "./pages/WatchlistPage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/stock/:symbol" element={<StockPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
      </Routes>
    </Layout>
  );
}
