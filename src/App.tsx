import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { TopNav } from './components/TopNav';
import { LangProvider } from './context/LangContext';
import { StoreProvider } from './context/StoreContext';
import { AddRestaurant } from './pages/AddRestaurant';
import { CustomerMenu } from './pages/CustomerMenu';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { OwnerDashboard } from './pages/OwnerDashboard';
import { StationView } from './pages/StationView';
import { SuperAdmin } from './pages/SuperAdmin';

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
        <StoreProvider>
          <div className="flex min-h-screen flex-col">
            <TopNav />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/add-restaurant" element={<AddRestaurant />} />
                <Route path="/login" element={<Login />} />
                <Route path="/super-admin" element={<SuperAdmin />} />
                <Route path="/r/:slug" element={<CustomerMenu />} />
                <Route path="/r/:slug/admin" element={<OwnerDashboard />} />
                <Route path="/r/:slug/kitchen" element={<StationView station="kitchen" />} />
                <Route path="/r/:slug/canteen" element={<StationView station="canteen" />} />
                <Route path="/r/:slug/waiter" element={<StationView station="waiter" />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </StoreProvider>
      </LangProvider>
    </BrowserRouter>
  );
}
