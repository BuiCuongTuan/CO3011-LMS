-- Classes within a course/semester. Course membership remains the access boundary.
CREATE TABLE IF NOT EXISTS course_classes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (course_id, code),
    UNIQUE (id, course_id)
);

CREATE TABLE IF NOT EXISTS class_members (
    class_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    PRIMARY KEY (class_id, user_id),
    FOREIGN KEY (class_id, course_id) REFERENCES course_classes(id, course_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id, user_id) REFERENCES course_members(course_id, user_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS class_members_course_user_idx ON class_members(course_id, user_id);
