import type { EmployeeRecord, SuitId } from '../types/event';

export const DEFAULT_GOOGLE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1DiPh9G_kmeh3g_iGUg6V-Z5Vo8iErGIc6aIV8podoVg/edit';

export interface SuitOption {
  id: SuitId;
  name: string;
  zhName: string;
  symbol: string;
  sheetLabel: string;
  zone: string;
  landmark: string;
}

export const SUIT_OPTIONS: SuitOption[] = [
  {
    id: 'spades',
    name: 'Spades',
    zhName: '黑桃',
    symbol: '♠',
    sheetLabel: 'Spades',
    zone: 'Northwest Quadrant · 西北區',
    landmark: 'Near Main Stage Left / 主舞台左側',
  },
  {
    id: 'hearts',
    name: 'Hearts',
    zhName: '愛心',
    symbol: '♥',
    sheetLabel: 'Hearts',
    zone: 'Northeast Quadrant · 東北區',
    landmark: 'Near Main Stage Right / 主舞台右側',
  },
  {
    id: 'diamonds',
    name: 'Diamonds',
    zhName: '菱形',
    symbol: '♦',
    sheetLabel: 'Diamonds',
    zone: 'Southwest Quadrant · 西南區',
    landmark: 'Near Court Entrance / 球場入口側',
  },
  {
    id: 'clubs',
    name: 'Clubs',
    zhName: '梅花',
    symbol: '♣',
    sheetLabel: 'Clubs',
    zone: 'Southeast Quadrant · 東南區',
    landmark: 'Near Gift Table / 禮物桌側',
  },
];

export const DEFAULT_EMPLOYEES: EmployeeRecord[] = [
  {
    employeeId: '000000146',
    englishName: 'Frank Huang',
    chineseName: '黃滇樺',
    displayName: 'Frank Huang （黃滇樺）',
    org: 'ACL_iService',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000000044',
    englishName: 'David Lin',
    chineseName: '林金輝',
    displayName: 'David Lin （林金輝）',
    org: 'ACL_iService_iH',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202400515',
    englishName: 'Jack Left',
    chineseName: '左克傑',
    displayName: 'Jack Left （左克傑）',
    org: 'ACL_iService_iH_BDM',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000000596',
    englishName: 'Ch Wang',
    chineseName: '王智暉',
    displayName: 'Ch Wang （王智暉）',
    org: 'ACL_iService_iH',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001881',
    englishName: 'Mark Leorna',
    chineseName: '李馬克',
    displayName: 'Mark Leorna （李馬克）',
    org: 'ACL_iService_iH_BDM',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202300034',
    englishName: 'Jerry Hsiao',
    chineseName: '蕭睿傑',
    displayName: 'Jerry Hsiao （蕭睿傑）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202500531',
    englishName: 'Ryan Chang',
    chineseName: '張文彰',
    displayName: 'Ryan Chang （張文彰）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001034',
    englishName: 'Pluto Kao',
    chineseName: '高東郁',
    displayName: 'Pluto Kao （高東郁）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600224',
    englishName: 'Selina Lee',
    chineseName: '李沅芷',
    displayName: 'Selina Lee （李沅芷）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600111',
    englishName: 'Sherry Chen',
    chineseName: '陳湘宜',
    displayName: 'Sherry Chen （陳湘宜）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202400689',
    englishName: 'Candy LO',
    chineseName: '羅翊瑄',
    displayName: 'Candy LO （羅翊瑄）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000000958',
    englishName: 'Lauren Tsai',
    chineseName: '蔡欣芸',
    displayName: 'Lauren Tsai （蔡欣芸）',
    org: 'ACL_iService_Medical Computing',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000002036',
    englishName: 'Matthew Yang',
    chineseName: '楊宗諭',
    displayName: 'Matthew Yang （楊宗諭）',
    org: 'ACL_iService_Medical Computing- USM',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202300218',
    englishName: 'Lawrence Liu',
    chineseName: '劉冠麟',
    displayName: 'Lawrence Liu （劉冠麟）',
    org: 'ACL_iService_Medical Imaging Team',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000002438',
    englishName: 'Sonia Liu',
    chineseName: '劉慧雯',
    displayName: 'Sonia Liu （劉慧雯）',
    org: 'ACL_iService_Medical Imaging Team',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202500316',
    englishName: 'Neil Chu',
    chineseName: '朱志瑋',
    displayName: 'Neil Chu （朱志瑋）',
    org: 'ACL_iService_Medical Imaging Team',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001191',
    englishName: 'Hj Lin',
    chineseName: '林恆榮',
    displayName: 'Hj Lin （林恆榮）',
    org: 'ACL_iService_Medical Mobility',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600134',
    englishName: 'Ava Tang',
    chineseName: '湯宇',
    displayName: 'Ava Tang （湯宇）',
    org: 'ACL_iService_Medical Mobility',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001863',
    englishName: 'Roger Li',
    chineseName: '李勁緯',
    displayName: 'Roger Li （李勁緯）',
    org: 'ACL_iService_Medical Mobility',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001546',
    englishName: 'Jackson Hsu',
    chineseName: '許全慶',
    displayName: 'Jackson Hsu （許全慶）',
    org: 'ACL_iService_iH-1',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000002486',
    englishName: 'Hochun Wang',
    chineseName: '王賀群',
    displayName: 'Hochun Wang （王賀群）',
    org: 'ACL_iService_AiH RD',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600485',
    englishName: 'Roey Cheng',
    chineseName: '鄭若瀅',
    displayName: 'Roey Cheng （鄭若瀅）',
    org: 'ACL_iService_AiH PM',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000001231',
    englishName: 'Jeanyc Wang',
    chineseName: '王瑜君',
    displayName: 'Jeanyc Wang （王瑜君）',
    org: 'ACL_iService_AE',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202500301',
    englishName: 'Liszt Lin',
    chineseName: '林彥伸',
    displayName: 'Liszt Lin （林彥伸）',
    org: 'ACL_iService_AE-iH',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '000002419',
    englishName: 'Paulson Kung',
    chineseName: '龔柏丞',
    displayName: 'Paulson Kung （龔柏丞）',
    org: 'ACL_iService_AE-iH',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600314',
    englishName: 'Edison Chen',
    chineseName: '陳信樺',
    displayName: 'Edison Chen （陳信樺）',
    org: 'ACL_iService_Medical Computing- USM',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
  {
    employeeId: '202600380',
    englishName: 'Ryan Li',
    chineseName: '李承鴻',
    displayName: 'Ryan Li （李承鴻）',
    org: 'ACL_iService_AE-iH',
    checkedIn: false,
    suit: null,
    checkedInAt: null,
  },
];

function scoreEmployeeMatch(employee: EmployeeRecord, q: string): number {
  const en = employee.englishName.toLowerCase();
  const zh = employee.chineseName.toLowerCase();
  const display = employee.displayName.toLowerCase();
  const id = employee.employeeId.toLowerCase();
  const org = employee.org.toLowerCase();

  const words = en.split(/\s+/);
  if (en.startsWith(q) || zh.startsWith(q) || words.some((w) => w.startsWith(q))) {
    return 100;
  }
  if (en.includes(q) || zh.includes(q) || display.includes(q) || id.includes(q)) {
    return 60;
  }
  if (org.includes(q)) {
    return 20;
  }
  return 0;
}

/**
 * Filters employees for quick 1–4 character autocomplete across English name,
 * Chinese name, employee ID, and org/team.
 */
export function filterEmployees(
  employees: EmployeeRecord[],
  query: string,
  limit = 8
): EmployeeRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return employees.filter((e) => !e.checkedIn).slice(0, limit);
  }

  return employees
    .map((employee) => ({ employee, score: scoreEmployeeMatch(employee, q) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.employee.checkedIn !== b.employee.checkedIn) {
        return a.employee.checkedIn ? 1 : -1;
      }
      return a.employee.englishName.localeCompare(b.employee.englishName);
    })
    .slice(0, limit)
    .map((item) => item.employee);
}
