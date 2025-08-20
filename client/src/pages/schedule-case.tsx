import { Sidebar } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { insertSurgicalCaseSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Bot, Save, Calendar } from "lucide-react";

const scheduleFormSchema = insertSurgicalCaseSchema.extend({
  enableAIOptimization: z.boolean().default(true),
  prioritizeEarliest: z.boolean().default(false),
  considerSurgeonPreferences: z.boolean().default(true),
});

type ScheduleFormData = z.infer<typeof scheduleFormSchema>;

export default function ScheduleCase() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: surgeons } = useQuery({
    queryKey: ["/api/surgeons"],
  });

  const form = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      patientAge: 0,
      estimatedDuration: 120,
      urgency: "normal",
      procedureType: "general",
      enableAIOptimization: true,
      prioritizeEarliest: false,
      considerSurgeonPreferences: true,
    },
  });

  const createCaseMutation = useMutation({
    mutationFn: async (data: ScheduleFormData) => {
      const { enableAIOptimization, prioritizeEarliest, considerSurgeonPreferences, ...caseData } = data;
      const response = await apiRequest("POST", "/api/surgical-cases", caseData);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/surgical-cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({
        title: "Case Scheduled Successfully",
        description: `Surgical case for ${form.getValues("patientName")} has been scheduled.`,
      });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error Scheduling Case",
        description: "Failed to schedule surgical case. Please try again.",
        variant: "destructive",
      });
    },
  });

  const aiScheduleMutation = useMutation({
    mutationFn: async (caseId: string) => {
      const preferences = {
        prioritizeEarliest: form.getValues("prioritizeEarliest"),
        considerSurgeonPreferences: form.getValues("considerSurgeonPreferences"),
      };
      const response = await apiRequest("POST", `/api/surgical-cases/${caseId}/ai-schedule`, { preferences });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/operating-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/surgical-cases"] });
      toast({
        title: "AI Scheduling Complete",
        description: `Case optimally scheduled in ${data.room.name}. Confidence: ${(data.recommendation.confidence * 100).toFixed(0)}%`,
      });
    },
  });

  const onSubmit = async (data: ScheduleFormData) => {
    try {
      const createdCase = await createCaseMutation.mutateAsync(data);
      
      if (data.enableAIOptimization) {
        await aiScheduleMutation.mutateAsync(createdCase.id);
      }
    } catch (error) {
      console.error("Error scheduling case:", error);
    }
  };

  const handleAIScheduling = async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    const data = form.getValues();
    try {
      const createdCase = await createCaseMutation.mutateAsync(data);
      await aiScheduleMutation.mutateAsync(createdCase.id);
    } catch (error) {
      console.error("Error with AI scheduling:", error);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Schedule New Surgical Case</h1>
            <p className="text-gray-600 mt-2">Create and optimize surgical case scheduling with AI assistance</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Case Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Patient Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="patientId" data-testid="label-patient-id">Patient ID</Label>
                      <Input
                        id="patientId"
                        placeholder="Enter patient ID"
                        {...form.register("patientId")}
                        data-testid="input-patient-id"
                      />
                      {form.formState.errors.patientId && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.patientId.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="patientName" data-testid="label-patient-name">Patient Name</Label>
                      <Input
                        id="patientName"
                        placeholder="Enter patient name"
                        {...form.register("patientName")}
                        data-testid="input-patient-name"
                      />
                      {form.formState.errors.patientName && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.patientName.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="patientAge" data-testid="label-patient-age">Age</Label>
                      <Input
                        id="patientAge"
                        type="number"
                        placeholder="Age"
                        {...form.register("patientAge", { valueAsNumber: true })}
                        data-testid="input-patient-age"
                      />
                      {form.formState.errors.patientAge && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.patientAge.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="medicalRecordNumber" data-testid="label-mrn">Medical Record Number</Label>
                      <Input
                        id="medicalRecordNumber"
                        placeholder="MRN"
                        {...form.register("medicalRecordNumber")}
                        data-testid="input-mrn"
                      />
                      {form.formState.errors.medicalRecordNumber && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.medicalRecordNumber.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Surgical Details */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Surgical Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="procedureType" data-testid="label-procedure-type">Procedure Type</Label>
                      <Select onValueChange={(value) => form.setValue("procedureType", value as any)}>
                        <SelectTrigger data-testid="select-procedure-type">
                          <SelectValue placeholder="Select procedure type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cardiac">Cardiac Surgery</SelectItem>
                          <SelectItem value="neurosurgery">Neurosurgery</SelectItem>
                          <SelectItem value="orthopedic">Orthopedic Surgery</SelectItem>
                          <SelectItem value="general">General Surgery</SelectItem>
                          <SelectItem value="emergency">Emergency Surgery</SelectItem>
                          <SelectItem value="trauma">Trauma Surgery</SelectItem>
                          <SelectItem value="plastic">Plastic Surgery</SelectItem>
                          <SelectItem value="urology">Urology</SelectItem>
                          <SelectItem value="gynecology">Gynecology</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="urgency" data-testid="label-urgency">Urgency Level</Label>
                      <Select onValueChange={(value) => form.setValue("urgency", value as any)}>
                        <SelectTrigger data-testid="select-urgency">
                          <SelectValue placeholder="Select urgency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="critical">Critical - Emergency</SelectItem>
                          <SelectItem value="urgent">Urgent - Within 24h</SelectItem>
                          <SelectItem value="high">High - Within 48h</SelectItem>
                          <SelectItem value="normal">Normal - Scheduled</SelectItem>
                          <SelectItem value="low">Low - Elective</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="estimatedDuration" data-testid="label-duration">Estimated Duration (minutes)</Label>
                      <Input
                        id="estimatedDuration"
                        type="number"
                        placeholder="120"
                        {...form.register("estimatedDuration", { valueAsNumber: true })}
                        data-testid="input-duration"
                      />
                    </div>
                    <div>
                      <Label htmlFor="surgeonId" data-testid="label-surgeon">Assigned Surgeon</Label>
                      <Select onValueChange={(value) => form.setValue("surgeonId", value)}>
                        <SelectTrigger data-testid="select-surgeon">
                          <SelectValue placeholder="Select surgeon" />
                        </SelectTrigger>
                        <SelectContent>
                          {surgeons?.map((surgeon: any) => (
                            <SelectItem key={surgeon.id} value={surgeon.id}>
                              {surgeon.name} - {surgeon.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label htmlFor="procedureDescription" data-testid="label-procedure-description">Procedure Description (Optional)</Label>
                    <Input
                      id="procedureDescription"
                      placeholder="Detailed procedure description"
                      {...form.register("procedureDescription")}
                      data-testid="input-procedure-description"
                    />
                  </div>
                </div>

                {/* AI Scheduling Options */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Scheduling Options</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="enableAIOptimization"
                        checked={form.watch("enableAIOptimization")}
                        onCheckedChange={(checked) => form.setValue("enableAIOptimization", checked as boolean)}
                        data-testid="checkbox-ai-optimization"
                      />
                      <Label htmlFor="enableAIOptimization">Enable AI optimization for scheduling</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="prioritizeEarliest"
                        checked={form.watch("prioritizeEarliest")}
                        onCheckedChange={(checked) => form.setValue("prioritizeEarliest", checked as boolean)}
                        data-testid="checkbox-prioritize-earliest"
                      />
                      <Label htmlFor="prioritizeEarliest">Prioritize earliest available slot</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="considerSurgeonPreferences"
                        checked={form.watch("considerSurgeonPreferences")}
                        onCheckedChange={(checked) => form.setValue("considerSurgeonPreferences", checked as boolean)}
                        data-testid="checkbox-surgeon-preferences"
                      />
                      <Label htmlFor="considerSurgeonPreferences">Consider surgeon preferences</Label>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => form.reset()}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleAIScheduling}
                    disabled={createCaseMutation.isPending || aiScheduleMutation.isPending}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-ai-schedule"
                  >
                    <Bot className="mr-2 h-4 w-4" />
                    {aiScheduleMutation.isPending ? "AI Scheduling..." : "Run AI Scheduling"}
                  </Button>
                  <Button
                    type="submit"
                    disabled={createCaseMutation.isPending}
                    data-testid="button-schedule"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {createCaseMutation.isPending ? "Scheduling..." : "Schedule Case"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
