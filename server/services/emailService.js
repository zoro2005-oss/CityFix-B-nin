import nodemailer from 'nodemailer';

const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:8080').replace(/\/$/, '');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

const baseStyles = `
  body { font-family: Arial, sans-serif; color: #1f2937; background: #f9fafb; margin: 0; padding: 0; }
  .container { max-width: 640px; margin: 0 auto; background: #ffffff; padding: 32px; }
  .button { display: inline-block; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 700; }
  .button-primary { background: #2563eb; color: #ffffff !important; }
  .button-warning { background: #d97706; color: #ffffff !important; }
  .button-action { background: #d97706; color: #ffffff !important; }
  .card { background: #f3f4f6; border-radius: 10px; padding: 16px; margin: 16px 0; }
  .danger-box { background: #fef2f2; border-left: 4px solid #dc2626; color: #991b1b; padding: 16px; border-radius: 8px; margin: 16px 0; }
  .muted { color: #6b7280; font-size: 14px; }
`;

const sendMunicipalAdminCreated = async ({ to, prenom, nom, email, password, ville }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'Bienvenue - Votre acces administrateur municipal',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bienvenue ${prenom || ''} ${nom || ''},</h2>
            <p>Votre acces administrateur municipal a ete cree pour la ville de <strong>${ville}</strong>.</p>

            <div class="card">
              <p><strong>Email de connexion :</strong> ${email}</p>
              <p><strong>Mot de passe temporaire :</strong> ${password}</p>
            </div>

            <p>
              <a class="button button-primary" href="${frontendUrl}/connexion">Inscrit</a>
            </p>

            <div class="danger-box">
              Pensez a vous connecter grace a ces identifiants.
            </div>

            <p class="muted">Si vous n'etes pas a l'origine de cette creation, contactez l'administrateur principal.</p>
          </div>
        </body>
      </html>
    `,
  });
};

const sendSignalementRejete = async ({ to, prenom, titreSignalement, raisonRejet, ville, type = 'signalement', reportId = '' }) => {
  const isAgence = type === 'agence';
  const message = isAgence
    ? `Votre demande de création de compte pour la ville de <strong>${ville}</strong> a été rejetée.`
    : `Votre signalement <strong>${titreSignalement}</strong> pour la ville de <strong>${ville}</strong> a ete rejete apres verification.`;
  const actionHref = isAgence ? `${frontendUrl}/connexion` : `${frontendUrl}/signaler?edit=${reportId}`;
  const actionLabel = isAgence ? 'Se connecter' : 'Faire un nouveau signalement';
  const actionClass = isAgence ? 'button-warning' : 'button-action';
  const subject = isAgence
    ? 'Votre demande de création de compte a été rejetée'
    : 'Votre signalement a ete rejete';
  const helperText = isAgence
    ? '<p>Vous pouvez soumettre une nouvelle demande en vous connectant.</p>'
    : `<p>Vous pouvez corriger les informations puis soumettre un nouveau signalement.</p>`;

  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenom || ''},</h2>
            <p>${message}</p>

            <div class="danger-box">
              <strong>Raison du rejet :</strong><br />
              ${raisonRejet || 'Aucun motif n a ete fourni.'}
            </div>

            ${helperText}

            <p>
              <a class="button ${actionClass}" href="${actionHref}">${actionLabel}</a>
            </p>

            <p class="muted">Merci de contribuer a l'amelioration de votre ville.</p>
          </div>
        </body>
      </html>
    `,
  });
};

const sendSignalementValide = async ({ to, prenom, titreSignalement, ville }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: '✅ Votre signalement a été validé - CityFix Bénin',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenom || ''},</h2>

            <div class="card">
              <p>Bonne nouvelle ! Votre signalement 
              <strong>"${titreSignalement}"</strong> 
              à <strong>${ville}</strong> a été 
              <strong style="color: #16a34a;">validé</strong> 
              par notre équipe.</p>
              <p>Il sera maintenant traité par les autorités 
              compétentes de votre commune.</p>
            </div>

            <p>
              <a class="button button-primary" href="${frontendUrl}">
                Suivre mon signalement
              </a>
            </p>

            <p class="muted">
              Merci pour votre contribution à l'amélioration de votre ville.
            </p>
          </div>
        </body>
      </html>
    `,
  });
};

const sendCompteValide = async ({ to, prenom }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'Félicitations - Votre compte est validé !',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenom || ''},</h2>

            <div class="card">
              <p>Félicitations ${prenom || ''} ! Votre compte a été validé par l'administrateur.</p>
              <p>Veuillez vous reconnecter pour accéder à votre espace municipal.</p>
            </div>

            <p>
              <a class="button button-primary" href="${frontendUrl}/connexion">Se connecter</a>
            </p>

            <p class="muted">Merci de votre confiance et bienvenue sur CityFix Benin.</p>
          </div>
        </body>
      </html>
    `,
  });
};

const sendCitizenWelcome = async ({ to, prenom, nom, email, password }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: '🎉 Bienvenue sur CityFix Bénin - Vos identifiants de connexion',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bienvenue ${prenom || ''} ${nom || ''} !</h2>
            <p>Votre compte citoyen a été créé avec succès sur <strong>CityFix Bénin</strong>.</p>
            <p>Vous pouvez maintenant signaler des problèmes urbains dans votre ville.</p>

            <div class="card">
              <p><strong>📧 Email de connexion :</strong> ${email}</p>
              <p><strong>🔑 Mot de passe :</strong> ${password}</p>
            </div>

            <p>
              <a class="button button-primary" href="${frontendUrl}/connexion">Se connecter maintenant</a>
            </p>

            <div class="danger-box">
              Pour votre sécurité, nous vous recommandons de changer votre mot de passe après votre première connexion.
            </div>

            <p class="muted">Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.</p>
            <p class="muted">Merci de contribuer à l'amélioration de votre ville avec CityFix Bénin.</p>
          </div>
        </body>
      </html>
    `,
  });
};

// Email envoyé au citoyen quand son signalement est pris en charge
const sendSignalementPrisEnCharge = async ({ to, prenom, titreSignalement, ville }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: '⚙️ Votre signalement est en cours de traitement - CityFix Bénin',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenom || ''},</h2>

            <div class="card">
              <p>Bonne nouvelle ! Votre signalement 
              <strong>"${titreSignalement}"</strong> 
              à <strong>${ville}</strong> a été 
              <strong style="color: #2563eb;">pris en charge</strong> 
              par un administrateur municipal.</p>
              <p>Il est actuellement <strong>en cours de traitement</strong>. Nous vous informerons dès qu'il sera résolu.</p>
            </div>

            <p>
              <a class="button button-primary" href="${frontendUrl}/mes-signalements">
                Suivre mon signalement
              </a>
            </p>

            <p class="muted">
              Merci pour votre contribution à l'amélioration de votre ville.
            </p>
          </div>
        </body>
      </html>
    `,
  });
};

// Email envoyé au citoyen quand son signalement est marqué résolu
// Contient les boutons OUI / NON pour confirmer ou contester
const sendSignalementResolu = async ({ to, prenom, titreSignalement, ville, reportId, feedbackToken }) => {
  const ouiUrl = `${frontendUrl}/signalement-feedback?id=${reportId}&token=${feedbackToken}&reponse=oui`;
  const nonUrl = `${frontendUrl}/signalement-feedback?id=${reportId}&token=${feedbackToken}&reponse=non`;

  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: '✅ Votre signalement a été résolu - Confirmez-vous ? - CityFix Bénin',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenom || ''},</h2>

            <div class="card">
              <p>Votre signalement <strong>"${titreSignalement}"</strong> 
              à <strong>${ville}</strong> a été marqué comme 
              <strong style="color: #16a34a;">résolu</strong> 
              par l'équipe municipale.</p>
              <p>Veuillez vérifier sur le terrain si le problème a bien été résolu.</p>
            </div>

            <p><strong>Le problème a-t-il été résolu ?</strong></p>

            <div style="display: flex; gap: 16px; margin: 24px 0;">
              <a class="button" style="background: #16a34a; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;" href="${ouiUrl}">
                ✅ OUI, c'est résolu
              </a>
              <a class="button" style="background: #dc2626; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;" href="${nonUrl}">
                ❌ NON, pas encore
              </a>
            </div>

            <div class="danger-box">
              Si vous cliquez sur NON, vous pourrez expliquer pourquoi le problème n'est pas résolu. 
              Votre retour sera transmis à l'administrateur municipal.
            </div>

            <p class="muted">Ce lien est valable 7 jours. Merci de votre contribution.</p>
          </div>
        </body>
      </html>
    `,
  });
};

// Email envoyé au municipal admin quand le citoyen conteste la résolution
const sendContestationAdmin = async ({ to, prenomAdmin, titreSignalement, ville, motifCitoyen, prenomCitoyen, reportId }) => {
  await transporter.sendMail({
    from: `"CityFix Benin" <${process.env.GMAIL_USER}>`,
    to,
    subject: '⚠️ Un citoyen conteste la résolution d\'un signalement - CityFix Bénin',
    html: `
      <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <h2>Bonjour ${prenomAdmin || ''},</h2>

            <p>Le citoyen <strong>${prenomCitoyen || 'Inconnu'}</strong> conteste la résolution du signalement suivant :</p>

            <div class="card">
              <p><strong>Signalement :</strong> ${titreSignalement}</p>
              <p><strong>Ville :</strong> ${ville}</p>
            </div>

            <div class="danger-box">
              <strong>Motif du citoyen :</strong><br />
              ${motifCitoyen || 'Aucun motif fourni.'}
            </div>

            <p>Le statut du signalement a été remis à <strong style="color: #dc2626;">Rejeté</strong>. Veuillez vérifier et reprendre le traitement.</p>

            <p>
              <a class="button button-primary" href="${frontendUrl}/dashboard/signalement/${reportId}">
                Voir le signalement
              </a>
            </p>

            <p class="muted">CityFix Bénin - Plateforme de signalement urbain</p>
          </div>
        </body>
      </html>
    `,
  });
};

const emailService = {
  sendMunicipalAdminCreated,
  sendSignalementRejete,
  sendSignalementValide,
  sendCompteValide,
  sendCitizenWelcome,
  sendSignalementPrisEnCharge,
  sendSignalementResolu,
  sendContestationAdmin,
};

if (typeof module !== 'undefined') {
  module.exports = emailService;
}

export default emailService;
