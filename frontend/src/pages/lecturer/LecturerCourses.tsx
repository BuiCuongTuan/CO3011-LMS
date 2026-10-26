import { Icon } from "../../components/Icon";
import { CourseCard } from "../../components/cards";
import { useApp } from "../../context/AppContext";
import { useCreateCourse } from "./modals";

export default function LecturerCourses() {
  const { courses, myCourses } = useApp();
  const createCourse = useCreateCourse();
  const mine = courses.filter((c) => myCourses.includes(c.id));
  return (
    <>
      <div className="page-head">
        <div>
          <h3>Môn học phụ trách</h3>
          <p>Các môn bạn đang giảng dạy trong học kỳ 2026.1 — quản lý tài liệu, bài tập và điểm số theo từng môn.</p>
        </div>
        <button className="btn" onClick={createCourse}>
          <Icon name="plus" size={16} /> Tạo môn học mới
        </button>
      </div>
      <div className="grid c2">
        {mine.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
    </>
  );
}
