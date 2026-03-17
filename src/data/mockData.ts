import { User, CalendarEvent, LeaveRequest, AppNotification } from '../types'

// Today = 2026-03-17 (Tuesday)
const TODAY = '2026-03-17'

export const USERS: User[] = [
  { id: 'u1',  name: '田中 誠',     email: 'tanaka@example.com',    password: 'pass123', role: 'manager', color: 'bg-indigo-500',  initials: '田中', title: '営業部長',     phone: '090-1234-0001', remainingLeave: 12 },
  { id: 'u2',  name: '佐藤 花子',   email: 'sato@example.com',      password: 'pass123', role: 'user',    color: 'bg-pink-500',    initials: '佐藤', title: '主任営業担当', phone: '090-1234-0002', remainingLeave: 8  },
  { id: 'u3',  name: '鈴木 大輔',   email: 'suzuki@example.com',    password: 'pass123', role: 'user',    color: 'bg-blue-500',    initials: '鈴木', title: '営業担当',     phone: '090-1234-0003', remainingLeave: 15 },
  { id: 'u4',  name: '高橋 里奈',   email: 'takahashi@example.com', password: 'pass123', role: 'user',    color: 'bg-emerald-500', initials: '高橋', title: '営業担当',     phone: '090-1234-0004', remainingLeave: 10 },
  { id: 'u5',  name: '伊藤 健太',   email: 'ito@example.com',       password: 'pass123', role: 'user',    color: 'bg-orange-500',  initials: '伊藤', title: '営業担当',     phone: '090-1234-0005', remainingLeave: 6  },
  { id: 'u6',  name: '渡辺 美咲',   email: 'watanabe@example.com',  password: 'pass123', role: 'user',    color: 'bg-purple-500',  initials: '渡辺', title: '主任営業担当', phone: '090-1234-0006', remainingLeave: 11 },
  { id: 'u7',  name: '山本 翔太',   email: 'yamamoto@example.com',  password: 'pass123', role: 'user',    color: 'bg-teal-500',    initials: '山本', title: '営業担当',     phone: '090-1234-0007', remainingLeave: 9  },
  { id: 'u8',  name: '中村 あかり', email: 'nakamura@example.com',  password: 'pass123', role: 'user',    color: 'bg-rose-500',    initials: '中村', title: '営業担当',     phone: '090-1234-0008', remainingLeave: 13 },
  { id: 'u9',  name: '小林 拓海',   email: 'kobayashi@example.com', password: 'pass123', role: 'user',    color: 'bg-cyan-500',    initials: '小林', title: '営業担当',     phone: '090-1234-0009', remainingLeave: 7  },
  { id: 'u10', name: '加藤 優子',   email: 'kato@example.com',      password: 'pass123', role: 'user',    color: 'bg-violet-500',  initials: '加藤', title: '主任営業担当', phone: '090-1234-0010', remainingLeave: 14 },
  { id: 'u11', name: '吉田 直人',   email: 'yoshida@example.com',   password: 'pass123', role: 'user',    color: 'bg-amber-500',   initials: '吉田', title: '営業担当',     phone: '090-1234-0011', remainingLeave: 5  },
  { id: 'u12', name: '山田 さくら', email: 'yamada@example.com',    password: 'pass123', role: 'user',    color: 'bg-lime-500',    initials: '山田', title: '営業担当',     phone: '090-1234-0012', remainingLeave: 10 },
  { id: 'u13', name: '松本 雄介',   email: 'matsumoto@example.com', password: 'pass123', role: 'user',    color: 'bg-sky-500',     initials: '松本', title: '営業担当',     phone: '090-1234-0013', remainingLeave: 8  },
  { id: 'u14', name: '井上 絵里',   email: 'inoue@example.com',     password: 'pass123', role: 'user',    color: 'bg-fuchsia-500', initials: '井上', title: '営業担当',     phone: '090-1234-0014', remainingLeave: 12 },
  { id: 'u15', name: '木村 勝利',   email: 'kimura@example.com',    password: 'pass123', role: 'admin',   color: 'bg-stone-500',   initials: '木村', title: 'システム管理者', phone: '090-1234-0015', remainingLeave: 10 },
]

export const INITIAL_EVENTS: CalendarEvent[] = [
  // --- 田中部長 (u1) ---
  { id: 'e1',  title: '週次営業部会',          start: '2026-03-16T09:00:00', end: '2026-03-16T10:30:00', allDay: false, category: '社内会議', location: '第1会議室',   participants: ['u1','u2','u3','u4','u5','u6','u7','u8','u9','u10','u11','u12','u13','u14'], visibility: 'public', createdBy: 'u1', recurrence: 'weekly' },
  { id: 'e2',  title: '株式会社ABC 役員訪問',  start: '2026-03-17T13:00:00', end: '2026-03-17T15:00:00', allDay: false, category: '外出訪問', location: '東京都港区',  participants: ['u1','u2'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },
  { id: 'e3',  title: 'Q1 営業戦略レビュー',   start: '2026-03-18T10:00:00', end: '2026-03-18T12:00:00', allDay: false, category: '社内会議', location: '第2会議室',   participants: ['u1','u2','u6','u10'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },
  { id: 'e4',  title: '部長会議',              start: '2026-03-19T14:00:00', end: '2026-03-19T16:00:00', allDay: false, category: '社内会議', location: '役員会議室',  participants: ['u1'], visibility: 'team', createdBy: 'u1', recurrence: 'none' },
  { id: 'e5',  title: '株式会社XYZ 契約締結',  start: '2026-03-20T10:00:00', end: '2026-03-20T12:00:00', allDay: false, category: '外出訪問', location: '新宿',        participants: ['u1','u3'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },

  // --- 佐藤 (u2) ---
  { id: 'e6',  title: '株式会社ABC 提案',      start: '2026-03-17T10:00:00', end: '2026-03-17T11:30:00', allDay: false, category: '外出訪問', location: '渋谷区',      participants: ['u2'], visibility: 'public', createdBy: 'u2', recurrence: 'none' },
  { id: 'e7',  title: '提案書作成（在宅）',    start: '2026-03-18T09:00:00', end: '2026-03-18T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u2'], visibility: 'public', createdBy: 'u2', recurrence: 'none' },
  { id: 'e8',  title: 'DEF商事 フォロー訪問',  start: '2026-03-19T10:00:00', end: '2026-03-19T12:00:00', allDay: false, category: '外出訪問', location: '品川区',      participants: ['u2','u4'], visibility: 'public', createdBy: 'u2', recurrence: 'none' },

  // --- 鈴木 (u3) ---
  { id: 'e9',  title: '新規顧客開拓 訪問',     start: '2026-03-17T09:30:00', end: '2026-03-17T11:00:00', allDay: false, category: '外出訪問', location: '千代田区',    participants: ['u3'], visibility: 'public', createdBy: 'u3', recurrence: 'none' },
  { id: 'e10', title: '在宅勤務',              start: '2026-03-18T09:00:00', end: '2026-03-18T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u3'], visibility: 'public', createdBy: 'u3', recurrence: 'none' },
  { id: 'e11', title: 'GHI産業 商談',          start: '2026-03-19T13:00:00', end: '2026-03-19T14:30:00', allDay: false, category: '外出訪問', location: '墨田区',      participants: ['u3','u5'], visibility: 'public', createdBy: 'u3', recurrence: 'none' },
  { id: 'e12', title: '製品研修',              start: '2026-03-21T10:00:00', end: '2026-03-21T17:00:00', allDay: false, category: '研修',    location: '研修センター', participants: ['u3','u4','u9'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },

  // --- 高橋 (u4) ---
  { id: 'e13', title: 'JKL物産 提案プレゼン',  start: '2026-03-17T14:00:00', end: '2026-03-17T16:00:00', allDay: false, category: '外出訪問', location: '中央区',      participants: ['u4'], visibility: 'public', createdBy: 'u4', recurrence: 'none' },
  { id: 'e14', title: '有給休暇',              start: '2026-03-20T09:00:00', end: '2026-03-20T18:00:00', allDay: true,  category: '休暇',    location: '',            participants: ['u4'], visibility: 'public', createdBy: 'u4', recurrence: 'none' },
  { id: 'e15', title: '在宅勤務',              start: '2026-03-19T09:00:00', end: '2026-03-19T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u4'], visibility: 'public', createdBy: 'u4', recurrence: 'none' },

  // --- 伊藤 (u5) ---
  { id: 'e16', title: 'MNO電機 定例訪問',      start: '2026-03-17T10:00:00', end: '2026-03-17T12:00:00', allDay: false, category: '外出訪問', location: '川崎市',      participants: ['u5'], visibility: 'public', createdBy: 'u5', recurrence: 'weekly' },
  { id: 'e17', title: 'PQR商社 新規提案',      start: '2026-03-18T14:00:00', end: '2026-03-18T16:00:00', allDay: false, category: '外出訪問', location: '横浜市',      participants: ['u5','u6'], visibility: 'public', createdBy: 'u5', recurrence: 'none' },
  { id: 'e18', title: 'チームMTG',             start: '2026-03-17T16:00:00', end: '2026-03-17T17:00:00', allDay: false, category: '社内会議', location: '第3会議室',   participants: ['u5','u6','u7'], visibility: 'public', createdBy: 'u5', recurrence: 'none' },

  // --- 渡辺 (u6) ---
  { id: 'e19', title: '在宅勤務',              start: '2026-03-17T09:00:00', end: '2026-03-17T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u6'], visibility: 'public', createdBy: 'u6', recurrence: 'none' },
  { id: 'e20', title: 'STU食品 既存顧客訪問',  start: '2026-03-19T10:00:00', end: '2026-03-19T12:00:00', allDay: false, category: '外出訪問', location: '江東区',      participants: ['u6'], visibility: 'public', createdBy: 'u6', recurrence: 'none' },
  { id: 'e21', title: '契約更新 事前準備',      start: '2026-03-20T09:00:00', end: '2026-03-20T11:00:00', allDay: false, category: 'その他',  location: '執務室',      participants: ['u6'], visibility: 'public', createdBy: 'u6', recurrence: 'none' },

  // --- 山本 (u7) ---
  { id: 'e22', title: 'VWX機械 訪問',          start: '2026-03-17T11:00:00', end: '2026-03-17T13:00:00', allDay: false, category: '外出訪問', location: '大田区',      participants: ['u7'], visibility: 'public', createdBy: 'u7', recurrence: 'none' },
  { id: 'e23', title: 'リード整理（在宅）',    start: '2026-03-18T09:00:00', end: '2026-03-18T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u7'], visibility: 'public', createdBy: 'u7', recurrence: 'none' },
  { id: 'e24', title: 'YZA化学 契約交渉',      start: '2026-03-19T14:00:00', end: '2026-03-19T16:30:00', allDay: false, category: '外出訪問', location: '港区',        participants: ['u7','u1'], visibility: 'public', createdBy: 'u7', recurrence: 'none' },

  // --- 中村 (u8) ---
  { id: 'e25', title: 'BCD商事 初回訪問',      start: '2026-03-17T09:00:00', end: '2026-03-17T10:30:00', allDay: false, category: '外出訪問', location: '新宿区',      participants: ['u8'], visibility: 'public', createdBy: 'u8', recurrence: 'none' },
  { id: 'e26', title: '提案資料作成',          start: '2026-03-17T13:00:00', end: '2026-03-17T17:00:00', allDay: false, category: 'その他',  location: '執務室',      participants: ['u8'], visibility: 'public', createdBy: 'u8', recurrence: 'none' },
  { id: 'e27', title: '有給休暇',              start: '2026-03-18T09:00:00', end: '2026-03-19T18:00:00', allDay: true,  category: '休暇',    location: '',            participants: ['u8'], visibility: 'public', createdBy: 'u8', recurrence: 'none' },

  // --- 小林 (u9) ---
  { id: 'e28', title: 'EFG産業 継続訪問',      start: '2026-03-17T10:00:00', end: '2026-03-17T11:30:00', allDay: false, category: '外出訪問', location: '江戸川区',    participants: ['u9'], visibility: 'public', createdBy: 'u9', recurrence: 'none' },
  { id: 'e29', title: '在宅勤務',              start: '2026-03-20T09:00:00', end: '2026-03-20T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u9'], visibility: 'public', createdBy: 'u9', recurrence: 'none' },
  { id: 'e30', title: 'HIJ建設 提案',          start: '2026-03-19T09:00:00', end: '2026-03-19T11:00:00', allDay: false, category: '外出訪問', location: '文京区',      participants: ['u9'], visibility: 'public', createdBy: 'u9', recurrence: 'none' },

  // --- 加藤 (u10) ---
  { id: 'e31', title: '在宅勤務',              start: '2026-03-17T09:00:00', end: '2026-03-17T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u10'], visibility: 'public', createdBy: 'u10', recurrence: 'none' },
  { id: 'e32', title: 'KLM流通 重要商談',      start: '2026-03-18T13:00:00', end: '2026-03-18T15:00:00', allDay: false, category: '外出訪問', location: '豊島区',      participants: ['u10','u1'], visibility: 'public', createdBy: 'u10', recurrence: 'none' },
  { id: 'e33', title: 'マーケット分析MTG',      start: '2026-03-19T15:00:00', end: '2026-03-19T16:00:00', allDay: false, category: '社内会議', location: '第1会議室',   participants: ['u10','u1','u2'], visibility: 'public', createdBy: 'u10', recurrence: 'none' },

  // --- 吉田 (u11) ---
  { id: 'e34', title: 'NOP食品 定例MTG',       start: '2026-03-17T13:00:00', end: '2026-03-17T14:30:00', allDay: false, category: '外出訪問', location: '目黒区',      participants: ['u11'], visibility: 'public', createdBy: 'u11', recurrence: 'weekly' },
  { id: 'e35', title: '在宅勤務',              start: '2026-03-18T09:00:00', end: '2026-03-18T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u11'], visibility: 'public', createdBy: 'u11', recurrence: 'none' },
  { id: 'e36', title: 'QRS電子 新規商談',      start: '2026-03-19T11:00:00', end: '2026-03-19T13:00:00', allDay: false, category: '外出訪問', location: '世田谷区',    participants: ['u11','u12'], visibility: 'public', createdBy: 'u11', recurrence: 'none' },

  // --- 山田 (u12) ---
  { id: 'e37', title: 'TUV商社 価格交渉',      start: '2026-03-17T15:00:00', end: '2026-03-17T17:00:00', allDay: false, category: '外出訪問', location: '杉並区',      participants: ['u12'], visibility: 'public', createdBy: 'u12', recurrence: 'none' },
  { id: 'e38', title: 'セミナー参加',          start: '2026-03-18T10:00:00', end: '2026-03-18T17:00:00', allDay: false, category: '研修',    location: '東京国際フォーラム', participants: ['u12','u13'], visibility: 'public', createdBy: 'u12', recurrence: 'none' },

  // --- 松本 (u13) ---
  { id: 'e39', title: 'WXY工業 アフターフォロー', start: '2026-03-17T10:00:00', end: '2026-03-17T12:00:00', allDay: false, category: '外出訪問', location: '江東区',    participants: ['u13'], visibility: 'public', createdBy: 'u13', recurrence: 'none' },
  { id: 'e40', title: '有給休暇',              start: '2026-03-19T09:00:00', end: '2026-03-19T18:00:00', allDay: true,  category: '休暇',    location: '',            participants: ['u13'], visibility: 'public', createdBy: 'u13', recurrence: 'none' },
  { id: 'e41', title: 'ZAB不動産 提案',        start: '2026-03-20T14:00:00', end: '2026-03-20T16:00:00', allDay: false, category: '外出訪問', location: '千代田区',    participants: ['u13'], visibility: 'public', createdBy: 'u13', recurrence: 'none' },

  // --- 井上 (u14) ---
  { id: 'e42', title: 'CDE銀行 訪問',          start: '2026-03-17T09:00:00', end: '2026-03-17T11:00:00', allDay: false, category: '外出訪問', location: '丸の内',      participants: ['u14'], visibility: 'public', createdBy: 'u14', recurrence: 'none' },
  { id: 'e43', title: '在宅勤務',              start: '2026-03-18T09:00:00', end: '2026-03-18T18:00:00', allDay: true,  category: '在宅勤務', location: '',            participants: ['u14'], visibility: 'public', createdBy: 'u14', recurrence: 'none' },
  { id: 'e44', title: 'FGH証券 継続商談',      start: '2026-03-19T13:00:00', end: '2026-03-19T15:00:00', allDay: false, category: '外出訪問', location: '兜町',        participants: ['u14'], visibility: 'public', createdBy: 'u14', recurrence: 'none' },

  // --- 木村 (u15, admin) ---
  { id: 'e45', title: 'システムメンテナンス準備', start: '2026-03-17T14:00:00', end: '2026-03-17T16:00:00', allDay: false, category: 'その他', location: 'サーバー室',  participants: ['u15'], visibility: 'team', createdBy: 'u15', recurrence: 'none' },

  // --- Future events ---
  { id: 'e46', title: '月次営業報告会',        start: '2026-03-24T13:00:00', end: '2026-03-24T15:00:00', allDay: false, category: '社内会議', location: '大会議室',    participants: ['u1','u2','u3','u4','u5','u6','u7','u8','u9','u10','u11','u12','u13','u14'], visibility: 'public', createdBy: 'u1', recurrence: 'monthly' },
  { id: 'e47', title: '新製品説明会',          start: '2026-03-25T10:00:00', end: '2026-03-25T12:00:00', allDay: false, category: '研修',    location: '第1会議室',   participants: ['u2','u3','u4','u5','u6','u7'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },
  { id: 'e48', title: '週次営業部会',          start: '2026-03-23T09:00:00', end: '2026-03-23T10:30:00', allDay: false, category: '社内会議', location: '第1会議室',   participants: ['u1','u2','u3','u4','u5','u6','u7','u8','u9','u10','u11','u12','u13','u14'], visibility: 'public', createdBy: 'u1', recurrence: 'weekly' },
  { id: 'e49', title: '四半期レビュー',        start: '2026-03-31T10:00:00', end: '2026-03-31T16:00:00', allDay: false, category: '社内会議', location: '大会議室',    participants: ['u1','u2','u6','u10'], visibility: 'public', createdBy: 'u1', recurrence: 'none' },
  { id: 'e50', title: '週次営業部会',          start: '2026-03-09T09:00:00', end: '2026-03-09T10:30:00', allDay: false, category: '社内会議', location: '第1会議室',   participants: ['u1','u2','u3','u4','u5','u6','u7','u8','u9','u10','u11','u12','u13','u14'], visibility: 'public', createdBy: 'u1', recurrence: 'weekly' },
]

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'lr1',
    userId: 'u5',
    type: '有給休暇',
    startDate: '2026-03-27',
    endDate: '2026-03-27',
    reason: '私用のため',
    status: 'pending',
    createdAt: '2026-03-15T09:00:00',
  },
  {
    id: 'lr2',
    userId: 'u9',
    type: '代休',
    startDate: '2026-03-26',
    endDate: '2026-03-26',
    reason: '先週土曜の代替休日',
    status: 'pending',
    createdAt: '2026-03-16T11:00:00',
  },
  {
    id: 'lr3',
    userId: 'u3',
    type: '有給休暇',
    startDate: '2026-03-30',
    endDate: '2026-04-01',
    reason: '家族旅行',
    status: 'approved',
    createdAt: '2026-03-10T10:00:00',
    reviewedAt: '2026-03-11T09:00:00',
    reviewedBy: 'u1',
  },
]

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    userId: 'u1',
    type: 'leave_request',
    message: '伊藤 健太さんが有給休暇を申請しました（3/27）',
    read: false,
    createdAt: '2026-03-15T09:00:00',
    relatedLeaveId: 'lr1',
  },
  {
    id: 'n2',
    userId: 'u1',
    type: 'leave_request',
    message: '小林 拓海さんが代休を申請しました（3/26）',
    read: false,
    createdAt: '2026-03-16T11:00:00',
    relatedLeaveId: 'lr2',
  },
  {
    id: 'n3',
    userId: 'u3',
    type: 'leave_result',
    message: '有給休暇申請（3/30-4/1）が承認されました',
    read: true,
    createdAt: '2026-03-11T09:00:00',
    relatedLeaveId: 'lr3',
  },
  {
    id: 'n4',
    userId: 'u2',
    type: 'event_invite',
    message: '田中 誠さんがあなたを「株式会社ABC 役員訪問」に招待しました',
    read: false,
    createdAt: '2026-03-14T15:00:00',
    relatedEventId: 'e2',
  },
]

export { TODAY }
