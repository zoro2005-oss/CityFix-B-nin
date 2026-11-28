# ⚡ TLDR - Dashboard Municipal en 2 minutes

## 🚀 Installation rapide

### 1. Les fichiers sont créés ✅
```
✓ server/middleware/auth.js
✓ server/routes/dashboard.js
✓ server/server.js  (modifié)
```

### 2. Vérification rapide
```bash
# Linux/Mac
bash server/VERIFY_INSTALLATION.sh

# Windows PowerShell
Vérifiez manuellement les fichiers
```

### 3. Redémarrer & Tester

```bash
# Redémarrer
npm start

# Tester
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/dashboard/reports
```

---

## 📊 Les 3 endpoints

```
GET    /dashboard/reports              Signalements filtrés
GET    /dashboard/reports/stats        Stats par statut  
PUT    /dashboard/reports/:id/status   Changer le statut
```

---

## 🔑 Besoin d'un token?

```bash
# 1. Se connecter
curl -X POST http://localhost:5000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cotonou.bj","password":"xxx"}'

# Récupère le token dans la réponse
# {"token": "eyJhbGc..."}

# 2. Utiliser le token
curl -H "Authorization: Bearer eyJhbGc..." \
  http://localhost:5000/dashboard/reports
```

---

## 🐛 Problème?

| Erreur | Cause | Solution |
|--------|-------|----------|
| 401 | Pas de token | `curl -H "Authorization: Bearer TOKEN"` |
| 403 | Token invalide | Nouveau token via login |
| 403 | Rôle insuffisant | Assigner municipal_admin en DB |
| 404 | Route not found | Vérifier import/registration dans server.js |

---

## 📁 Fichiers à lire

| Fichier | Quand? |
|---------|--------|
| INTEGRATION_GUIDE.md | Pour les détails |
| DASHBOARD_COMPLETE.md | Pour apprendre |
| ARCHITECTURE_DIAGRAM.md | Pour comprendre |
| API_EXTENSION.md | Pour étendre |

---

## ✅ C'est prêt!

La solution est **production-ready** et **fully documented**.

👉 Redémarrez le serveur et ça marche! 🚀

