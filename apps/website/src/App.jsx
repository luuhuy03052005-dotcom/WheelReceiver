import React, { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import HeroShowcaseSection from './components/HeroShowcaseSection.jsx';
import IosHomeScreenSection from './components/IosHomeScreenSection.jsx';
import FeaturesSection from './components/FeaturesSection.jsx';
import GuideLibrarySection from './components/GuideLibrarySection.jsx';
import GuidePageHero from './components/GuidePageHero.jsx';
import ConnectSection from './components/ConnectSection.jsx';
import PlansSection from './components/PlansSection.jsx';
import DownloadSection from './components/DownloadSection.jsx';
import FaqFooterSection from './components/FaqFooterSection.jsx';
import GuideChatbot from './components/GuideChatbot.jsx';
import plansSnapshot from '../data/plans.json';
import defaultReleaseSnapshot from '../data/release.json';
import { GUIDE_CHAPTERS } from './data/guideLibrary.js';
import { validatePlansPayload } from './release.js';

export default function App({ initialPlans = plansSnapshot, initialRelease = defaultReleaseSnapshot, initialPath = '' }) {
  const currentPath = initialPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const isGuidePage = /^\/cam-nang\/?$/i.test(currentPath);
  const [plansData, setPlansData] = useState(
    validatePlansPayload(initialPlans) ? initialPlans : plansSnapshot
  );
  const [releaseState, setReleaseState] = useState({
    loading: true,
    error: '',
    data: initialRelease
  });
  const [activeGuideCategory, setActiveGuideCategory] = useState('all');
  const [activeGuideChapter, setActiveGuideChapter] = useState(GUIDE_CHAPTERS[0]?.id || '');
  const [guideSearch, setGuideSearch] = useState('');

  useEffect(() => {
    if (isGuidePage) return undefined;
    let cancelled = false;

    async function loadPublicData() {
      try {
        const res = await fetch('/api/plans', { headers: { Accept: 'application/json' } });
        if (res.ok) {
          const payload = await res.json();
          if (!cancelled && validatePlansPayload(payload)) {
            setPlansData(payload);
          }
        }
      } catch {
        // Keep validated snapshot for coming_soon plans
      }

      try {
        const res = await fetch('/api/releases/current', {
          cache: 'no-store',
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) {
          throw new Error(`Máy chủ trả về mã HTTP ${res.status}.`);
        }
        const payload = await res.json();
        if (!cancelled) {
          setReleaseState({ loading: false, error: '', data: payload });
        }
      } catch {
        if (!cancelled) {
          setReleaseState({
            loading: false,
            error: 'Không kết nối được API kiểm tra bản phát hành.',
            data: null
          });
        }
      }
    }

    loadPublicData();
    return () => {
      cancelled = true;
    };
  }, [isGuidePage]);

  useEffect(() => {
    if (!isGuidePage || typeof window === 'undefined') return;
    const requestedChapter = new URLSearchParams(window.location.search).get('chapter');
    if (requestedChapter && GUIDE_CHAPTERS.some(chapter => chapter.id === requestedChapter)) {
      setActiveGuideCategory('all');
      setActiveGuideChapter(requestedChapter);
    }
  }, [isGuidePage]);

  function handleChatChapter(chapterId) {
    if (!isGuidePage && typeof window !== 'undefined') {
      window.location.assign(`/cam-nang/?chapter=${encodeURIComponent(chapterId)}#thu-vien-cam-nang`);
      return;
    }
    setGuideSearch('');
    setActiveGuideCategory('all');
    setActiveGuideChapter(chapterId);
  }

  return (
    <div className="site-shell min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1015]">
      <Header isGuidePage={isGuidePage} />
      <main id="main-content" className="flex-1">
        {isGuidePage ? (
          <>
            <GuidePageHero />
            <GuideLibrarySection
              activeCategory={activeGuideCategory}
              onCategoryChange={setActiveGuideCategory}
              activeChapterId={activeGuideChapter}
              onChapterSelect={setActiveGuideChapter}
              searchQuery={guideSearch}
              onSearchChange={setGuideSearch}
            />
          </>
        ) : (
          <>
            <HeroShowcaseSection />
            <IosHomeScreenSection />
            <ConnectSection />
            <FeaturesSection />
            <PlansSection plansData={plansData} />
            <DownloadSection releaseState={releaseState} />
          </>
        )}
      </main>
      <FaqFooterSection compact={!isGuidePage} isGuidePage={isGuidePage} />
      <GuideChatbot onJumpToChapter={handleChatChapter} />
    </div>
  );
}
