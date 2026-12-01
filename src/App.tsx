import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { InstallGuide } from './components/InstallGuide';
import { ApiTester } from './components/ApiTester';
import { CreatorBlueprint } from './components/CreatorBlueprint';
import { Footer } from './components/Footer';
import { DEFAULT_ICLOUD_SHORTCUT_URL, validateIcloudShortcutUrl } from './lib/videoUrl';

const SHORTCUT_STORAGE_KEY = 'meet_abu_bakar_icloud_shortcut_url';

function resolveInitialShortcutUrl(): string {
  const envUrl = import.meta.env.VITE_ICLOUD_SHORTCUT_URL;
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(SHORTCUT_STORAGE_KEY);
      if (saved) {
        const check = validateIcloudShortcutUrl(saved);
        if (check.valid) return check.url;
      }
    } catch {
      // Ignore storage access errors in private browsing frames
    }
  }
  const envCheck = validateIcloudShortcutUrl(envUrl);
  return envCheck.valid ? envCheck.url : DEFAULT_ICLOUD_SHORTCUT_URL;
}

export default function App() {
  const [shortcutUrl, setShortcutUrl] = useState<string>(resolveInitialShortcutUrl);
  const [blueprintTab, setBlueprintTab] = useState<'shortcut' | 'fastapi'>('shortcut');

  function handleUpdateShortcutUrl(nextUrl: string) {
    const check = validateIcloudShortcutUrl(nextUrl);
    if (!check.valid) return;
    setShortcutUrl(check.url);
    try {
      window.localStorage.setItem(SHORTCUT_STORAGE_KEY, check.url);
    } catch {
      // Ignore storage write errors
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar shortcutUrl={shortcutUrl} onSelectBlueprintTab={setBlueprintTab} />
      <main>
        <HeroSection shortcutUrl={shortcutUrl} />
        <InstallGuide />
        <ApiTester />
        <CreatorBlueprint
          activeTab={blueprintTab}
          onTabChange={setBlueprintTab}
          shortcutUrl={shortcutUrl}
          onUpdateShortcutUrl={handleUpdateShortcutUrl}
        />
      </main>
      <Footer />
    </div>
  );
}
