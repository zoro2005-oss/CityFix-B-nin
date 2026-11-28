import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory } from "@/types/report";
import { BENIN_CITIES, CITIES_LIST } from "@/data/beninCities";
import { LocationPickerMap } from "@/components/map/LocationPickerMap";
import { Camera, MapPin, Send, Loader2, Mic, StopCircle, Play, Trash2, Crosshair, Navigation, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";

export function ReportForm({ editReportId }: { editReportId?: string }) {
  const { user, token } = useCitizenAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // États du formulaire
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
  
  // États pour l'audio
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  
  // Mode de saisie de la description
  const [descriptionMode, setDescriptionMode] = useState<"text" | "audio">("text");

  // Charger les données du signalement si mode édition
  const [rejectionCount, setRejectionCount] = useState(0);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  
  useEffect(() => {
    if (editReportId && token) {
      setIsEditMode(true);
      loadReportForEdit(editReportId);
    }
  }, [editReportId, token]);

  const loadReportForEdit = async (reportId: string) => {
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/reports/${reportId}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const report = await response.json();
        
        // Pré-remplir le formulaire
        setTitle(report.title || "");
        setCategory(report.category || "");
        setCity(report.city || "");
        setNeighborhood(report.neighborhood || "");
        setLatitude(report.latitude ? Number(report.latitude) : null);
        setLongitude(report.longitude ? Number(report.longitude) : null);
        setDescription(report.description || "");
        setRejectionCount(report.rejection_count || 0);
        setRejectionReason(report.rejection_reason || null);
        
        // Image existante
        if (report.image_url) {
          const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
          const fullUrl = `${BASE_URL}/${report.image_url.replace(/^\//, '')}`;
          setExistingImageUrl(fullUrl);
          setImagePreview(fullUrl);
        }
        
        toast.info("📝 Mode édition - Signalement pré-rempli");
      } else {
        toast.error("Impossible de charger le signalement");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="flex flex-col items-center gap-4 py-12">
          <p className="text-muted-foreground">Vous devez être connecté pour signaler un problème.</p>
          <Button onClick={() => navigate("/connexion")}>Se connecter</Button>
        </CardContent>
      </Card>
    );
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier la taille du fichier (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Fichier trop lourd ! La taille maximale est de 5MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("La géolocalisation n'est pas supportée par votre navigateur");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        toast.success("Position GPS obtenue ! 📍");
      },
      () => toast.error("Impossible d'obtenir votre position")
    );
  };

  // Gérer le changement de ville
  const handleCityChange = (selectedCity: string) => {
    setCity(selectedCity);
    setNeighborhood(""); // Réinitialiser le quartier
    
    // Si la ville a des coordonnées, centrer la carte automatiquement
    const cityData = BENIN_CITIES[selectedCity];
    if (cityData) {
      setLatitude(cityData.lat);
      setLongitude(cityData.lng);
      toast.info(`📍 ${selectedCity} sélectionné`);
    }
  };

  // Gérer le changement de quartier
  const handleNeighborhoodChange = (selectedNeighborhood: string) => {
    setNeighborhood(selectedNeighborhood);
    
    // Si la ville et le quartier ont des coordonnées, les utiliser
    const cityData = BENIN_CITIES[city];
    if (cityData && cityData.neighborhoods) {
      // Pour l'instant, on utilise les coordonnées de la ville
      // On pourra affiner plus tard avec des coordonnées spécifiques par quartier
      setLatitude(cityData.lat);
      setLongitude(cityData.lng);
      toast.success(`📍 Quartier ${selectedNeighborhood} sélectionné`);
    }
  };

  // Gérer la sélection manuelle sur la carte
  const handleMapLocationSelect = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    toast.success("📍 Position mise à jour sur la carte");
  };

  // Démarrer l'enregistrement audio
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      toast.info("Enregistrement en cours...");
    } catch (error) {
      toast.error("Impossible d'accéder au microphone");
      console.error(error);
    }
  };

  // Arrêter l'enregistrement
  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      
      // Vérifier la taille de l'audio après l'enregistrement
      const checkAudioSize = () => {
        if (audioBlob && audioBlob.size > 5 * 1024 * 1024) {
          toast.error("Audio trop lourd ! La taille maximale est de 5MB");
          setAudioBlob(null);
          setAudioUrl(null);
          return false;
        }
        return true;
      };
      
      setTimeout(() => checkAudioSize(), 100);
      toast.success("Enregistrement terminé");
    }
  };

  // Supprimer l'audio
  const deleteAudio = () => {
    setAudioBlob(null);
    setAudioUrl(null);
  };

  // Basculer le mode de description
  const toggleDescriptionMode = (mode: "text" | "audio") => {
    setDescriptionMode(mode);
  };

  // Fonction pour mettre à jour en mode ÉDITION
  const handleEditSubmit = async (authToken: string) => {
    if (!editReportId) return;

    // Si une nouvelle image ou un nouvel audio est sélectionné, utiliser FormData
    if (imageFile || audioBlob) {
      console.log("🔄 Mode ÉDITION avec nouveau média - Envoi FormData");
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category as string);
      formData.append('city', city);
      formData.append('address', neighborhood || "Non spécifié");
      formData.append('latitude', (latitude ?? 6.3703).toString());
      formData.append('longitude', (longitude ?? 2.3912).toString());

      if (imageFile) {
        formData.append('image_url', imageFile);
      }

      if (audioBlob) {
        formData.append('audio_url', audioBlob, 'recording.webm');
      }

      const response = await fetch(`http://localhost:3001/reports/${editReportId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${authToken}` },
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erreur serveur (${response.status}): ${text.substring(0, 200)}`);
      }
    } else {
      console.log("🔄 Mode ÉDITION sans nouveau média - Envoi JSON");
      const updateData = {
        title,
        description,
        category: category as string,
        city,
        address: neighborhood || "Non spécifié",
        latitude: latitude ?? 6.3703,
        longitude: longitude ?? 2.3912,
      };

      const response = await fetch(`http://localhost:3001/reports/${editReportId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erreur serveur (${response.status}): ${text.substring(0, 200)}`);
      }
    }

    toast.success("✅ Signalement modifié avec succès !", {
      description: "Votre signalement a été renvoyé pour validation.",
    });
    navigate(`/mes-signalements/${editReportId}`);
  };

  // Fonction pour créer un nouveau signalement (FormData avec image/audio)
  const handleCreateSubmit = async (authToken: string) => {
    console.log("✨ Mode CRÉATION - Envoi FormData au serveur");

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category as string);
    formData.append('city', city);
    formData.append('address', neighborhood || "Non spécifié");
    formData.append('latitude', (latitude ?? 6.3703).toString());
    formData.append('longitude', (longitude ?? 2.3912).toString());
    
    // Ajouter l'image comme fichier si présente
    if (imageFile) {
      formData.append('image_url', imageFile);
    }
    
    // Ajouter l'audio comme fichier Blob si présent
    if (audioBlob) {
      formData.append('audio_url', audioBlob, 'recording.webm');
    }

    const response = await fetch('http://localhost:3001/reports', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
      body: formData,
    });

    const responseText = await response.text();
    console.log("=== RÉPONSE CRÉATION ===");
    console.log("Status:", response.status);
    console.log("Response Text:", responseText);
    console.log("========================");

    if (!response.ok) {
      throw new Error(`Erreur serveur (${response.status}): ${responseText.substring(0, 200)}`);
    }

    const data = JSON.parse(responseText);
    console.log("✅ Création réussie:", data);

    toast.success("Signalement envoyé avec succès !", {
      description: "Les autorités seront notifiées.",
    });
    navigate("/mes-signalements");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !city) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    // Vérifier que la description a un contenu (texte ou audio)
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
      // Vérifier que le token existe
      const authToken = token;
      
      if (!authToken) {
        toast.error("Vous devez être connecté pour signaler");
        navigate("/connexion");
        return;
      }

      // MODE ÉDITION ou CRÉATION - utiliser les bonnes fonctions
      if (isEditMode && editReportId) {
        await handleEditSubmit(authToken);
      } else {
        await handleCreateSubmit(authToken);
      }
    } catch (err: any) {
      console.error("❌ Erreur:", err);
      toast.error(err.message || "Erreur lors de l'envoi");
    } finally {
      setLoading(false);
    }
  };

  const categories = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="font-display text-2xl">
          {isEditMode ? "✏️ Modifier mon signalement" : "Signaler un problème"}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {isEditMode 
            ? "Corrigez et renvoyez votre signalement pour validation."
            : "Aidez à améliorer votre ville en signalant un problème urbain."
          }
        </p>
        
        {/* Message d'information pour les signalements rejetés */}
        {isEditMode && (
          <div className="mt-4 space-y-3">
            <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-900">
                    ⚠️ Ce signalement a été rejeté {rejectionCount > 0 && `(${rejectionCount} fois)`}
                  </p>
                  <p className="text-xs text-amber-800 mt-1">
                    Corrigez les informations demandées puis cliquez sur "Mettre à jour et renvoyer".
                    Votre signalement sera de nouveau soumis pour validation.
                  </p>
                </div>
              </div>
            </div>

            {/* Afficher le motif du rejet si disponible */}
            {rejectionReason && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-900">
                      📋 Motif du rejet :
                    </p>
                    <p className="text-sm text-red-800 mt-1 leading-relaxed">
                      {rejectionReason}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Titre du problème *</Label>
            <Input id="title" placeholder="Ex: Nid-de-poule sur la route principale" required value={title} onChange={e => setTitle(e.target.value)} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Catégorie *</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as ReportCategory)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {CATEGORY_ICONS[key]} {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ville *</Label>
              <Select value={city} onValueChange={handleCityChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une ville" />
                </SelectTrigger>
                <SelectContent>
                  {CITIES_LIST.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            
            {/* Sélecteur de mode */}
            <div className="flex gap-2 mb-3">
              <Button
                type="button"
                variant={descriptionMode === "text" ? "default" : "outline"}
                size="sm"
                onClick={() => toggleDescriptionMode("text")}
                className="flex-1 gap-2"
              >
                ✏️ Texte
              </Button>
              <Button
                type="button"
                variant={descriptionMode === "audio" ? "default" : "outline"}
                size="sm"
                onClick={() => toggleDescriptionMode("audio")}
                className="flex-1 gap-2"
              >
                🎤 Audio
              </Button>
            </div>

            {/* Zone de texte */}
            {descriptionMode === "text" && (
              <Textarea
                id="description"
                placeholder="Décrivez le problème en détail..."
                rows={4}
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            )}

            {/* Enregistreur audio */}
            {descriptionMode === "audio" && (
              <div className="space-y-2 p-3 bg-muted/50 rounded-lg border border-muted">
                {!audioUrl ? (
                  <Button
                    type="button"
                    variant={isRecording ? "destructive" : "outline"}
                    className="w-full gap-2"
                    onClick={isRecording ? stopRecording : startRecording}
                  >
                    {isRecording ? (
                      <>
                        <StopCircle className="h-4 w-4" />
                        Arrêter l'enregistrement
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        Démarrer l'enregistrement audio
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="flex items-center gap-3">
                    <audio controls src={audioUrl!} className="flex-1 h-10" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={deleteAudio}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                {isRecording && (
                  <p className="text-sm text-destructive font-medium animate-pulse flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                    🔴 Enregistrement en cours...
                  </p>
                )}
                {audioUrl && (
                  <p className="text-xs text-green-600 font-medium">
                    ✓ Note audio enregistrée
                  </p>
                )}
              </div>
            )}

            {/* Message d'aide */}
            <p className="text-xs text-muted-foreground">
              {descriptionMode === "text" && "📝 Décrivez votre signalement par écrit"}
              {descriptionMode === "audio" && "🎙️ Enregistrez une description vocale"}
            </p>
          </div>

          {/* Section Ville et Quartier */}
          {city && (
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-muted">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-sm">Localisation du signalement</h3>
              </div>
              
              {/* Quartier - affiché seulement si une ville est sélectionnée */}
              {BENIN_CITIES[city]?.neighborhoods && (
                <div className="space-y-2">
                  <Label htmlFor="neighborhood">Quartier *</Label>
                  <Select value={neighborhood} onValueChange={handleNeighborhoodChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un quartier dans la carte" />
                    </SelectTrigger>
                    <SelectContent>
                      {BENIN_CITIES[city].neighborhoods.map((q) => (
                        <SelectItem key={q} value={q}>{q}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    💡 Sélectionnez un quartier ou cliquez directement sur la carte
                  </p>
                </div>
              )}

              {!BENIN_CITIES[city]?.neighborhoods && (
                <p className="text-xs text-muted-foreground italic">
                  📍 Cliquez sur la carte pour sélectionner la position exacte
                </p>
              )}
            </div>
          )}

          {/* Section de localisation */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Localisation GPS</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleGetLocation}
                className="gap-2"
              >
                <Navigation className="h-4 w-4" />
                Géolocalisation auto.
              </Button>
            </div>

            {/* Carte interactive */}
            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              city={city}
              neighborhood={neighborhood}
              onLocationSelect={handleMapLocationSelect}
              height="350px"
              showCityMarkers={true} // Affiche les quartiers sur la carte
            />

            {/* Informations de position */}
            {latitude && longitude && (
              <div className="p-3 bg-muted/50 rounded-lg border border-muted">
                <p className="text-sm font-medium mb-1">📍 Position actuelle :</p>
                <p className="text-xs text-muted-foreground">
                  Latitude: {Number(latitude).toFixed(6)}, Longitude: {Number(longitude).toFixed(6)}
                </p>
                {city && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Ville: {city}
                    {neighborhood && ` • Quartier: ${neighborhood}`}
                  </p>
                )}
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              💡 Cliquez sur la carte pour sélectionner manuellement une position ou utilisez la géolocalisation automatique
            </p>
          </div>

          <div className="space-y-2">
            <Label>Photo</Label>
            <div className="flex items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/25 px-6 py-8 transition-colors hover:border-primary/50 hover:bg-muted/50 flex-1">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <img src={imagePreview} alt="Aperçu" className="h-32 w-full rounded-lg object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <Camera className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Cliquez pour ajouter une photo
                    </span>
                  </div>
                )}
              </label>
            </div>
          </div>

          <Button type="submit" className="w-full gap-2" size="lg" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isEditMode ? "Mettre à jour et renvoyer" : "Envoyer le signalement"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
