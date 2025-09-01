'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Edit, Plus, Users } from 'lucide-react';
import { Player } from '@/types';
import { toast } from 'sonner';

interface PlayerManagementProps {
  players: Player[];
  setPlayers: (players: Player[]) => void;
}

export default function PlayerManagement({ players, setPlayers }: PlayerManagementProps) {
  const [bulkInput, setBulkInput] = useState('');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerRole, setNewPlayerRole] = useState<'batsman' | 'bowler' | 'allrounder'>('batsman');
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const addBulkPlayers = () => {
    if (!bulkInput.trim()) return;

    const newPlayerNames = bulkInput
      .split(',')
      .map(name => name.trim())
      .filter(name => name.length > 0);

    const newPlayers: Player[] = newPlayerNames.map(name => ({
      id: Date.now() + Math.random() + name,
      name,
      role: 'batsman'
    }));

    setPlayers([...players, ...newPlayers]);
    setBulkInput('');
    toast.success(`Added ${newPlayers.length} players successfully!`);
  };

  const addSinglePlayer = () => {
    if (!newPlayerName.trim()) return;

    const newPlayer: Player = {
      id: Date.now() + Math.random() + newPlayerName,
      name: newPlayerName.trim(),
      role: newPlayerRole
    };

    setPlayers([...players, newPlayer]);
    setNewPlayerName('');
    setNewPlayerRole('batsman');
    setIsAddDialogOpen(false);
    toast.success('Player added successfully!');
  };

  const updatePlayer = () => {
    if (!editingPlayer || !editingPlayer.name.trim()) return;

    setPlayers(players.map(player => 
      player.id === editingPlayer.id ? editingPlayer : player
    ));
    setEditingPlayer(null);
    setIsEditDialogOpen(false);
    toast.success('Player updated successfully!');
  };

  const removePlayer = (playerId: string) => {
    setPlayers(players.filter(player => player.id !== playerId));
    toast.success('Player removed successfully!');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-green-700">
          <Users className="w-5 h-5 mr-2" />
          Player Management
        </CardTitle>
        <CardDescription>
          Add and manage cricket players
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Bulk Add Section */}
        <div className="space-y-2">
          <Label htmlFor="bulk-players">Add Multiple Players (comma-separated)</Label>
          <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2">
            <Input
              id="bulk-players"
              placeholder="John Doe, Jane Smith, Mike Johnson..."
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
            />
            <Button 
              onClick={addBulkPlayers}
              className="bg-green-600 hover:bg-green-700"
            >
              Add All
            </Button>
          </div>
        </div>

        {/* Add Single Player Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Single Player
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Player</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="player-name">Player Name</Label>
                <Input
                  id="player-name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  placeholder="Enter player name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="player-role">Role</Label>
                <Select value={newPlayerRole} onValueChange={(value: any) => setNewPlayerRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="batsman">Batsman</SelectItem>
                    <SelectItem value="bowler">Bowler</SelectItem>
                    <SelectItem value="allrounder">All-rounder</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={addSinglePlayer} className="w-full bg-green-600 hover:bg-green-700">
                Add Player
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Players Table */}
        {players.length > 0 && (
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="min-w-[350px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map((player) => (
                  <TableRow key={player.id}>
                    <TableCell className="font-medium">{player.name}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        player.role === 'batsman' ? 'bg-blue-100 text-blue-800' :
                        player.role === 'bowler' ? 'bg-red-100 text-red-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {player.role}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingPlayer(player)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Player</DialogTitle>
                            </DialogHeader>
                            {editingPlayer && (
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-name">Player Name</Label>
                                  <Input
                                    id="edit-name"
                                    value={editingPlayer.name}
                                    onChange={(e) => setEditingPlayer({
                                      ...editingPlayer,
                                      name: e.target.value
                                    })}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-role">Role</Label>
                                  <Select 
                                    value={editingPlayer.role} 
                                    onValueChange={(value: any) => setEditingPlayer({
                                      ...editingPlayer,
                                      role: value
                                    })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="batsman">Batsman</SelectItem>
                                      <SelectItem value="bowler">Bowler</SelectItem>
                                      <SelectItem value="allrounder">All-rounder</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button onClick={updatePlayer} className="w-full bg-green-600 hover:bg-green-700">
                                  Update Player
                                </Button>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePlayer(player.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {players.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No players added yet. Add some players to get started!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}