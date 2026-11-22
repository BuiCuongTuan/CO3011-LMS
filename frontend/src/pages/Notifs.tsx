import { useState } from "react";
import { Icon } from "../components/Icon";
import { NotifItem } from "../components/NotifItem";
import { EmptyIllo } from "../components/art";
import { useApp } from "../context/AppContext";

const PAGE_SIZE = 50;

// Full notifications page (shared by all 3 roles): All/Unread filter,
// mark-all-read, click-through handled by NotifItem.
export default function Notifs() {
  const {
    notifs,
    unreadNotifCount,
    notifTotal,
    notifsLoading,
    notifError,
    reloadNotifications,
    markAllNotifsRead,
  } = useApp();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const unread = unreadNotifCount ?? notifs.filter((n) => n.unread).length;
  const total = Math.max(notifTotal ?? 0, notifs.length);
  const list = filter === "unread" ? notifs.filter((n) => n.unread) : notifs;
  const hasMore = notifs.length < (notifTotal ?? 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h3>Thông báo</h3>
          <p>Thông báo trong ứng dụng: bài tập mới, nhắc hạn nộp và điểm mới. Hệ thống không gửi email cho các sự kiện này.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            className="btn ghost"
            disabled={notifsLoading}
            onClick={() => reloadNotifications?.({ page: 1, pageSize: PAGE_SIZE }).catch(() => undefined)}
          >
            Tải lại
          </button>
          <button
            className="btn ghost"
            disabled={unread === 0}
            onClick={() => markAllNotifsRead()}
          >
            <Icon name="check" size={15} /> Đánh dấu đã đọc tất cả
          </button>
        </div>
      </div>
      {notifError ? (
        <p role="alert" className="note-box" style={{ marginBottom: 14 }}>{notifError}</p>
      ) : null}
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
            {total} thông báo · {unread} chưa đọc
          </span>
        </div>
        {notifsLoading && !notifs.length ? (
          <div style={{ padding: 24, fontSize: 14, color: "var(--muted)" }} role="status">Đang tải thông báo…</div>
        ) : list.length || (filter === "unread" && unread > 0 && hasMore) ? (
          <>
            {list.map((n) => <NotifItem key={n.id} n={n} />)}
            {!list.length ? (
              <div style={{ padding: "18px 16px", fontSize: 13.5, color: "var(--muted)", textAlign: "center" }}>
                Không có thông báo chưa đọc trong {notifs.length} thông báo mới nhất.
              </div>
            ) : null}
            {hasMore ? (
              <div style={{ padding: "12px 16px", borderTop: "1px solid var(--line)", textAlign: "center" }}>
                <button
                  className="btn ghost sm"
                  disabled={notifsLoading}
                  onClick={() =>
                    reloadNotifications?.({
                      page: Math.floor(notifs.length / PAGE_SIZE) + 1,
                      pageSize: PAGE_SIZE,
                      append: true,
                    }).catch(() => undefined)
                  }
                >
                  {notifsLoading ? "Đang tải..." : "Tải thêm thông báo"}
                </button>
              </div>
            ) : null}
          </>
        ) : filter === "unread" && total > 0 ? (
          <EmptyIllo name="notif" title="Đã đọc hết rồi" sub="Không còn thông báo chưa đọc — hộp thư gọn gàng, đầu óc thảnh thơi." />
        ) : (
          <EmptyIllo name="notif" title="Chưa có thông báo nào" sub="Hộp thư yên ắng lạ thường — có tin mới, hệ thống sẽ gọi bạn ngay." />
        )}
      </div>
    </>
  );
}
