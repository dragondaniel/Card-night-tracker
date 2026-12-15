import { useBig2 } from './useBig2';
import { GameListView } from './GameListView';
import { CreateGameView } from './CreateGameView';
import { GameDetailView } from './GameDetailView';

export default function Big2Screen() {
  const screen = useBig2();

  if (screen.view === 'list') {
    return <GameListView screen={screen} />;
  }

  if (screen.view === 'create') {
    return <CreateGameView screen={screen} />;
  }

  if (screen.view === 'game' && screen.activeGame) {
    return <GameDetailView screen={screen} />;
  }

  return null;
}
