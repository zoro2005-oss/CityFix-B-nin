// ============================================================
// ROUTE GET /dashboard/reports - MODIFIÉE
// ============================================================
// 📍 Location: server/routes/dashboard.js
// ✅ Ajoute le filtrage par CATEGORY en plus de CITY

router.get('/reports', authenticateToken, requireMunicipalAdmin, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('📊 GET /dashboard/reports');
    console.log(`  User ID: ${userId}`);
    console.log(`  Role: ${req.user.role}`);

    const connection = await pool.getConnection();

    try {
      // 1️⃣ Récupérer la ville ET catégorie de l'admin depuis user_roles et director_requests
      const [userRoles] = await connection.query(
        'SELECT city FROM user_roles WHERE user_id = ? LIMIT 1',
        [userId]
      );

      if (!userRoles.length) {
        return res.status(403).json({ 
          error: 'Ville non assignée au profil',
          code: 'NO_CITY'
        });
      }

      const adminCity = userRoles[0].city?.trim();

      if (!adminCity) {
        return res.status(403).json({ 
          error: 'Aucune ville configurée pour ce compte',
          code: 'EMPTY_CITY'
        });
      }

      // ✅ NOUVELLE ÉTAPE : Récupérer la catégorie depuis director_requests si l'admin en a une
      const [directorData] = await connection.query(
        'SELECT category FROM director_requests WHERE user_id = ? AND status = "approved" LIMIT 1',
        [userId]
      );

      const adminCategory = directorData.length > 0 ? directorData[0].category : null;

      console.log(`  City: ${adminCity}`);
      console.log(`  Category: ${adminCategory || 'None'}`);

      // 2️⃣ Récupérer les signalements de cette ville (ET optionnellement de cette catégorie)
      // Statuts retournés : reported, pending, confirmed, in_progress, resolved
      // (exclut: rejected, draft, etc.)
      
      let query = `SELECT 
        r.id,
        r.title,
        r.description,
        r.category,
        r.status,
        r.city,
        r.image_url as imageUrl,
        r.audio_url as audioUrl,
        r.latitude,
        r.longitude,
        r.created_at as createdAt,
        r.updated_at as updatedAt,
        r.user_id as userId,
        p.full_name as reporterName,
        p.phone as reporterPhone,
        u.email as reporterEmail
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       LEFT JOIN users u ON r.user_id = u.id
       WHERE LOWER(TRIM(r.city)) = LOWER(TRIM(?))
         AND r.status IN ('reported', 'pending', 'confirmed', 'in_progress', 'resolved')`;

      const queryParams = [adminCity];

      // ✅ NOUVEAU : Ajouter le filtre par catégorie si l'admin municipal en a une
      if (adminCategory) {
        query += ` AND r.category = ?`;
        queryParams.push(adminCategory);
      }

      query += ` ORDER BY r.created_at DESC`;

      const [reports] = await connection.query(query, queryParams);

      console.log(`  ✅ Signalements trouvés: ${reports.length}`);

      // 3️⃣ Transformer les données pour le frontend
      const transformedReports = reports.map(report => ({
        ...report,
        // Convertir les timestamps au format ISO si nécessaire
        createdAt: report.createdAt instanceof Date ? report.createdAt.toISOString() : report.createdAt,
        updatedAt: report.updatedAt instanceof Date ? report.updatedAt.toISOString() : report.updatedAt,
      }));

      // 4️⃣ Envoyer la réponse
      res.json({
        success: true,
        count: transformedReports.length,
        city: adminCity,
        category: adminCategory,    // ✅ NOUVEAU - inclure la catégorie
        reports: transformedReports
      });

    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Erreur GET /dashboard/reports:', error);
    res.status(500).json({ 
      error: 'Erreur serveur lors de la récupération des signalements',
      code: 'SERVER_ERROR',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================
// EXEMPLE DE RÉPONSE
// ============================================================
/*
GET /dashboard/reports
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "count": 15,
  "city": "Porto-Novo",
  "category": "waste",
  "reports": [
    {
      "id": "report-123",
      "title": "Tas de déchets en center-ville",
      "description": "...",
      "category": "waste",
      "status": "confirmed",
      "city": "Porto-Novo",
      "imageUrl": "...",
      "latitude": 6.4969,
      "longitude": 2.6289,
      "createdAt": "2026-03-22T14:30:00Z",
      "updatedAt": "2026-03-22T14:30:00Z",
      "reporterName": "Jean Dupont",
      "reporterPhone": "+229...",
      "reporterEmail": "jean@example.com"
    },
    ...
  ]
}
*/

// ============================================================
// NOTES IMPORTANTES
// ============================================================
/*
1. Filtrage par CITY
   - Obligatoire : récupéré depuis user_roles.city
   - Tous les admins municipaux ont une ville assignée
   
2. Filtrage par CATEGORY (NOUVEAU)
   - Optionnel : récupéré depuis director_requests.category (status='approved')
   - Seuls les admins avec une approved director_request auront une catégorie
   - Si l'admin n'a pas de catégorie, la requête retourne les signalements de sa ville
   
3. Sécurité
   - ✅ Token JWT obligatoire
   - ✅ Rôle 'municipal_admin' obligatoire
   - ✅ Filtrage backend : aucun risque de leak de données
   
4. Statuts retournés
   - reported, pending, confirmed, in_progress, resolved
   - Exclut : rejected, draft, etc.
*/
