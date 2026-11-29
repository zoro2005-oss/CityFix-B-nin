import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SUPPORT_EMAIL } from "@/lib/site";

interface Section {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

const UPDATED_AT = "29 novembre 2026";

function LegalLayout({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <Layout>
      <article className="container max-w-4xl py-10 md:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Informations légales</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Dernière mise à jour : {UPDATED_AT}</p>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">{intro}</p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="cf-card p-6 md:p-8">
              <h2 className="mb-3 font-display text-xl font-bold">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <section className="cf-card mt-8 p-6 md:p-8">
          <h2 className="mb-3 font-display text-xl font-bold">Contact</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pour toute question relative à ces informations :{" "}
            <a className="font-medium text-primary underline" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
          <nav className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-primary" aria-label="Autres pages légales">
            <Link className="underline" to="/mentions-legales">Mentions légales</Link>
            <Link className="underline" to="/confidentialite">Confidentialité</Link>
            <Link className="underline" to="/cgu">CGU</Link>
          </nav>
        </section>
      </article>
    </Layout>
  );
}

export function MentionsLegales() {
  return (
    <LegalLayout
      title="Mentions légales"
      intro="La présente plateforme permet aux citoyens de signaler des problèmes urbains au Bénin et d'en suivre le traitement par les autorités municipales."
      sections={[
        {
          title: "Éditeur de la plateforme",
          paragraphs: [
            "CityFix Bénin est édité par l'équipe de coordination du projet. L'identité complète de l'éditeur (dénomination, représentant légal, adresse postale et numéro d'immatriculation) doit être complétée ici avant la mise en ligne définitive.",
          ],
        },
        {
          title: "Hébergement et accès",
          paragraphs: [
            "Le site est accessible en HTTPS. L'hébergeur, les données de localisation du serveur et les coordonnées du prestataire doivent être indiqués ici une fois l'hébergement de production choisi.",
          ],
        },
        {
          title: "Propriété intellectuelle",
          paragraphs: [
            "Les textes, logos, illustrations et éléments graphiques de la plateforme sont protégés. Toute reproduction ou réutilisation nécessite une autorisation préalable. Les signalements et photographies publiés par les utilisateurs restent la propriété de leurs auteurs, qui autorisent leur affichage dans le cadre du service.",
          ],
        },
        {
          title: "Responsabilité",
          paragraphs: [
            "CityFix Bénin s'efforce de maintenir le service accessible et fiable. Les informations publiées dans les signalements sont fournies par les utilisateurs et ne constituent pas une décision administrative. Le traitement effectif des signalements relève des autorités compétentes.",
          ],
        },
      ]}
    />
  );
}

export function Confidentialite() {
  return (
    <LegalLayout
      title="Politique de confidentialité"
      intro="Nous collectons uniquement les données nécessaires au fonctionnement du service : création d'un compte, dépôt et suivi des signalements, et mesure d'audience si vous y consentez."
      sections={[
        {
          title: "Données collectées",
          items: [
            "Compte : nom, adresse e-mail, numéro de téléphone et ville renseignés lors de l'inscription.",
            "Signalements : titre, description, catégorie, adresse, coordonnées géographiques, photos et notes audio ajoutées.",
            "Interactions : commentaires, votes et historique de consultation nécessaire à la modération.",
            "Audience : statistiques agrégées uniquement après acceptation du bandeau de cookies.",
          ],
        },
        {
          title: "Finalités et bases légales",
          paragraphs: [
            "Les données sont utilisées pour enregistrer et traiter les signalements, informer les citoyens de leur avancement, modérer les contenus et prévenir les abus. L'accès aux espaces municipaux et d'administration est réservé aux comptes autorisés.",
          ],
        },
        {
          title: "Conservation et sécurité",
          paragraphs: [
            "Les données sont hébergées dans une base de données protégée, sauvegardée régulièrement et accessible uniquement aux personnes autorisées. Les jetons de connexion sont conservés sur votre appareil et peuvent être supprimés à tout moment en vous déconnectant. Les sauvegardes sont conservées pour une durée limitée puis détruites.",
          ],
        },
        {
          title: "Partage",
          paragraphs: [
            "Les signalements validés sont visibles publiquement afin d'assurer la transparence du suivi. Aucune donnée n'est vendue. Les seuls prestataires susceptibles de traiter des données sont l'hébergeur, le service d'envoi d'e-mails et, si vous l'acceptez, l'outil de mesure d'audience.",
          ],
        },
        {
          title: "Vos droits",
          paragraphs: [
            "Vous pouvez demander l'accès, la rectification ou la suppression de vos données, ainsi que vous opposer à leur traitement, en écrivant à l'adresse de contact ci-dessous. Vous pouvez également modifier vos préférences de cookies à tout moment depuis le bandeau affiché sur le site.",
          ],
        },
      ]}
    />
  );
}

export function ConditionsUtilisation() {
  return (
    <LegalLayout
      title="Conditions générales d'utilisation"
      intro="L'utilisation de CityFix Bénin implique l'acceptation pleine et entière des présentes conditions. Elles définissent les règles de dépôt, de modération et d'usage des espaces de la plateforme."
      sections={[
        {
          title: "Accès au service",
          paragraphs: [
            "Le service est gratuit pour les citoyens. La création d'un compte est nécessaire pour signaler, commenter ou voter. Chaque utilisateur est responsable de l'exactitude des informations fournies et de la confidentialité de ses identifiants.",
          ],
        },
        {
          title: "Signalements autorisés",
          items: [
            "Décrire uniquement des problèmes urbains réels : voirie, éclairage, déchets, eau, assainissement ou catégories similaires.",
            "Joindre des photos ou enregistrements vous appartenant et ne révélant pas d'informations personnelles sensibles.",
            "Renseigner une localisation permettant aux services compétents d'intervenir.",
          ],
        },
        {
          title: "Contenus interdits",
          items: [
            "Propos injurieux, discriminatoires, diffamatoires ou incitant à la haine.",
            "Informations fausses, signalements fictifs ou doublons destinés à gonfler artificiellement le nombre de votes.",
            "Liens promotionnels, pourriel, publicité non autorisée et tentative de contournement de la modération.",
          ],
        },
        {
          title: "Modération",
          paragraphs: [
            "Les signalements sont soumis à validation avant publication. Les contenus contraires aux présentes conditions peuvent être rejetés, masqués ou supprimés, et les comptes abusifs peuvent être suspendus. Un motif de rejet est communiqué à l'utilisateur concerné.",
          ],
        },
        {
          title: "Limitation de responsabilité",
          paragraphs: [
            "La plateforme facilite la transmission des signalements mais ne garantit pas un délai de résolution, celui-ci dépendant des autorités municipales. L'utilisation du service ne dispense pas de contacter les services d'urgence pour les situations présentant un danger immédiat.",
          ],
        },
        {
          title: "Modification des conditions",
          paragraphs: [
            "Ces conditions peuvent être mises à jour. La date de dernière modification figurant en haut de page permet d'identifier la version en vigueur.",
          ],
        },
      ]}
    />
  );
}
