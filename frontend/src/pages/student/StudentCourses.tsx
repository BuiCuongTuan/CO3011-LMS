import { CourseCard } from "../../components/cards";
import { useApp } from "../../context/AppContext";

export default function StudentCourses() {
  const { courses } = useApp();
  return (
    <>
      <div className="page-head">
        <div>
          <h3>Môn học của tôi</h3>
          <p>{courses.length} môn đang học trong học kỳ 2026.1 — bấm vào thẻ môn để xem tài liệu, bài tập và điểm.</p>
        </div>
      </div>
      <div className="grid c2">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
    </>
  );
}
