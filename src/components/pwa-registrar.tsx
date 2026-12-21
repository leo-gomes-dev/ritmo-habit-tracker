'use client';

import { useEffect } from 'react';

const BASE_PATH = process.env.NODE_ENV === 'production' ? '/ritmo-habit-tracker' : '';

export default function PwaRegistrar() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.register(`${BASE_PATH}/sw.js`, {
      scope: `${BASE_PATH}/`,
      updateViaCache: 'none',
    }).catch(() => {
      // A versão sem conexão continua disponível pelo cache local já instalado.
    });
  }, []);

  return null;
}
