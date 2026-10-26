// Mock data mirrored from the original lms-ui app.
import type { AdminUser, Assignment, Course, Material, Notification, PeopleByRole, QuizQuestion } from "../types";

export const PEOPLE: PeopleByRole = {
 "student": {
  "name": "Nguyễn",
  "id": "SV · MSSV 2211045",
  "email": "nguyen@hcmut.edu.vn",
  "av": "av-1",
  "code": "2211045",
  "codeLabel": "MSSV",
  "unit": "Khoa Khoa học & Kỹ thuật Máy tính",
  "cls": "MT22KHM1"
 },
 "lecturer": {
  "name": "Nguyễn Minh Tâm",
  "id": "GV · Khoa KH&KT Máy tính",
  "email": "tam.nguyenminh@hcmut.edu.vn",
  "av": "av-2",
  "code": "GV0142",
  "codeLabel": "MSGV",
  "unit": "Khoa Khoa học & Kỹ thuật Máy tính"
 },
 "admin": {
  "name": "Phạm Quốc Anh",
  "id": "Quản trị viên hệ thống",
  "email": "admin@hcmut.edu.vn",
  "av": "av-5",
  "code": "QT001",
  "codeLabel": "Mã quản trị",
  "unit": "Ban Quản trị hệ thống HCMUT Learn"
 }
};
export const COURSES: Course[] = [
 {
  "id": "c1",
  "art": "network",
  "code": "CO3011",
  "name": "Quản lý dự án phần mềm",
  "lecturer": "Nguyễn Minh Tâm",
  "students": 48,
  "banner": "cb-1",
  "icon": "layers",
  "desc": "Môn học về quản trị dự án phần mềm: khởi tạo, lập kế hoạch, ước lượng, quản lý rủi ro và kiểm soát tiến độ theo vòng đời dự án."
 },
 {
  "id": "c2",
  "art": "code",
  "code": "CO2013",
  "name": "Cấu trúc dữ liệu và giải thuật",
  "lecturer": "Trần Văn Hùng",
  "students": 62,
  "banner": "cb-2",
  "icon": "layers",
  "desc": "Các cấu trúc dữ liệu cơ bản và nâng cao: danh sách, cây, đồ thị; phân tích độ phức tạp và thiết kế giải thuật."
 },
 {
  "id": "c3",
  "art": "gear",
  "code": "CO2017",
  "name": "Hệ điều hành",
  "lecturer": "Phạm Thu Hằng",
  "students": 55,
  "banner": "cb-3",
  "icon": "layers",
  "desc": "Nguyên lý hệ điều hành: tiến trình, luồng, lập lịch CPU, quản lý bộ nhớ và đồng bộ hóa."
 },
 {
  "id": "c4",
  "art": "chart",
  "code": "MT2013",
  "name": "Xác suất và thống kê",
  "lecturer": "Lê Quốc Bảo",
  "students": 70,
  "banner": "cb-4",
  "icon": "layers",
  "desc": "Xác suất, biến ngẫu nhiên, phân phối xác suất và thống kê suy diễn ứng dụng trong khoa học máy tính."
 }
];
export const MATERIALS: Record<string, Material[]> = {
 "c1": [
  {
   "t": "Slide Chương 1 — Tổng quan quản lý dự án phần mềm",
   "kind": "slide",
   "size": "4,2 MB",
   "date": "05/10/2026"
  },
  {
   "t": "Slide Chương 2 — Khởi tạo dự án & Project Charter",
   "kind": "slide",
   "size": "3,8 MB",
   "date": "08/10/2026"
  },
  {
   "t": "Tài liệu đọc: PMBOK Guide — Chương 1–3 (trích đoạn)",
   "kind": "pdf",
   "size": "12,5 MB",
   "date": "08/10/2026"
  },
  {
   "t": "Slide Chương 3 — Ước lượng & lập lịch dự án",
   "kind": "slide",
   "size": "5,1 MB",
   "date": "15/10/2026"
  },
  {
   "t": "Mẫu báo cáo Milestone (template .docx)",
   "kind": "doc",
   "size": "0,4 MB",
   "date": "15/10/2026"
  }
 ],
 "c2": [
  {
   "t": "Slide Tuần 1 — Ôn tập mảng & danh sách liên kết",
   "kind": "slide",
   "size": "3,3 MB",
   "date": "02/09/2026"
  },
  {
   "t": "Slide Tuần 5 — Cây nhị phân tìm kiếm & cây AVL",
   "kind": "slide",
   "size": "4,7 MB",
   "date": "30/09/2026"
  },
  {
   "t": "Bài đọc: Phân tích độ phức tạp khấu hao",
   "kind": "pdf",
   "size": "2,1 MB",
   "date": "07/10/2026"
  }
 ],
 "c3": [
  {
   "t": "Slide Chương 4 — Lập lịch CPU",
   "kind": "slide",
   "size": "3,9 MB",
   "date": "01/10/2026"
  },
  {
   "t": "Hướng dẫn Lab 3 — Đồng bộ tiến trình bằng semaphore",
   "kind": "pdf",
   "size": "1,2 MB",
   "date": "12/10/2026"
  }
 ],
 "c4": [
  {
   "t": "Slide Chương 2 — Biến ngẫu nhiên & kỳ vọng",
   "kind": "slide",
   "size": "2,8 MB",
   "date": "03/10/2026"
  },
  {
   "t": "Bảng tra phân phối chuẩn",
   "kind": "pdf",
   "size": "0,3 MB",
   "date": "03/10/2026"
  }
 ]
};
export const QUIZ_C3: QuizQuestion[] = [
 {
  "q": "Function Point (FP) chủ yếu được dùng để ước lượng yếu tố nào của dự án?",
  "opts": [
   "Thời gian biểu (schedule)",
   "Kích thước / quy mô phần mềm",
   "Chi phí phần cứng",
   "Số lượng thành viên nhóm"
  ],
  "a": 1
 },
 {
  "q": "Trong kỹ thuật PERT, thời gian kỳ vọng (expected time) của một công việc được tính bằng công thức nào?",
  "opts": [
   "(O + P) / 2",
   "(O + 4M + P) / 6",
   "(M + P) / 2",
   "O + M + P"
  ],
  "a": 1
 },
 {
  "q": "Đường găng (critical path) trong sơ đồ mạng AON là đường đi có đặc điểm gì?",
  "opts": [
   "Có nhiều tài nguyên nhất",
   "Có float (thời gian dư) lớn nhất",
   "Dài nhất và quyết định thời gian tối thiểu hoàn thành dự án",
   "Có chi phí cao nhất"
  ],
  "a": 2
 },
 {
  "q": "COCOMO là mô hình dùng để ước lượng…",
  "opts": [
   "Effort và chi phí phát triển phần mềm",
   "Số lượng bug sau khi phát hành",
   "Mức độ hài lòng của người dùng",
   "Tốc độ mạng của hệ thống"
  ],
  "a": 0
 },
 {
  "q": "Khi một công việc trên đường găng bị trễ 2 ngày, ảnh hưởng trực tiếp là gì?",
  "opts": [
   "Không ảnh hưởng gì đến dự án",
   "Toàn bộ dự án có nguy cơ trễ ít nhất 2 ngày nếu không có biện pháp xử lý",
   "Chỉ ảnh hưởng đến công việc đó",
   "Giảm chi phí dự án"
  ],
  "a": 1
 }
];
export const QUIZ_DP: QuizQuestion[] = [
 {
  "q": "Độ phức tạp thời gian trung bình của phép tìm kiếm trên cây AVL là bao nhiêu?",
  "opts": [
   "O(1)",
   "O(log n)",
   "O(n)",
   "O(n log n)"
  ],
  "a": 1
 },
 {
  "q": "Hệ số cân bằng (balance factor) của một nút trong cây AVL nhận giá trị nào sau đây?",
  "opts": [
   "−2, −1, 0",
   "−1, 0, 1",
   "0, 1, 2",
   "Bất kỳ số nguyên nào"
  ],
  "a": 1
 },
 {
  "q": "Thuật toán sắp xếp nào có độ phức tạp xấu nhất là O(n²) nhưng trung bình là O(n log n)?",
  "opts": [
   "Merge Sort",
   "Heap Sort",
   "Quick Sort",
   "Counting Sort"
  ],
  "a": 2
 }
];
export const INITIAL_ASSIGNMENTS: Assignment[] = [
 {
  "id": "a1",
  "course": "c1",
  "title": "Báo cáo Milestone 1 — Khởi tạo & định nghĩa dự án",
  "type": "file",
  "desc": "Nộp báo cáo Milestone 1 theo cấu trúc đã thống nhất: bối cảnh tổ chức, đánh giá Go/No-Go, phạm vi & phạm vi loại trừ, phân tích stakeholder, hạ tầng dự án và lựa chọn lifecycle. Định dạng PDF, tối đa 20 trang.",
  "deadline": "17/10/2026, 23:59",
  "max": 10,
  "allowLate": true,
  "criteria": "Đúng cấu trúc 8 mục · Có Client Interaction Log · Trình bày rõ ràng",
  "mine": {
   "state": "graded",
   "when": "16/10/2026, 21:14",
   "late": false,
   "file": "BaoCao_Milestone1_Nhom1.pdf",
   "score": 8.5,
   "feedback": "Báo cáo đầy đủ, phần phân tích stakeholder thuyết phục. Cần bổ sung căn cứ định lượng cho khuyến nghị Go/No-Go và rà soát lại chính tả ở mục 4."
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "16/10, 21:14",
    "ontime",
    8.5
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "16/10, 18:02",
    "ontime",
    9
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "17/10, 09:47",
    "ontime",
    7.5
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "18/10, 00:36",
    "late",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "17/10, 22:15",
    "ontime",
    null
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "—",
    "none",
    null
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "17/10, 23:41",
    "ontime",
    8
   ]
  ]
 },
 {
  "id": "a2",
  "course": "c1",
  "title": "Quiz Chương 3 — Ước lượng & lập lịch dự án",
  "type": "quiz",
  "desc": "Bài trắc nghiệm 5 câu về ước lượng Function Point, PERT, đường găng và COCOMO. Hệ thống chấm tự động ngay khi nộp bài.",
  "deadline": "22/10/2026, 23:59",
  "max": 10,
  "allowLate": false,
  "duration": 15,
  "questions": [
   {
    "q": "Function Point (FP) chủ yếu được dùng để ước lượng yếu tố nào của dự án?",
    "opts": [
     "Thời gian biểu (schedule)",
     "Kích thước / quy mô phần mềm",
     "Chi phí phần cứng",
     "Số lượng thành viên nhóm"
    ],
    "a": 1
   },
   {
    "q": "Trong kỹ thuật PERT, thời gian kỳ vọng (expected time) của một công việc được tính bằng công thức nào?",
    "opts": [
     "(O + P) / 2",
     "(O + 4M + P) / 6",
     "(M + P) / 2",
     "O + M + P"
    ],
    "a": 1
   },
   {
    "q": "Đường găng (critical path) trong sơ đồ mạng AON là đường đi có đặc điểm gì?",
    "opts": [
     "Có nhiều tài nguyên nhất",
     "Có float (thời gian dư) lớn nhất",
     "Dài nhất và quyết định thời gian tối thiểu hoàn thành dự án",
     "Có chi phí cao nhất"
    ],
    "a": 2
   },
   {
    "q": "COCOMO là mô hình dùng để ước lượng…",
    "opts": [
     "Effort và chi phí phát triển phần mềm",
     "Số lượng bug sau khi phát hành",
     "Mức độ hài lòng của người dùng",
     "Tốc độ mạng của hệ thống"
    ],
    "a": 0
   },
   {
    "q": "Khi một công việc trên đường găng bị trễ 2 ngày, ảnh hưởng trực tiếp là gì?",
    "opts": [
     "Không ảnh hưởng gì đến dự án",
     "Toàn bộ dự án có nguy cơ trễ ít nhất 2 ngày nếu không có biện pháp xử lý",
     "Chỉ ảnh hưởng đến công việc đó",
     "Giảm chi phí dự án"
    ],
    "a": 1
   }
  ],
  "mine": {
   "state": "todo"
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "—",
    "none",
    null
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "19/10, 08:12",
    "ontime",
    10
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "18/10, 20:55",
    "ontime",
    8
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "—",
    "none",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "19/10, 07:30",
    "ontime",
    6
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "18/10, 15:44",
    "ontime",
    8
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "—",
    "none",
    null
   ]
  ]
 },
 {
  "id": "a3",
  "course": "c1",
  "title": "Báo cáo Milestone 2 — Kế hoạch dự án (PBS, Gantt, ước lượng)",
  "type": "file",
  "desc": "Nộp báo cáo Milestone 2 gồm: Product Breakdown Structure, sơ đồ Gantt & mạng AON/PERT, bảng ước lượng effort/chi phí và kế hoạch quản lý rủi ro.",
  "deadline": "26/10/2026, 23:59",
  "max": 10,
  "allowLate": true,
  "criteria": "PBS đầy đủ · Gantt nhất quán với AON · Ước lượng có căn cứ",
  "mine": {
   "state": "todo"
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "—",
    "none",
    null
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "—",
    "none",
    null
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "—",
    "none",
    null
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "—",
    "none",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "—",
    "none",
    null
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "—",
    "none",
    null
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "—",
    "none",
    null
   ]
  ]
 },
 {
  "id": "a4",
  "course": "c2",
  "title": "Bài tập lớn — Cài đặt cây AVL & phân tích hiệu năng",
  "type": "file",
  "desc": "Cài đặt cây AVL (chèn, xóa, tìm kiếm) bằng C++, kèm báo cáo so sánh hiệu năng với cây BST thường trên các bộ dữ liệu kiểm thử.",
  "deadline": "20/10/2026, 23:59",
  "max": 10,
  "allowLate": false,
  "criteria": "Code chạy đúng test case · Báo cáo có số liệu đo thực tế",
  "mine": {
   "state": "submitted",
   "when": "19/10/2026, 08:12",
   "late": false,
   "file": "AVL_Nhom3.zip"
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "19/10, 08:12",
    "ontime",
    null
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "18/10, 21:03",
    "ontime",
    9.5
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "—",
    "none",
    null
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "19/10, 06:48",
    "ontime",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "—",
    "none",
    null
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "17/10, 19:26",
    "ontime",
    8.5
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "—",
    "none",
    null
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "19/10, 09:02",
    "ontime",
    null
   ]
  ]
 },
 {
  "id": "a5",
  "course": "c2",
  "title": "Quiz — Độ phức tạp giải thuật",
  "type": "quiz",
  "desc": "Trắc nghiệm 3 câu về độ phức tạp của cây AVL và các thuật toán sắp xếp. Chấm tự động ngay khi nộp.",
  "deadline": "15/10/2026, 23:59",
  "max": 10,
  "allowLate": true,
  "duration": 10,
  "questions": [
   {
    "q": "Độ phức tạp thời gian trung bình của phép tìm kiếm trên cây AVL là bao nhiêu?",
    "opts": [
     "O(1)",
     "O(log n)",
     "O(n)",
     "O(n log n)"
    ],
    "a": 1
   },
   {
    "q": "Hệ số cân bằng (balance factor) của một nút trong cây AVL nhận giá trị nào sau đây?",
    "opts": [
     "−2, −1, 0",
     "−1, 0, 1",
     "0, 1, 2",
     "Bất kỳ số nguyên nào"
    ],
    "a": 1
   },
   {
    "q": "Thuật toán sắp xếp nào có độ phức tạp xấu nhất là O(n²) nhưng trung bình là O(n log n)?",
    "opts": [
     "Merge Sort",
     "Heap Sort",
     "Quick Sort",
     "Counting Sort"
    ],
    "a": 2
   }
  ],
  "mine": {
   "state": "graded",
   "when": "14/10/2026, 20:31",
   "late": false,
   "score": 6.7,
   "feedback": "Đúng 2/3 câu. Ôn lại phần hệ số cân bằng của cây AVL ở Slide Tuần 5 nhé."
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "14/10, 20:31",
    "ontime",
    6.7
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "14/10, 19:15",
    "ontime",
    10
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "15/10, 22:08",
    "ontime",
    6.7
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "16/10, 01:12",
    "late",
    3.3
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "14/10, 21:40",
    "ontime",
    10
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "15/10, 10:05",
    "ontime",
    6.7
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "14/10, 18:59",
    "ontime",
    10
   ]
  ]
 },
 {
  "id": "a6",
  "course": "c3",
  "title": "Lab 3 — Đồng bộ tiến trình bằng semaphore",
  "type": "file",
  "desc": "Hoàn thành bài lab đồng bộ tiến trình Producer–Consumer bằng semaphore theo tài liệu hướng dẫn. Nộp mã nguồn kèm ảnh chụp kết quả chạy.",
  "deadline": "24/10/2026, 23:59",
  "max": 10,
  "allowLate": true,
  "criteria": "Chạy đúng kịch bản kiểm thử · Có giải thích cơ chế đồng bộ",
  "mine": {
   "state": "todo"
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "—",
    "none",
    null
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "—",
    "none",
    null
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "18/10, 16:20",
    "ontime",
    null
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "—",
    "none",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "—",
    "none",
    null
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "—",
    "none",
    null
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "—",
    "none",
    null
   ]
  ]
 },
 {
  "id": "a7",
  "course": "c4",
  "title": "Bài tập Chương 2 — Biến ngẫu nhiên & kỳ vọng",
  "type": "file",
  "desc": "Giải các bài tập 2.3, 2.7, 2.12 và 2.15 trong giáo trình. Nộp bản scan bài làm tay hoặc file PDF.",
  "deadline": "21/10/2026, 23:59",
  "max": 10,
  "allowLate": false,
  "criteria": "Trình bày bước giải rõ ràng · Kết quả đúng",
  "mine": {
   "state": "todo"
  },
  "subs": [
   [
    "Nguyễn",
    "2211045",
    "—",
    "none",
    null
   ],
   [
    "Trần Thị Mai",
    "2210890",
    "19/10, 07:41",
    "ontime",
    null
   ],
   [
    "Lê Hoàng Nam",
    "2210761",
    "—",
    "none",
    null
   ],
   [
    "Phạm Thu Hiền",
    "2211102",
    "—",
    "none",
    null
   ],
   [
    "Võ Minh Đức",
    "2210933",
    "—",
    "none",
    null
   ],
   [
    "Đặng Quốc Bảo",
    "2211207",
    "—",
    "none",
    null
   ],
   [
    "Bùi Thanh Tùng",
    "2211015",
    "—",
    "none",
    null
   ],
   [
    "Hoàng Anh Tuấn",
    "2210874",
    "—",
    "none",
    null
   ]
  ]
 }
];
export const INITIAL_NOTIFS: Notification[] = [
 {
  "id": 1,
  "icon": "star",
  "title": "Có điểm mới: Báo cáo Milestone 1",
  "body": "Bạn đạt 8,5/10 — giảng viên đã để lại nhận xét.",
  "time": "2 giờ trước",
  "unread": true,
  "view": "s-grades",
  "course": "c1",
  "assign": "a1"
 },
 {
  "id": 2,
  "icon": "clipboard",
  "title": "Bài tập mới: Quiz Chương 3",
  "body": "Hạn nộp 22/10/2026, 23:59 · Không cho phép nộp trễ.",
  "time": "5 giờ trước",
  "unread": true,
  "view": "s-assign",
  "course": "c1",
  "assign": "a2"
 },
 {
  "id": 3,
  "icon": "clock",
  "title": "Nhắc hạn nộp: Bài tập lớn cây AVL",
  "body": "Dí tới nơi rồi kìa — còn khoảng 1 ngày trước hạn 20/10/2026, 23:59.",
  "time": "Hôm qua",
  "unread": true,
  "view": "s-assign",
  "course": "c2",
  "assign": "a4"
 },
 {
  "id": 4,
  "icon": "folder",
  "title": "Tài liệu mới: Slide Chương 3 — Ước lượng & lập lịch",
  "body": "Giảng viên vừa đăng tải tài liệu mới cho lớp.",
  "time": "4 ngày trước",
  "unread": false,
  "view": "s-courses",
  "course": "c1",
  "tab": "materials"
 },
 {
  "id": 5,
  "icon": "checkCircle",
  "title": "Đã ghi nhận bài nộp Lab 3",
  "body": "Hệ thống đang chờ các bạn trong lớp nộp bài — hạn 24/10/2026.",
  "time": "5 ngày trước",
  "unread": false,
  "view": "s-assign",
  "course": "c3",
  "assign": "a6"
 }
];
export const INITIAL_USERS: AdminUser[] = [
 {
  "name": "Nguyễn Minh Tâm",
  "email": "tam.nguyenminh@hcmut.edu.vn",
  "role": "Giảng viên",
  "code": "GV0142",
  "active": true,
  "av": "av-2",
  "last": "19/10/2026, 08:47"
 },
 {
  "name": "Trần Văn Hùng",
  "email": "hung.tranvan@hcmut.edu.vn",
  "role": "Giảng viên",
  "code": "GV0098",
  "active": true,
  "av": "av-4",
  "last": "18/10/2026, 17:20"
 },
 {
  "name": "Phạm Thu Hằng",
  "email": "hang.phamthu@hcmut.edu.vn",
  "role": "Giảng viên",
  "code": "GV0211",
  "active": true,
  "av": "av-3",
  "last": "19/10/2026, 07:58"
 },
 {
  "name": "Nguyễn",
  "email": "nguyen@hcmut.edu.vn",
  "role": "Sinh viên",
  "code": "2211045",
  "active": true,
  "av": "av-1",
  "last": "19/10/2026, 09:15"
 },
 {
  "name": "Trần Thị Mai",
  "email": "mai.tranthi@hcmut.edu.vn",
  "role": "Sinh viên",
  "code": "2210890",
  "active": true,
  "av": "av-6",
  "last": "19/10/2026, 08:12"
 },
 {
  "name": "Lê Hoàng Nam",
  "email": "nam.lehoang@hcmut.edu.vn",
  "role": "Sinh viên",
  "code": "2210761",
  "active": true,
  "av": "av-2",
  "last": "18/10/2026, 20:55"
 },
 {
  "name": "Phạm Thu Hiền",
  "email": "hien.phamthu@hcmut.edu.vn",
  "role": "Sinh viên",
  "code": "2211102",
  "active": false,
  "av": "av-3",
  "last": "16/10/2026, 01:12"
 },
 {
  "name": "Võ Minh Đức",
  "email": "duc.vominh@hcmut.edu.vn",
  "role": "Sinh viên",
  "code": "2210933",
  "active": true,
  "av": "av-4",
  "last": "19/10/2026, 07:30"
 },
 {
  "name": "Phạm Quốc Anh",
  "email": "admin@hcmut.edu.vn",
  "role": "Admin",
  "code": "QT001",
  "active": true,
  "av": "av-5",
  "last": "19/10/2026, 09:02"
 },
 {
  "name": "Đỗ Văn Bình",
  "email": "binh.dovan@hcmut.edu.vn",
  "role": "Admin",
  "code": "QT002",
  "active": true,
  "av": "av-6",
  "last": "17/10/2026, 14:36"
 }
];
