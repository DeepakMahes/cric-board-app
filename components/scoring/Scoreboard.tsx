'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Target, Timer, Users, RotateCcw } from 'lucide-react';
import { Match, BatsmanScore, BowlerScore } from '@/types';
import { toast } from 'sonner';

interface ScoreboardProps {
  match: Match;
  teams: { teamA: any; teamB: any };
  onEndMatch: () => void;
}

export default function Scoreboard({ match, teams, onEndMatch }: ScoreboardProps) {
  const [currentMatch, setCurrentMatch] = useState<Match>(match);
  const [currentInnings, setCurrentInnings] = useState<'first' | 'second'>('first');
  const [newRuns, setNewRuns] = useState('');
  const [selectedBatsman, setSelectedBatsman] = useState('');
  const [selectedBowler, setSelectedBowler] = useState('');

  const currentInningsData = currentInnings === 'first' ? currentMatch.firstInnings : currentMatch.secondInnings;
  const battingTeam = currentInningsData.teamId === 'teamA' ? currentMatch.teamA : currentMatch.teamB;
  const bowlingTeam = currentInningsData.teamId === 'teamA' ? currentMatch.teamB : currentMatch.teamA;

  // Initialize batsmen scores
  useEffect(() => {
    if (currentInnings === 'first' && currentMatch.firstInnings.batsmen.length === 0) {
      const initialBatsmen: BatsmanScore[] = currentMatch.openingBatsmen.map(playerId => ({
        playerId,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isOut: false
      }));

      setCurrentMatch(prev => ({
        ...prev,
        firstInnings: {
          ...prev.firstInnings,
          batsmen: initialBatsmen
        }
      }));

      setSelectedBatsman(currentMatch.openingBatsmen[0]);
    }

    if (currentMatch.openingBowler && currentInningsData.bowlers.length === 0) {
      const initialBowler: BowlerScore = {
        playerId: currentMatch.openingBowler,
        overs: 0,
        runs: 0,
        wickets: 0,
        maidens: 0
      };

      const innings = currentInnings === 'first' ? 'firstInnings' : 'secondInnings';
      setCurrentMatch(prev => ({
        ...prev,
        [innings]: {
          ...prev[innings],
          bowlers: [initialBowler]
        }
      }));

      setSelectedBowler(currentMatch.openingBowler);
    }
  }, [currentInnings]);

  const addRuns = (runs: number) => {
    if (!selectedBatsman) {
      toast.error('Please select a batsman first!');
      return;
    }

    const innings = currentInnings === 'first' ? 'firstInnings' : 'secondInnings';
    
    setCurrentMatch(prev => {
      const updatedBatsmen = prev[innings].batsmen.map(batsman => {
        if (batsman.playerId === selectedBatsman) {
          const newRuns = batsman.runs + runs;
          const newBalls = batsman.balls + 1;
          return {
            ...batsman,
            runs: newRuns,
            balls: newBalls,
            fours: runs === 4 ? batsman.fours + 1 : batsman.fours,
            sixes: runs === 6 ? batsman.sixes + 1 : batsman.sixes
          };
        }
        return batsman;
      });

      const updatedBowlers = prev[innings].bowlers.map(bowler => {
        if (bowler.playerId === selectedBowler) {
          return {
            ...bowler,
            runs: bowler.runs + runs
          };
        }
        return bowler;
      });

      const newTotalRuns = prev[innings].totalRuns + runs;
      const newOvers = Math.floor((prev[innings].overs * 6 + 1) / 6 * 100) / 100;

      return {
        ...prev,
        [innings]: {
          ...prev[innings],
          batsmen: updatedBatsmen,
          bowlers: updatedBowlers,
          totalRuns: newTotalRuns,
          overs: newOvers
        }
      };
    });

    if (runs === 4 || runs === 6) {
      toast.success(`${runs === 4 ? 'FOUR!' : 'SIX!'} Great shot!`);
    }
  };

  const addWicket = () => {
    if (!selectedBatsman) {
      toast.error('Please select a batsman first!');
      return;
    }

    const innings = currentInnings === 'first' ? 'firstInnings' : 'secondInnings';
    
    setCurrentMatch(prev => {
      const updatedBatsmen = prev[innings].batsmen.map(batsman => {
        if (batsman.playerId === selectedBatsman) {
          return { ...batsman, isOut: true };
        }
        return batsman;
      });

      const updatedBowlers = prev[innings].bowlers.map(bowler => {
        if (bowler.playerId === selectedBowler) {
          return { ...bowler, wickets: bowler.wickets + 1 };
        }
        return bowler;
      });

      return {
        ...prev,
        [innings]: {
          ...prev[innings],
          batsmen: updatedBatsmen,
          bowlers: updatedBowlers,
          wickets: prev[innings].wickets + 1
        }
      };
    });

    toast.success('WICKET! Batsman is out!');
  };

  const switchInnings = () => {
    if (currentInnings === 'first') {
      setCurrentInnings('second');
      toast.success('Starting second innings!');
    } else {
      // Calculate match result
      const firstInningsRuns = currentMatch.firstInnings.totalRuns;
      const secondInningsRuns = currentMatch.secondInnings.totalRuns;
      
      let result;
      if (firstInningsRuns > secondInningsRuns) {
        const battingFirstTeam = currentMatch.battingFirst === 'teamA' ? 'Team A' : 'Team B';
        result = `${battingFirstTeam} wins by ${firstInningsRuns - secondInningsRuns} runs!`;
      } else if (secondInningsRuns > firstInningsRuns) {
        const battingSecondTeam = currentMatch.battingFirst === 'teamA' ? 'Team B' : 'Team A';
        const wicketsLeft = 10 - currentMatch.secondInnings.wickets;
        result = `${battingSecondTeam} wins by ${wicketsLeft} wickets!`;
      } else {
        result = 'Match is a tie!';
      }

      toast.success(result);
      onEndMatch();
    }
  };

  const getPlayerName = (playerId: string) => {
    const allPlayers = [...battingTeam.players, ...bowlingTeam.players];
    return allPlayers.find(p => p.id === playerId)?.name || 'Unknown';
  };

  const calculateStrikeRate = (runs: number, balls: number) => {
    if (balls === 0) return 0;
    return ((runs / balls) * 100).toFixed(2);
  };

  const calculateEconomy = (runs: number, overs: number) => {
    if (overs === 0) return 0;
    return (runs / overs).toFixed(2);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Live Score Header */}
  <Card className="score-board">
        <CardHeader className="pb-3">
          <CardTitle className="text-center text-2xl font-bold text-green-800">
            {battingTeam.name} vs {bowlingTeam.name}
          </CardTitle>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-700">
              {currentInningsData.totalRuns}/{currentInningsData.wickets}
            </div>
            <div className="text-lg text-green-600">
              Overs: {currentInningsData.overs.toFixed(1)} / {currentMatch.totalOvers}
            </div>
            <Badge variant="secondary" className="mt-2">
              {currentInnings === 'first' ? 'First Innings' : 'Second Innings'}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Scoring Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-green-700">
            <Target className="w-5 h-5 mr-2" />
            Scoring Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
            <div className="space-y-2">
              <Label>Current Batsman</Label>
              <Select value={selectedBatsman} onValueChange={setSelectedBatsman}>
                <SelectTrigger>
                  <SelectValue placeholder="Select batsman" />
                </SelectTrigger>
                <SelectContent>
                  {battingTeam.players
                    .filter((player: any) => !currentInningsData.batsmen.find(b => b.playerId === player.id && b.isOut))
                    .map((player: any) => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Current Bowler</Label>
              <Select value={selectedBowler} onValueChange={setSelectedBowler}>
                <SelectTrigger>
                  <SelectValue placeholder="Select bowler" />
                </SelectTrigger>
                <SelectContent>
                  {bowlingTeam.players.map((player: any) => (
                    <SelectItem key={player.id} value={player.id}>
                      {player.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Run Buttons */}
          <div className="grid grid-cols-3 xs:grid-cols-4 gap-2">
            {[0, 1, 2, 3, 4, 6].map(runs => (
              <Button
                key={runs}
                onClick={() => addRuns(runs)}
                variant={runs === 4 || runs === 6 ? 'default' : 'outline'}
                className={runs === 4 || runs === 6 ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                {runs}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button 
              onClick={addWicket}
              variant="destructive"
              className="w-full"
            >
              Wicket
            </Button>
            <Button 
              onClick={switchInnings}
              className="w-full bg-orange-600 hover:bg-orange-700"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              {currentInnings === 'first' ? 'End Innings' : 'End Match'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Scores */}
  <Tabs defaultValue="batting" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="batting">Batting Scorecard</TabsTrigger>
          <TabsTrigger value="bowling">Bowling Figures</TabsTrigger>
        </TabsList>
        
        <TabsContent value="batting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-green-700">Batting Scorecard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[500px] text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Batsman</th>
                      <th className="text-center p-2">Runs</th>
                      <th className="text-center p-2">Balls</th>
                      <th className="text-center p-2">4s</th>
                      <th className="text-center p-2">6s</th>
                      <th className="text-center p-2">SR</th>
                      <th className="text-center p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentInningsData.batsmen.map(batsman => (
                      <tr key={batsman.playerId} className="border-b">
                        <td className="p-2 font-medium">{getPlayerName(batsman.playerId)}</td>
                        <td className="text-center p-2">{batsman.runs}</td>
                        <td className="text-center p-2">{batsman.balls}</td>
                        <td className="text-center p-2">{batsman.fours}</td>
                        <td className="text-center p-2">{batsman.sixes}</td>
                        <td className="text-center p-2">{calculateStrikeRate(batsman.runs, batsman.balls)}</td>
                        <td className="text-center p-2">
                          {batsman.isOut ? (
                            <Badge variant="destructive">Out</Badge>
                          ) : (
                            <Badge variant="default" className="bg-green-600">Not Out</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bowling" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-green-700">Bowling Figures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[400px] text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Bowler</th>
                      <th className="text-center p-2">Overs</th>
                      <th className="text-center p-2">Runs</th>
                      <th className="text-center p-2">Wickets</th>
                      <th className="text-center p-2">Economy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentInningsData.bowlers.map(bowler => (
                      <tr key={bowler.playerId} className="border-b">
                        <td className="p-2 font-medium">{getPlayerName(bowler.playerId)}</td>
                        <td className="text-center p-2">{bowler.overs.toFixed(1)}</td>
                        <td className="text-center p-2">{bowler.runs}</td>
                        <td className="text-center p-2">{bowler.wickets}</td>
                        <td className="text-center p-2">{calculateEconomy(bowler.runs, bowler.overs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Match Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-green-700">
            <Timer className="w-5 h-5 mr-2" />
            Match Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold">First Innings</h4>
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="text-lg font-bold">
                  {currentMatch.firstInnings.totalRuns}/{currentMatch.firstInnings.wickets}
                </div>
                <div className="text-sm text-muted-foreground">
                  Overs: {currentMatch.firstInnings.overs.toFixed(1)}/{currentMatch.totalOvers}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Second Innings</h4>
              <div className="bg-orange-50 p-3 rounded-lg">
                <div className="text-lg font-bold">
                  {currentMatch.secondInnings.totalRuns}/{currentMatch.secondInnings.wickets}
                </div>
                <div className="text-sm text-muted-foreground">
                  Overs: {currentMatch.secondInnings.overs.toFixed(1)}/{currentMatch.totalOvers}
                </div>
              </div>
            </div>
          </div>
          
          {currentInnings === 'second' && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Target</div>
                <div className="text-xl font-bold text-green-700">
                  {currentMatch.firstInnings.totalRuns + 1} runs
                </div>
                <div className="text-sm">
                  Need {Math.max(0, currentMatch.firstInnings.totalRuns + 1 - currentMatch.secondInnings.totalRuns)} runs in {
                    (currentMatch.totalOvers - currentMatch.secondInnings.overs).toFixed(1)
                  } overs
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}