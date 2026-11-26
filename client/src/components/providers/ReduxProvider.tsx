'use client';

import React, { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { fetchSettings } from '@/store/slices/settingsSlice';

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      store.dispatch(fetchSettings());
    }
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
