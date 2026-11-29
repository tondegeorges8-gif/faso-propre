import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { FEATURE_AVAILABILITY } from "@/config/retiredFeatures";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NewReport from "./pages/NewReport";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import CollectorDashboard from "./pages/CollectorDashboard";
import FounderDashboard from "./pages/FounderDashboard";
import LoyaltyPage from "./pages/LoyaltyPage";
import SponsorsAdmin from "./pages/SponsorsAdmin";
import Profile from "./pages/Profile";
import Prestataires from "./pages/Prestataires";
import PrestatairesAdmin from "./pages/PrestatairesAdmin";
import PrestataireProfile from "./pages/PrestataireProfile";
import PrestataireSignup from "./pages/PrestataireSignup";
import FasoYaar from "./pages/FasoYaar";
import Messages from "./pages/Messages";
import AnnonceNew from "./pages/AnnonceNew";
import AnnonceDetail from "./pages/AnnonceDetail";
import AdSubscription from "./pages/AdSubscription";
import BoutiqueNew from "./pages/BoutiqueNew";
import ArticleNew from "./pages/ArticleNew";
import ArticleDetail from "./pages/ArticleDetail";
import Panier from "./pages/Panier";
import Checkout from "./pages/Checkout";
import MaBoutique from "./pages/MaBoutique";
import BoutiqueDetail from "./pages/BoutiqueDetail";

import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import AdminGuard from "@/components/auth/AdminGuard";
import AuthorityGuard from "@/components/auth/AuthorityGuard";
import AuthorityLogin from "./pages/AuthorityLogin";
import AuthorityDashboard from "./pages/AuthorityDashboard";

const queryClient = new QueryClient();

const OptionalCartProvider = ({ children }: { children: React.ReactNode }) =>
  FEATURE_AVAILABILITY.panier ? <CartProvider>{children}</CartProvider> : <>{children}</>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <OptionalCartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/index" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/new-report" element={<NewReport />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/collector" element={<CollectorDashboard />} />
            <Route path="/admin" element={<AdminGuard><Admin /></AdminGuard>} />
            <Route path="/admin/connexion" element={<AdminLogin />} />
            <Route path="/autorites" element={<AuthorityLogin />} />
            <Route path="/autorites/tableau-de-bord" element={<AuthorityGuard><AuthorityDashboard /></AuthorityGuard>} />
            <Route path="/founder" element={<AdminGuard><FounderDashboard /></AdminGuard>} />
            <Route path="/loyalty" element={<LoyaltyPage />} />
            <Route path="/sponsors" element={<AdminGuard><SponsorsAdmin /></AdminGuard>} />
            <Route path="/profile" element={<Profile />} />
            {FEATURE_AVAILABILITY.prestataires && <>
            <Route path="/prestataires" element={<Prestataires />} />
            <Route path="/admin/prestataires" element={<AdminGuard><PrestatairesAdmin /></AdminGuard>} />
            <Route path="/prestataires/fiche/:id" element={<PrestataireProfile />} />
            <Route path="/prestataires/:metier" element={<Prestataires />} />
            <Route path="/prestataire/inscription" element={<PrestataireSignup />} />
            </>}
            {FEATURE_AVAILABILITY.fasoYaar && <>
            <Route path="/faso-yaar" element={<FasoYaar />} />
            <Route path="/faso-yaar/:categorie" element={<FasoYaar />} />
            <Route path="/annonces/nouvelle" element={<AnnonceNew />} />
            <Route path="/annonce/:id" element={<AnnonceDetail />} />
            <Route path="/abonnement-pub" element={<AdSubscription />} />
            <Route path="/boutique/nouvelle" element={<BoutiqueNew />} />
            <Route path="/produit/nouveau" element={<ArticleNew />} />
            <Route path="/produit/:id" element={<ArticleDetail />} />
            {FEATURE_AVAILABILITY.panier && <Route path="/panier" element={<Panier />} />}
            {FEATURE_AVAILABILITY.panier && <Route path="/commande" element={<Checkout />} />}
            <Route path="/ma-boutique" element={<MaBoutique />} />
            <Route path="/boutique/:id" element={<BoutiqueDetail />} />

            </>}
            <Route path="/messages" element={<Messages />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </OptionalCartProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
