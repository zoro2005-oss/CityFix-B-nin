-- CityFix Benin — export converti de MariaDB/MySQL vers PostgreSQL
-- Généré à partir de cityfix_benin.sql
-- Import : psql "DATABASE_URL" < cityfix_benin_postgres.sql

BEGIN;

-- Les ENUM MySQL sont représentés ici par TEXT + contraintes CHECK.

CREATE TABLE users (
  id varchar(36) NOT NULL,
  email varchar(255) NOT NULL,
  password_hash varchar(255) NOT NULL,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
  is_active boolean DEFAULT true,
  email_verified boolean DEFAULT false,
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_email_key UNIQUE (email)
);

CREATE TABLE profiles (
  id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  full_name varchar(255) NOT NULL,
  avatar_url varchar(500),
  phone varchar(20),
  city varchar(255),
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_user_id_key UNIQUE (user_id),
  CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE user_roles (
  id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  role text DEFAULT 'citizen',
  city varchar(255),
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT user_roles_pkey PRIMARY KEY (id),
  CONSTRAINT user_roles_role_check CHECK (role IN ('citizen', 'municipal_admin', 'super_admin')),
  CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE reports (
  id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  title varchar(255) NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  status text DEFAULT 'reported',
  address varchar(500) NOT NULL,
  city varchar(255) NOT NULL,
  latitude numeric(10,8) NOT NULL,
  longitude numeric(11,8) NOT NULL,
  image_url text DEFAULT NULL,
  audio_url text DEFAULT NULL,
  assigned_to varchar(36) DEFAULT NULL,
  votes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  resolved_at timestamp DEFAULT NULL,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
  rejection_reason text DEFAULT NULL,
  rejection_count integer DEFAULT 0,
  claimed_by integer DEFAULT NULL,
  feedback_token varchar(36) DEFAULT NULL,
  citizen_confirmed boolean DEFAULT NULL,
  CONSTRAINT reports_pkey PRIMARY KEY (id),
  CONSTRAINT reports_category_check CHECK (category IN ('road', 'lighting', 'flood', 'waste', 'traffic', 'water', 'electricity', 'infrastructure')),
  CONSTRAINT reports_status_check CHECK (status IN ('pending', 'reported', 'in_progress', 'confirmed', 'resolved', 'rejected')),
  CONSTRAINT reports_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT reports_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE comments (
  id varchar(36) NOT NULL,
  report_id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  content text NOT NULL,
  is_admin_comment boolean DEFAULT false,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT comments_pkey PRIMARY KEY (id),
  CONSTRAINT comments_report_id_fkey FOREIGN KEY (report_id) REFERENCES reports (id) ON DELETE CASCADE,
  CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE director_requests (
  id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  category text NOT NULL,
  department varchar(255) NOT NULL,
  commune varchar(255) NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  reviewed_at timestamp DEFAULT NULL,
  reviewed_by varchar(36) DEFAULT NULL,
  rejection_reason text DEFAULT NULL,
  CONSTRAINT director_requests_pkey PRIMARY KEY (id),
  CONSTRAINT director_requests_category_check CHECK (category IN ('road', 'lighting', 'flood', 'waste', 'traffic', 'water', 'electricity', 'infrastructure')),
  CONSTRAINT director_requests_status_check CHECK (status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT director_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT director_requests_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE votes (
  id varchar(36) NOT NULL,
  report_id varchar(36) NOT NULL,
  user_id varchar(36) NOT NULL,
  created_at timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT votes_pkey PRIMARY KEY (id),
  CONSTRAINT votes_unique_vote UNIQUE (report_id, user_id),
  CONSTRAINT votes_report_id_fkey FOREIGN KEY (report_id) REFERENCES reports (id) ON DELETE CASCADE,
  CONSTRAINT votes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Données existantes

INSERT INTO users (id, email, password_hash, created_at, updated_at, is_active, email_verified) VALUES
('6880c6e9-558a-4f2e-b840-d1e51895d95d', 'zorokpoviessi@gmail.com', '$2a$10$lKHibjMDE2c2nnp4I4kE1ZewLBqTIyR63/SA7DmkkLvl37lcfrDc9a', '2026-11-29 12:48:55', '2026-11-29 12:48:55', true, true),
('756be48c-b4d8-4b55-8fa2-6f1f57efb97e', 'luffykpoviessi@gmail.com', '$2a$10$xenySrhqfMhfdaGVr01R4Of76sE9NAOwDis3Iyw5DVVVxxr2g4ah.', '2026-11-29 12:50:54', '2026-11-29 12:50:54', true, true),
('7ec907d8-6e97-4c61-b179-3bedad7f9a1c', 'cherykpoviessi@gmail.com', '$2a$10$bHJXtYVfqYTK2fhIEMk9T.I.Kt6ioERiLo2/F0wXIywK0dPCneGcm', '2026-03-21 23:27:05', '2026-04-29 16:01:07', true, true);

INSERT INTO profiles (id, user_id, full_name, avatar_url, phone, city, created_at, updated_at) VALUES
('03dd0010-6af6-4567-a0fd-a8f93ffccd89', '6880c6e9-558a-4f2e-b840-d1e51895d95d', 'zoro', NULL, NULL, NULL, '2026-11-29 12:48:55', '2026-11-29 12:48:55'),
('cd9b580a-3b3e-4c22-8d5f-de6383712839', '7ec907d8-6e97-4c61-b179-3bedad7f9a1c', 'chery', NULL, NULL, NULL, '2026-03-21 23:27:05', '2026-03-21 23:27:05'),
('d21087f0-159e-4ef3-a5d2-ee401e00d150', '756be48c-b4d8-4b55-8fa2-6f1f57efb97e', 'luffy KPOVIESSI', NULL, NULL, 'Cotonou', '2026-11-29 12:50:54', '2026-11-29 12:50:54');

INSERT INTO user_roles (id, user_id, role, city, created_at) VALUES
('5bf2765a-46f9-4b0c-9b7f-46d79c04e83f', '6880c6e9-558a-4f2e-b840-d1e51895d95d', 'citizen', NULL, '2026-11-29 12:48:55'),
('ccd2d95d-d304-4068-b390-fe6123f19e50', '756be48c-b4d8-4b55-8fa2-6f1f57efb97e', 'municipal_admin', 'Cotonou', '2026-11-29 12:50:54'),
('ef69e094-e7f3-4531-a9e2-575e9ea90a71', '7ec907d8-6e97-4c61-b179-3bedad7f9a1c', 'super_admin', NULL, '2026-03-21 23:27:05');

INSERT INTO reports (id, user_id, title, description, category, status, address, city, latitude, longitude, image_url, audio_url, assigned_to, votes_count, comments_count, resolved_at, created_at, updated_at, rejection_reason, rejection_count, claimed_by, feedback_token, citizen_confirmed) VALUES
('a474e76a-ef67-4ea0-b388-cf9ae27097eb', '6880c6e9-558a-4f2e-b840-d1e51895d95d', 'routes mal faire ', 'c''est vers la feux de cinecorde', 'road', 'resolved', 'Akpakpa', 'Cotonou', 6.36540000, 2.41830000, 'uploads/images/4f31a8f5541356e6ee2ab6e596a49913.jpg', NULL, '756be48c-b4d8-4b55-8fa2-6f1f57efb97e', 1, 1, NULL, '2026-11-29 12:57:10', '2026-11-29 13:19:05', NULL, 0, NULL, NULL, true);

INSERT INTO comments (id, report_id, user_id, content, is_admin_comment, created_at, updated_at) VALUES
('6fdac03d-5e45-4d1d-b5fb-aa9427dff2c9', 'a474e76a-ef67-4ea0-b388-cf9ae27097eb', '6880c6e9-558a-4f2e-b840-d1e51895d95d', 'oui c''est vrai', false, '2026-11-29 13:19:01', '2026-11-29 13:19:01');

INSERT INTO director_requests (id, user_id, category, department, commune, status, created_at, reviewed_at, reviewed_by, rejection_reason) VALUES
('78c28821-ebed-44f5-b41a-766f93d0fde9', '756be48c-b4d8-4b55-8fa2-6f1f57efb97e', 'road', 'Littoral', 'Cotonou', 'approved', '2026-11-29 12:50:54', '2026-11-29 12:51:47', '7ec907d8-6e97-4c61-b179-3bedad7f9a1c', NULL);

INSERT INTO votes (id, report_id, user_id, created_at) VALUES
('73de6430-ebf7-11f1-b15f-3423872e6b4b', 'a474e76a-ef67-4ea0-b388-cf9ae27097eb', '6880c6e9-558a-4f2e-b840-d1e51895d95d', '2026-11-29 13:19:05');

-- Index complémentaires
CREATE INDEX idx_comments_report_id ON comments (report_id);
CREATE INDEX idx_comments_user_id ON comments (user_id);
CREATE INDEX idx_comments_created_at ON comments (created_at);
CREATE INDEX idx_director_requests_user_id ON director_requests (user_id);
CREATE INDEX idx_director_requests_status ON director_requests (status);
CREATE INDEX idx_director_requests_department ON director_requests (department);
CREATE INDEX idx_director_requests_commune ON director_requests (commune);
CREATE INDEX idx_profiles_city ON profiles (city);
CREATE INDEX idx_reports_assigned_to ON reports (assigned_to);
CREATE INDEX idx_reports_status ON reports (status);
CREATE INDEX idx_reports_city ON reports (city);
CREATE INDEX idx_reports_category ON reports (category);
CREATE INDEX idx_reports_user_id ON reports (user_id);
CREATE INDEX idx_reports_created_at ON reports (created_at);
CREATE INDEX idx_reports_feedback_token ON reports (feedback_token);
CREATE INDEX idx_user_roles_user_id ON user_roles (user_id);
CREATE INDEX idx_user_roles_role ON user_roles (role);
CREATE INDEX idx_user_roles_city ON user_roles (city);
CREATE INDEX idx_votes_report_id ON votes (report_id);
CREATE INDEX idx_votes_user_id ON votes (user_id);

COMMIT;
