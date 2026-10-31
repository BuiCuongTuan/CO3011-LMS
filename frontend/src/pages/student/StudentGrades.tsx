import { TypeTile } from "../../components/ui";
import { EmptyIllo } from "../../components/art";
import { useApp } from "../../context/AppContext";
import { fmtScore, scoreClass } from "../../data/helpers";

export default function StudentGrades() {
  const { assignments, courses } = useApp();
  const graded = assignments.filter((a) => a.mine.state === "graded");
  const avg = graded.length ? graded.reduce((s, a) => s + ((a.mine.score ?? 0) / a.max) * 10, 0) / graded.length : 0;
  const avgR = Math.round(avg * 10) / 10;
  const courseCount = new Set(graded.map((a) => a.course)).size;
  const best = graded.length ? Math.round(Math.max(...graded.map((a) => ((a.mine.score ?? 0) / a.max) * 10)) * 10) / 10 : 0;
  const band = avg >= 8 ? "Giỏi" : avg >= 6.5 ? "Khá" : avg >= 5 ? "Trung bình" : "Cần cố gắng thêm";
  const pct = Math.max(0, Math.min(100, avg * 10));
  let delay = 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h3>Điểm &amp; phản hồi</h3>
          <p>Kết quả và nhận xét của giảng viên cho từng bài làm — lưu vết đầy đủ, xem lại bất cứ lúc nào.</p>
        </div>
      </div>
      {graded.length > 0 && (
        <div className="grade-hero">
          <div className="gh-num">
            <span className="caption">Điểm trung bình</span>
            <div className="big-num">
              {fmtScore(avgR)}
              <span className="gh-max">/10</span>
            </div>
            <span className="gh-band">Xếp loại học lực: <b>{band}</b></span>
          </div>
          <div className="gh-side">
            <div className="gscale">
              <div className="gscale-track">
                <div className="gscale-fill" style={{ width: pct + "%" }} />
                <span className="gscale-dot" style={{ left: pct + "%" }} />
              </div>
              <div className="gscale-ticks"><span>0</span><span>5</span><span>10</span></div>
            </div>
            <div className="gh-stats">
              <div className="k"><b>{graded.length}</b><span>Bài đã chấm</span></div>
              <div className="k"><b>{courseCount}</b><span>Môn học có điểm</span></div>
              <div className="k"><b>{fmtScore(best)}</b><span>Điểm cao nhất</span></div>
            </div>
            <p className="gh-note">Nhận xét chi tiết của giảng viên nằm ở từng thẻ bên dưới — đọc kỹ phần góp ý để bài sau làm tốt hơn nhé.</p>
          </div>
        </div>
      )}
      {graded.length ? (
        courses
          .filter((c) => graded.some((a) => a.course === c.id))
          .map((c) => {
            const items = graded.filter((a) => a.course === c.id);
            const cAvg = Math.round((items.reduce((s, a) => s + ((a.mine.score ?? 0) / a.max) * 10, 0) / items.length) * 10) / 10;
            return (
              <div key={c.id}>
                <div className="mat-group-head">
                  <span className="mg-label">{c.code} · {c.name}</span>
                  <span className="mg-count">{items.length} bài · điểm TB {fmtScore(cAvg)}</span>
                </div>
                {items.map((a) => {
                  const d = delay;
                  delay += 60;
                  return (
                    <div className="grade-card" key={a.id} style={{ animationDelay: d + "ms" }}>
                      <div className="grade-main">
                        <div className="grade-meta">
                          <TypeTile type={a.type} />
                          <span>{a.type === "quiz" ? "Trắc nghiệm · chấm tự động" : "Nộp file"}</span>
                          <span className="msep" />
                          <span>{c.code}</span>
                          <span className="msep" />
                          <span className={"g-status" + (a.mine.late ? " late" : "")}>
                            <span className="sdot" />
                            {a.mine.late ? "Nộp trễ" : "Đúng hạn"}
                          </span>
                        </div>
                        <h4 className="grade-title">{a.title}</h4>
                        <div className="grade-sub">Nộp lúc {a.mine.when} · GV {c.lecturer}</div>
                        {a.mine.feedback ? (
                          <div className="feedback-box" style={{ marginTop: 13 }}>
                            <b>Phản hồi:</b> {a.mine.feedback}
                          </div>
                        ) : null}
                      </div>
                      <div className="grade-score">
                        <div className={"score gs-num " + scoreClass(a.mine.score)}>{fmtScore(a.mine.score)}</div>
                        <div className="gs-max">/ {a.max} điểm</div>
                        <div className="gscore-bar">
                          <span className={scoreClass(a.mine.score)} style={{ width: Math.round(((a.mine.score ?? 0) / a.max) * 100) + "%" }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
      ) : (
        <EmptyIllo name="grades" title="Chưa có điểm nào" sub="Điểm sẽ hiện ở đây ngay khi giảng viên chấm xong bài đầu tiên — kiên nhẫn chút nhé." />
      )}
    </>
  );
}
