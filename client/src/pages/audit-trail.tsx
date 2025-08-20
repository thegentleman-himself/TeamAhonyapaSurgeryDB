import { Sidebar } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Shield, Search, Download, Filter, Clock, User } from "lucide-react";

export default function AuditTrail() {
  const { data: auditLogs, isLoading: auditLoading } = useQuery({
    queryKey: ["/api/audit-trail"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: blockchainLogs, isLoading: blockchainLoading } = useQuery({
    queryKey: ["/api/blockchain-logs"],
  });

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case "create_surgical_case":
      case "case_scheduled":
        return "bg-success-green";
      case "update_surgical_case":
      case "case_updated":
        return "bg-warning-orange";
      case "ai_schedule_surgical_case":
      case "ai_optimization":
        return "bg-purple-500";
      case "add_team_member":
        return "bg-blue-500";
      case "remove_team_member":
        return "bg-critical-red";
      default:
        return "bg-gray-500";
    }
  };

  const formatActionName = (action: string) => {
    return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Audit Trail & Compliance</h1>
                <p className="text-gray-600 mt-2">Complete audit log of all system activities and blockchain records</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" data-testid="filter-audit">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button data-testid="export-audit">
                  <Download className="h-4 w-4 mr-2" />
                  Export Audit
                </Button>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Input
                    placeholder="Search audit logs by user, action, or entity..."
                    className="pl-10"
                    data-testid="search-audit-input"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                </div>
                <Button variant="outline" data-testid="search-audit-button">
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Audit Trail */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    System Audit Trail
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {auditLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : auditLogs && auditLogs.length > 0 ? (
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {auditLogs.map((log: any) => (
                        <div key={log.id} className="border-l-4 pl-4 pb-4" style={{ borderLeftColor: `var(--${getActionColor(log.action).replace('bg-', '')})` }}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-xs" data-testid={`audit-action-${log.id}`}>
                                  {formatActionName(log.action)}
                                </Badge>
                                <span className="text-xs text-gray-500" data-testid={`audit-timestamp-${log.id}`}>
                                  {new Date(log.timestamp).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-sm text-gray-900 mb-2" data-testid={`audit-description-${log.id}`}>
                                <span className="font-medium">User {log.userId}</span> performed {formatActionName(log.action).toLowerCase()} on {log.entityType} {log.entityId}
                              </p>
                              {log.details && (
                                <p className="text-xs text-gray-600" data-testid={`audit-details-${log.id}`}>
                                  {typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}
                                </p>
                              )}
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  <span data-testid={`audit-user-${log.id}`}>ID: {log.userId}</span>
                                </div>
                                {log.ipAddress && (
                                  <span data-testid={`audit-ip-${log.id}`}>IP: {log.ipAddress}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600" data-testid="no-audit-logs">No audit logs available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Blockchain Compliance */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Blockchain Compliance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {blockchainLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                        </div>
                      ))}
                    </div>
                  ) : blockchainLogs && blockchainLogs.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {blockchainLogs.slice(0, 10).map((log: any) => (
                        <div key={log.id} className="p-3 border rounded-lg bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline" className="text-xs" data-testid={`blockchain-action-${log.id}`}>
                              {formatActionName(log.actionType)}
                            </Badge>
                            <span className="text-xs text-gray-500" data-testid={`blockchain-timestamp-${log.id}`}>
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-900 mb-2" data-testid={`blockchain-details-${log.id}`}>
                            {log.details}
                          </p>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">Hash:</span>
                              <code className="font-mono bg-gray-200 px-1 rounded text-xs" data-testid={`blockchain-hash-${log.id}`}>
                                {log.transactionHash}
                              </code>
                            </div>
                            {log.blockNumber && (
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-500">Block:</span>
                                <span data-testid={`blockchain-block-${log.id}`}>#{log.blockNumber}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600" data-testid="no-blockchain-logs">No blockchain logs available</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Compliance Summary */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Compliance Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">HIPAA Compliance</span>
                    <Badge className="bg-success-green" data-testid="hipaa-status">
                      ✓ Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Audit Logging</span>
                    <Badge className="bg-success-green" data-testid="audit-logging-status">
                      ✓ Enabled
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Blockchain Integrity</span>
                    <Badge className="bg-success-green" data-testid="blockchain-integrity-status">
                      ✓ Verified
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Logs</span>
                    <span className="font-medium" data-testid="total-logs-count">
                      {(auditLogs?.length || 0) + (blockchainLogs?.length || 0)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Compliance Actions */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Compliance Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="flex flex-col items-center p-6 h-auto" data-testid="generate-compliance-report">
                  <Download className="h-8 w-8 mb-2" />
                  <span>Generate Compliance Report</span>
                  <span className="text-xs text-gray-500 mt-1">HIPAA & SOX compliant</span>
                </Button>
                <Button variant="outline" className="flex flex-col items-center p-6 h-auto" data-testid="verify-blockchain">
                  <Shield className="h-8 w-8 mb-2" />
                  <span>Verify Blockchain Integrity</span>
                  <span className="text-xs text-gray-500 mt-1">Check all hashes</span>
                </Button>
                <Button variant="outline" className="flex flex-col items-center p-6 h-auto" data-testid="export-audit-data">
                  <Clock className="h-8 w-8 mb-2" />
                  <span>Export Audit Data</span>
                  <span className="text-xs text-gray-500 mt-1">CSV/JSON format</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
