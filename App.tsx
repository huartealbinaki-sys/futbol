
import React, { useState, useEffect } from 'react';
import { UserState, Player, MatchResult, LeagueParticipant, Formation } from './types';
import { INITIAL_COINS } from './constants';
import Dashboard from './components/Dashboard';
import PackOpener from './components/PackOpener';
import SquadView from './components/SquadView';
import LeagueView from './components/LeagueView';
import SetupScreen from './components/SetupScreen';
import Marketplace from './components/Marketplace';
import { simulateMatchday, generateInitialSquad, simulateAILigaResults, simulateNewFriendJoining } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<UserState>({
    id: 'user-1',
    username: '',
    teamName: '',
    leagueName: '',
    leagueCode: '',
    coins: INITIAL_COINS,
    points: 0,
    collection: [],
    squad: Array(11).fill(null),
    bench: [],
    formation: '4-3-3',
    history: [],
    leagueParticipants: [],
    isInitialized: false
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'squad' | 'packs' | 'league' | 'market'>('dashboard');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [initialJoinCode, setInitialJoinCode] = useState<string | null>(null);

  useEffect(() => {
    // 1. Verificar si hay un código de unión en la URL (?join=XXXXX)
    const params = new URLSearchParams(window.location.search);
    const codeFromUrl = params.get('join');
    if (codeFromUrl) {
      setInitialJoinCode(codeFromUrl);
    }

    // 2. Cargar datos locales
    const saved = localStorage.getItem('dream_liga_25_26_vFinal');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleSetupComplete = async (leagueName: string, teamName: string, userName: string, isJoining: boolean, code?: string) => {
    setIsInitializing(true);
    try {
      const initialPlayers = await generateInitialSquad();
      const starters = initialPlayers.slice(0, 11);
      const bench = initialPlayers.slice(11);

      const userParticipant: LeagueParticipant = {
        id: 'user-1', 
        managerName: userName, 
        teamName, 
        points: 0, 
        played: 0, 
        wins: 0, 
        draws: 0, 
        losses: 0, 
        goalsFor: 0, 
        isUser: true, 
        overallRating: 80, 
        squad: starters as Player[]
      };

      const finalCode = isJoining ? (code || "LIGA-INVITE") : ("LIGA-" + Math.random().toString(36).substring(2, 7).toUpperCase());

      const newState = {
        ...user,
        username: userName,
        teamName,
        leagueName: isJoining ? `Liga de ${code}` : leagueName,
        leagueCode: finalCode,
        collection: initialPlayers,
        squad: starters,
        bench: bench,
        leagueParticipants: [userParticipant],
        isInitialized: true
      };

      setUser(newState);
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
    } catch (e) {
      alert("Error inicializando el juego. Reinténtalo.");
    } finally {
      setIsInitializing(false);
    }
  };

  const handleBuyPlayer = (player: Player, fromId: string) => {
    const cost = player.price || player.rating * 100;
    if (user.coins < cost) return alert("No tienes suficientes monedas.");

    setUser(prev => {
      const updatedParticipants = prev.leagueParticipants.map(p => {
        if (p.id === fromId) {
          return { ...p, squad: p.squad.filter(pl => pl.id !== player.id) };
        }
        return p;
      });

      const newState = {
        ...prev,
        coins: prev.coins - cost,
        collection: [...prev.collection, player],
        bench: [...prev.bench, player],
        leagueParticipants: updatedParticipants
      };
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
      return newState;
    });
    alert(`¡Has fichado a ${player.name} por ${cost.toLocaleString()} monedas!`);
  };

  const handleSimulateJoin = async () => {
    setIsSimulating(true);
    try {
      const newFriend = await simulateNewFriendJoining();
      setUser(prev => {
        const newState = {
          ...prev,
          leagueParticipants: [...prev.leagueParticipants, newFriend]
        };
        localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
        return newState;
      });
      alert(`¡${newFriend.managerName} se ha unido a la liga con el equipo ${newFriend.teamName}!`);
    } catch (e) {
      alert('Error simulando unión.');
    } finally {
      setIsSimulating(false);
    }
  };

  const simulateNextMatch = async () => {
    const activeStarters = user.squad.filter((p): p is Player => p !== null);
    if (activeStarters.length < 11) return alert('¡Necesitas completar los 11 titulares en tu plantilla!');

    setIsSimulating(true);
    try {
      const userRes = await simulateMatchday(activeStarters, user.history.length + 1);
      const rivals = user.leagueParticipants.filter(p => !p.isUser);
      const aiRes = rivals.length > 0 ? await simulateAILigaResults(rivals) : [];
      
      const updatedParticipants = user.leagueParticipants.map(p => {
        const score = p.isUser ? userRes.score : (aiRes.find(r => r.id === p.id)?.score || 0);
        const newP = { ...p, played: p.played + 1 };
        
        if (score > 75) { newP.wins++; newP.points += 3; }
        else if (score > 50) { newP.draws++; newP.points += 1; }
        else newP.losses++;
        
        newP.goalsFor += Math.max(0, Math.floor(score / 25));
        return newP;
      });

      const newState = {
        ...user,
        points: user.points + userRes.score,
        coins: user.coins + (userRes.score * 25),
        history: [userRes, ...user.history],
        leagueParticipants: updatedParticipants
      };
      setUser(newState);
      localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
      setActiveTab('league');
    } catch (e) {
      alert('Error en simulación de jornada.');
    } finally {
      setIsSimulating(false);
    }
  };

  const magicInviteLink = `${window.location.origin}${window.location.pathname}?join=${user.leagueCode}`;

  const copyMagicLink = () => {
    navigator.clipboard.writeText(magicInviteLink);
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: '¡Únete a mi Liga!',
        text: `Crea tu equipo y compite contra mí en La Liga 25/26.`,
        url: magicInviteLink,
      }).catch(() => copyMagicLink());
    } else {
      copyMagicLink();
    }
  };

  if (!user.isInitialized) {
    return <SetupScreen onComplete={handleSetupComplete} isLoading={isInitializing} urlCode={initialJoinCode} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-yellow-500 selection:text-slate-900">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
             <div className="bg-yellow-500 text-slate-900 p-2.5 rounded-xl font-black text-2xl italic shadow-lg shadow-yellow-500/20">LL</div>
             <div>
               <h1 className="text-xl font-black uppercase leading-none tracking-tighter">{user.leagueName}</h1>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{user.username}</span>
                 <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                 <span className="text-[10px] text-yellow-500 font-bold font-mono">{user.leagueCode}</span>
               </div>
             </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleShare}
              className={`px-5 py-3 rounded-2xl font-black uppercase italic text-xs tracking-widest transition-all flex items-center gap-3 shadow-lg ${urlCopied ? 'bg-green-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'}`}
            >
              <span>{urlCopied ? '✓ ENLACE COPIADO' : 'INVITAR AMIGOS'}</span>
              <span className="text-lg">🔗</span>
            </button>
            <div className="flex items-center gap-3 bg-slate-800/80 px-5 py-2.5 rounded-2xl border border-slate-700 shadow-inner">
               <span className="text-xl">💰</span>
               <span className="font-mono font-black text-yellow-500 text-lg">{user.coins.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 pb-32">
        {activeTab === 'dashboard' && (
          <Dashboard 
            history={user.history} 
            username={user.username} 
            squadSize={user.squad.filter(Boolean).length} 
            onSimulate={simulateNextMatch} 
            isSimulating={isSimulating}
            leagueCode={user.leagueCode}
          />
        )}
        {activeTab === 'league' && (
          <LeagueView 
            participants={user.leagueParticipants} 
            currentMatchday={user.history.length} 
            leagueCode={user.leagueCode} 
            onSimulateJoin={handleSimulateJoin} 
          />
        )}
        {activeTab === 'squad' && (
          <SquadView 
            squad={user.squad} 
            bench={user.bench} 
            formation={user.formation} 
            collection={user.collection}
            onUpdateSquad={(s, b) => {
               const newState = { ...user, squad: s, bench: b };
               setUser(newState);
               localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
            }}
            onUpdateFormation={f => {
               const newState = { ...user, formation: f };
               setUser(newState);
               localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
            }}
          />
        )}
        {activeTab === 'packs' && (
          <PackOpener 
            coins={user.coins} 
            onOpen={(p, c) => {
              const newState = { 
                ...user, 
                coins: user.coins - c, 
                collection: [...user.collection, ...p], 
                bench: [...user.bench, ...p] 
              };
              setUser(newState);
              localStorage.setItem('dream_liga_25_26_vFinal', JSON.stringify(newState));
            }} 
          />
        )}
        {activeTab === 'market' && (
          <Marketplace 
            participants={user.leagueParticipants} 
            userCoins={user.coins} 
            onBuyPlayer={handleBuyPlayer} 
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 p-3 pb-8 md:pb-5 z-50 flex justify-center">
        <div className="w-full max-w-lg flex justify-between items-center gap-1">
          <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon="🏠" label="Inicio" />
          <NavButton active={activeTab === 'league'} onClick={() => setActiveTab('league')} icon="📊" label="Liga" />
          <NavButton active={activeTab === 'squad'} onClick={() => setActiveTab('squad')} icon="⚽" label="Táctica" />
          <NavButton active={activeTab === 'market'} onClick={() => setActiveTab('market')} icon="🤝" label="Fichajes" />
          <NavButton active={activeTab === 'packs'} onClick={() => setActiveTab('packs')} icon="✨" label="Tienda" />
        </div>
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-[1.5rem] transition-all duration-300 ${active ? 'bg-yellow-500 text-slate-950 scale-110 shadow-lg shadow-yellow-500/20' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
  >
    <span className="text-xl mb-0.5">{icon}</span>
    <span className="text-[8px] font-black uppercase tracking-tighter">{label}</span>
  </button>
);

export default App;
