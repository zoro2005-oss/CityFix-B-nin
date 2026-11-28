import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { 
  Settings, 
  Bell, 
  Shield, 
  Palette, 
  Database, 
  UserCog,
  Menu,
  LogOut,
  Save,
  Trash2,
  Download,
  Upload
} from "lucide-react";
import { toast } from "sonner";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";

export default function SuperAdminParametres() {
  const navigate = useNavigate();
  const { token, loading, handleLogout } = useSuperAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(false);
  
  // Privacy settings
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  
  // Appearance settings
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("fr");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  const handleSaveSettings = () => {
    toast.success("Paramètres enregistrés avec succès");
  };

  const handleClearCache = () => {
    toast.success("Cache vidé avec succès !");
  };

  const handleExportData = () => {
    toast.success("Exportation des données en cours...");
  };

  const handleImportData = () => {
    toast.info("Importation des données...");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0">
          <SuperAdminHeader
            title="Paramètres"
            icon={<Settings className="h-6 w-6 text-primary" />}
            showBackButton
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto container mx-auto px-4 py-4 pt-0">
          <div className="space-y-6">
            {/* Notifications */}
            <Card className="cf-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Notifications
                </CardTitle>
                <CardDescription>
                  Gérez vos préférences de notification
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-notif">Notifications par email</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir les notifications importantes par email
                    </p>
                  </div>
                  <Switch
                    id="email-notif"
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="push-notif">Notifications push</Label>
                    <p className="text-sm text-muted-foreground">
                      Afficher les notifications dans le navigateur
                    </p>
                  </div>
                  <Switch
                    id="push-notif"
                    checked={pushNotifications}
                    onCheckedChange={setPushNotifications}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="sound-alerts">Alertes sonores</Label>
                    <p className="text-sm text-muted-foreground">
                      Jouer un son pour les nouvelles notifications
                    </p>
                  </div>
                  <Switch
                    id="sound-alerts"
                    checked={soundAlerts}
                    onCheckedChange={setSoundAlerts}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sécurité */}
            <Card className="shadow-lg border-green-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  Sécurité
                </CardTitle>
                <CardDescription>
                  Paramètres de sécurité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="two-factor">Authentification à deux facteurs</Label>
                    <p className="text-sm text-muted-foreground">
                      Ajouter une couche de sécurité supplémentaire
                    </p>
                  </div>
                  <Switch
                    id="two-factor"
                    checked={twoFactorAuth}
                    onCheckedChange={setTwoFactorAuth}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timeout">Durée de session (minutes)</Label>
                  <select
                    id="timeout"
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 heure</option>
                    <option value="120">2 heures</option>
                    <option value="480">8 heures</option>
                  </select>
                </div>
                <Button variant="outline" className="w-full gap-2">
                  <UserCog className="h-4 w-4" />
                  Gérer les sessions actives
                </Button>
              </CardContent>
            </Card>

            {/* Apparence */}
            <Card className="shadow-lg border-purple-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-purple-600" />
                  Apparence
                </CardTitle>
                <CardDescription>
                  Personnalisez l'apparence de l'interface
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="theme">Thème</Label>
                  <select
                    id="theme"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="light">Clair</option>
                    <option value="dark">Sombre</option>
                    <option value="auto">Automatique</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Langue</Label>
                  <select
                    id="language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Données */}
            <Card className="shadow-lg border-orange-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-orange-600" />
                  Gestion des Données
                </CardTitle>
                <CardDescription>
                  Exporter, importer ou nettoyer les données
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Button 
                    variant="outline" 
                    className="gap-2"
                    onClick={handleExportData}
                  >
                    <Download className="h-4 w-4" />
                    Exporter les données
                  </Button>
                  <Button 
                    variant="outline" 
                    className="gap-2"
                    onClick={handleImportData}
                  >
                    <Upload className="h-4 w-4" />
                    Importer les données
                  </Button>
                </div>
                <Button 
                  variant="destructive" 
                  className="w-full gap-2"
                  onClick={handleClearCache}
                >
                  <Trash2 className="h-4 w-4" />
                  Vider le cache
                </Button>
              </CardContent>
            </Card>

            {/* Bouton d'enregistrement */}
            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => navigate("/superadmin/dashboard")}>
                Annuler
              </Button>
              <Button 
                className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 gap-2"
                onClick={handleSaveSettings}
              >
                <Save className="h-4 w-4" />
                Enregistrer les paramètres
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
