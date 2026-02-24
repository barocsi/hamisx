import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { CameraView } from './components/CameraView';
import { SplashScreen } from './components/SplashScreen';
import { CookieConsent } from './components/CookieConsent';

function App() {
  const [started, setStarted] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const hideChrome = useCallback((hide: boolean) => setChromeHidden(hide), []);

  if (!started) {
    return (
      <>
        <CookieConsent />
        <SplashScreen onStart={() => setStarted(true)} />
      </>
    );
  }

  return (
    <>
      <CookieConsent />
      <div className="flex flex-col h-dvh bg-black text-white">
        {!chromeHidden && <Header />}
        <CameraView hideChrome={hideChrome} />
      </div>
    </>
  );
}

export default App;
