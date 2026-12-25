import { useEffect, useState } from 'react';

export type DeviceMode = 'desktop' | 'mobile';

const MOBILE_QUERY = '(max-width: 767px)';

export function useDeviceMode(): DeviceMode {
  const [mode, setMode] = useState<DeviceMode>(() => {
    if (typeof window === 'undefined') return 'desktop';
    return window.matchMedia(MOBILE_QUERY).matches ? 'mobile' : 'desktop';
  });

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setMode(e.matches ? 'mobile' : 'desktop');
    setMode(mq.matches ? 'mobile' : 'desktop');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return mode;
}
