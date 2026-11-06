import { Link } from 'react-router-dom';

const permissions = [
  ['Quản lý tài khoản, gán vai trò, khóa/mở khóa (A6)', false, false, true],
  ['Xem danh sách và chấm bài nộp file (A10)', false, true, true],
  ['Xem điểm và phản hồi cá nhân (A10)', true, false, false],
] as const;
export default function AdminPerms() {
  return <>
    <div className="page-head"><div><h3>Phân quyền vai trò</h3><p>Quyền được backend kiểm tra trên mỗi yêu cầu. Mỗi tài khoản có một vai trò.</p></div><Link className="btn" to="/admin/users">Gán vai trò cho tài khoản</Link></div>
    <div className="card table-wrap"><table><thead><tr><th>Chức năng</th><th>Sinh viên</th><th>Giảng viên</th><th>Admin</th></tr></thead><tbody>{permissions.map(([label, ...allowed]) => <tr key={label}><td className="cell-main">{label}</td>{allowed.map((value, i) => <td key={i}>{value ? 'Có' : '—'}</td>)}</tr>)}</tbody></table></div>
    <p className="note">Giảng viên chỉ được chấm bài thuộc môn mình phụ trách; sinh viên chỉ được xem bài nộp của chính mình. Đổi vai trò thực hiện tại trang Quản lý tài khoản. Ma trận quyền cố định theo đặc tả LMS.</p>
  </>;
}
