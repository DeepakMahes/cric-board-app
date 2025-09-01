'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import PlayerManagement from '@/components/players/PlayerManagement';
import TeamManagement from '@/components/teams/TeamManagement';
import MatchSetup from '@/components/match/MatchSetup';
import Scoreboard from '@/components/scoring/Scoreboard';
import RulesPanel from '@/components/rules/RulesPanel';
import { Player, Team, Match, MatchState } from '@/types';

interface DashboardProps {
  user: any;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<{ teamA: Team | null; teamB: Team | null }>({
    teamA: null,
    teamB: null
  });
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [matchState, setMatchState] = useState<MatchState>('setup');

  // Load data from localStorage on mount
  useEffect(() => {
    const savedPlayers = localStorage.getItem('gcc-players');
    const savedTeams = localStorage.getItem('gcc-teams');
    const savedMatch = localStorage.getItem('gcc-current-match');

    if (savedPlayers) {
      setPlayers(JSON.parse(savedPlayers));
    }
    if (savedTeams) {
      setTeams(JSON.parse(savedTeams));
    }
    if (savedMatch) {
      setCurrentMatch(JSON.parse(savedMatch));
      setMatchState('scoring');
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('gcc-players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('gcc-teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    if (currentMatch) {
      localStorage.setItem('gcc-current-match', JSON.stringify(currentMatch));
    }
  }, [currentMatch]);

  const handleStartMatch = (match: Match) => {
    setCurrentMatch(match);
    setMatchState('scoring');
  };

  const handleEndMatch = () => {
    setCurrentMatch(null);
    setMatchState('setup');
    localStorage.removeItem('gcc-current-match');
  };

  return (
    <div className="min-h-screen bg-green-50">
      {/* Header */}
      <header className="cricket-gradient shadow-lg sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center py-4 gap-2 sm:gap-0">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">GCC Circ Board</h1>
              <p className="text-green-100 text-sm sm:text-base">Cricket Management System</p>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <span className="text-green-100 text-sm">Welcome, {user?.name}</span>
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-3 py-1"
                onClick={onLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8 w-full">
        {matchState === 'setup' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Left Column - Setup */}
            <div className="lg:col-span-1 space-y-4 sm:space-y-6">
              <PlayerManagement players={players} setPlayers={setPlayers} />
              <TeamManagement 
                players={players} 
                teams={teams} 
                setTeams={setTeams} 
              />
            </div>

            {/* Center Column - Match Setup */}
            <div className="lg:col-span-1 mt-4 lg:mt-0">
              <MatchSetup 
                teams={teams} 
                onStartMatch={handleStartMatch}
              />
            </div>

            {/* Right Column - Rules */}
            <div className="lg:col-span-1 mt-4 lg:mt-0">
              <RulesPanel />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Left - Match Info */}
            <div className="lg:col-span-1 mb-4 lg:mb-0">
              <MatchSetup 
                teams={teams} 
                onStartMatch={handleStartMatch}
                currentMatch={currentMatch}
                readonly
              />
            </div>

            {/* Center - Scoreboard */}
            <div className="lg:col-span-2 mb-4 lg:mb-0">
              <Scoreboard 
                match={currentMatch!}
                teams={teams}
                onEndMatch={handleEndMatch}
              />
            </div>

            {/* Right - Rules */}
            <div className="lg:col-span-1">
              <RulesPanel />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}