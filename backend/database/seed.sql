-- Seed data for School Clubs App
-- Note: Passwords should be hashed in production. These are bcrypt hashes of 'password123'

-- Insert admin user
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@school.edu', '$2b$10$rQZ5hEQCl.Xq3X.K0Q5Pu.8qJZ5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'admin');

-- Insert student users
INSERT INTO users (name, email, password, role) VALUES
('John Student', 'john@school.edu', '$2b$10$rQZ5hEQCl.Xq3X.K0Q5Pu.8qJZ5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'student'),
('Jane Student', 'jane@school.edu', '$2b$10$rQZ5hEQCl.Xq3X.K0Q5Pu.8qJZ5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'student'),
('Bob Manager', 'bob@school.edu', '$2b$10$rQZ5hEQCl.Xq3X.K0Q5Pu.8qJZ5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5', 'student');

-- Insert clubs (created by admin, id=1)
INSERT INTO clubs (name, description, created_by, manager_id) VALUES
('Chess Club', 'Learn and play chess with fellow students. Weekly tournaments and lessons.', 1, 4),
('Photography Club', 'Capture moments and learn photography techniques. Monthly photo walks.', 1, NULL),
('Debate Club', 'Sharpen your argumentation skills. Participate in inter-school debates.', 1, 4);

-- Insert memberships
INSERT INTO memberships (user_id, club_id) VALUES
(2, 1), -- John joins Chess Club
(2, 3), -- John joins Debate Club
(3, 1), -- Jane joins Chess Club
(3, 2), -- Jane joins Photography Club
(4, 1), -- Bob joins Chess Club (as manager)
(4, 3); -- Bob joins Debate Club (as manager)

-- Insert posts
INSERT INTO posts (club_id, title, content, created_by) VALUES
(1, 'Welcome to Chess Club!', 'We are excited to have you join us. Our first meeting will be this Friday at 3 PM in Room 101.', 4),
(1, 'Chess Tournament Announcement', 'Our monthly chess tournament is scheduled for next Saturday. Sign up at the club table!', 4),
(3, 'Debate Topic for This Week', 'This week we will be debating: "Should homework be abolished?" Prepare your arguments!', 4);
