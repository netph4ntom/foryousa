// src/App.jsx
import { JourneyProvider } from "./state/JourneyContext";
import { useJourney } from "./state/useJourney";
import { JourneyShell } from "./components/JourneyShell";
import { Welcome } from "./components/screens/Welcome";
import { Mood } from "./components/screens/Mood";
import { HiddenCat } from "./components/screens/HiddenCat";
import { Gift } from "./components/screens/Gift";
import { Scrapbook } from "./components/screens/Scrapbook/Scrapbook";
import { Curiosity } from "./components/screens/Curiosity";
import { Guestbook } from "./components/screens/Guestbook";
import { Finale } from "./components/screens/Finale";

function ScreenContent() {
  const { state } = useJourney();

  switch (state.stage) {
    case 1:
      return <Welcome />;
    case 2:
      return <Mood />;
    case 3:
      return <HiddenCat />;
    case 4:
      return <Gift />;
    case 5:
      return <Scrapbook />;
    case 6:
      return <Curiosity />;
    case 7:
      return <Guestbook />;
    case 8:
      return <Finale />;
    default:
      return <Welcome />;
  }
}

export default function App() {
  return (
    <JourneyProvider>
      <JourneyShell>
        <ScreenContent />
      </JourneyShell>
    </JourneyProvider>
  );
}
