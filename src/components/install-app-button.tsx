'use client';

import { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

export default function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const isStandalone = () => displayMode.matches;
    const updateDisplayMode = () => setStandalone(isStandalone());
    const userAgent = window.navigator.userAgent;
    const isAppleMobile = /iPhone|iPad|iPod/.test(userAgent) ||
      (/Macintosh/.test(userAgent) && window.navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS/.test(userAgent);

    setStandalone(isStandalone());
    setShowIosTip(isAppleMobile && isSafari && !isStandalone());

    function capturePrompt(event: BeforeInstallPromptEvent) {
      event.preventDefault();
      setInstallPrompt(event);
    }

    function clearPrompt() {
      setInstallPrompt(null);
      setShowIosTip(false);
      setStandalone(true);
    }

    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('appinstalled', clearPrompt);
    displayMode.addEventListener('change', updateDisplayMode);
    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('appinstalled', clearPrompt);
      displayMode.removeEventListener('change', updateDisplayMode);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === 'accepted') setStandalone(true);
  }

  if (standalone) return null;
  if (installPrompt) {
    return <button type="button" className="install-button" onClick={() => void installApp()}><Download size={15} /> Instalar app</button>;
  }
  if (showIosTip) {
    return <span className="ios-install-tip"><Share size={14} /><span>Para instalar: <strong>Compartilhar</strong> &gt; <strong>Adicionar à Tela de Início</strong></span></span>;
  }
  return null;
}
