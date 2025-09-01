'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { MatchRules } from '@/types';
import { toast } from 'sonner';

export default function RulesPanel() {
  const [rules, setRules] = useState<MatchRules[]>([]);
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDescription, setNewRuleDescription] = useState('');

  // Load rules from localStorage
  useEffect(() => {
    const savedRules = localStorage.getItem('gcc-rules');
    if (savedRules) {
      setRules(JSON.parse(savedRules));
    } else {
      // Default rules
      const defaultRules: MatchRules[] = [
        {
          id: '1',
          name: 'Powerplay',
          description: 'First 6 overs - only 2 fielders outside 30-yard circle',
          isActive: true
        },
        {
          id: '2',
          name: 'Wide Ball',
          description: '1 run penalty + extra ball for wide deliveries',
          isActive: true
        },
        {
          id: '3',
          name: 'No Ball',
          description: '1 run penalty + free hit for no balls',
          isActive: true
        },
        {
          id: '4',
          name: 'LBW Rule',
          description: 'Leg Before Wicket rule applies',
          isActive: true
        }
      ];
      setRules(defaultRules);
    }
  }, []);

  // Save rules to localStorage
  useEffect(() => {
    localStorage.setItem('gcc-rules', JSON.stringify(rules));
  }, [rules]);

  const addRule = () => {
    if (!newRuleName.trim() || !newRuleDescription.trim()) {
      toast.error('Please fill in both rule name and description!');
      return;
    }

    const newRule: MatchRules = {
      id: Date.now().toString(),
      name: newRuleName.trim(),
      description: newRuleDescription.trim(),
      isActive: true
    };

    setRules([...rules, newRule]);
    setNewRuleName('');
    setNewRuleDescription('');
    toast.success('Rule added successfully!');
  };

  const toggleRule = (ruleId: string) => {
    setRules(rules.map(rule => 
      rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
    ));
  };

  const removeRule = (ruleId: string) => {
    setRules(rules.filter(rule => rule.id !== ruleId));
    toast.success('Rule removed!');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-green-700">
          <BookOpen className="w-5 h-5 mr-2" />
          Match Rules & Regulations
        </CardTitle>
        <CardDescription>
          Manage match rules and regulations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
        {/* Add New Rule */}
        <div className="space-y-4 p-3 sm:p-4 bg-green-50 rounded-lg">
          <h4 className="font-semibold text-green-800">Add New Rule</h4>
          <div className="space-y-2">
            <Label htmlFor="rule-name">Rule Name</Label>
            <Input
              id="rule-name"
              placeholder="e.g., Powerplay"
              value={newRuleName}
              onChange={(e) => setNewRuleName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rule-description">Description</Label>
            <Textarea
              id="rule-description"
              placeholder="Describe the rule..."
              value={newRuleDescription}
              onChange={(e) => setNewRuleDescription(e.target.value)}
              rows={3}
            />
          </div>
          <Button 
            onClick={addRule}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Rule
          </Button>
        </div>

        {/* Rules List */}
        <div className="space-y-3">
          <h4 className="font-semibold">Active Rules</h4>
          {rules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No rules configured yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rules.map(rule => (
                <div 
                  key={rule.id}
                  className={`p-2 sm:p-3 rounded-lg border ${
                    rule.isActive 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-gray-50 border-gray-200 opacity-60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h5 className="font-medium">{rule.name}</h5>
                        <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{rule.description}</p>
                    </div>
                    <div className="flex items-center space-x-2 ml-0 sm:ml-4">
                      <Switch
                        checked={rule.isActive}
                        onCheckedChange={() => toggleRule(rule.id)}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeRule(rule.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-green-50 p-3 sm:p-4 rounded-lg">
          <h4 className="font-semibold text-green-800 mb-2">Quick Stats</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-sm">
            <div>
              <span className="font-medium">Total Rules:</span> {rules.length}
            </div>
            <div>
              <span className="font-medium">Active Rules:</span> {rules.filter(r => r.isActive).length}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}