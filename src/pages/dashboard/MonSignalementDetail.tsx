import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  MapPin,
  Clock,
  ThumbsUp,
  MessageCircle,
  User,
  Mic,
  Edit2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function MonSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { reports, loading } = useReportsBackend();
  const [feedbackEnvoye, setFeedbackEnvoye] = useState(false);
  const [showMotifForm, setShowMotifForm] = useState(false);
  const [motif, setMotif] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statutLocal, setStatutLocal] = useState<string | null>(null);

  const report = reports?.find((r: any) => r.id === id);
  const statutEffectif = statutLocal ?? report?.status;

  const handleEditClick = () => {
    navigate(`/signaler?edit=${id}`);
  };

  // Citoyen confirme OUI → signalement reste résolu
  const handleOui = async () => {
    if (!id) return;
    setSubmitting(true);
    try {
      // On récupère le feedbackToken depuis l'URL si présent, sinon on envoie sans token
      // (le dashboard n'a pas de token, on utilise l'auth JWT à la place)
      const res = await fetch(`${API_URL}/dashboard/reports/${id}/citizen-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reponse: 'oui', token: 'dashboard' }),
      });
      if (res.ok) {
        setFeedbackEnvoye(true);
        setStatutLocal('resolved');
        toast.success('✅ Merci ! Votre confirmation a été enregistrée.');
      } else {
        toast.error('Erreur lors de l\'envoi');
      }
    } catch {
      toast.error('Erreur réseau');
    } finally {
      setSubmitting(false);
    }
  };

  // Citoyen clique NON → affiche le formulaire de motif
  const handleNonSubmit = async () => {
    if (!motif.trim()) {
      toast.error('Veuillez expliquer pourquoi le problème n\'est pas résolu');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/dashboard/reports/${id}/citizen-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reponse: 'non', motif: motif.trim(), token: 'dashboard' }),
      });
      if (res.ok) {
        setFeedbackEnvoye(true);
        setStatutLocal('rejected');
        setShowMotifForm(false);
        toast.success('Votre retour a été transmis à l\'administrateur municipal.');
      } else {
        toast.error('Erreur lors de l\'envoi');
      }
    } catch {
      toast.error('Erreur réseau');
    } finally {
      setSubmitting(false);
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
                    <StatusBadge status={statutEffectif ?? report.status} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                      {CATEGORY_ICONS[report.category]} {CATEGORY_LABELS[report.category]}
                    </span>
                  </div>
                  
                  {/* Bouton Modifier */}
                  {(report.status === 'pending' || report.status === 'rejected') && (
                    <Button className="gap-2" onClick={handleEditClick}>
                      <Edit2 className="h-4 w-4" />
                      Modifier
                    </Button>
                  )}
                </div>

                <h1 className="mb-3 font-display text-3xl font-bold">{report.title}</h1>

                <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {report.address}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {(() => {
                      try {
                        const date = new Date(report.createdAt);
                        if (isNaN(date.getTime())) return 'Date invalide';
                        return formatDistanceToNow(date, { addSuffix: true, locale: fr });
                      } catch { return 'Date invalide'; }
                    })()}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {report.authorName}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-base leading-relaxed">{report.description}</p>

                {report.audioUrl && (
                  <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Mic className="h-5 w-5 text-primary" />
                      <span className="font-medium">Note audio du signalement</span>
                    </div>
                    <audio controls src={report.audioUrl} className="w-full" />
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
                <p className="text-muted-foreground">Les commentaires seront ajoutés prochainement...</p>
              </div>
            </ScrollReveal>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <ScrollReveal delay={0.25} direction="left">
              <div className="sticky top-6 space-y-4 rounded-lg border bg-card p-6">
                <h3 className="font-display text-lg font-semibold">Interactions</h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <ThumbsUp className="h-4 w-4" />
                      <span>Votes / J'aime</span>
                    </div>
                    <span className="font-semibold">{report.votesCount ?? report.votes ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <MessageCircle className="h-4 w-4" />
                      <span>Commentaires</span>
                    </div>
                    <span className="font-semibold">{report.commentsCount}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-2 border-t">
                  <h4 className="text-sm font-semibold">Localisation</h4>
                  <p className="text-sm text-muted-foreground">{report.city}</p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="text-sm font-semibold mb-2">Statut</h4>
                  <div className="mt-2">
                    <StatusBadge status={statutEffectif ?? report.status} />
                  </div>
                </div>

                {/* ✅ SECTION FEEDBACK CITOYEN — visible si statut resolved */}
                {statutEffectif === 'resolved' && !feedbackEnvoye && (
                  <div className="pt-4 border-t">
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <h4 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                        🔍 Vérification terrain
                      </h4>
                      <p className="text-sm text-emerald-800 mb-4">
                        Ce signalement a été marqué comme résolu. Avez-vous vérifié sur le terrain ?
                      </p>

                      {!showMotifForm ? (
                        <div className="flex gap-2">
                          <Button
                            onClick={handleOui}
                            disabled={submitting}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                            size="sm"
                          >
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                            OUI ✅
                          </Button>
                          <Button
                            onClick={() => setShowMotifForm(true)}
                            disabled={submitting}
                            variant="outline"
                            className="flex-1 border-red-300 text-red-600 hover:bg-red-50 gap-1"
                            size="sm"
                          >
                            <XCircle className="h-4 w-4" />
                            NON ❌
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm text-red-700 font-medium">
                            Expliquez pourquoi le problème n'est pas résolu :
                          </p>
                          <Textarea
                            value={motif}
                            onChange={(e) => setMotif(e.target.value)}
                            placeholder="Ex: Le lampadaire est toujours cassé, la route n'a pas été réparée..."
                            className="min-h-[100px] text-sm"
                          />
                          <div className="flex gap-2">
                            <Button
                              onClick={handleNonSubmit}
                              disabled={submitting || !motif.trim()}
                              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                              size="sm"
                            >
                              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                              Envoyer
                            </Button>
                            <Button
                              onClick={() => { setShowMotifForm(false); setMotif(''); }}
                              variant="outline"
                              size="sm"
                              disabled={submitting}
                            >
                              Annuler
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Confirmation envoyée */}
                {feedbackEnvoye && statutEffectif === 'resolved' && (
                  <div className="pt-4 border-t">
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                      <p className="text-sm text-emerald-800 font-medium">Merci pour votre confirmation !</p>
                    </div>
                  </div>
                )}

                {feedbackEnvoye && statutEffectif === 'rejected' && (
                  <div className="pt-4 border-t">
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg text-center">
                      <p className="text-sm text-orange-800 font-medium">
                        Votre retour a été transmis à l'administrateur municipal. Il va reprendre le traitement.
                      </p>
                    </div>
                  </div>
                )}

                {/* Motif du rejet */}
                {String(statutEffectif ?? report.status).toLowerCase().includes('reject') && !feedbackEnvoye && (
                  <div className="pt-4 border-t">
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-red-900 mb-1">⚠️ Motif du rejet</h4>
                          <p className="text-red-800 text-sm leading-relaxed">
                            {report.rejectionReason || "Aucun motif fourni par l'administration"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </Layout>
  );
}
