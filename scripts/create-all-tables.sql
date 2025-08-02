-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS student_queries CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS faculty_registrations CASCADE;
DROP TABLE IF EXISTS faculty CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS classes CASCADE;

-- Create students table
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    prn VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100) NOT NULL,
    programme VARCHAR(200) NOT NULL,
    batch VARCHAR(20) NOT NULL,
    admitted_year VARCHAR(50) NOT NULL,
    school VARCHAR(200) NOT NULL,
    face_image_url TEXT,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create faculty table
CREATE TABLE IF NOT EXISTS faculty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100) NOT NULL,
    designation VARCHAR(100) DEFAULT 'Professor',
    employee_id VARCHAR(50) UNIQUE,
    face_image_url TEXT,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create faculty_registrations table
DROP TABLE IF EXISTS faculty_registrations CASCADE;
CREATE TABLE IF NOT EXISTS faculty_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    department VARCHAR(100) NOT NULL,
    verification_code VARCHAR(6) NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '10 minutes')
);

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    faculty_id UUID REFERENCES faculty(id) ON DELETE CASCADE,
    department VARCHAR(100) NOT NULL,
    target_audience VARCHAR(50) NOT NULL,
    target_year INTEGER,
    priority VARCHAR(20) DEFAULT 'normal',
    scheduled_for TIMESTAMP WITH TIME ZONE,
    poster_url TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create assignments table
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    faculty_id UUID REFERENCES faculty(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    assignment_type VARCHAR(50) DEFAULT 'general',
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    max_marks INTEGER DEFAULT 100,
    visibility BOOLEAN DEFAULT true,
    allow_resubmission BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create assignment_submissions table
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    submission_text TEXT,
    file_url TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    marks INTEGER,
    feedback TEXT,
    status VARCHAR(20) DEFAULT 'submitted'
);

-- Create student_queries table
CREATE TABLE IF NOT EXISTS student_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
    subject VARCHAR(255) NOT NULL,
    query_text TEXT NOT NULL,
    query_type VARCHAR(50) DEFAULT 'general',
    priority VARCHAR(20) DEFAULT 'normal',
    status VARCHAR(20) DEFAULT 'open',
    response TEXT,
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create classes table
CREATE TABLE IF NOT EXISTS classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    year INTEGER NOT NULL,
    section VARCHAR(10),
    students_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_faculty_email ON faculty(email);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_faculty_registrations_email ON faculty_registrations(email);
CREATE INDEX idx_announcements_faculty ON announcements(faculty_id);
CREATE INDEX idx_assignments_faculty ON assignments(faculty_id);
CREATE INDEX idx_assignments_class ON assignments(class_id);
CREATE INDEX idx_submissions_assignment ON assignment_submissions(assignment_id);
CREATE INDEX idx_submissions_student ON assignment_submissions(student_id);
CREATE INDEX idx_queries_student ON student_queries(student_id);
CREATE INDEX idx_queries_faculty ON student_queries(faculty_id);
CREATE INDEX idx_classes_name ON classes(name);

-- Insert sample data
INSERT INTO faculty (first_name, last_name, email, phone, department, designation, employee_id) VALUES
('John', 'Smith', 'john.smith@faculty.edu', '9876543210', 'Computer Science', 'Professor', 'FAC001'),
('Sarah', 'Johnson', 'sarah.johnson@faculty.edu', '9876543211', 'Information Technology', 'Associate Professor', 'FAC002'),
('Michael', 'Brown', 'michael.brown@faculty.edu', '9876543212', 'Computer Science', 'Assistant Professor', 'FAC003'),
('Emily', 'Davis', 'emily.davis@faculty.edu', '9876543213', 'Administration', 'Dean', 'FAC004')
ON CONFLICT (email) DO NOTHING;

INSERT INTO students (first_name, last_name, email, phone, prn, department, programme, batch, admitted_year, school) VALUES
('Gaikwad Sanket', 'Sunil', 'sanket.gaikwad@student.edu', '8765432109', '2124UCEM2059', 'Computer Science', 'Computer Science and Engineering', '2024-2028', 'School of Engg. & Tech.', 'School of Engg. & Tech.'),
('Rahul', 'Sharma', 'rahul.sharma@student.edu', '8765432108', '2124UCEM2060', 'Computer Science', 'Computer Science and Engineering', '2024-2028', 'School of Engg. & Tech.', 'School of Engg. & Tech.'),
('Priya', 'Patel', 'priya.patel@student.edu', '8765432107', '2124UCEM2061', 'Information Technology', 'Information Technology', '2024-2028', 'School of Engg. & Tech.', 'School of Engg. & Tech.'),
('Amit', 'Kumar', 'amit.kumar@student.edu', '8765432106', '2124UCEM2062', 'Computer Science', 'Computer Science and Engineering', '2024-2028', 'School of Engg. & Tech.', 'School of Engg. & Tech.')
ON CONFLICT (email) DO NOTHING;

INSERT INTO classes (name, department, year, section, students_count) VALUES
('FY CSE A', 'Computer Science', 1, 'A', 60),
('FY CSE B', 'Computer Science', 1, 'B', 60),
('SY CSE A', 'Computer Science', 2, 'A', 55),
('SY CSE B', 'Computer Science', 2, 'B', 55),
('TY CSE A', 'Computer Science', 3, 'A', 50),
('TY CSE B', 'Computer Science', 3, 'B', 50),
('FY IT A', 'Information Technology', 1, 'A', 45),
('SY IT A', 'Information Technology', 2, 'A', 40)
ON CONFLICT DO NOTHING;

INSERT INTO announcements (title, content, faculty_id, department, target_audience, priority) VALUES
('Welcome to New Semester', 'Welcome students to the new academic semester. Please check your course schedules and prepare for upcoming classes.', 
 (SELECT id FROM faculty WHERE email = 'john.smith@faculty.edu' LIMIT 1), 'Computer Science', 'all', 'high'),
('Assignment Guidelines', 'Please follow the proper format for assignment submissions. Late submissions will not be accepted without prior approval.', 
 (SELECT id FROM faculty WHERE email = 'sarah.johnson@faculty.edu' LIMIT 1), 'Information Technology', 'students', 'normal'),
('Library Hours Extended', 'The library will now be open until 10 PM on weekdays to accommodate student study needs.', 
 (SELECT id FROM faculty WHERE email = 'emily.davis@faculty.edu' LIMIT 1), 'All Departments', 'all', 'normal')
ON CONFLICT DO NOTHING;

INSERT INTO assignments (title, description, faculty_id, class_id, assignment_type, due_date) VALUES
('Data Structures Assignment 1', 'Implement basic data structures including arrays, linked lists, and stacks. Submit your code with proper documentation.',
 (SELECT id FROM faculty WHERE email = 'john.smith@faculty.edu' LIMIT 1), 
 (SELECT id FROM classes WHERE name = 'FY CSE A' LIMIT 1), 'general', NOW() + INTERVAL '7 days'),
('Database Design Project', 'Design a complete database schema for a library management system. Include ER diagrams and normalization.',
 (SELECT id FROM faculty WHERE email = 'sarah.johnson@faculty.edu' LIMIT 1), 
 (SELECT id FROM classes WHERE name = 'SY IT A' LIMIT 1), 'project', NOW() + INTERVAL '14 days')
ON CONFLICT DO NOTHING;
