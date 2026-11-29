CREATE DATABASE IF NOT EXISTS pulseboard_db;
USE pulseboard_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('member', 'lead', 'admin') NOT NULL DEFAULT 'member',
  squad VARCHAR(80) NOT NULL DEFAULT 'Core Platform',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE standups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  standup_date DATE NOT NULL,
  yesterday_work TEXT NOT NULL,
  today_plan TEXT NOT NULL,
  mood ENUM('green', 'yellow', 'red') NOT NULL DEFAULT 'green',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_standups_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_user_standup_date (user_id, standup_date),
  INDEX idx_standup_date (standup_date)
);

CREATE TABLE blockers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  standup_id INT NULL,
  reported_by INT NOT NULL,
  assigned_to INT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  status ENUM('open', 'in_progress', 'resolved') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  CONSTRAINT fk_blockers_standup FOREIGN KEY (standup_id) REFERENCES standups(id) ON DELETE SET NULL,
  CONSTRAINT fk_blockers_reporter FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_blockers_assignee FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_blocker_status_severity (status, severity),
  INDEX idx_blocker_created (created_at)
);

-- Seed sample users (password for all: "PulsePass123!")
INSERT INTO users (name, email, password_hash, role, squad) VALUES
('Aarav Sharma', 'aarav@pulseboard.dev', '$2b$10$CwTycUXWue0N6NicStjR4.9z1xG.6w8nU6e5tN2L2yX8mK6vZ1n2W', 'lead', 'Core Platform'),
('Meera Nair', 'meera@pulseboard.dev', '$2b$10$CwTycUXWue0N6NicStjR4.9z1xG.6w8nU6e5tN2L2yX8mK6vZ1n2W', 'member', 'Core Platform'),
('Rohan Verma', 'rohan@pulseboard.dev', '$2b$10$CwTycUXWue0N6NicStjR4.9z1xG.6w8nU6e5tN2L2yX8mK6vZ1n2W', 'admin', 'Platform Ops');
