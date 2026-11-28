// ============================================================
// AUTHENTIFICATION - CONNEXION (SIGNIN) - MODIFIÉE
// ============================================================
// 📍 Location: server/server.js, lines 166-244
// Version: Optimisée avec JOINs pour récupérer city et category en une requête

app.post('/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et password requis' });
    }

    const connection = await pool.getConnection();

    // ✅ REQUÊTE OPTIMISÉE AVEC JOINs
    // Récupère user, role, city, et category en une seule requête
    const [results] = await connection.query(
      `SELECT 
        u.id, 
        u.email, 
        u.password_hash, 
        p.full_name,
        p.phone,
        p.avatar_url,
        ur.role,
        ur.city,
        dr.category
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN director_requests dr ON u.id = dr.user_id AND dr.status = 'approved'
      WHERE u.email = ?
      LIMIT 1`,
      [email]
    );

    if (results.length === 0) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const userData = results[0];

    // Vérifier le password
    const validPassword = await bcrypt.compare(password, userData.password_hash);

    if (!validPassword) {
      await connection.release();
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const userRole = userData.role || 'citizen';

    // Créer un JWT token avec le role inclus
    const token = jwt.sign(
      { id: userData.id, email: userData.email, role: userRole },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await connection.release();

    // ✅ RÉPONSE AVEC CITY ET CATEGORY
    res.json({
      success: true,
      message: 'Connexion réussie',
      role: userRole,
      token: token,
      user: {
        id: userData.id,
        email: userData.email,
        full_name: userData.full_name || '',
        phone: userData.phone || '',
        avatar_url: userData.avatar_url || '',
        role: userRole,
        city: userData.city || null,           // 🟢 NOUVEAU
        category: userData.category || null   // 🟢 NOUVEAU
      }
    });

  } catch (error) {
    console.error('Error signin:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// EXAMPLE RÉPONSE JSON
// ============================================================
/*
{
  "success": true,
  "message": "Connexion réussie",
  "role": "municipal_admin",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "ab73cac0-57c6-4e60-b9cb-465deda9770d",
    "email": "admin@example.com",
    "full_name": "Houessou Maruis",
    "phone": "+229 12345678",
    "avatar_url": null,
    "role": "municipal_admin",
    "city": "Savalou",           // Récupéré de user_roles.city
    "category": "waste"          // Récupéré de director_requests.category
  }
}
*/
