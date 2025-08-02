-- Create assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    class_id VARCHAR(50) NOT NULL,
    faculty_id UUID,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    max_marks INTEGER DEFAULT 100,
    assignment_type VARCHAR(50) DEFAULT 'general',
    allowed_file_types TEXT[],
    word_limit INTEGER,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    visibility BOOLEAN DEFAULT true,
    allow_late_submission BOOLEAN DEFAULT false,
    allow_resubmission BOOLEAN DEFAULT false,
    enable_plagiarism_check BOOLEAN DEFAULT false,
    allow_group_submission BOOLEAN DEFAULT false,
    rubric JSONB,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create assignment_resources table if it doesn't exist
CREATE TABLE IF NOT EXISTS assignment_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    url TEXT,
    file_type VARCHAR(50),
    file_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create assignment_submissions table if it doesn't exist
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL,
    content TEXT,
    status VARCHAR(20) DEFAULT 'submitted',
    grade VARCHAR(10),
    feedback TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    graded_at TIMESTAMP WITH TIME ZONE,
    graded_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert some sample assignments for testing
INSERT INTO assignments (title, description, class_id, due_date, max_marks) VALUES
('Introduction to Programming', 'Write a simple Hello World program in your preferred language', '1', NOW() + INTERVAL '7 days', 50),
('Data Structures Assignment', 'Implement a binary search tree with basic operations', '1', NOW() + INTERVAL '14 days', 100),
('Web Development Project', 'Create a responsive website using HTML, CSS, and JavaScript', '2', NOW() + INTERVAL '21 days', 150)
ON CONFLICT (id) DO NOTHING;
