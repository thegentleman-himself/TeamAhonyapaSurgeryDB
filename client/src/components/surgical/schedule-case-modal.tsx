import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarIcon, Clock, User, Activity, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ScheduleCaseModalProps {
  open: boolean;
  onClose: () => void;
  caseData?: any;
}

export function ScheduleCaseModal({ open, onClose, caseData }: ScheduleCaseModalProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    patientName: caseData?.patientName || "",
    patientAge: caseData?.patientAge || "",
    medicalRecordNumber: caseData?.medicalRecordNumber || "",
    procedureType: caseData?.procedureType || "",
    surgeonId: caseData?.surgeonId || "",
    urgency: caseData?.urgency || "normal",
    estimatedDuration: caseData?.estimatedDuration || 120,
    specialInstructions: caseData?.specialInstructions || "",
  });

  const { data: surgeons = [] } = useQuery({
    queryKey: ["/api/surgeons"],
    enabled: open,
  });

  const { data: operatingRooms = [] } = useQuery({
    queryKey: ["/api/operating-rooms"],
    enabled: open,
  });

  const scheduleCaseMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/surgical-cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to schedule case");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/surgical-cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Success", description: "Surgical case scheduled successfully" });
      onClose();
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to schedule surgical case", 
        variant: "destructive" 
      });
    },
  });

  const aiScheduleMutation = useMutation({
    mutationFn: async (caseId: string) => {
      const response = await fetch(`/api/surgical-cases/${caseId}/ai-schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences: {} }),
      });
      if (!response.ok) throw new Error("Failed to AI schedule case");
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/surgical-cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/operating-rooms"] });
      toast({ 
        title: "AI Optimization Complete", 
        description: `Case optimally scheduled in ${data.room?.name} with ${Math.round(data.recommendation?.confidence * 100)}% confidence` 
      });
    },
    onError: () => {
      toast({ 
        title: "AI Scheduling Failed", 
        description: "AI optimization unavailable, case scheduled normally", 
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await scheduleCaseMutation.mutateAsync({
        ...formData,
        patientAge: parseInt(formData.patientAge) || null,
        patientId: `patient-${Date.now()}`,
        status: "scheduled",
      });

      // Try AI optimization after scheduling
      if (result?.id) {
        try {
          await aiScheduleMutation.mutateAsync(result.id);
        } catch (error) {
          // AI scheduling failed, but case is still scheduled normally
          console.warn("AI scheduling failed:", error);
        }
      }
    } catch (error) {
      console.error("Failed to schedule case:", error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const urgencyOptions = [
    { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
    { value: "normal", label: "Normal", color: "bg-blue-100 text-blue-800" },
    { value: "high", label: "High", color: "bg-yellow-100 text-yellow-800" },
    { value: "urgent", label: "Urgent", color: "bg-orange-100 text-orange-800" },
    { value: "critical", label: "Critical", color: "bg-red-100 text-red-800" },
  ];

  const procedureTypes = [
    "cardiac", "neurosurgery", "orthopedic", "general", 
    "emergency", "trauma", "plastic", "urology", "gynecology"
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Schedule Surgical Case
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Information */}
          <Card>
            <CardContent className="space-y-4 pt-6">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Patient Information
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patientName">Patient Name</Label>
                  <Input
                    id="patientName"
                    value={formData.patientName}
                    onChange={(e) => handleInputChange("patientName", e.target.value)}
                    required
                    data-testid="input-patient-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="patientAge">Age</Label>
                  <Input
                    id="patientAge"
                    type="number"
                    value={formData.patientAge}
                    onChange={(e) => handleInputChange("patientAge", e.target.value)}
                    data-testid="input-patient-age"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="medicalRecordNumber">Medical Record Number</Label>
                <Input
                  id="medicalRecordNumber"
                  value={formData.medicalRecordNumber}
                  onChange={(e) => handleInputChange("medicalRecordNumber", e.target.value)}
                  required
                  data-testid="input-medical-record"
                />
              </div>
            </CardContent>
          </Card>

          {/* Procedure Details */}
          <Card>
            <CardContent className="space-y-4 pt-6">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Procedure Details
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="procedureType">Procedure Type</Label>
                  <Select 
                    value={formData.procedureType} 
                    onValueChange={(value) => handleInputChange("procedureType", value)}
                  >
                    <SelectTrigger data-testid="select-procedure-type">
                      <SelectValue placeholder="Select procedure type" />
                    </SelectTrigger>
                    <SelectContent>
                      {procedureTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="surgeonId">Surgeon</Label>
                  <Select 
                    value={formData.surgeonId} 
                    onValueChange={(value) => handleInputChange("surgeonId", value)}
                  >
                    <SelectTrigger data-testid="select-surgeon">
                      <SelectValue placeholder="Select surgeon" />
                    </SelectTrigger>
                    <SelectContent>
                      {(surgeons as any[]).map((surgeon: any) => (
                        <SelectItem key={surgeon.id} value={surgeon.id}>
                          {surgeon.name} - {surgeon.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="urgency">Urgency Level</Label>
                  <Select 
                    value={formData.urgency} 
                    onValueChange={(value) => handleInputChange("urgency", value)}
                  >
                    <SelectTrigger data-testid="select-urgency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {urgencyOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <Badge className={option.color} variant="outline">
                              {option.label}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="estimatedDuration">Estimated Duration (minutes)</Label>
                  <Input
                    id="estimatedDuration"
                    type="number"
                    value={formData.estimatedDuration}
                    onChange={(e) => handleInputChange("estimatedDuration", parseInt(e.target.value))}
                    data-testid="input-duration"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Special Instructions */}
          <div className="space-y-2">
            <Label htmlFor="specialInstructions">Special Instructions</Label>
            <Textarea
              id="specialInstructions"
              value={formData.specialInstructions}
              onChange={(e) => handleInputChange("specialInstructions", e.target.value)}
              placeholder="Any special instructions or requirements..."
              data-testid="textarea-instructions"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={scheduleCaseMutation.isPending || aiScheduleMutation.isPending}
              data-testid="button-schedule"
              className="flex items-center gap-2"
            >
              {scheduleCaseMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 animate-spin" />
                  Scheduling...
                </>
              ) : aiScheduleMutation.isPending ? (
                <>
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  AI Optimizing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Schedule with AI
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}