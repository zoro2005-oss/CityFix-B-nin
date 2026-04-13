import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import {
  ArrowLeft,
  MapPin,
  Clock,
  ThumbsUp,
  MessageCircle,
  User,
  Mic,
  Edit2,
  Save,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function MonSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { reports, loading } = useReportsBackend();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedAddress, setEditedAddress] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const report = reports?.find((r: any) => r.id === id);

  // Initialiser les champs d'édition
  useState(() => {
    if (report) {
      setEditedTitle(report.title);
      setEditedDescription(report.description);
      setEditedAddress(report.address);
    }
  });

  const handleEdit = () => {
    if (report) {
      setEditedTitle(report.title);
      setEditedDescription(report.description);
      setEditedAddress(report.address);
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!report || !user) return;

    setIsSaving(true);
    try {
      const authToken = localStorage.getItem('authToken');
      
      const response = await fetch(`http://localhost:3001/reports/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authToken ? `Bearer ${authToken}` : '',
        },
        body: JSON.stringify({
          title: editedTitle,
          description: editedDescription,
          address: editedAddress,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour');
      }

      toast.success("Signalement mis à jour avec succès !");
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'enregistrement");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="container py-12 text-center">
          <h1 className="mb-4 font-display text-2xl font-bold">
            Signalement introuvable
          </h1>
          <Button onClick={() => navigate("/mes-signalements")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à mes signalements
          </Button>
        </div>
      </Layout>
    );
  }

  // Vérifier que c'est bien l'auteur
  // TODO: Ajouter userId à l'interface Report si nécessaire
  // if (report.user_id !== user?.id) {
  //   return (
  //     <Layout>
  //       <div className="container py-12 text-center">
  //         <h1 className="mb-4 font-display text-2xl font-bold">
  //           Accès non autorisé
  //         </h1>
  //         <p className="text-muted-foreground mb-4">
  //           Ce signalement ne vous appartient pas.
  //         </p>
  //         <Button onClick={() => navigate("/mes-signalements")}>
  //           <ArrowLeft className="mr-2 h-4 w-4" />
  //           Retour
  //         </Button>
  //       </div>
  //     </Layout>
  //   );
  // }

  return (
    <Layout>
      <div className="container py-6">
        <ScrollReveal>
          <Button
            variant="ghost"
            onClick={() => navigate("/mes-signalements")}
            className="mb-6 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </ScrollReveal>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            {report.imageUrl && (
              <ScrollReveal delay={0.1}>
                <div className="overflow-hidden rounded-lg">
                  <img
                    src={report.imageUrl}
                    alt={report.title}
                    className="h-[400px] w-full object-cover"
                  />
                </div>
              </ScrollReveal>
            )}

            {/* Contenu principal */}
            <ScrollReveal delay={0.15}>
              <div>
                <div className="mb-3 flex items-center gap-3 flex-wrap justify-between">
                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={report.status} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                      {CATEGORY_ICONS[report.category]} {CATEGORY_LABELS[report.category]}
                    </span>
                  </div>
                  
                  {/* Bouton Modifier */}
                  {!isEditing && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleEdit}
                      className="gap-2"
                    >
                      <Edit2 className="h-4 w-4" />
                      Modifier
                    </Button>
                  )}
                </div>

                {/* Titre - Mode édition ou lecture */}
                {isEditing ? (
                  <Input
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    className="mb-3 text-3xl font-bold"
                  />
                ) : (
                  <h1 className="mb-3 font-display text-3xl font-bold">
                    {report.title}
                  </h1>
                )}

                {/* Métadonnées */}
                <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {isEditing ? (
                      <Input
                        value={editedAddress}
                        onChange={(e) => setEditedAddress(e.target.value)}
                        className="w-auto inline-block"
                      />
                    ) : (
                      report.address
                    )}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {(() => {
                      try {
                        const date = new Date(report.createdAt);
                        if (isNaN(date.getTime())) {
                          return 'Date invalide';
                        }
                        return formatDistanceToNow(date, {
                          addSuffix: true,
                          locale: fr,
                        });
                      } catch (error) {
                        return 'Date invalide';
                      }
                    })()}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {report.authorName}
                  </span>
                </div>

                {/* Description - Mode édition ou lecture */}
                {isEditing ? (
                  <Textarea
                    value={editedDescription}
                    onChange={(e) => setEditedDescription(e.target.value)}
                    className="whitespace-pre-wrap text-base leading-relaxed min-h-[150px]"
                  />
                ) : (
                  <p className="whitespace-pre-wrap text-base leading-relaxed">
                    {report.description}
                  </p>
                )}

                {/* Lecteur audio si présent */}
                {report.audioUrl && (
                  <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Mic className="h-5 w-5 text-primary" />
                      <span className="font-medium">Note audio du signalement</span>
                    </div>
                    <audio
                      controls
                      src={report.audioUrl}
                      className="w-full"
                    />
                  </div>
                )}

                {/* Boutons d'action en mode édition */}
                {isEditing && (
                  <div className="mt-6 flex gap-3">
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Enregistrer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Annuler
                    </Button>
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* Commentaires */}
            <ScrollReveal delay={0.2}>
              <div className="border-t pt-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Commentaires
                </h2>
                {/* Tu peux ajouter le composant CommentsList ici si besoin */}
                <p className="text-muted-foreground">
                  Les commentaires seront ajoutés prochainement...
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Sidebar - Statistiques */}
          <div className="lg:col-span-1">
            <ScrollReveal delay={0.25} direction="left">
              <div className="sticky top-6 space-y-4 rounded-lg border bg-card p-6">
                <h3 className="font-display text-lg font-semibold">
                  Interactions
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <ThumbsUp className="h-4 w-4" />
                      <span>Votes / J'aime</span>
                    </div>
                    <span className="font-semibold">{(report as any).votes_count || report.votes}</span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <MessageCircle className="h-4 w-4" />
                      <span>Commentaires</span>
                    </div>
                    <span className="font-semibold">{(report as any).comments_count || report.commentsCount}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-2 border-t">
                  <h4 className="text-sm font-semibold">Localisation</h4>
                  <p className="text-sm text-muted-foreground">
                    {report.city}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(() => {
                      try {
                        const lat = typeof report.latitude === 'string' ? parseFloat(report.latitude) : report.latitude;
                        const lng = typeof report.longitude === 'string' ? parseFloat(report.longitude) : report.longitude;
                        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                      } catch (error) {
                        return 'Coordonnées non disponibles';
                      }
                    })()}
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="text-sm font-semibold mb-2">Statut</h4>
                  <p className="text-xs text-muted-foreground">
                    Votre signalement est actuellement :
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={report.status} />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </Layout>
  );
}
