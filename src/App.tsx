import { Routes, Route, Navigate } from 'react-router-dom';
import { MenuProvider } from './components/MenuDrawer';
import PokerNight from './screens/PokerNight';
import Big2 from './screens/Big2';

export default function App() {
  return (
    <MenuProvider>
      <Routes>
        <Route path="/poker" element={<PokerNight />} />
        <Route path="/big2" element={<Big2 />} />
        <Route path="/big2/:gameId" element={<Big2 />} />
        <Route path="*" element={<Navigate to="/poker" replace />} />
      </Routes>
    </MenuProvider>
  );
}
