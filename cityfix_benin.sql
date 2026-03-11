-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 11 mars 2026 à 09:20
-- Version du serveur : 11.6.2-MariaDB
-- Version de PHP : 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `cityfix_benin`
--

-- --------------------------------------------------------

--
-- Structure de la table `comments`
--

CREATE TABLE `comments` (
  `id` varchar(36) NOT NULL COMMENT 'UUID du commentaire',
  `report_id` varchar(36) NOT NULL COMMENT 'Lié au signalement',
  `user_id` varchar(36) NOT NULL COMMENT 'Qui a commenté',
  `content` longtext NOT NULL COMMENT 'Texte du commentaire',
  `is_admin_comment` tinyint(1) DEFAULT 0 COMMENT 'Si c''est un commentaire admin',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp() COMMENT 'Dernière modification'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `comments`
--

INSERT INTO `comments` (`id`, `report_id`, `user_id`, `content`, `is_admin_comment`, `created_at`, `updated_at`) VALUES
('590e8400-e29b-41d4-a716-446655440001', '580e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'Moi aussi j\'ai remarqué ce problème, il est vraiment grave!', 0, '2026-03-09 15:43:47', '2026-03-09 15:43:47'),
('590e8400-e29b-41d4-a716-446655440002', '580e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440003', 'Nous avons pris en charge ce dossier. Travaux prévus la semaine prochaine.', 1, '2026-03-09 15:43:47', '2026-03-09 15:43:47'),
('590e8400-e29b-41d4-a716-446655440003', '580e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', 'Cela doit être une priorité absolue!', 0, '2026-03-09 15:43:47', '2026-03-09 15:43:47'),
('590e8400-e29b-41d4-a716-446655440004', '580e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'Problème aussi sur la route à côté', 0, '2026-03-09 15:43:47', '2026-03-09 15:43:47'),
('590e8400-e29b-41d4-a716-446655440005', '580e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'Merci pour la réparation rapide!', 0, '2026-03-09 15:43:47', '2026-03-09 15:43:47');

-- --------------------------------------------------------

--
-- Structure de la table `profiles`
--

CREATE TABLE `profiles` (
  `id` varchar(36) NOT NULL COMMENT 'UUID du profil',
  `user_id` varchar(36) NOT NULL COMMENT 'Lié à l''utilisateur',
  `full_name` varchar(255) NOT NULL COMMENT 'Nom complet',
  `avatar_url` varchar(500) DEFAULT NULL COMMENT 'URL de la photo profil',
  `phone` varchar(20) DEFAULT NULL COMMENT 'Numéro de téléphone',
  `city` varchar(255) DEFAULT NULL COMMENT 'Ville de l''utilisateur',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp() COMMENT 'Dernière modification'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `profiles`
--

INSERT INTO `profiles` (`id`, `user_id`, `full_name`, `avatar_url`, `phone`, `city`, `created_at`, `updated_at`) VALUES
('560e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Marco Mendes', NULL, '+229 95 12 34 56', 'Cotonou', '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('560e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'Marie Hounkpodji', NULL, '+229 94 56 78 90', 'Abomey-Calavi', '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('560e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'Admin CityFix', NULL, '+229 98 00 00 00', 'Cotonou', '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('560e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440004', 'Jean Dupont', NULL, '+229 97 11 22 33', 'Parakou', '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('812bd189-49ae-418c-b82b-3620b321774c', '41baee96-6dda-410c-a589-f2835863d19d', 'vino', NULL, NULL, NULL, '2026-03-10 22:17:56', '2026-03-10 22:17:56');

-- --------------------------------------------------------

--
-- Structure de la table `reports`
--

CREATE TABLE `reports` (
  `id` varchar(36) NOT NULL COMMENT 'UUID du signalement',
  `user_id` varchar(36) NOT NULL COMMENT 'Qui a signalé',
  `title` varchar(255) NOT NULL COMMENT 'Titre du signalement',
  `description` longtext NOT NULL COMMENT 'Description détaillée',
  `category` enum('road','lighting','flood','waste','traffic','water','electricity','infrastructure') NOT NULL COMMENT 'Catégorie du problème',
  `status` enum('reported','in_progress','resolved','rejected') DEFAULT 'reported' COMMENT 'État du signalement',
  `address` varchar(500) NOT NULL COMMENT 'Adresse du problème',
  `city` varchar(255) NOT NULL COMMENT 'Ville',
  `latitude` decimal(10,8) NOT NULL COMMENT 'Latitude GPS',
  `longitude` decimal(11,8) NOT NULL COMMENT 'Longitude GPS',
  `image_url` varchar(500) DEFAULT NULL COMMENT 'URL de la photo du problème',
  `assigned_to` varchar(36) DEFAULT NULL COMMENT 'Assigné à (admin)',
  `votes_count` int(11) DEFAULT 0 COMMENT 'Nombre de votes/support',
  `comments_count` int(11) DEFAULT 0 COMMENT 'Nombre de commentaires',
  `resolved_at` timestamp NULL DEFAULT NULL COMMENT 'Date de résolution',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp() COMMENT 'Dernière modification'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `reports`
--

INSERT INTO `reports` (`id`, `user_id`, `title`, `description`, `category`, `status`, `address`, `city`, `latitude`, `longitude`, `image_url`, `assigned_to`, `votes_count`, `comments_count`, `resolved_at`, `created_at`, `updated_at`) VALUES
('580e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Route dégradée', 'La route à Cotonou près de la gare est en très mauvais état avec des nids de poule importants', 'road', 'reported', 'Avenue Jean Paul II, Cotonou', 'Cotonou', 6.49533000, 2.43833000, NULL, NULL, 5, 2, NULL, '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('580e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'Éclairage public défaillant', 'Les lampadaires de la rue ne fonctionnent plus depuis 2 semaines', 'lighting', 'in_progress', 'Rue de la Gare, Abomey-Calavi', 'Abomey-Calavi', 6.45611000, 2.34056000, NULL, '550e8400-e29b-41d4-a716-446655440004', 3, 1, NULL, '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('580e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'Inondation zone habitée', 'Les pluies ont causé une inondation dans le quartier qui affecte 20+ familles', 'flood', 'reported', 'Quartier Akodessewa, Cotonou', 'Cotonou', 6.50278000, 2.45139000, NULL, NULL, 12, 5, NULL, '2026-03-09 15:43:46', '2026-03-09 15:43:46'),
('580e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'Tuyauterie eau cassée', 'Une conduite d\'eau principale est rompue causant du gaspillage', 'water', 'resolved', 'Avenue de la Paix, Abomey-Calavi', 'Abomey-Calavi', 6.44889000, 2.32639000, NULL, '550e8400-e29b-41d4-a716-446655440004', 8, 3, NULL, '2026-03-09 15:43:46', '2026-03-09 15:43:46');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` varchar(36) NOT NULL COMMENT 'UUID de l''utilisateur',
  `email` varchar(255) NOT NULL COMMENT 'Email unique',
  `password_hash` varchar(255) NOT NULL COMMENT 'Mot de passe hashé (bcrypt)',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp() COMMENT 'Dernière modification',
  `is_active` tinyint(1) DEFAULT 1 COMMENT 'Compte actif ou non',
  `email_verified` tinyint(1) DEFAULT 0 COMMENT 'Email vérifié'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `created_at`, `updated_at`, `is_active`, `email_verified`) VALUES
('41baee96-6dda-410c-a589-f2835863d19d', 'vivikoko@gmail.com', '$2a$10$iFFY8hweRMtgQ4vNANeTyOvQwg2R4kMpnd6nlRyGWIFeCGuN3GZ6i', '2026-03-10 22:17:55', '2026-03-10 22:17:55', 1, 1),
('550e8400-e29b-41d4-a716-446655440001', 'marco@example.com', '$2b$10$hashedpassword1', '2026-03-09 15:43:46', '2026-03-09 15:43:46', 1, 1),
('550e8400-e29b-41d4-a716-446655440002', 'marie@example.com', '$2b$10$hashedpassword2', '2026-03-09 15:43:46', '2026-03-09 15:43:46', 1, 1),
('550e8400-e29b-41d4-a716-446655440003', 'admin@cityfix.com', '$2b$10$hashedpassword3', '2026-03-09 15:43:46', '2026-03-09 15:43:46', 1, 1),
('550e8400-e29b-41d4-a716-446655440004', 'jean.dupont@example.com', '$2b$10$hashedpassword4', '2026-03-09 15:43:46', '2026-03-09 15:43:46', 1, 1);

-- --------------------------------------------------------

--
-- Structure de la table `user_roles`
--

CREATE TABLE `user_roles` (
  `id` varchar(36) NOT NULL COMMENT 'UUID du rôle',
  `user_id` varchar(36) NOT NULL COMMENT 'Lié à l''utilisateur',
  `role` enum('citizen','municipal_admin','super_admin') DEFAULT 'citizen' COMMENT 'Type de rôle',
  `city` varchar(255) DEFAULT NULL COMMENT 'Ville responsable (pour les admins)',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `user_roles`
--

INSERT INTO `user_roles` (`id`, `user_id`, `role`, `city`, `created_at`) VALUES
('570e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'super_admin', NULL, '2026-03-09 15:43:46'),
('570e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'citizen', NULL, '2026-03-09 15:43:46'),
('570e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'citizen', 'Cotonou', '2026-03-09 15:43:46'),
('570e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440004', 'municipal_admin', 'Parakou', '2026-03-09 15:43:46'),
('ade08c06-61ce-4e49-9f66-7c8a97f10e8e', '41baee96-6dda-410c-a589-f2835863d19d', 'citizen', NULL, '2026-03-10 22:17:56');

-- --------------------------------------------------------

--
-- Structure de la table `votes`
--

CREATE TABLE `votes` (
  `id` varchar(36) NOT NULL COMMENT 'UUID du vote',
  `report_id` varchar(36) NOT NULL COMMENT 'Lié au signalement',
  `user_id` varchar(36) NOT NULL COMMENT 'Qui a voté',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date du vote'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `votes`
--

INSERT INTO `votes` (`id`, `report_id`, `user_id`, `created_at`) VALUES
('5a0e8400-e29b-41d4-a716-446655440001', '580e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', '2026-03-09 15:43:47'),
('5a0e8400-e29b-41d4-a716-446655440002', '580e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440004', '2026-03-09 15:43:47'),
('5a0e8400-e29b-41d4-a716-446655440003', '580e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', '2026-03-09 15:43:47'),
('5a0e8400-e29b-41d4-a716-446655440004', '580e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', '2026-03-09 15:43:47'),
('5a0e8400-e29b-41d4-a716-446655440005', '580e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', '2026-03-09 15:43:47'),
('5a0e8400-e29b-41d4-a716-446655440006', '580e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '2026-03-09 15:43:47');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_report_id` (`report_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Index pour la table `profiles`
--
ALTER TABLE `profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_city` (`city`);

--
-- Index pour la table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assigned_to` (`assigned_to`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_city` (`city`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`);

--
-- Index pour la table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_city` (`city`);

--
-- Index pour la table `votes`
--
ALTER TABLE `votes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_vote` (`report_id`,`user_id`),
  ADD KEY `idx_report_id` (`report_id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `profiles`
--
ALTER TABLE `profiles`
  ADD CONSTRAINT `profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `votes`
--
ALTER TABLE `votes`
  ADD CONSTRAINT `votes_ibfk_1` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `votes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
