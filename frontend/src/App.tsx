import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { LanguageModal } from "@/components/layout/LanguageModal";
import { AuthModal } from "@/features/auth/AuthModal";
import { Sidebar } from "@/components/layout/Sidebar";
import Home from "@/pages/Home";
import Valuation from "@/pages/Valuation";
import Result from "@/pages/Result";
import MapPage from "@/pages/MapPage";
import HistoryPage from "@/pages/HistoryPage";

export default function App() {
  const [showLangModal, setShowLangModal] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userTokens, setUserTokens] = useState<number | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("http://127.0.0.1:8000/api/user/me", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Invalid token");
      })
      .then(data => {
        setIsLoggedIn(true);
        setUserEmail(data.email);
        setUserTokens(data.tokens);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
      });
    }
  }, []);

  const handleLoginSuccess = (token: string, tokens: number, email: string) => {
    localStorage.setItem("token", token);
    setIsLoggedIn(true);
    setUserTokens(tokens);
    setUserEmail(email);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUserTokens(null);
    setUserEmail("");
    setIsSidebarOpen(false);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-dark-bg text-white-text font-sans flex flex-col">
        
        {showLangModal && <LanguageModal onSelectLanguage={() => setShowLangModal(false)} />}
        
        {showAuthModal && (
          <AuthModal 
            onClose={() => setShowAuthModal(false)} 
            onSuccess={handleLoginSuccess} 
          />
        )}

        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
          onLogout={handleLogout}
          userEmail={userEmail}
          userTokens={userTokens}
          isLoggedIn={isLoggedIn}
        />

        <Navbar 
          isLoggedIn={isLoggedIn}
          userTokens={userTokens}
          onLoginClick={() => setShowAuthModal(true)} 
          onProfileClick={() => setIsSidebarOpen(true)}
        />
        
        <main className="flex-grow flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/valuation" element={<Valuation />} />
            <Route path="/result" element={<Result />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}