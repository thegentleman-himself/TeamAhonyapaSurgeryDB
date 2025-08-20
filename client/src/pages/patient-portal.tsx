import { useAuth, useLogout } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, User, LogOut, Heart, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PatientPortal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast({
        title: "Success",
        description: "You have been logged out successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      });
    }
  };

  // Mock patient data - in real app, this would come from API
  const upcomingAppointments = [
    {
      id: "1",
      date: "2025-01-25",
      time: "10:00 AM",
      type: "Pre-operative Consultation",
      surgeon: "Dr. Sarah Chen",
      status: "confirmed"
    }
  ];

  const medicalHistory = [
    {
      id: "1",
      condition: "Herniated Disc L4-L5",
      diagnosedDate: "2024-12-15",
      status: "active"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Patient Portal
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Welcome, {user?.name}
              </p>
            </div>
          </div>
          <Button onClick={handleLogout} variant="outline" data-testid="button-logout">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Patient Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Personal Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Full Name
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user?.name}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Email
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user?.email || "Not provided"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Phone
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user?.phoneNumber || "Not provided"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Date of Birth
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user?.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : "Not provided"}
                </p>
              </div>
            </div>
            {user?.emergencyContact && (
              <div>
                <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Emergency Contact
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user.emergencyContact}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Upcoming Appointments</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="p-4 border rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {appointment.type}
                      </h4>
                      <Badge variant={appointment.status === 'confirmed' ? 'default' : 'secondary'}>
                        {appointment.status}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(appointment.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{appointment.time}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      with {appointment.surgeon}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Medical History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Medical History</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {medicalHistory.map((condition) => (
                  <div
                    key={condition.id}
                    className="p-4 border rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {condition.condition}
                      </h4>
                      <Badge variant={condition.status === 'active' ? 'destructive' : 'secondary'}>
                        {condition.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Diagnosed: {new Date(condition.diagnosedDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2">
                <Calendar className="h-6 w-6" />
                <span className="font-semibold">Schedule Appointment</span>
                <span className="text-sm text-gray-500">Book a new appointment</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2">
                <Activity className="h-6 w-6" />
                <span className="font-semibold">View Test Results</span>
                <span className="text-sm text-gray-500">Check your latest results</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col space-y-2">
                <User className="h-6 w-6" />
                <span className="font-semibold">Update Profile</span>
                <span className="text-sm text-gray-500">Modify your information</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 space-y-1">
          <p>🔒 Secure patient portal • HIPAA-compliant</p>
          <p>Your medical information is protected and confidential</p>
        </div>
      </div>
    </div>
  );
}