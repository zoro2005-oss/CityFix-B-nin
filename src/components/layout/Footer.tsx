import { MapPin, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { openConsentSettings } from "@/lib/consent";
import { SUPPORT_EMAIL } from "@/lib/site";

export function Footer() {
  return (
    <footer id="a-propos" className="scroll-mt-20 border-t border-white/10 bg-[#0d1320] text-slate-300">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <MapPin className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display text-lg font-bold">CityFix Bénin</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Ensemble, améliorons nos villes. Signalez, suivez, résolvez.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-display font-semibold">Plateforme</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/signaler" className="hover:text-primary transition-colors">Signaler un problème</Link></li>
              <li><Link to="/carte" className="hover:text-primary transition-colors">Carte interactive</Link></li>
              <li><Link to="/signalements" className="hover:text-primary transition-colors">Signalements publics</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display font-semibold">À propos</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Notre mission</Link></li>
              <li><Link to="/cgu" className="hover:text-primary transition-colors">Comment ça marche</Link></li>
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-primary transition-colors">Contact</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display font-semibold">Légal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/mentions-legales" className="hover:text-primary transition-colors">Mentions légales</Link></li>
              <li><Link to="/confidentialite" className="hover:text-primary transition-colors">Confidentialité</Link></li>
              <li><Link to="/cgu" className="hover:text-primary transition-colors">Conditions d'utilisation</Link></li>
              <li>
                <button type="button" onClick={openConsentSettings} className="hover:text-primary transition-colors">
                  Gérer les cookies
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t pt-8 text-sm text-muted-foreground md:flex-row md:justify-between">
          <p>© 2026 CityFix Bénin. Tous droits réservés.</p>
          <p className="flex items-center gap-1">
            Fait avec <Heart className="h-3 w-3 text-accent" /> au Bénin
          </p>
        </div>
      </div>
    </footer>
  );
}
