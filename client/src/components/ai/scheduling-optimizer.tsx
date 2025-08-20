import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bot, 
  Calendar, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Sparkles 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface AIRecommendation {
  id: string;
  type: 'schedule_optimization' | 'resource_allocation' | 'emergency_handling';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  reasoning: string[];
  suggestedActions: {
    action: string;
    orId?: string;
    caseId?: string;
    timeSlot?: string;
  }[];
  estimatedBenefit: {
    efficiency: number;
    cost: number;
    patientSatisfaction: number;
  };
}

export function SchedulingOptimizer() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  // Mock AI recommendations - in real app would come from Groq API
  const mockRecommendations: AIRecommendation[] = [
    {
      id: "1",
      type: "schedule_optimization",
      title: "Optimize OR-2 Schedule",
      description: "Move Dr. Chen's neurosurgery from 2 PM to 10 AM for better equipment availability and team coordination",
      confidence: 89,
      impact: "high",
      reasoning: [
        "OR-2 neuro equipment will be freshly calibrated at 9 AM",
        "Dr. Chen's preferred anesthesiologist is available 10 AM - 12 PM",
        "Moving this case frees up the 2 PM slot for emergency procedures",
        "Historical data shows 15% better outcomes for morning neuro cases"
      ],
      suggestedActions: [
        {
          action: "Move case to 10:00 AM slot",
          orId: "or-2",
          caseId: "case-1234",
          timeSlot: "10:00"
        }
      ],
      estimatedBenefit: {
        efficiency: 18,
        cost: -12,
        patientSatisfaction: 8
      }
    },
    {
      id: "2",
      type: "resource_allocation",
      title: "Team Allocation Optimization",
      description: "Reassign Nurse Martinez to OR-1 for cardiac procedure to leverage specialized experience",
      confidence: 76,
      impact: "medium",
      reasoning: [
        "Nurse Martinez has 8 years cardiac surgery experience",
        "Current assignment has general surgery background",
        "Cardiac procedures show 12% better outcomes with specialized nursing",
        "Team coordination metrics improve by 23% with experienced pairings"
      ],
      suggestedActions: [
        {
          action: "Reassign Nurse Martinez to cardiac team",
          caseId: "case-5678"
        }
      ],
      estimatedBenefit: {
        efficiency: 12,
        cost: -5,
        patientSatisfaction: 15
      }
    },
    {
      id: "3",
      type: "emergency_handling",
      title: "Emergency Capacity Planning",
      description: "Reserve OR-4 from 3-5 PM for potential emergency cases based on historical patterns",
      confidence: 64,
      impact: "medium",
      reasoning: [
        "Historical data shows 34% of emergencies occur between 3-5 PM",
        "OR-4 has the most versatile equipment setup",
        "Current schedule has a 2-hour gap that could accommodate emergency",
        "Weekend staffing patterns suggest higher emergency probability"
      ],
      suggestedActions: [
        {
          action: "Reserve OR-4 for emergency standby",
          orId: "or-4",
          timeSlot: "15:00-17:00"
        }
      ],
      estimatedBenefit: {
        efficiency: 8,
        cost: 3,
        patientSatisfaction: 25
      }
    }
  ];

  const analyzeSchedule = useMutation({
    mutationFn: async () => {
      setIsAnalyzing(true);
      // Simulate AI analysis time
      await new Promise(resolve => setTimeout(resolve, 3000));
      setIsAnalyzing(false);
      return mockRecommendations;
    },
    onSuccess: () => {
      toast({
        title: "Analysis Complete",
        description: "AI optimization recommendations are ready for review",
      });
    }
  });

  const implementRecommendation = useMutation({
    mutationFn: async (recommendation: AIRecommendation) => {
      // Simulate API call to implement changes
      const response = await fetch(`/api/ai/implement-recommendation`, {
        method: 'POST',
        body: JSON.stringify(recommendation),
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to implement');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Recommendation Implemented",
        description: "Schedule has been updated based on AI recommendation",
      });
    }
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'schedule_optimization':
        return <Calendar className="h-4 w-4" />;
      case 'resource_allocation':
        return <TrendingUp className="h-4 w-4" />;
      case 'emergency_handling':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-blue-600" />
            <span>AI Schedule Optimizer</span>
          </CardTitle>
          
          <Button 
            onClick={() => analyzeSchedule.mutate()}
            disabled={isAnalyzing || analyzeSchedule.isPending}
            data-testid="button-analyze-schedule"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analyze Schedule
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {isAnalyzing ? (
          <div className="space-y-4">
            <Alert>
              <Bot className="h-4 w-4" />
              <AlertDescription>
                AI is analyzing your surgical schedule, team allocations, and resource availability...
              </AlertDescription>
            </Alert>
            <Progress value={60} className="w-full" />
            <p className="text-sm text-muted-foreground text-center">
              Processing historical data and real-time constraints
            </p>
          </div>
        ) : mockRecommendations.length > 0 ? (
          <Tabs defaultValue="recommendations" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
              <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
            </TabsList>
            
            <TabsContent value="recommendations" className="space-y-4">
              {mockRecommendations.map((rec) => (
                <Card key={rec.id} className="border-l-4 border-l-blue-500">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(rec.type)}
                        <h4 className="font-semibold">{rec.title}</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getImpactColor(rec.impact)}>
                          {rec.impact} impact
                        </Badge>
                        <Badge variant="outline">
                          {rec.confidence}% confidence
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      {rec.description}
                    </p>
                    
                    <div>
                      <h5 className="font-medium text-sm mb-2">AI Reasoning:</h5>
                      <ul className="space-y-1">
                        {rec.reasoning.map((reason, idx) => (
                          <li key={idx} className="text-xs text-muted-foreground flex items-start space-x-2">
                            <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 p-3 bg-muted rounded-lg">
                      <div className="text-center">
                        <div className="text-sm font-medium text-green-600">
                          +{rec.estimatedBenefit.efficiency}%
                        </div>
                        <div className="text-xs text-muted-foreground">Efficiency</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-blue-600">
                          {rec.estimatedBenefit.cost > 0 ? '+' : ''}{rec.estimatedBenefit.cost}%
                        </div>
                        <div className="text-xs text-muted-foreground">Cost Impact</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-purple-600">
                          +{rec.estimatedBenefit.patientSatisfaction}%
                        </div>
                        <div className="text-xs text-muted-foreground">Satisfaction</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm">
                        Review Details
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => implementRecommendation.mutate(rec)}
                        disabled={implementRecommendation.isPending}
                        data-testid={`button-implement-${rec.id}`}
                      >
                        Implement
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
            
            <TabsContent value="analytics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Overall Efficiency</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">87%</div>
                    <Progress value={87} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">
                      +5% from AI recommendations
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Cost Optimization</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">-8%</div>
                    <Progress value={92} className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Reduced operational costs
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription>
                  AI optimization has improved OR utilization by 12% and reduced average case delays by 18 minutes over the past month.
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">Ready for AI Analysis</p>
            <p className="text-sm">Click "Analyze Schedule" to get optimization recommendations</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}