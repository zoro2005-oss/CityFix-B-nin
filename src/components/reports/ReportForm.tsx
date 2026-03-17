import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory } from "@/types/report";
import { CITIES } from "@/data/mockReports";
import { Camera, MapPin, Send, Loader2, Mic, StopCircle, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuthBackend";
import { api } from "@/integrations/api/client";

export function ReportForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ReportCategory | "">("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  
  // États pour l'audio
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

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
        toast.success("Position GPS obtenue !");
      },
      () => toast.error("Impossible d'obtenir votre position")
    );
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !city) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    try {
      // Création du FormData avec les vrais fichiers
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category as string);
      formData.append('city', city);
      formData.append('address', address || "Non spécifiée");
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

      // Récupérer le token d'authentification
      let authToken = localStorage.getItem('authToken');
      
      // Si pas de token dans localStorage, vérifier si connecté via cookies
      if (!authToken) {
        try {
          const profileResponse = await fetch('http://localhost:3001/users/profile', {
            credentials: 'include',
          });
          if (profileResponse.ok) {
            // Utilisateur connecté via cookies - on utilise un header spécial
            authToken = 'cookie-auth';
          }
        } catch (err) {
          console.error('Erreur vérification auth:', err);
        }
      }

      const response = await fetch('http://localhost:3001/reports', {
        method: 'POST',
        headers: {
          'Authorization': authToken ? `Bearer ${authToken}` : '',
        },
        body: formData,
      });

      // DEBUG: Afficher la réponse brute du serveur
      const responseText = await response.text();
      console.log("=== RÉPONSE SERVEUR (DEBUG) ===");
      console.log("Status:", response.status);
      console.log("Headers Content-Type:", response.headers.get('content-type'));
      console.log("Contenu brut:", responseText);
      console.log("===============================");

      if (!response.ok) {
        throw new Error(responseText.substring(0, 300));
      }

      const data = JSON.parse(responseText);

      toast.success("Signalement envoyé avec succès !", {
        description: "Les autorités seront notifiées.",
      });
      navigate("/mes-signalements");
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'envoi");
    } finally {
      setLoading(false);
    }
  };

  const categories = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="font-display text-2xl">Signaler un problème</CardTitle>
        <p className="text-sm text-muted-foreground">
          Aidez à améliorer votre ville en signalant un problème urbain.
        </p>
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
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une ville" />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Adresse / Lieu</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input id="address" className="pl-9" placeholder="Ex: Carrefour Ganhi, près de la pharmacie" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Décrivez le problème en détail..."
              rows={4}
              required
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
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

          <div className="space-y-2">
            <Label>Note Audio (optionnel)</Label>
            <div className="flex items-center gap-3">
              {!audioUrl ? (
                <Button
                  type="button"
                  variant={isRecording ? "destructive" : "outline"}
                  className="gap-2"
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
                      Enregistrer une note audio
                    </>
                  )}
                </Button>
              ) : (
                <div className="flex items-center gap-3 w-full p-3 bg-muted rounded-lg">
                  <audio controls src={audioUrl!} className="flex-1" />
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
            </div>
            {isRecording && (
              <p className="text-sm text-destructive animate-pulse">
                🎙️ Enregistrement en cours...
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Localisation GPS</Label>
            <Button type="button" variant="outline" className="w-full gap-2" onClick={handleGetLocation}>
              <MapPin className="h-4 w-4" />
              {latitude ? `📍 ${latitude.toFixed(4)}, ${longitude?.toFixed(4)}` : "Utiliser ma position actuelle"}
            </Button>
          </div>

          <Button type="submit" className="w-full gap-2" size="lg" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Envoyer le signalement
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
