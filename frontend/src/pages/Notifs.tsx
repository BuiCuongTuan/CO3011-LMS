import { useState } from "react";
import { Icon } from "../components/Icon";
import { NotifItem } from "../components/NotifItem";
import { EmptyIllo } from "../components/art";
import { useApp } from "../context/AppContext";

// Full notifications page (shared by all 3 roles): All/Unread filter,
// mark-all-read, click-through handled by NotifItem.
export default function Notifs() {
  const { notifs, markAllNotifsRead, toast } = useApp();
  const [filter, setFilter] = useState("all");
  const unread = notifs.filter((n) => n.unread).length;
  const list = filter === "unread" ? notifs.filter((n) => n.unread) : notifs;
  return (
    <>
      <div className="page-head">
        <div>
          <h3>Thông báo</h3>
          <p>Thông báo trong ứng dụng: bài tập mới, nhắc hạn nộp và điểm mới. Hệ thống không gửi email cho các sự kiện này.</p>
        </div>
        <button
          className="btn ghost"
          onClick={() => {
            markAllNotifsRead();
            toast("Đã đánh dấu tất cả thông báo là đã đọc.", "check");
          }}
        >
          <Icon name="check" size={15} /> Đánh dấu đã đọc tất cả
        </button>
      </div>
      <div className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
            padding: "12px 16px", borderBottom: "1px solid var(--line)", background: "var(--surface-2)",
          }}
        >
          <div className="nseg" role="tablist" aria-label="Lọc thông báo">
            <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>Tất cả</button>
            <button className={filter === "unread" ? "on" : ""} onClick={() => setFilter("unread")}>
              Chưa đọc{unread ? " (" + unread + ")" : ""}
            </button>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            {notifs.length} thông báo · {unread} chưa đọc
          </span>
        </div>
        {list.length ? (
          list.map((n) => <NotifItem key={n.id} n={n} />)
        ) : filter === "unread" && notifs.length ? (
          <EmptyIllo name="notif" title="Đã đọc hết rồi" sub="Không còn thông báo chưa đọc — hộp thư gọn gàng, đầu óc thảnh thơi." />
        ) : (
          <EmptyIllo name="notif" title="Chưa có thông báo nào" sub="Hộp thư yên ắng lạ thường — có tin mới, hệ thống sẽ gọi bạn ngay." />
        )}
      </div>
    </>
  );
}
