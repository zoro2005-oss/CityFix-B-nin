import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { LocationPickerMap } from "@/components/map/LocationPickerMap";
import {
  AlertTriangle,
  Camera,
  Crosshair,
  Loader2,
  MapPin,
  Mic,
  Navigation,
  PenLine,
  Send,
  StopCircle,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { BENIN_CITIES, CITIES_LIST } from "@/data/beninCities";
import { CATEGORY_LABELS, type ReportCategory } from "@/types/report";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

function FormSection({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="cf-card rounded-[24px] p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function ReportForm({ editReportId }: { editReportId?: string }) {
  const { user, token } = useCitizenAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ReportCategory | "">("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [descriptionMode, setDescriptionMode] = useState<"text" | "audio">("text");

  const [rejectionCount, setRejectionCount] = useState(0);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);

  const loadReportForEdit = useCallback(
    async (reportId: string) => {
      if (!token) return;

      try {
        setLoading(true);
        const response = await fetch(`${API_BASE}/reports/${reportId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          toast.error("Impossible de charger le signalement");
          navigate("/dashboard");
          return;
        }

        const report = await response.json();
        setTitle(report.title || "");
        setCategory(report.category || "");
        setCity(report.city || "");
        setNeighborhood(report.neighborhood || "");
        setLatitude(report.latitude ? Number(report.latitude) : null);
        setLongitude(report.longitude ? Number(report.longitude) : null);
        setDescription(report.description || "");
        setRejectionCount(report.rejection_count || 0);
        setRejectionReason(report.rejection_reason || null);

        if (report.image_url) {
          const fullUrl = `${API_BASE}/${report.image_url.replace(/^\//, "")}`;
          setExistingImageUrl(fullUrl);
          setImagePreview(fullUrl);
        }

        toast.info("Mode édition : signalement pré-rempli");
      } catch (error) {
        console.error("Erreur chargement:", error);
        toast.error("Erreur de connexion");
      } finally {
        setLoading(false);
      }
    },
    [navigate, token],
  );

  useEffect(() => {
    if (editReportId && token) {
      setIsEditMode(true);
      void loadReportForEdit(editReportId);
    }
  }, [editReportId, token, loadReportForEdit]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-[24px] border border-border/60 bg-card/70 p-8 text-center shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm text-muted-foreground">
          Vous devez être connecté pour signaler un problème.
        </p>
        <Button className="mt-6 gap-2 rounded-full" onClick={() => navigate("/connexion")}>
          Se connecter
        </Button>
      </div>
    );
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Fichier trop lourd ! La taille maximale est de 5MB");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("La géolocalisation n'est pas supportée par votre navigateur");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        toast.success("Position GPS obtenue");
      },
      () => toast.error("Impossible d'obtenir votre position"),
    );
  };

  const handleCityChange = (selectedCity: string) => {
    setCity(selectedCity);
    setNeighborhood("");

    const cityData = BENIN_CITIES[selectedCity];
    if (cityData) {
      setLatitude(cityData.lat);
      setLongitude(cityData.lng);
      toast.info(`${selectedCity} sélectionné`);
    }
  };

  const handleNeighborhoodChange = (selectedNeighborhood: string) => {
    setNeighborhood(selectedNeighborhood);

    const cityData = BENIN_CITIES[city];
    if (cityData?.neighborhoods) {
      setLatitude(cityData.lat);
      setLongitude(cityData.lng);
      toast.success(`Quartier ${selectedNeighborhood} sélectionné`);
    }
  };

  const handleMapLocationSelect = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    toast.success("Position mise à jour sur la carte");
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      toast.info("Enregistrement en cours");
    } catch (error) {
      toast.error("Impossible d'accéder au microphone");
      console.error(error);
    }
  };

  const stopRecording = () => {
    if (!mediaRecorder || !isRecording) return;

    mediaRecorder.stop();
    setIsRecording(false);

    setTimeout(() => {
      if (audioBlob && audioBlob.size > 5 * 1024 * 1024) {
        toast.error("Audio trop lourd ! La taille maximale est de 5MB");
        setAudioBlob(null);
        setAudioUrl(null);
      }
    }, 100);
    toast.success("Enregistrement terminé");
  };

  const deleteAudio = () => {
    setAudioBlob(null);
    setAudioUrl(null);
  };

  const handleEditSubmit = async (authToken: string) => {
    if (!editReportId) return;

    if (imageFile || audioBlob) {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category as string);
      formData.append("city", city);
      formData.append("address", neighborhood || "Non spécifié");
      formData.append("latitude", (latitude ?? 6.3703).toString());
      formData.append("longitude", (longitude ?? 2.3912).toString());
      formData.append("website", website);

      if (imageFile) formData.append("image_url", imageFile);
      if (audioBlob) formData.append("audio_url", audioBlob, "recording.webm");

      const response = await fetch(`${API_BASE}/reports/${editReportId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erreur serveur (${response.status}): ${text.substring(0, 200)}`);
      }
    } else {
      const response = await fetch(`${API_BASE}/reports/${editReportId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title,
          description,
          category: category as string,
          city,
          address: neighborhood || "Non spécifié",
          latitude: latitude ?? 6.3703,
          longitude: longitude ?? 2.3912,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erreur serveur (${response.status}): ${text.substring(0, 200)}`);
      }
    }

    toast.success("Signalement modifié avec succès", {
      description: "Votre signalement a été renvoyé pour validation.",
    });
    navigate(`/mes-signalements/${editReportId}`);
  };

  const handleCreateSubmit = async (authToken: string) => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category as string);
    formData.append("city", city);
    formData.append("address", neighborhood || "Non spécifié");
    formData.append("latitude", (latitude ?? 6.3703).toString());
    formData.append("longitude", (longitude ?? 2.3912).toString());
    formData.append("website", website);

    if (imageFile) formData.append("image_url", imageFile);
    if (audioBlob) formData.append("audio_url", audioBlob, "recording.webm");

    const response = await fetch(`${API_BASE}/reports`, {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
      body: formData,
    });

    const responseText = await response.text();
    if (!response.ok) {
      throw new Error(`Erreur serveur (${response.status}): ${responseText.substring(0, 200)}`);
    }

    toast.success("Signalement envoyé avec succès", {
      description: "Les autorités seront notifiées.",
    });
    navigate("/mes-signalements");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!category || !city) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }
    if (descriptionMode === "text" && !description.trim()) {
      toast.error("Veuillez entrer une description textuelle");
      return;
    }
    if (descriptionMode === "audio" && !audioBlob) {
      toast.error("Veuillez enregistrer une description audio");
      return;
    }

    setLoading(true);
    try {
      if (!token) {
        toast.error("Vous devez être connecté pour signaler");
        navigate("/connexion");
        return;
      }

      if (isEditMode && editReportId) {
        await handleEditSubmit(token);
      } else {
        await handleCreateSubmit(token);
      }
    } catch (error) {
      console.error("Erreur:", error);
      const message = error instanceof Error ? error.message : "Erreur lors de l'envoi";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const categories = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
      <div className="pointer-events-none absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="report-website">Ne pas remplir ce champ</label>
        <input
          id="report-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      {isEditMode && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-[22px] border border-amber-200 bg-amber-50/80 p-5 dark:border-amber-500/20 dark:bg-amber-500/10">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-100">
                Ce signalement a été rejeté{rejectionCount > 0 ? ` (${rejectionCount} fois)` : ""}
              </p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
                Corrigez les informations demandées puis cliquez sur « Mettre à jour et renvoyer ».
              </p>
            </div>
          </div>

          {rejectionReason && (
            <div className="flex items-start gap-3 rounded-[22px] border border-red-200 bg-red-50/80 p-5 dark:border-red-500/20 dark:bg-red-500/10">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-300" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-red-900 dark:text-red-100">Motif du rejet</p>
                <p className="mt-1 text-sm leading-relaxed text-red-800 dark:text-red-200">{rejectionReason}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="space-y-6">
          <FormSection icon={PenLine} title="Informations" subtitle="Décrivez précisément le problème rencontré">
            <div className="space-y-2">
              <Label htmlFor="title">Titre du problème *</Label>
              <Input
                id="title"
                placeholder="Ex : Nid-de-poule sur la route principale"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                className="rounded-xl"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Catégorie *</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as ReportCategory)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Choisir une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        <span className="flex items-center gap-2">
                          <CategoryIcon category={key} className="h-4 w-4" />
                          {label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Ville *</Label>
                <Select value={city} onValueChange={handleCityChange}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Choisir une ville" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES_LIST.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Description *</Label>
              <div className="flex gap-2 rounded-full border border-border/70 bg-muted/30 p-1">
                <Button
                  type="button"
                  variant={descriptionMode === "text" ? "default" : "ghost"}
                  className="flex-1 gap-2 rounded-full"
                  onClick={() => setDescriptionMode("text")}
                >
                  <PenLine className="h-4 w-4" />
                  Texte
                </Button>
                <Button
                  type="button"
                  variant={descriptionMode === "audio" ? "default" : "ghost"}
                  className="flex-1 gap-2 rounded-full"
                  onClick={() => setDescriptionMode("audio")}
                >
                  <Mic className="h-4 w-4" />
                  Audio
                </Button>
              </div>

              {descriptionMode === "text" ? (
                <Textarea
                  id="description"
                  placeholder="Décrivez le problème en détail..."
                  rows={5}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={3000}
                  className="rounded-2xl"
                  required
                />
              ) : (
                <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
                  {!audioUrl ? (
                    <Button
                      type="button"
                      variant={isRecording ? "destructive" : "outline"}
                      className="w-full gap-2 rounded-full"
                      onClick={isRecording ? stopRecording : startRecording}
                    >
                      {isRecording ? <StopCircle className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      {isRecording ? "Arrêter l'enregistrement" : "Démarrer l'enregistrement audio"}
                    </Button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <audio controls src={audioUrl} className="h-10 flex-1" />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={deleteAudio}
                        className="rounded-full text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  {isRecording && (
                    <p className="mt-3 flex items-center gap-2 text-sm font-medium text-destructive">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
                      Enregistrement en cours...
                    </p>
                  )}
                  {audioUrl && <p className="mt-3 text-xs font-medium text-success">Note audio enregistrée</p>}
                </div>
              )}
            </div>
          </FormSection>

          <FormSection icon={Camera} title="Photo" subtitle="Ajoutez une image pour illustrer le problème">
            <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary/25 bg-muted/30 px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-primary/5">
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              {imagePreview ? (
                <img src={imagePreview} alt="Aperçu du signalement" className="h-44 w-full rounded-xl object-cover" />
              ) : (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Camera className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="text-sm text-muted-foreground">Cliquez pour ajouter une photo</span>
                  <span className="text-xs text-muted-foreground">JPG ou PNG, 5MB maximum</span>
                </>
              )}
            </label>
            {existingImageUrl && (
              <p className="text-xs text-muted-foreground">Une photo existante sera conservée si vous n'en ajoutez pas une nouvelle.</p>
            )}
          </FormSection>
        </div>

        <div className="space-y-6">
          <FormSection icon={MapPin} title="Localisation" subtitle="Situez précisément le signalement sur la carte">
            {BENIN_CITIES[city]?.neighborhoods && (
              <div className="space-y-2">
                <Label htmlFor="neighborhood">Quartier</Label>
                <Select value={neighborhood} onValueChange={handleNeighborhoodChange}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Choisir un quartier" />
                  </SelectTrigger>
                  <SelectContent>
                    {BENIN_CITIES[city].neighborhoods.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {BENIN_CITIES[city]?.neighborhoods
                  ? "Sélectionnez un quartier ou cliquez directement sur la carte."
                  : "Cliquez sur la carte pour choisir la position exacte."}
              </p>
              <Button
                type="button"
                variant="outline"
                className="shrink-0 gap-2 rounded-full"
                onClick={handleGetLocation}
              >
                <Navigation className="h-4 w-4" />
                Ma position
              </Button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/70">
              <LocationPickerMap
                latitude={latitude}
                longitude={longitude}
                city={city}
                neighborhood={neighborhood}
                onLocationSelect={handleMapLocationSelect}
                height="320px"
                showCityMarkers
              />
            </div>

            {latitude && longitude && (
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Crosshair className="h-4 w-4 text-primary" aria-hidden="true" />
                  Position actuelle
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Latitude {Number(latitude).toFixed(6)} · Longitude {Number(longitude).toFixed(6)}
                </p>
                {city && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {city}{neighborhood ? ` · ${neighborhood}` : ""}
                  </p>
                )}
              </div>
            )}
          </FormSection>

          <section className="cf-card rounded-[24px] p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Envoi</p>
            <h2 className="mt-2 font-display text-xl font-bold">
              {isEditMode ? "Renvoyer le signalement" : "Prêt à envoyer ?"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isEditMode
                ? "Votre signalement corrigé sera soumis à une nouvelle validation."
                : "Votre signalement sera transmis à l'administration municipale."}
            </p>
            <Button type="submit" size="lg" className="mt-5 w-full gap-2 rounded-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {isEditMode ? "Mettre à jour et renvoyer" : "Envoyer le signalement"}
            </Button>
          </section>
        </div>
      </div>
    </form>
  );
}
