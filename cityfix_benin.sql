-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : jeu. 12 mars 2026 à 14:26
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

-- --------------------------------------------------------

--
-- Structure de la table `director_requests`
--

CREATE TABLE `director_requests` (
  `id` varchar(36) NOT NULL COMMENT 'UUID de la demande',
  `user_id` varchar(36) NOT NULL COMMENT 'Utilisateur qui a fait la demande',
  `category` enum('road','lighting','flood','waste','traffic','water','electricity','infrastructure') NOT NULL COMMENT 'Catégorie d''intervention',
  `department` varchar(255) NOT NULL COMMENT 'Département',
  `commune` varchar(255) NOT NULL COMMENT 'Commune/Ville',
  `status` enum('pending','approved','rejected') DEFAULT 'pending' COMMENT 'Statut de la demande',
  `created_at` timestamp NULL DEFAULT current_timestamp() COMMENT 'Date de création',
  `reviewed_at` timestamp NULL DEFAULT NULL COMMENT 'Date de validation/rejet',
  `reviewed_by` varchar(36) DEFAULT NULL COMMENT 'Super admin qui a validé/rejeté'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `director_requests`
--

INSERT INTO `director_requests` (`id`, `user_id`, `category`, `department`, `commune`, `status`, `created_at`, `reviewed_at`, `reviewed_by`) VALUES
('4ad981ba-fb00-4f22-86e7-c0f35d5e512e', 'ab73cac0-57c6-4e60-b9cb-465deda9770d', 'waste', 'Collines', 'Savalou', 'approved', '2026-03-11 14:56:23', '2026-03-11 14:59:29', 'd693e39f-0d7b-4886-a3df-309b48f416c5'),
('5b7fcb40-947e-432e-8d2f-b1f4587654e7', '23eaafc5-fe5b-444c-8b7d-6d5c414ecdd4', 'infrastructure', 'Couffo', 'Lalo', 'approved', '2026-03-12 13:17:32', '2026-03-12 13:18:24', 'd693e39f-0d7b-4886-a3df-309b48f416c5');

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
('64a9de42-6305-4668-8126-6ff760788228', 'd693e39f-0d7b-4886-a3df-309b48f416c5', 'vino', NULL, NULL, NULL, '2026-03-11 14:41:19', '2026-03-11 14:41:19'),
('7fee69b8-ecaa-4f9c-a18a-0244262101b4', 'ab73cac0-57c6-4e60-b9cb-465deda9770d', 'HOUESSOU maruis', NULL, NULL, 'Savalou', '2026-03-11 14:56:23', '2026-03-11 14:56:23'),
('82f83fde-ea3b-4160-bd36-6e9d1db96ad7', 'fa07e0bd-5278-4133-8daa-dd7756e9d0af', 'pipi', NULL, NULL, NULL, '2026-03-11 16:06:37', '2026-03-11 16:06:37'),
('b88cc418-d014-4769-9f88-cc202da8c338', '35d57c71-ae17-4e6f-8393-bcbda383f6ca', 'JEAN', NULL, NULL, NULL, '2026-03-12 13:20:31', '2026-03-12 13:20:31'),
('bceec8c4-c73c-4a9a-8b9b-d1a2ac12eea5', '23eaafc5-fe5b-444c-8b7d-6d5c414ecdd4', 'houssou paul', NULL, NULL, 'Lalo', '2026-03-12 13:17:32', '2026-03-12 13:17:32');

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
('23eaafc5-fe5b-444c-8b7d-6d5c414ecdd4', 'paul@gmail.com', '$2a$10$5eGDGmdysPtiA0L4W12ewOqUiYtci/CEls50jJc1e..Ivnumc3.um', '2026-03-12 13:17:30', '2026-03-12 13:17:30', 1, 1),
('35d57c71-ae17-4e6f-8393-bcbda383f6ca', 'jean@gmail.com', '$2a$10$WYyCFRvwSIB8tYhydOSwLOfPhTL0UDOBjqHvtNIbRSGnu2D2.hb.i', '2026-03-12 13:20:31', '2026-03-12 13:20:31', 1, 1),
('ab73cac0-57c6-4e60-b9cb-465deda9770d', 'maruis@gmail.com', '$2a$10$aoi4SiZAR3pEcQBAGHU8Z.3azM3HKi3P6pu4uVD4srN0p3sIeVbq6', '2026-03-11 14:56:23', '2026-03-11 14:56:23', 1, 1),
('d693e39f-0d7b-4886-a3df-309b48f416c5', 'vivikoko@gmail.com', '$2a$10$gQv53aSgJJi.Rd/Y7FT6.OJBFwg6EmMgmQc8XAahEzUnAoNpCtcV.', '2026-03-11 14:41:19', '2026-03-11 14:41:19', 1, 1),
('fa07e0bd-5278-4133-8daa-dd7756e9d0af', 'pipi@gmail.com', '$2a$10$hZyfoWoI70Id9ykGtOcIh.xTq.uOgilmz.ITmgTBhbfQ.yCy1n8Ma', '2026-03-11 16:06:36', '2026-03-11 16:06:36', 1, 1);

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
('0120b93a-3c51-4e78-a7fb-fae4607f9bce', '35d57c71-ae17-4e6f-8393-bcbda383f6ca', 'citizen', NULL, '2026-03-12 13:20:31'),
('1237e0cd-5808-4ebb-bff2-c392535a8f95', 'ab73cac0-57c6-4e60-b9cb-465deda9770d', 'municipal_admin', 'Savalou', '2026-03-11 14:56:23'),
('7dbe13ab-2ff6-4dad-8456-b994684c3c41', 'd693e39f-0d7b-4886-a3df-309b48f416c5', 'super_admin', NULL, '2026-03-11 14:41:19'),
('cfe24333-2c0c-4349-85ab-8cdf380643ae', '23eaafc5-fe5b-444c-8b7d-6d5c414ecdd4', 'municipal_admin', 'Lalo', '2026-03-12 13:17:32'),
('eacccf20-d5b4-40a5-9cc1-3a901c0f1117', 'fa07e0bd-5278-4133-8daa-dd7756e9d0af', 'citizen', NULL, '2026-03-11 16:06:38');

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
-- Index pour la table `director_requests`
--
ALTER TABLE `director_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_department` (`department`),
  ADD KEY `idx_commune` (`commune`),
  ADD KEY `director_requests_ibfk_2` (`reviewed_by`);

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
-- Contraintes pour la table `director_requests`
--
ALTER TABLE `director_requests`
  ADD CONSTRAINT `director_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `director_requests_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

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
