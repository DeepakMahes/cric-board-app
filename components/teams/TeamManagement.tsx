'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Shield, Users, X } from 'lucide-react';
import { Player, Team } from '@/types';
import { toast } from 'sonner';

interface TeamManagementProps {
  players: Player[];
  teams: { teamA: Team | null; teamB: Team | null };
  setTeams: (teams: { teamA: Team | null; teamB: Team | null }) => void;
}

export default function TeamManagement({ players, teams, setTeams }: TeamManagementProps) {
  const [selectedPlayerA, setSelectedPlayerA] = useState('');
  const [selectedPlayerB, setSelectedPlayerB] = useState('');

  const addPlayerToTeam = (teamKey: 'teamA' | 'teamB', playerId: string) => {
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    const currentTeam = teams[teamKey];
    if (currentTeam && currentTeam.players.some(p => p.id === playerId)) {
      toast.error('Player already in this team!');
      return;
    }

    // Check if player is in the other team
    const otherTeamKey = teamKey === 'teamA' ? 'teamB' : 'teamA';
    const otherTeam = teams[otherTeamKey];
    if (otherTeam && otherTeam.players.some(p => p.id === playerId)) {
      toast.error('Player is already in the other team!');
      return;
    }

    const newTeam: Team = currentTeam ? {
      ...currentTeam,
      players: [...currentTeam.players, player]
    } : {
      id: teamKey,
      name: teamKey === 'teamA' ? 'Team A' : 'Team B',
      players: [player]
    };

    setTeams({
      ...teams,
      [teamKey]: newTeam
    });

    if (teamKey === 'teamA') {
      setSelectedPlayerA('');
    } else {
      setSelectedPlayerB('');
    }

    toast.success(`Added ${player.name} to ${newTeam.name}!`);
  };

  const removePlayerFromTeam = (teamKey: 'teamA' | 'teamB', playerId: string) => {
    const currentTeam = teams[teamKey];
    if (!currentTeam) return;

    const updatedTeam: Team = {
      ...currentTeam,
      players: currentTeam.players.filter(p => p.id !== playerId)
    };

    setTeams({
      ...teams,
      [teamKey]: updatedTeam.players.length > 0 ? updatedTeam : null
    });

    toast.success('Player removed from team!');
  };

  const getAvailablePlayers = (excludeTeam?: 'teamA' | 'teamB') => {
    const usedPlayerIds = new Set();
    
    if (excludeTeam !== 'teamA' && teams.teamA) {
      teams.teamA.players.forEach(p => usedPlayerIds.add(p.id));
    }
    if (excludeTeam !== 'teamB' && teams.teamB) {
      teams.teamB.players.forEach(p => usedPlayerIds.add(p.id));
    }

    return players.filter(player => !usedPlayerIds.has(player.id));
  };

  const TeamCard = ({ teamKey, team, selectedPlayer, setSelectedPlayer }: {
    teamKey: 'teamA' | 'teamB';
    team: Team | null;
    selectedPlayer: string;
    setSelectedPlayer: (value: string) => void;
  }) => (
    <Card className="border-green-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center text-green-700">
          <Shield className="w-4 h-4 mr-2" />
          {teamKey === 'teamA' ? 'Team A' : 'Team B'}
        </CardTitle>
        <CardDescription>
          {team ? `${team.players.length} players` : 'No players selected'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Select value={selectedPlayer} onValueChange={setSelectedPlayer}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select player" />
            </SelectTrigger>
            <SelectContent>
              {getAvailablePlayers(teamKey).map(player => (
                <SelectItem key={player.id} value={player.id}>
                  {player.name} ({player.role})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => addPlayerToTeam(teamKey, selectedPlayer)}
            disabled={!selectedPlayer}
            className="bg-green-600 hover:bg-green-700"
          >
            Add
          </Button>
        </div>

        {team && team.players.length > 0 && (
          <div className="space-y-2">
            <Label>Team Players:</Label>
            <div className="flex flex-wrap gap-2">
              {team.players.map(player => (
                <Badge 
                  key={player.id}
                  variant="secondary"
                  className="flex items-center space-x-1 bg-green-100 text-green-800"
                >
                  <span>{player.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-red-100"
                    onClick={() => removePlayerFromTeam(teamKey, player.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-green-700">
          <Shield className="w-5 h-5 mr-2" />
          Team Management
        </CardTitle>
        <CardDescription>
          Create and manage cricket teams
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
        {players.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Add some players first to create teams!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
            <TeamCard 
              teamKey="teamA"
              team={teams.teamA}
              selectedPlayer={selectedPlayerA}
              setSelectedPlayer={setSelectedPlayerA}
            />
            <TeamCard 
              teamKey="teamB"
              team={teams.teamB}
              selectedPlayer={selectedPlayerB}
              setSelectedPlayer={setSelectedPlayerB}
            />
          </div>
        )}

        {/* Team Summary */}
        {(teams.teamA || teams.teamB) && (
          <div className="bg-green-50 p-3 sm:p-4 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">Team Summary</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-sm">
              <div>
                <span className="font-medium">Team A:</span> {teams.teamA?.players.length || 0} players
              </div>
              <div>
                <span className="font-medium">Team B:</span> {teams.teamB?.players.length || 0} players
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}