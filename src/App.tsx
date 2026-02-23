import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { CameraView } from './components/CameraView';

function App() {
  const [chromeHidden, setChromeHidden] = useState(false);
  const hideChrome = useCallback((hide: boolean) => setChromeHidden(hide), []);

  return (
    <div className="flex flex-col h-dvh bg-black text-white">
      {!chromeHidden && <Header />}
      <CameraView hideChrome={hideChrome} />
    </div>
  );
}

export default App;
