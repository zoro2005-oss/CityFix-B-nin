import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, CheckCircle, Clock, XCircle, TrendingUp } from "lucide-react";

interface DirectorRequest {
  id: string;
  full_name: string;
  email: string;
  category: string;
  department: string;
  commune: string;
  status: string;
  created_at: string;
}

interface DashboardSuperAdminProps {
  directorRequests: DirectorRequest[];
  loadingRequests: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function GestionDemandes({ directorRequests, loadingRequests, onApprove, onReject }: DashboardSuperAdminProps) {
  const pendingRequests = directorRequests.filter(r => r.status === 'pending');

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Gestion des Demandes</h2>
          <p className="text-muted-foreground mt-1">
            Approuvez ou rejetez les demandes de comptes dirigeants
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Demandes en attente ({pendingRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingRequests ? (
              <div className="flex items-center justify-center py-8">
                <Clock className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : pendingRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <CheckCircle className="h-16 w-16 text-green-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Aucune demande en attente</h3>
                <p className="text-muted-foreground">Toutes les demandes ont été traitées</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="p-4 rounded-lg border bg-card space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{request.full_name}</h4>
                        <p className="text-sm text-muted-foreground">{request.email}</p>
                      </div>
                      <Badge variant="secondary">En attente</Badge>
                    </div>
                    
                    <div className="grid gap-2 md:grid-cols-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Catégorie :</span>
                        <span className="ml-2 font-medium">{request.category}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Département :</span>
                        <span className="ml-2 font-medium">{request.department}</span>
                      </div>
                      <div className="md:col-span-2">
                        <span className="text-muted-foreground">Commune :</span>
                        <span className="ml-2 font-medium">{request.commune}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => onApprove(request.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approuver
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => onReject(request.id)}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Rejeter
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
