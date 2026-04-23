import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { LanguageModal } from "@/components/layout/LanguageModal";
import { AuthModal } from "@/features/auth/AuthModal";
import { Sidebar } from "@/components/layout/Sidebar";
import Home from "@/pages/Home";
import Valuation from "@/pages/Valuation";
import Result from "@/pages/Result";

export default function App() {
  const [showLangModal, setShowLangModal] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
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
        />

        <Navbar 
          isLoggedIn={isLoggedIn}
          onLoginClick={() => setShowAuthModal(true)} 
          onProfileClick={() => setIsSidebarOpen(true)}
        />
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/valuation" element={<Valuation />} />
            <Route path="/result" element={<Result />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}