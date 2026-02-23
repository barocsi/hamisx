import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { CameraView } from './components/CameraView';
import { SplashScreen } from './components/SplashScreen';

function App() {
  const [started, setStarted] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const hideChrome = useCallback((hide: boolean) => setChromeHidden(hide), []);

  if (!started) {
    return <SplashScreen onStart={() => setStarted(true)} />;
  }

  return (
    <div className="flex flex-col h-dvh bg-black text-white">
      {!chromeHidden && <Header />}
      <CameraView hideChrome={hideChrome} />
    </div>
  );
}

export default App;
