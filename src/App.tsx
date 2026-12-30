import React, { useState, useMemo, useEffect } from 'react';
import type { CommissionConfig, GalleryManifest } from './types';
import galleryManifest from './data/gallery.json';
import { calculateCommissionPrice } from './utils/pricing';
import { TopBar } from './components/TopBar';
import { LiveBackground } from './components/LiveBackground';
import { ArtistCutouts } from './components/ArtistCutouts';
import { HeroSummary } from './components/HeroSummary';
import { GallerySection } from './components/GallerySection';
import { CommissionConfigurator } from './components/CommissionConfigurator';
import { RequestForm } from './components/RequestForm';
import { Footer } from './components/Footer';
import { Tick01Icon } from 'hugeicons-react';

export const App: React.FC = () => {
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Dark Mode Theme State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('akansha-theme');
    if (saved) return saved === 'dark';
    return false;
  });

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('akansha-theme', theme);
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  const [commissionConfig, setCommissionConfig] = useState<CommissionConfig>({
    format: 'Individual A6 Doodle',
    occasion: 'Couple Doodle',
    peopleCount: 2,
    detailLevel: 'Simple Doodle',
    packagingTier: 'Small Order (Plastic Packaging)'
  });

  const priceBreakdown = useMemo(() => {
    return calculateCommissionPrice(commissionConfig);
  }, [commissionConfig]);

  const handleShowNotice = (msg: string) => {
    setNoticeMessage(msg);
    setTimeout(() => {
      setNoticeMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleNavigateTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTransferToForm = () => {
    handleNavigateTo('request');
    const input = document.getElementById('client-name');
    if (input) {
      setTimeout(() => input.focus(), 400);
    }
    handleShowNotice('Commission configuration loaded into request form.');
  };

  const typedGalleryManifest = galleryManifest as GalleryManifest;
  const creatorAvatarUrl =
    typedGalleryManifest.creatorAvatarUrl || '/artworks/akansha_avatar.jpg';

  return (
    <div className="app-shell">
      <LiveBackground />
      <ArtistCutouts />
      <TopBar 
        darkMode={darkMode}
        avatarUrl={creatorAvatarUrl}
        onToggleTheme={toggleTheme}
        onNavigateTo={handleNavigateTo} 
        onShowNotice={handleShowNotice} 
      />

      <main>
        <HeroSummary
          avatarUrl={creatorAvatarUrl}
          onNavigateTo={handleNavigateTo}
        />

        <GallerySection manifest={typedGalleryManifest} />

        <CommissionConfigurator
          config={commissionConfig}
          onChangeConfig={setCommissionConfig}
          priceBreakdown={priceBreakdown}
          onTransferToForm={handleTransferToForm}
        />

        <RequestForm
          config={commissionConfig}
          priceBreakdown={priceBreakdown}
          onNavigateToConfig={() => handleNavigateTo('commission')}
          onShowNotice={handleShowNotice}
        />
      </main>

      <Footer 
        avatarUrl={creatorAvatarUrl}
        onNavigateTo={handleNavigateTo} 
        onShowNotice={handleShowNotice} 
      />

      {/* Global Notification Banner */}
      {noticeMessage && (
        <div className="notification-banner font-mono" role="status">
          <Tick01Icon size={16} />
          <span>{noticeMessage}</span>
        </div>
      )}
    </div>
  );
};

export default App;
