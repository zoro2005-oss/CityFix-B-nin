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

const emailService = {
  sendMunicipalAdminCreated,
  sendSignalementRejete,
  sendSignalementValide,
  sendCompteValide,
};

if (typeof module !== 'undefined') {
  module.exports = emailService;
}

export default emailService;
