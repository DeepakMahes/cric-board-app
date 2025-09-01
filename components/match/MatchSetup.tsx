'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Play, Settings } from 'lucide-react';
import { Team, Match } from '@/types';
import { toast } from 'sonner';

interface MatchSetupProps {
  teams: { teamA: Team | null; teamB: Team | null };
  onStartMatch: (match: Match) => void;
  currentMatch?: Match | null;
  readonly?: boolean;
}

export default function MatchSetup({ teams, onStartMatch, currentMatch, readonly = false }: MatchSetupProps) {
  const [overs, setOvers] = useState(20);
  const [tossWinner, setTossWinner] = useState<'teamA' | 'teamB'>('teamA');
  const [tossDecision, setTossDecision] = useState<'bat' | 'bowl'>('bat');
  const [openingBatsman1, setOpeningBatsman1] = useState('');
  const [openingBatsman2, setOpeningBatsman2] = useState('');
  const [openingBowler, setOpeningBowler] = useState('');

  const canStartMatch = () => {
    return teams.teamA && teams.teamB && 
           teams.teamA.players.length >= 2 && 
           teams.teamB.players.length >= 2 &&
           openingBatsman1 && openingBatsman2 && openingBowler &&
           openingBatsman1 !== openingBatsman2;
  };

  const handleStartMatch = () => {
    if (!canStartMatch()) {
      toast.error('Please complete all match setup requirements!');
      return;
    }

    const battingFirst = tossDecision === 'bat' ? tossWinner : (tossWinner === 'teamA' ? 'teamB' : 'teamA');
    
    const match: Match = {
      id: Date.now().toString(),
      teamA: teams.teamA!,
      teamB: teams.teamB!,
      totalOvers: overs,
      battingFirst,
      tossWinner,
      tossDecision,
      openingBatsmen: [openingBatsman1, openingBatsman2],
      openingBowler,
      firstInnings: {
        teamId: battingFirst,
        totalRuns: 0,
        wickets: 0,
        overs: 0,
        batsmen: [],
        bowlers: [],
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
        isComplete: false
      },
      secondInnings: {
        teamId: battingFirst === 'teamA' ? 'teamB' : 'teamA',
        totalRuns: 0,
        wickets: 0,
        overs: 0,
        batsmen: [],
        bowlers: [],
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
        isComplete: false
      },
      rules: []
    };

    onStartMatch(match);
    toast.success('Match started successfully!');
  };

  if (readonly && currentMatch) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-green-700">
            <Settings className="w-5 h-5 mr-2" />
            Match Info
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <div className="bg-green-50 p-3 sm:p-4 rounded-lg space-y-2">
            <div><strong>Overs:</strong> {currentMatch.totalOvers}</div>
            <div><strong>Toss:</strong> {currentMatch.teamA.name === currentMatch.tossWinner ? 'Team A' : 'Team B'} won and chose to {currentMatch.tossDecision}</div>
            <div><strong>Batting First:</strong> {currentMatch.teamA.id === currentMatch.battingFirst ? 'Team A' : 'Team B'}</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const battingTeam = tossDecision === 'bat' ? 
    (tossWinner === 'teamA' ? teams.teamA : teams.teamB) :
    (tossWinner === 'teamA' ? teams.teamB : teams.teamA);

  const bowlingTeam = tossDecision === 'bat' ? 
    (tossWinner === 'teamA' ? teams.teamB : teams.teamA) :
    (tossWinner === 'teamA' ? teams.teamA : teams.teamB);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-green-700">
          <Settings className="w-5 h-5 mr-2" />
          Match Setup
        </CardTitle>
        <CardDescription>
          Configure match parameters and start the game
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
        {/* Basic Match Settings */}
        <div className="space-y-3 sm:space-y-4">
          <div className="space-y-2">
            <Label htmlFor="overs">Number of Overs</Label>
            <Input
              id="overs"
              type="number"
              min="1"
              max="50"
              value={overs}
              onChange={(e) => setOvers(Number(e.target.value))}
            />
          </div>

          {/* Toss Settings */}
          <div className="space-y-3 sm:space-y-4">
            <Label>Toss Winner</Label>
            <RadioGroup value={tossWinner} onValueChange={(value: any) => setTossWinner(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="teamA" id="toss-teamA" />
                <Label htmlFor="toss-teamA">Team A</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="teamB" id="toss-teamB" />
                <Label htmlFor="toss-teamB">Team B</Label>
              </div>
            </RadioGroup>

            <Label>Toss Decision</Label>
            <RadioGroup value={tossDecision} onValueChange={(value: any) => setTossDecision(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bat" id="bat" />
                <Label htmlFor="bat">Bat First</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bowl" id="bowl" />
                <Label htmlFor="bowl">Bowl First</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Opening Players Selection */}
          {battingTeam && bowlingTeam && (
            <div className="space-y-3 sm:space-y-4">
              <div className="bg-blue-50 p-2 sm:p-3 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">
                  {battingTeam.name} - Opening Batsmen
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  <Select value={openingBatsman1} onValueChange={setOpeningBatsman1}>
                    <SelectTrigger>
                      <SelectValue placeholder="First Batsman" />
                    </SelectTrigger>
                    <SelectContent>
                      {battingTeam.players.map(player => (
                        <SelectItem key={player.id} value={player.id}>
                          {player.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={openingBatsman2} onValueChange={setOpeningBatsman2}>
                    <SelectTrigger>
                      <SelectValue placeholder="Second Batsman" />
                    </SelectTrigger>
                    <SelectContent>
                      {battingTeam.players
                        .filter(player => player.id !== openingBatsman1)
                        .map(player => (
                          <SelectItem key={player.id} value={player.id}>
                            {player.name}
                          </SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="bg-red-50 p-2 sm:p-3 rounded-lg">
                <h4 className="font-semibold text-red-800 mb-2">
                  {bowlingTeam.name} - Opening Bowler
                </h4>
                <Select value={openingBowler} onValueChange={setOpeningBowler}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select opening bowler" />
                  </SelectTrigger>
                  <SelectContent>
                    {bowlingTeam.players.map(player => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Start Match Button */}
        <Button
          onClick={handleStartMatch}
          disabled={!canStartMatch()}
          className="w-full bg-green-600 hover:bg-green-700"
          size="lg"
        >
          <Play className="w-4 h-4 mr-2" />
          Start Match
        </Button>

        {/* Requirements Check */}
        <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
          <p className="font-medium">Requirements:</p>
          <ul className="space-y-1 ml-4">
            <li className={teams.teamA ? 'text-green-600' : 'text-red-600'}>
              ✓ Team A created ({teams.teamA?.players.length || 0} players)
            </li>
            <li className={teams.teamB ? 'text-green-600' : 'text-red-600'}>
              ✓ Team B created ({teams.teamB?.players.length || 0} players)
            </li>
            <li className={openingBatsman1 && openingBatsman2 ? 'text-green-600' : 'text-red-600'}>
              ✓ Opening batsmen selected
            </li>
            <li className={openingBowler ? 'text-green-600' : 'text-red-600'}>
              ✓ Opening bowler selected
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}