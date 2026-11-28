import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollReveal, ScaleReveal } from "@/components/animations/ScrollReveal";
import { BENIN_DEPARTMENTS, BENIN_COMMUNES, DIRECTOR_CATEGORIES, type BeninDepartment, type DirectorCategory } from "@/data/beninLocations";
import { MapPin, Mail, Lock, User, Loader2, Users, Building2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { motion, AnimatePresence } from "framer-motion";

type UserType = "none" | "simple" | "director";
type DirectorTab = "login" | "request";
type DirectorRejectedState = {
  message: string;
  rejectionReason?: string | null;
} | null;

export default function Connexion() {
  const [userType, setUserType] = useState<UserType>("none");
  const [loading, setLoading] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [directorTab, setDirectorTab] = useState<DirectorTab>("login");
  const [directorRejectedState, setDirectorRejectedState] = useState<DirectorRejectedState>(null);
  const [directorEmailError, setDirectorEmailError] = useState<string | null>(null);
  const [directorEmailVerifying, setDirectorEmailVerifying] = useState(false);
  
  // États pour utilisateur simple
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  
  // États pour dirigeant
  const [directorLastName, setDirectorLastName] = useState("");
  const [directorFirstName, setDirectorFirstName] = useState("");
  const [directorEmail, setDirectorEmail] = useState("");
  const [directorPassword, setDirectorPassword] = useState("");
  const [directorCategory, setDirectorCategory] = useState<DirectorCategory | "">("");
  const [directorDepartment, setDirectorDepartment] = useState<BeninDepartment | "">("");
  const [directorCommune, setDirectorCommune] = useState("");
  const [showModal, setShowModal] = useState(false);

  const { signIn, signUp, user } = useCitizenAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Ajouter le keyframe CSS pour l'animation de progression
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = '@keyframes progress { from { width: 100% } to { width: 0% } }';
    document.head.appendChild(style);
    
    const cleanup = (): void => {
      style.remove();
    };
    
    return cleanup;
  }, []);

  if (user) {
    navigate("/");
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setDirectorRejectedState(null);
    setLoading(true);
    const { error, response } = await signIn(loginEmail, loginPassword);
    setLoading(false);
    if (error) {
      if (response?.code === "DIRECTOR_REJECTED") {
        setUserType("director");
        setDirectorTab("login");
        setDirectorRejectedState({
          message: "Votre demande a été rejetée. Veuillez soumettre une nouvelle demande.",
          rejectionReason: response.rejection_reason,
        });
        return;
      }
      toast.error(error || "Email ou mot de passe incorrect");
    } else {
      toast.success("Connexion réussie !");
      const state = location.state as any;
      navigate(state?.redirectTo || "/");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    setLoading(true);
    const { error } = await signUp(regEmail, regPassword, regName);
    setLoading(false);
    if (error) {
      toast.error(error || "Erreur lors de l'inscription");
    } else {
      toast.success("Compte créé ! Vérifiez votre email pour confirmer votre inscription.");
    }
  };

  const handleDirectorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!directorCategory || !directorDepartment || !directorCommune) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }
    
    if (directorPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    // Vérifier s'il y a une erreur email
    if (directorEmailError) {
      toast.error("Veuillez corriger l'erreur email avant de soumettre");
      return;
    }
    
    setLoading(true);
    
    try {
      const { api } = await import("@/integrations/api/client");
      await api.directorSignup({
        email: directorEmail,
        password: directorPassword,
        first_name: directorFirstName,
        last_name: directorLastName,
        category: directorCategory,
        department: directorDepartment,
        commune: directorCommune,
      });
      setLoading(false);
      setDirectorRejectedState(null);
      setDirectorEmailError(null);
      setShowModal(true);
      setShowCountdown(true);
      // Auto-fermer le modal après 5 secondes
      setTimeout(() => {
        setShowModal(false);
        navigate("/");
      }, 5000);
    } catch (error: any) {
      setLoading(false);
      
      // Gérer les erreurs EMAIL_MISMATCH
      if (error.response?.data?.error === 'EMAIL_MISMATCH') {
        const emailAttendu = error.response?.data?.emailAttendu;
        const message = error.response.data.message + 
          (emailAttendu ? ` (email attendu : ${emailAttendu})` : '');
        setDirectorEmailError(message);
        toast.error(message);
      } else {
        setDirectorEmailError(null);
        toast.error(error.message || "Erreur lors de l'inscription");
      }
    }
  };

  const handleDirectorEmailBlur = () => {
    // L'erreur EMAIL_MISMATCH vient uniquement du backend à la soumission
    // On ne fait rien ici
  };

  const handleModalClose = () => {
    setShowModal(false);
    navigate("/");
  };

  const availableCommunes = directorDepartment ? BENIN_COMMUNES[directorDepartment] : [];

  return (
    <Layout>
      <div className="container flex min-h-[70vh] items-center justify-center py-10">
        <ScaleReveal className="w-full max-w-md">
          {/* Modal de confirmation */}
          <AnimatePresence>
            {showModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                onClick={handleModalClose}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-card rounded-2xl p-8 shadow-2xl max-w-sm mx-4 text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-2">Votre demande est en cours de traitement</h3>
                  <p className="text-muted-foreground text-sm">
                    Un administrateur examinera votre demande et vous recevrez une confirmation par email.
                  </p>
                  <div className="mt-4 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full"
                      style={{
                        animation: showCountdown ? "progress 5s linear forwards" : "none"
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Redirection automatique dans 5 secondes...
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sélection du type d'utilisateur */}
          {userType === "none" && (
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                  <MapPin className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="font-display text-2xl">CityFix Bénin</CardTitle>
                <CardDescription>Choisissez votre type de compte</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  className="w-full h-auto py-6 flex flex-col items-center gap-2 hover:bg-primary/5 hover:border-primary"
                  onClick={() => {
                    setUserType("simple");
                    setDirectorRejectedState(null);
                  }}
                >
                  <Users className="h-8 w-8 text-primary" />
                  <div className="text-center">
                    <p className="font-semibold">Utilisateur Simple</p>
                    <p className="text-xs text-muted-foreground">Citoyen qui signale des problèmes</p>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full h-auto py-6 flex flex-col items-center gap-2 hover:bg-primary/5 hover:border-primary"
                  onClick={() => {
                    setUserType("director");
                    setDirectorTab("login");
                    setDirectorRejectedState(null);
                  }}
                >
                  <Building2 className="h-8 w-8 text-primary" />
                  <div className="text-center">
                    <p className="font-semibold">Dirigeant / Administrateur</p>
                    <p className="text-xs text-muted-foreground">Mairie, département, service public</p>
                  </div>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Formulaire Utilisateur Simple */}
          {userType === "simple" && (
            <Card>
              <CardHeader className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute left-4 top-4 gap-1"
                  onClick={() => {
                    setUserType("none");
                    setDirectorRejectedState(null);
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                  <Users className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="font-display text-2xl">Utilisateur Simple</CardTitle>
                <CardDescription>Connectez-vous pour signaler et suivre les problèmes</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="login">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Connexion</TabsTrigger>
                    <TabsTrigger value="register">Inscription</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <form onSubmit={handleLogin} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="email-login">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="email-login" type="email" className="pl-9" placeholder="votre@email.com" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password-login">Mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="password-login" type="password" className="pl-9" placeholder="••••••••" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                        </div>
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        <span className="flex items-center justify-center gap-2">
                          <span style={{ display: loading ? "inline-block" : "none" }}>
                            <Loader2 className="animate-spin h-4 w-4" />
                          </span>
                          <span>{loading ? "Connexion..." : "Se connecter"}</span>
                        </span>
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="name-reg">Nom complet</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="name-reg" className="pl-9" placeholder="Votre nom" required value={regName} onChange={e => setRegName(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email-reg">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="email-reg" type="email" className="pl-9" placeholder="votre@email.com" required value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password-reg">Mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="password-reg" type="password" className="pl-9" placeholder="••••••••" required value={regPassword} onChange={e => setRegPassword(e.target.value)} />
                        </div>
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        <span className="flex items-center justify-center gap-2">
                          <span style={{ display: loading ? "inline-block" : "none" }}>
                            <Loader2 className="animate-spin h-4 w-4" />
                          </span>
                          <span>{loading ? "Inscription..." : "Créer un compte"}</span>
                        </span>
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {/* Formulaire Dirigeant */}
          {userType === "director" && (
            <Card>
              <CardHeader className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute left-4 top-4 gap-1"
                  onClick={() => {
                    setUserType("none");
                    setDirectorRejectedState(null);
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                  <Building2 className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="font-display text-2xl">Dirigeant / Administrateur</CardTitle>
                <CardDescription>Connectez-vous ou faites une demande de compte</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs
                  value={directorTab}
                  onValueChange={(value) => {
                    setDirectorTab(value as DirectorTab);
                    if (value === "request") {
                      setDirectorRejectedState(null);
                    }
                  }}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Connexion</TabsTrigger>
                    <TabsTrigger value="request">Demande de compte</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <form onSubmit={handleLogin} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="director-email-login">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="director-email-login" type="email" className="pl-9" placeholder="votre@email.com" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="director-password-login">Mot de passe</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input id="director-password-login" type="password" className="pl-9" placeholder="••••••••" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                        </div>
                      </div>
                      {directorRejectedState && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                          <p className="font-medium">{directorRejectedState.message}</p>
                          {directorRejectedState.rejectionReason && (
                            <p className="mt-2 text-red-600">
                              Motif de rejet : {directorRejectedState.rejectionReason}
                            </p>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            className="mt-3 border-red-300 text-red-700 hover:bg-red-100 hover:text-red-800"
                            onClick={() => {
                              setDirectorTab("request");
                              setDirectorRejectedState(null);
                            }}
                          >
                            Faire une nouvelle demande
                          </Button>
                        </div>
                      )}
                      <Button type="submit" className="w-full" disabled={loading}>
                        <span className="flex items-center justify-center gap-2">
                          <span style={{ display: loading ? "inline-block" : "none" }}>
                            <Loader2 className="animate-spin h-4 w-4" />
                          </span>
                          <span>{loading ? "Connexion..." : "Se connecter"}</span>
                        </span>
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="request">
                    <form onSubmit={handleDirectorSubmit} className="space-y-4 pt-4">
                  {/* Nom et Prénom */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="director-lastname">Nom *</Label>
                      <Input
                        id="director-lastname"
                        placeholder="Votre nom"
                        required
                        value={directorLastName}
                        onChange={e => setDirectorLastName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="director-firstname">Prénom *</Label>
                      <Input
                        id="director-firstname"
                        placeholder="Votre prénom"
                        required
                        value={directorFirstName}
                        onChange={e => setDirectorFirstName(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="director-email">Email professionnel *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="director-email"
                        type="email"
                        className={`pl-9 ${directorEmailError ? 'border-red-500' : ''}`}
                        placeholder="votre.email@exemple.bj"
                        required
                        value={directorEmail}
                        onChange={e => {
                          setDirectorEmail(e.target.value);
                          setDirectorEmailError(null);
                        }}
                        onBlur={handleDirectorEmailBlur}
                      />
                    </div>
                    {directorEmailError && (
                      <p className="text-sm text-red-600 font-medium">
                        {directorEmailError}
                      </p>
                    )}
                  </div>

                  {/* Mot de passe */}
                  <div className="space-y-2">
                    <Label htmlFor="director-password">Mot de passe *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="director-password"
                        type="password"
                        className="pl-9"
                        placeholder="••••••••"
                        required
                        value={directorPassword}
                        onChange={e => setDirectorPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Catégorie */}
                  <div className="space-y-2">
                    <Label htmlFor="director-category">Catégorie (domaine d'intervention) *</Label>
                    <select
                      id="director-category"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      value={directorCategory}
                      onChange={e => setDirectorCategory(e.target.value as DirectorCategory)}
                      required
                    >
                      <option value="">Sélectionner une catégorie</option>
                      {DIRECTOR_CATEGORIES.map(cat => (
                        <option key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Département */}
                  <div className="space-y-2">
                    <Label htmlFor="director-department">Département *</Label>
                    <select
                      id="director-department"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={directorDepartment}
                      onChange={e => {
                        setDirectorDepartment(e.target.value as BeninDepartment);
                        setDirectorCommune("");
                      }}
                      required
                    >
                      <option value="">Sélectionner un département</option>
                      {BENIN_DEPARTMENTS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  {/* Commune */}
                  <div className="space-y-2">
                    <Label htmlFor="director-commune">Commune / Ville *</Label>
                    <select
                      id="director-commune"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={directorCommune}
                      onChange={e => setDirectorCommune(e.target.value)}
                      disabled={!directorDepartment}
                      required
                    >
                      <option value="">Sélectionner une commune</option>
                      {availableCommunes.map(commune => (
                        <option key={commune} value={commune}>{commune}</option>
                      ))}
                    </select>
                    {!directorDepartment && (
                      <p className="text-xs text-muted-foreground">
                        ⚠️ Sélectionnez d'abord un département
                      </p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" disabled={loading || !!directorEmailError}>
                    <span className="flex items-center justify-center gap-2">
                      <span style={{ display: loading ? "inline-block" : "none" }}>
                        <Loader2 className="animate-spin h-4 w-4" />
                      </span>
                      <span>{loading ? "Envoi en cours..." : "Envoyer la demande"}</span>
                    </span>
                  </Button>
                </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </ScaleReveal>
      </div>
    </Layout>
  );
}
