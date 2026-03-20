import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, LayoutDashboard, TrendingUp, Users, FileText, XCircle, 
  Target, Calendar, Percent, AlertTriangle, PenTool, Layers, 
  Award, CreditCard, CheckSquare, Image as ImageIcon, Bell,
  Menu, ChevronDown, Filter, Settings, Eye, EyeOff, ArrowUp, ArrowDown, TrendingDown, Palette, Trophy,
  BarChart2, List
} from 'lucide-react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList
} from 'recharts';

// ==========================================
// 1. ระบบจัดการข้อมูล (Config)
// ==========================================
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const YEARS = ['2026', '2025', '2024', '2023'];

const SHEET_URLS = {
  salesMonthly: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=0&single=true&output=csv",
  sales23_25_summary: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=1870333661&single=true&output=csv",
  sales23_25_detailed: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=672262785&single=true&output=csv",
  rawForecast: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=584384053&single=true&output=csv",
  rawLead: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=1497272210&single=true&output=csv",
  database: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWJGVX6HW23aCA_gV_UMpUAaKLDVhj94_jMs9NvTBCk4TF3uMhx3Ff_ZQErPFqgIXfKtur87applN8/pub?gid=1319184767&single=true&output=csv"
};

const defaultMenus = [
  { id: 'home', title: 'Home', icon: Home, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'dashboard', title: 'Forecast Dashboard', icon: LayoutDashboard, roles: ['admin', 'manager'], visible: true },
  { id: 'settings', title: 'ตั้งค่า (Settings)', icon: Settings, roles: ['admin', 'manager'], visible: true },
  { id: 'performance', title: 'Sales Performance', icon: TrendingUp, roles: ['admin', 'manager'], visible: true },
  { id: 'lead', title: 'Lead & Follow-up', icon: Users, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'quotation', title: 'Quotation Report', icon: FileText, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'lostdeal', title: 'Lost Deal Report', icon: XCircle, roles: ['admin', 'manager'], visible: true },
  { id: 'target', title: 'Target vs Achievement', icon: Target, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'schedule', title: 'Measurement Scheduling', icon: Calendar, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'conversion', title: '% Conversion Rate', icon: Percent, roles: ['admin', 'manager'], visible: true },
  { id: 'claim', title: 'Claim Issues', icon: AlertTriangle, roles: ['admin', 'manager'], visible: true },
  { id: 'installation', title: 'Installation Reports', icon: PenTool, roles: ['admin', 'manager'], visible: true },
  { id: 'fabric', title: 'Fabric Selection', icon: Layers, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'quality', title: 'Quality Reports', icon: Award, roles: ['admin', 'manager'], visible: true },
  { id: 'payment', title: 'Payment Methods', icon: CreditCard, roles: ['admin', 'manager'], visible: true },
  { id: 'requirement', title: 'Minimum Requirement', icon: CheckSquare, roles: ['admin', 'manager'], visible: true },
  { id: 'promotion', title: 'Promotion', icon: ImageIcon, roles: ['admin', 'manager', 'sales'], visible: true },
  { id: 'news', title: 'News & Memo', icon: Bell, roles: ['admin', 'manager', 'sales'], visible: true },
];

const LEAD_STAGES = [
  "1.รอติดต่อ (New)",
  "2.นำเสนอ (Proposing)",
  "4.มัดจำวัดพื้นที่ (Deposit)",
  "5.วัดพี้นที่ (Field Service)",
  "6.เสนอราคา (Quotation)",
  "7.ชำระเงิน (Payment)",
  "8.ติดตั้งเรียบร้อย (Site Install)",
  "9.บริการหลังการขาย (After Sale Service)",
  "10.ไม่สนใจ"
];

const STAGE_MAP = {
  "(รอติดต่อ (New)": "1.รอติดต่อ (New)",
  "นำเสนอ (Proposing)": "2.นำเสนอ (Proposing)",
  "มัดจำวัดพื้นที่ (Deposit)": "4.มัดจำวัดพื้นที่ (Deposit)",
  "วัดพี้นที่ (Field Service)": "5.วัดพี้นที่ (Field Service)",
  "เสนอราคา (Quotation)": "6.เสนอราคา (Quotation)",
  "ชำระเงิน (Payment)": "7.ชำระเงิน (Payment)",
  "ติดตั้งเรียบร้อย (Site Install)": "8.ติดตั้งเรียบร้อย (Site Install)",
  "บริการหลังการขาย (After Sale Service)": "9.บริการหลังการขาย (After Sale Service)",
  "ไม่สนใจ": "10.ไม่สนใจ"
};

const SITE_TYPES = [
  "1.คอนโด",
  "2.บ้านเดี่ยว",
  "3.TOWNHOME",
  "4.PROJECT",
  "5.ไม่ระบุ"
];

const normalizeMonth = (str) => {
  if (!str) return null;
  const s = str.trim().toLowerCase();
  if (s.includes('jan') || s.includes('ม.ค') || s.includes('มกรา')) return 'JAN';
  if (s.includes('feb') || s.includes('ก.พ') || s.includes('กุมภา')) return 'FEB';
  if (s.includes('mar') || s.includes('มี.ค') || s.includes('มีนา')) return 'MAR';
  if (s.includes('apr') || s.includes('เม.ย') || s.includes('เมษา')) return 'APR';
  if (s.includes('may') || s.includes('พ.ค') || s.includes('พฤษภา')) return 'MAY';
  if (s.includes('jun') || s.includes('มิ.ย') || s.includes('มิถุนา')) return 'JUN';
  if (s.includes('jul') || s.includes('ก.ค') || s.includes('กรกฎา')) return 'JUL';
  if (s.includes('aug') || s.includes('ส.ค') || s.includes('สิงหา')) return 'AUG';
  if (s.includes('sep') || s.includes('ก.ย') || s.includes('กันยา')) return 'SEP';
  if (s.includes('oct') || s.includes('ต.ค') || s.includes('ตุลา')) return 'OCT';
  if (s.includes('nov') || s.includes('พ.ย') || s.includes('พฤศจิกา')) return 'NOV';
  if (s.includes('dec') || s.includes('ธ.ค') || s.includes('ธันวา')) return 'DEC';
  return s.substring(0, 3).toUpperCase();
};

const normalizeStage = (raw) => {
  if (!raw) return 'อื่นๆ';
  if (raw.includes('รอติดต่อ') || raw.includes('New') || raw.includes('(รอติดต่อ')) return "(รอติดต่อ (New)";
  if (raw.includes('นำเสนอ') || raw.includes('Proposing')) return "นำเสนอ (Proposing)";
  if (raw.includes('มัดจำวัดพื้นที่') || raw.includes('Deposit')) return "มัดจำวัดพื้นที่ (Deposit)";
  if (raw.includes('วัดพี้นที่') || raw.includes('วัดพื้นที่') || raw.includes('Field Service')) return "วัดพี้นที่ (Field Service)";
  if (raw.includes('เสนอราคา') && raw.includes('Quotation')) return "เสนอราคา (Quotation)";
  if (raw.includes('ชำระเงิน') || raw.includes('Payment')) return "ชำระเงิน (Payment)";
  if (raw.includes('ติดตั้ง') || raw.includes('Install')) return "ติดตั้งเรียบร้อย (Site Install)";
  if (raw.includes('บริการหลังการขาย') || raw.includes('After Sale')) return "บริการหลังการขาย (After Sale Service)";
  if (raw.includes('ไม่สนใจ')) return "ไม่สนใจ";
  return raw.trim();
};

const normalizeSiteName = (raw) => {
  const s = (raw || '').toUpperCase();
  if (s.includes('คอนโด') || s.includes('CONDO')) return "1.คอนโด";
  if (s.includes('TOWN') || s.includes('ทาวน์')) return "3.TOWNHOME";
  if (s.includes('บ้าน') || s.includes('HOME')) return "2.บ้านเดี่ยว";
  if (s.includes('PROJECT') || s.includes('โครงการ')) return "4.PROJECT";
  return "5.ไม่ระบุ";
};

const normalizeForecastStatus = (raw) => {
  if (!raw) return '';
  if (raw.includes('ชำระเงิน 60%')) return 'ชำระเงิน 60%';
  if (raw.includes('เสนอราคา (รอชำระเงิน)')) return 'เสนอราคา (รอชำระเงิน)';
  if (raw.includes('เสนอราคา (รอลูกค้าตัดสินใจ)')) return 'เสนอราคา (รอลูกค้าตัดสินใจ)';
  if (raw.includes('จองโปร (รอวัดพื้นที่)')) return 'จองโปร (รอวัดพื้นที่)';
  if (raw.includes('ไม่สนใจ (ไม่ตรงตามความต้องการ)')) return 'ไม่สนใจ (ไม่ตรงตามความต้องการ)';
  if (raw.includes('ไม่สนใจ (เกินงบ)')) return 'ไม่สนใจ (เกินงบ)';
  return raw.trim();
};

const formatLabelM = (val) => {
  if (!val || val === 0) return '';
  if (val >= 1000000) return (val / 1000000).toFixed(2) + 'M';
  if (val >= 1000) return (val / 1000).toFixed(0) + 'k';
  return val.toString();
};

const parseNumber = (val) => {
  if (!val) return 0;
  const parsed = parseFloat(val.toString().replace(/,|฿|\s/g, ''));
  return isNaN(parsed) ? 0 : parsed;
};

const cleanSP = (raw) => {
  if (!raw || raw.toLowerCase().includes('total') || raw.includes('รวม')) return null;
  return raw.trim().split(/[\s(]/)[0];
};

const getMonthsInQuarter = (q) => {
  if (q === 'Q1') return ['JAN', 'FEB', 'MAR'];
  if (q === 'Q2') return ['APR', 'MAY', 'JUN'];
  if (q === 'Q3') return ['JUL', 'AUG', 'SEP'];
  if (q === 'Q4') return ['OCT', 'NOV', 'DEC'];
  return MONTHS;
};

// ==========================================
// 2. Color Picker Tools
// ==========================================
const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#000000',
  '#37474f', '#666666', '#999999', '#cccccc', '#1e3a8a', '#134e4a'
];

const ColorItem = ({ label, colorKey, colors, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mb-2 border border-slate-100 rounded-lg p-2 bg-slate-50/50">
      <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <span className="text-[11px] font-semibold text-slate-700">{label}</span>
        <div className="w-5 h-5 rounded border border-slate-300 shadow-sm" style={{ backgroundColor: colors[colorKey] }} />
      </div>
      {isOpen && (
        <div className="mt-2 pt-2 border-t border-slate-200">
          <div className="grid grid-cols-8 gap-1.5 mb-2">
            {PRESET_COLORS.map(c => (
              <button key={c} onClick={() => { onChange(colorKey, c); setIsOpen(false); }} className="w-5 h-5 rounded cursor-pointer border border-slate-200 hover:scale-110 transition-transform" style={{ backgroundColor: c }} title={c} />
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <input type="color" value={colors[colorKey]} onChange={(e) => onChange(colorKey, e.target.value)} className="w-6 h-6 p-0 border-0 rounded cursor-pointer" />
            <input type="text" value={colors[colorKey]} onChange={(e) => onChange(colorKey, e.target.value)} className="flex-1 text-[10px] font-mono border border-slate-300 rounded px-2 py-1 outline-none uppercase" placeholder="#HEX" />
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 3. Shared UI Components
// ==========================================
const ForecastKpiCard = ({ title, val, color = 'text-slate-800' }) => (
  <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-sm border border-slate-100/50 p-4 flex flex-col justify-between min-h-[100px] hover:shadow-md hover:bg-white transition-all duration-300">
    <div className={`text-[20px] sm:text-[22px] font-extrabold tracking-tight leading-none mt-1 truncate ${color}`}>
      {new Intl.NumberFormat('th-TH').format(val)}
    </div>
    <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-tight block truncate">{title}</span>
  </div>
);

const HomeKpiCard = ({ title, amount, growth = null, colorClass, textColorClass = 'text-slate-800', isCurrency = true }) => {
  const formattedAmount = isCurrency ? `฿ ${new Intl.NumberFormat('th-TH').format(amount)}` : new Intl.NumberFormat('th-TH').format(amount);
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100/50 p-4 flex flex-col justify-between min-h-[110px] sm:min-h-[120px] hover:shadow-md hover:bg-white transition-all duration-300">
      <div className="flex justify-between items-start gap-1">
        <div className={`text-[18px] sm:text-[22px] font-extrabold tracking-tight leading-none mt-1 break-words ${textColorClass}`}>{formattedAmount}</div>
        {growth !== null && (
          <div className="-mt-1 shrink-0">
            <span className={`text-[10px] sm:text-[11px] font-bold flex items-center px-1.5 py-0.5 rounded-md shadow-sm ${parseFloat(growth) > 0 ? 'bg-green-100 text-green-700' : parseFloat(growth) < 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{parseFloat(growth) > 0 ? <TrendingUp size={10} className="mr-0.5"/> : parseFloat(growth) < 0 ? <TrendingDown size={10} className="mr-0.5"/> : null}{growth > 0 ? '+' : ''}{growth}%</span>
          </div>
        )}
      </div>
      <div className="mt-4 sm:mt-auto">
        <div className={`w-8 h-1 mb-2 rounded-full ${colorClass}`}></div>
        <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-tight block">{title}</span>
      </div>
    </div>
  );
};

const ChartCard = ({ title, children }) => (
  <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200/60 h-[300px] flex flex-col hover:shadow-md transition-shadow">
    <h3 className="text-[12px] sm:text-[13px] font-extrabold text-slate-800 mb-4">{title}</h3>
    <div className="flex-1 w-full relative">
      {children}
    </div>
  </div>
);

const HBarChart = ({ data, color }) => {
  if (data.length === 0) return <div className="h-full flex items-center justify-center text-xs font-bold text-slate-300">ไม่มีข้อมูล</div>;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 35, left: -5, bottom: 0 }} barCategoryGap="25%">
        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
        <XAxis type="number" hide />
        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontWeight: 500}} width={85} interval={0} tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val} />
        <Tooltip cursor={{fill: '#f8fafc'}} labelFormatter={(label) => `พนักงาน: ${label}`} formatter={(value) => [new Intl.NumberFormat('th-TH').format(value), 'ยอดเงิน']} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} barSize={12}>
          <LabelList dataKey="value" position="right" formatter={formatLabelM} style={{ fontSize: '9px', fontWeight: 'bold', fill: '#64748b' }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

const GenericReportView = ({ title }) => (
  <div className="space-y-6">
    <h2 className="text-3xl font-extrabold text-slate-800">{title}</h2>
    <div className="bg-white/80 backdrop-blur-sm p-12 rounded-2xl shadow-sm border border-slate-200 border-dashed text-center flex flex-col items-center justify-center text-slate-500 min-h-[400px]">
      <Layers size={64} className="text-slate-200 mb-6" />
      <p className="text-xl font-bold text-slate-700">อยู่ระหว่างการพัฒนา</p>
    </div>
  </div>
);

// ==========================================
// 4. Settings Page
// ==========================================
const SettingsPage = ({ menus, toggleMenuVisibility, moveMenu, allSps, hiddenEmployees, setHiddenEmployees, employeeImages }) => {
  const [activeTab, setActiveTab] = useState('menus');

  const toggleVisibility = (sp) => {
    setHiddenEmployees(prev => {
      const next = new Set(prev);
      if (next.has(sp)) next.delete(sp);
      else next.add(sp);
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end border-b border-slate-200/60 pb-4 gap-4">
        <div>
           <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">ตั้งค่าระบบ (Settings)</h2>
           <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">จัดการเมนูการแสดงผลและข้อมูลพนักงาน</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button onClick={() => setActiveTab('menus')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'menus' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            จัดเรียงเมนู
          </button>
          <button onClick={() => setActiveTab('employees')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'employees' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            จัดการพนักงาน
          </button>
        </div>
      </div>
      
      {activeTab === 'menus' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-4 px-4 sm:px-6 font-bold w-12 sm:w-16 text-center">ลำดับ</th>
                <th className="py-4 px-4 sm:px-6 font-bold">ชื่อเมนู</th>
                <th className="py-4 px-4 sm:px-6 font-bold text-center w-24 sm:w-32">จัดเรียง</th>
                <th className="py-4 px-4 sm:px-6 font-bold text-center w-24 sm:w-32">แสดงผล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {menus.map((menu, index) => {
                const Icon = menu.icon;
                return (
                  <tr key={menu.id} className={`hover:bg-slate-50 transition-colors ${!menu.visible ? 'opacity-50 bg-slate-50/50' : ''}`}>
                    <td className="py-3 px-4 sm:px-6 text-center font-bold text-slate-400">{index + 1}</td>
                    <td className="py-3 px-4 sm:px-6">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${menu.visible ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                          <Icon size={18} />
                        </div>
                        <span className="font-semibold text-slate-800">{menu.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <button onClick={() => moveMenu(index, 'up')} disabled={index === 0} className={`p-1.5 rounded-md transition-colors ${index === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}>
                          <ArrowUp size={16} />
                        </button>
                        <button onClick={() => moveMenu(index, 'down')} disabled={index === menus.length - 1} className={`p-1.5 rounded-md transition-colors ${index === menus.length - 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}>
                          <ArrowDown size={16} />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-center">
                      <button onClick={() => toggleMenuVisibility(menu.id)} className={`p-2 rounded-lg transition-colors ${menu.visible ? 'text-green-600 hover:bg-green-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                        {menu.visible ? <Eye size={20} /> : <EyeOff size={20} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'employees' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="py-4 px-6 font-bold w-20 text-center">รูป</th>
                <th className="py-4 px-6 font-bold">ชื่อพนักงาน</th>
                <th className="py-4 px-6 font-bold text-center w-32">สถานะ (แสดงผล)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allSps.map(sp => {
                const isHidden = hiddenEmployees.has(sp);
                return (
                  <tr key={sp} className={`hover:bg-slate-50 transition-colors ${isHidden ? 'opacity-60 bg-slate-50/50' : ''}`}>
                    <td className="py-3 px-6 text-center">
                      <img 
                        src={employeeImages[sp]} 
                        referrerPolicy="no-referrer" 
                        onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(sp)}&background=e2e8f0&color=475569&bold=true`; }} 
                        className={`w-10 h-10 rounded-full mx-auto object-cover ${isHidden ? 'grayscale' : 'border-2 border-slate-200'}`} 
                        alt="Employee"
                      />
                    </td>
                    <td className="py-3 px-6 font-semibold text-slate-800">{sp}</td>
                    <td className="py-3 px-6 text-center">
                      <button onClick={() => toggleVisibility(sp)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isHidden ? 'bg-slate-300' : 'bg-green-500'}`}>
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isHidden ? 'translate-x-1' : 'translate-x-6'}`} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {allSps.length === 0 && (
                <tr><td colSpan="3" className="py-8 text-center text-slate-400">ไม่พบรายชื่อพนักงาน</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 5. Lead Follow-Up View 
// ==========================================
const LeadTableSection = ({ title, data, sps, colors }) => {
  const rows = useMemo(() => {
    return sps.map(sp => {
      const spData = data.filter(d => d.sp === sp);
      const row = { name: sp, totalStage: 0, totalSite: 0 };
      
      LEAD_STAGES.forEach(st => {
        const c = spData.filter(d => d.stage === st).length;
        row[st] = c;
        row.totalStage += c;
      });
      
      SITE_TYPES.forEach(st => {
        const c = spData.filter(d => d.siteName === st).length;
        row[st] = c;
        row.totalSite += c;
      });
      return row;
    }).filter(r => r.totalStage > 0 || r.totalSite > 0);
  }, [data, sps]);

  const footers = useMemo(() => {
    const f = { name: 'รวมทั้งหมด', totalStage: 0, totalSite: 0 };
    LEAD_STAGES.forEach(st => f[st] = 0);
    SITE_TYPES.forEach(st => f[st] = 0);

    rows.forEach(r => {
      LEAD_STAGES.forEach(st => f[st] += r[st]);
      SITE_TYPES.forEach(st => f[st] += r[st]);
      f.totalStage += r.totalStage;
      f.totalSite += r.totalSite;
    });
    return f;
  }, [rows]);

  if (rows.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col mb-10">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
        <h3 className="text-[15px] font-extrabold text-slate-800 flex items-center"><Users size={18} className="mr-2 text-blue-500" /> {title}</h3>
      </div>
      
      <div className="overflow-x-auto main-scrollbar pb-2">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead style={{ backgroundColor: colors.tableBg }} className="text-white">
            <tr>
              <th rowSpan={2} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-4 font-bold border-b-2 border-r sticky left-0 z-20 min-w-[120px] text-[12px] uppercase shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] text-center align-middle">ชื่อพนักงาน</th>
              <th colSpan={LEAD_STAGES.length} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-2 px-3 text-center font-bold border-b border-r uppercase text-[12px]">Lead Stage Status</th>
              <th rowSpan={2} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-3 min-w-[70px] text-center font-bold border-b-2 border-r uppercase text-[12px] text-white shadow-md z-10 relative align-middle">รวม<br/>Stage</th>
              <th colSpan={SITE_TYPES.length} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-2 px-3 text-center font-bold border-b border-r uppercase text-[12px]">ประเภทหน้างาน (Site Name)</th>
              <th rowSpan={2} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-3 min-w-[70px] text-center font-bold border-b-2 uppercase text-[12px] text-white shadow-md z-10 relative align-middle">รวม<br/>หน้างาน</th>
            </tr>
            <tr>
              {LEAD_STAGES.map(st => (
                <th key={st} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-2 px-2 min-w-[80px] text-center font-semibold border-b-2 border-r text-[10px]">{st.replace(/^\d+\./, '')}</th>
              ))}
              {SITE_TYPES.map(st => (
                <th key={st} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-2 px-2 min-w-[90px] text-center font-semibold border-b-2 border-r text-[10px]">{st.replace(/^\d+\./, '')}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(row => (
               <tr key={row.name} className="group">
                 <td className="py-2 px-4 font-bold text-slate-700 sticky left-0 z-10 bg-white group-hover:bg-slate-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] text-center border-r border-slate-200">{row.name}</td>
                 {LEAD_STAGES.map((st) => (
                   <td key={st} className={`py-2 px-2 text-center border-b border-r border-slate-200 transition-colors bg-white group-hover:bg-slate-50 ${row[st] > 0 ? 'text-slate-700 font-semibold' : 'text-slate-300'}`}>
                     {row[st] > 0 ? new Intl.NumberFormat('th-TH').format(row[st]) : '-'}
                   </td>
                 ))}
                 <td className="py-2 px-2 text-center border-b border-r border-slate-200 font-black text-slate-800 bg-slate-100 group-hover:bg-slate-200/50">{row.totalStage > 0 ? new Intl.NumberFormat('th-TH').format(row.totalStage) : '-'}</td>
                 {SITE_TYPES.map((st) => (
                   <td key={st} className={`py-2 px-2 text-center border-b border-r border-slate-200 transition-colors bg-white group-hover:bg-slate-50 ${row[st] > 0 ? 'text-slate-700 font-semibold' : 'text-slate-300'}`}>
                     {row[st] > 0 ? new Intl.NumberFormat('th-TH').format(row[st]) : '-'}
                   </td>
                 ))}
                 <td className="py-2 px-2 text-center border-b border-slate-200 font-black text-slate-800 bg-slate-100 group-hover:bg-slate-200/50">{row.totalSite > 0 ? new Intl.NumberFormat('th-TH').format(row.totalSite) : '-'}</td>
               </tr>
            ))}
            <tr style={{ backgroundColor: colors.tableBg }} className="text-white font-bold border-t-2 border-[rgba(0,0,0,0.2)]">
              <td style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-4 text-center sticky left-0 z-10 border-r shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">{footers.name}</td>
              {LEAD_STAGES.map(st => <td key={st} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-2 text-center border-b border-r">{new Intl.NumberFormat('th-TH').format(footers[st])}</td>)}
              <td style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-2 text-center border-b border-r text-white">{new Intl.NumberFormat('th-TH').format(footers.totalStage)}</td>
              {SITE_TYPES.map(st => <td key={st} style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-2 text-center border-b border-r">{new Intl.NumberFormat('th-TH').format(footers[st])}</td>)}
              <td style={{ backgroundColor: colors.tableBg, borderColor: 'rgba(0,0,0,0.2)' }} className="py-3 px-2 text-center border-b text-white">{new Intl.NumberFormat('th-TH').format(footers.totalSite)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LeadFollowUpView = ({ selectedYear, selectedQuarter, selectedMonth, selectedMonths, selectedSalespersons, leadData, allSps, hiddenEmployees, colors }) => {
  const effectiveSps = selectedSalespersons.length > 0 ? selectedSalespersons : allSps.filter(sp => !hiddenEmployees.has(sp));
  const activeLeadData = leadData.filter(d => effectiveSps.includes(d.sp));

  let targetMonths = MONTHS;
  let filterTitle = "ทั้งปี";
  
  if (selectedMonths.length > 0) {
    targetMonths = selectedMonths;
    filterTitle = `เดือน ${selectedMonths.join(', ')}`;
  } else if (selectedMonth !== 'ALL') {
    targetMonths = [selectedMonth];
    filterTitle = `เดือน ${selectedMonth}`;
  } else if (selectedQuarter !== 'ALL') {
    targetMonths = getMonthsInQuarter(selectedQuarter);
    filterTitle = `ไตรมาส ${selectedQuarter}`;
  }

  const isFilterActive = selectedMonths.length > 0 || selectedMonth !== 'ALL' || selectedQuarter !== 'ALL';
  const currentYearData = activeLeadData.filter(d => d.year === selectedYear);
  const filteredData = isFilterActive ? currentYearData.filter(d => targetMonths.includes(d.month)) : [];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-fade-in pb-10">
      <div className="flex justify-between items-end border-b border-slate-200/60 pb-4 mb-6">
        <div>
           <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Lead & Follow-up</h2>
           <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">ตารางสรุปจำนวน Lead แบ่งตาม Stage และประเภทหน้างาน</p>
        </div>
      </div>

      {isFilterActive && (
        <div className="mb-10">
           {filteredData.length > 0 ? (
             <LeadTableSection 
               title={`ข้อมูลเฉพาะที่กรอง: ${filterTitle} (ปี ${selectedYear})`} 
               data={filteredData} 
               sps={effectiveSps} 
               colors={colors}
             />
           ) : (
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 text-center text-slate-500 font-medium">
               ไม่พบข้อมูล Lead สำหรับ {filterTitle} ปี {selectedYear}
             </div>
           )}
        </div>
      )}

      <h3 className="text-lg font-extrabold text-slate-800 mt-10 mb-4 flex items-center border-b pb-2"><Calendar size={20} className="mr-2 text-indigo-500" /> ข้อมูลสะสมรายปี</h3>
      <div className="space-y-10">
        {YEARS.map(year => {
          const yearData = activeLeadData.filter(d => d.year === year);
          if (yearData.length === 0) return null;
          
          return (
            <LeadTableSection 
               key={year}
               title={`ข้อมูลสะสมทั้งปี ${year}`} 
               data={yearData} 
               sps={effectiveSps} 
               colors={colors}
            />
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 6. Home View
// ==========================================
const HomeYearlySummaryTable = ({ year, data, colors }) => {
  const prevYear = (parseInt(year) - 1).toString();

  const calcYoy = (curr, prev) => {
    if (prev === 0 && curr === 0) return null;
    if (prev === 0 && curr > 0) return 100;
    return ((curr - prev) / prev) * 100;
  };

  const monthlyData = {};
  let yearTotal = 0, yearCurtain = 0, yearFabric = 0, yearBedding = 0, yearTicket = 0;
  let prevYearTotal = 0;

  MONTHS.forEach(m => {
    const currMonthData = data.filter(d => d.year === year && d.month === m);
    const prevMonthData = data.filter(d => d.year === prevYear && d.month === m);

    const total = currMonthData.reduce((s, d) => s + (d.total || 0), 0);
    const prevTotal = prevMonthData.reduce((s, d) => s + (d.total || 0), 0);
    const curtain = currMonthData.reduce((s, d) => s + (d.curtain || 0), 0);
    const fabric = currMonthData.reduce((s, d) => s + (d.fabric || 0), 0);
    const bedding = currMonthData.reduce((s, d) => s + (d.bedding || 0), 0);
    const ticket = currMonthData.reduce((s, d) => s + (d.ticket || 0), 0);
    const avg = ticket > 0 ? total / ticket : 0;
    const yoy = calcYoy(total, prevTotal);

    monthlyData[m] = { total, curtain, fabric, bedding, ticket, avg, yoy };

    yearTotal += total;
    yearCurtain += curtain;
    yearFabric += fabric;
    yearBedding += bedding;
    yearTicket += ticket;
    prevYearTotal += prevTotal;
  });

  const yearAvg = yearTicket > 0 ? yearTotal / yearTicket : 0;
  const yearYoy = calcYoy(yearTotal, prevYearTotal);

  const yearData = { total: yearTotal, curtain: yearCurtain, fabric: yearFabric, bedding: yearBedding, ticket: yearTicket, avg: yearAvg, yoy: yearYoy };

  const rowLabels = [
    { key: 'total', label: 'ยอดขายรวม', format: (v) => new Intl.NumberFormat('th-TH').format(v) },
    { key: 'curtain', label: 'ยอดขาย MTO', format: (v) => new Intl.NumberFormat('th-TH').format(v) },
    { key: 'fabric', label: 'ยอดขาย Fabric', format: (v) => new Intl.NumberFormat('th-TH').format(v) },
    { key: 'bedding', label: 'ยอดขาย Bedding', format: (v) => new Intl.NumberFormat('th-TH').format(v) },
    { key: 'ticket', label: 'จำนวนบิล', format: (v) => new Intl.NumberFormat('th-TH').format(v) },
    { key: 'avg', label: 'ยอดเฉลี่ยต่อบิล', format: (v) => new Intl.NumberFormat('th-TH', {maximumFractionDigits:0}).format(v) },
    { key: 'yoy', label: '% YoY', format: (v) => v !== null ? `${v > 0 ? '+' : ''}${v.toFixed(1)}%` : '-' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col mb-6">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between" style={{ backgroundColor: colors.tableBg }}>
         <h3 className="text-[14px] font-extrabold text-white">ยอดขายสะสมปี {year}</h3>
      </div>
      <div className="overflow-x-auto main-scrollbar pb-2">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead style={{ backgroundColor: colors.tableBg }} className="text-white border-b-2 border-[#263238]">
            <tr>
              <th className="py-3 px-4 font-bold sticky left-0 z-20 min-w-[160px] text-[12px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] border-r border-[rgba(0,0,0,0.2)]" style={{ backgroundColor: colors.tableBg }}>หัวข้อ / เดือน</th>
              {MONTHS.map(m => <th key={m} className="py-3 px-3 min-w-[90px] text-right font-bold text-[11px] uppercase border-r border-[rgba(0,0,0,0.2)]">{m}</th>)}
              <th className="py-3 px-3 min-w-[110px] text-right font-bold text-[12px]">รวม (TOTAL)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rowLabels.map((row) => (
              <tr key={row.key} className="hover:bg-slate-50 transition-colors group">
                <td className="py-3 px-4 font-bold text-slate-700 sticky left-0 z-10 bg-white group-hover:bg-slate-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] border-r border-slate-200">{row.label}</td>
                {MONTHS.map(m => {
                  const val = monthlyData[m][row.key];
                  const isYoy = row.key === 'yoy';
                  let colorClass = 'text-slate-600';
                  if (isYoy) {
                     colorClass = val > 0 ? 'text-green-600 font-bold' : val < 0 ? 'text-red-500 font-bold' : 'text-slate-400';
                  } else if (val === 0) {
                     colorClass = 'text-slate-300';
                  }
                  return <td key={m} className={`py-3 px-3 text-right font-medium border-r border-slate-200 ${colorClass}`}>{val !== null && val !== 0 || (isYoy && val !== null) ? row.format(val) : '-'}</td>;
                })}
                <td className={`py-3 px-3 text-right font-black border-l border-slate-200 ${row.key === 'yoy' ? (yearData.yoy > 0 ? 'text-green-600' : yearData.yoy < 0 ? 'text-red-500' : 'text-slate-500') : 'text-slate-800'} bg-slate-50 group-hover:bg-slate-100`}>
                  {yearData[row.key] !== null && yearData[row.key] !== 0 || (row.key === 'yoy' && yearData.yoy !== null) ? row.format(yearData[row.key]) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const HomeView = ({ selectedYear, selectedQuarter, selectedMonth, selectedMonths, selectedSalespersons, allSalesData, isLoading, colors, hiddenEmployees }) => {
  const baseData = useMemo(() => {
    if (!allSalesData) return [];
    
    if (selectedSalespersons.length === 0) {
      const sum23_24 = allSalesData.data23_25_sum.filter(d => d.year === '2023' || d.year === '2024');
      const det25 = allSalesData.data23_25_det.filter(d => d.year === '2025');
      return [...allSalesData.data26, ...det25, ...sum23_24];
    }
    return [...allSalesData.data26, ...allSalesData.data23_25_det];
  }, [allSalesData, selectedSalespersons]);

  const effectiveSps = useMemo(() => selectedSalespersons.length > 0 ? selectedSalespersons : Array.from(new Set(baseData.map(d=>d.salesperson))).filter(sp => !hiddenEmployees.has(sp)), [baseData, selectedSalespersons, hiddenEmployees]);
  const baseDataFilteredForSps = useMemo(() => baseData.filter(d => effectiveSps.includes(d.salesperson)), [baseData, effectiveSps]);

  let targetMonths = MONTHS;
  if (selectedMonths.length > 0) {
    targetMonths = selectedMonths;
  } else if (selectedMonth !== 'ALL') {
    targetMonths = [selectedMonth];
  } else if (selectedQuarter !== 'ALL') {
    targetMonths = getMonthsInQuarter(selectedQuarter);
  }
  
  const applyFilters = (data, yearStr) => {
    return data.filter(d => d.year === yearStr && targetMonths.includes(d.month) && effectiveSps.includes(d.salesperson));
  };
  
  const currentData = applyFilters(baseData, selectedYear);
  const previousData = applyFilters(baseData, (parseInt(selectedYear) - 1).toString());

  const calcKpi = (data) => data.reduce((acc, curr) => {
    acc.total += curr.total || 0; acc.ticket += curr.ticket || 0; acc.curtain += curr.curtain || 0; acc.fabric += curr.fabric || 0; acc.bedding += curr.bedding || 0; return acc;
  }, { total: 0, ticket: 0, curtain: 0, fabric: 0, bedding: 0 });

  const kpi = calcKpi(currentData);
  const prevKpi = calcKpi(previousData);

  const calcGrowth = (curr, prev) => {
    if (prev === 0 && curr > 0) return 100;
    if (prev === 0 && curr === 0) return 0;
    return (((curr - prev) / prev) * 100).toFixed(1);
  };
  const growthSales = calcGrowth(kpi.total, prevKpi.total);
  const growthTicket = calcGrowth(kpi.ticket, prevKpi.ticket);

  const pieData = [{ name: 'Curtain', value: kpi.curtain, color: colors.Curtain }, { name: 'Fabric Only', value: kpi.fabric, color: colors.Fabric }, { name: 'Bedding', value: kpi.bedding, color: colors.Bedding }].filter(d => d.value > 0);

  const compareBarData = [{ name: selectedMonths.length > 0 ? `รวม ${selectedMonths.length} เดือน` : selectedQuarter !== 'ALL' ? selectedQuarter : 'ทั้งปี' }];
  const activeYearsForBar = [];
  YEARS.forEach(y => {
    const sum = baseData.filter(d => d.year === y && targetMonths.includes(d.month) && (selectedSalespersons.length === 0 || selectedSalespersons.includes(d.salesperson))).reduce((sum, d) => sum + d.total, 0);
    if (sum > 0) { compareBarData[0][y] = sum; activeYearsForBar.push(y); }
  });

  const activeYearsForLineSet = new Set();
  const compareLineData = MONTHS.map(m => {
    const obj = { name: m };
    YEARS.forEach(y => {
      const sum = baseData.filter(d => d.year === y && d.month === m && (selectedSalespersons.length === 0 || selectedSalespersons.includes(d.salesperson))).reduce((sum, d) => sum + d.total, 0);
      if (sum > 0) { obj[y] = sum; activeYearsForLineSet.add(y); }
    });
    return obj;
  });
  const activeYearsForLine = Array.from(activeYearsForLineSet).sort();

  if (isLoading) return <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-slate-500"><div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mb-4"></div><span className="text-lg font-bold text-slate-700">กำลังประมวลผลข้อมูล...</span></div>;

  return (
    <div className="space-y-8 animate-fade-in pb-10 max-w-[1600px] mx-auto relative z-10">
      <svg width="0" height="0"><defs><filter id="shadow3d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.15"/></filter><filter id="barShadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="2" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.12"/></filter></defs></svg>
      
      <div className="flex justify-between items-end border-b border-slate-200/60 pb-4">
        <div><h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">สรุปผลงานการขาย</h2><p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">แสดงผลเปรียบเทียบ {selectedMonths.length > 0 ? `เดือนที่เลือก (${selectedMonths.length})` : selectedQuarter !== 'ALL' ? `ไตรมาส ${selectedQuarter}` : 'ตลอดทั้งปี'} ปี {selectedYear} กับ ปี {(parseInt(selectedYear)-1).toString()}</p></div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
        <HomeKpiCard title="ยอดขายรวม" amount={kpi.total} growth={growthSales} colorClass="bg-blue-600" textColorClass="text-blue-600" />
        <HomeKpiCard title="จำนวนโปรเจกต์" amount={kpi.ticket} growth={growthTicket} colorClass="bg-indigo-600" textColorClass="text-indigo-600" isCurrency={false} />
        <HomeKpiCard title="ยอดขาย Curtain" amount={kpi.curtain} colorClass="bg-sky-500" textColorClass="text-sky-500" />
        <HomeKpiCard title="ยอดขาย Fabric Only" amount={kpi.fabric} colorClass="bg-teal-500" textColorClass="text-teal-500" />
        <HomeKpiCard title="ยอดขาย Bedding" amount={kpi.bedding} colorClass="bg-purple-500" textColorClass="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mt-4">
        <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-1 hover:shadow-md transition-shadow flex flex-col">
          <h3 className="text-[13px] sm:text-[14px] font-extrabold text-slate-800 mb-2">สัดส่วนยอดขายตามหมวดหมู่</h3>
          <div className="flex-1 min-h-[250px] relative mt-2">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius="45%" outerRadius="80%" dataKey="value" stroke="#fff" strokeWidth={3} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                      if (percent < 0.05) return null; 
                      return <text x={cx + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.cos(-midAngle * Math.PI / 180)} y={cy + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.sin(-midAngle * Math.PI / 180)} fill="white" textAnchor="middle" dominantBaseline="central" className="text-[10px] sm:text-[11px] font-bold drop-shadow-md">{`${(percent * 100).toFixed(0)}%`}</text>;
                    }} >
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} filter="url(#shadow3d)" />)}
                  </Pie>
                  <Tooltip formatter={(value) => new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex flex-col items-center justify-center h-full text-slate-400"><Layers size={48} className="mb-3 opacity-20" /><span className="text-sm font-medium">ไม่มียอดแบ่งหมวดหมู่ในปีที่เลือก</span></div>}
          </div>
          {pieData.length > 0 && (
            <div className="mt-4 space-y-3 px-2 border-t border-slate-100 pt-4">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs sm:text-sm"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}></div><span className="text-slate-600 font-medium">{item.name}</span></div><span className="font-bold text-slate-800">฿{new Intl.NumberFormat('th-TH').format(item.value)}</span></div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-2 hover:shadow-md transition-shadow">
          <h3 className="text-[13px] sm:text-[14px] font-extrabold text-slate-800 mb-6">เปรียบเทียบยอดขาย</h3>
          <div className="h-[300px] sm:h-[320px]">
            {activeYearsForBar.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareBarData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }} barCategoryGap="25%" barGap={8}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 600, fontSize: 11}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `฿${value >= 1000000 ? (value/1000000).toFixed(0) + 'M' : (value/1000).toFixed(0) + 'k'}`} tick={{fill: '#94a3b8', fontSize: 10}} width={45} />
                  <Tooltip shared={false} cursor={{fill: '#f8fafc'}} formatter={(value, name) => [new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(value), `ปี ${name}`]} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ paddingTop: '15px', fontSize: '11px', color: '#64748b' }} iconType="circle" />
                  {activeYearsForBar.map(y => <Bar key={y} dataKey={y} name={`ปี ${y}`} fill={colors[`y${y}`]} radius={[4, 4, 0, 0]} filter="url(#barShadow)"><LabelList dataKey={y} position="top" formatter={formatLabelM} style={{ fontSize: '9px', fontWeight: 'bold', fill: colors[`y${y}`] }} /></Bar>)}
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="flex flex-col items-center justify-center h-full text-slate-400"><span className="text-sm font-medium">ไม่พบข้อมูลการขาย</span></div>}
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/60 w-full hover:shadow-md transition-shadow mt-4">
        <h3 className="text-[13px] sm:text-[14px] font-extrabold text-slate-800 mb-6">เปรียบเทียบยอดขายรวมแต่ละปี (12 เดือน)</h3>
        <div className="h-[300px] sm:h-[380px]">
          {activeYearsForLine.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={compareLineData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 600, fontSize: 11}} dy={10} interval={0} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `฿${(value/1000000).toFixed(0)}M`} tick={{fill: '#94a3b8', fontSize: 10}} width={45} />
                <Tooltip shared={false} labelFormatter={(label) => `เดือน: ${label}`} formatter={(value, name) => [new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(value), `ปี ${name}`]} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                <Legend wrapperStyle={{ paddingTop: '15px', fontSize: '11px', color: '#64748b' }} iconType="circle" />
                {activeYearsForLine.map(y => <Line key={y} type="monotone" dataKey={y} name={`ปี ${y}`} stroke={colors[`y${y}`]} strokeWidth={3} dot={{ r: 4, fill: colors[`y${y}`], strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} filter="url(#shadow3d)"><LabelList dataKey={y} position="top" formatter={formatLabelM} style={{ fontSize: '9px', fontWeight: 'bold', fill: colors[`y${y}`] }} offset={10} /></Line>)}
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="flex flex-col items-center justify-center h-full text-slate-400"><span className="text-sm font-medium">ไม่พบข้อมูลการขาย</span></div>}
        </div>
      </div>

      <div className="mt-10 pt-6 border-t-2 border-slate-200 border-dashed">
        <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center"><Calendar size={20} className="mr-2 text-indigo-500" /> ตารางยอดขายรายปีเทียบยอดแต่ละเดือน</h3>
        <div className="space-y-6">
          {YEARS.map(year => {
            const hasData = baseDataFilteredForSps.some(d => d.year === year || d.year === (parseInt(year)-1).toString());
            if (!hasData && year !== '2026') return null;
            return <HomeYearlySummaryTable key={year} year={year} data={baseDataFilteredForSps} colors={colors} />;
          })}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 7. Sales Performance View
// ==========================================
const YearlyPerformanceSection = ({ year, detailedData, summaryData, sps, barColor, avgColor, colors }) => {
  const [sortBy, setSortBy] = useState('sales');

  const spRows = useMemo(() => {
    return sps.map((sp) => {
      const row = { name: sp, total: 0 };
      MONTHS.forEach(m => {
        const mto = detailedData.filter(d => d.year === year && d.month === m && d.salesperson === sp).reduce((sum, d) => sum + d.curtain, 0);
        row[m] = mto;
        row.total += mto;
      });
      return row;
    }).filter(row => row.total > 0); 
  }, [year, detailedData, sps]);

  const footers = useMemo(() => {
    const fTotals = { name: 'ยอดรวมทั้งหมด', total: 0 };
    const fTickets = { name: 'จำนวนบิล', total: 0 };
    const fAvg = { name: 'ยอดเฉลี่ยต่อบิล', total: 0 };

    MONTHS.forEach(m => {
      let mto = 0, tick = 0;
      if (parseInt(year) >= 2026) {
        const monthData = detailedData.filter(d => d.year === year && d.month === m);
        mto = monthData.reduce((sum, d) => sum + d.curtain, 0);
        tick = monthData.reduce((sum, d) => sum + d.ticket, 0);
      } else {
        const sumRow = summaryData.find(d => d.year === year && d.month === m);
        mto = sumRow ? sumRow.curtain : 0;
        tick = sumRow ? sumRow.ticket : 0;
      }
      fTotals[m] = mto; fTotals.total += mto;
      fTickets[m] = tick; fTickets.total += tick;
      fAvg[m] = tick > 0 ? mto / tick : 0;
    });
    fAvg.total = fTickets.total > 0 ? fTotals.total / fTickets.total : 0;
    return { fTotals, fTickets, fAvg };
  }, [year, detailedData, summaryData]);

  const chartData = useMemo(() => {
    let data = sps.map(sp => {
      const spData = detailedData.filter(d => d.year === year && d.salesperson === sp);
      const sales = spData.reduce((sum, d) => sum + d.curtain, 0);
      const tick = spData.reduce((sum, d) => sum + d.ticket, 0);
      return { name: sp, sales, avg: tick > 0 ? sales / tick : 0 };
    }).filter(d => d.sales > 0 || d.avg > 0);
    return data.sort((a, b) => b[sortBy] - a[sortBy]);
  }, [year, detailedData, sps, sortBy]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col mb-10">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
        <h3 className="text-lg font-extrabold text-slate-800">Sales Performance {year}</h3>
      </div>
      
      <div className="overflow-x-auto main-scrollbar pb-2">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead style={{ backgroundColor: colors.tableBg }} className="text-white border-b-2 border-[#263238]">
            <tr>
              <th style={{ backgroundColor: colors.tableBg }} className="py-4 px-5 font-bold border-r border-[rgba(0,0,0,0.2)] sticky left-0 z-10 min-w-[140px] text-[12px] uppercase shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">ชื่อพนักงาน</th>
              {MONTHS.map((m) => <th key={m} style={{ backgroundColor: colors.tableBg }} className="py-4 px-3 min-w-[90px] text-right font-bold border-r border-[rgba(0,0,0,0.2)] uppercase text-[11px]">{m}</th>)}
              <th style={{ backgroundColor: colors.tableBg }} className="py-4 px-3 min-w-[110px] text-right font-bold uppercase text-[12px] text-white">รวม (TOTAL)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {spRows.map((row) => (
              <tr key={row.name} className="group hover:bg-slate-50 transition-colors">
                <td className="py-3 px-5 font-bold text-slate-700 sticky left-0 z-10 bg-white group-hover:bg-slate-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] border-r border-slate-200">{row.name}</td>
                {MONTHS.map((m) => <td key={m} className="py-3 px-3 min-w-[90px] text-right border-r border-slate-200">{row[m] > 0 ? new Intl.NumberFormat('th-TH').format(row[m]) : '-'}</td>)}
                <td className="py-3 px-3 min-w-[90px] text-right font-black text-slate-800 bg-slate-100/50 group-hover:bg-slate-200/50">{row.total > 0 ? new Intl.NumberFormat('th-TH').format(row.total) : '-'}</td>
              </tr>
            ))}
            
            <tr style={{ backgroundColor: colors.tableBg }} className="text-white font-bold border-t-2 border-[rgba(0,0,0,0.2)]">
              <td style={{ backgroundColor: colors.tableBg }} className="py-3 px-5 text-right sticky left-0 z-10 border-r border-[rgba(0,0,0,0.2)] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">{footers.fTotals.name}</td>
              {MONTHS.map((m) => <td key={m} style={{ backgroundColor: colors.tableBg }} className="py-3 px-3 min-w-[90px] text-right border-r border-[rgba(0,0,0,0.2)]">{new Intl.NumberFormat('th-TH').format(footers.fTotals[m])}</td>)}
              <td style={{ backgroundColor: colors.tableBg }} className="py-3 px-3 min-w-[90px] text-right text-white">{new Intl.NumberFormat('th-TH').format(footers.fTotals.total)}</td>
            </tr>
            <tr style={{ backgroundColor: colors.tableBg }} className="text-white/90 font-medium text-[13px]">
              <td style={{ backgroundColor: colors.tableBg }} className="py-2 px-5 text-right sticky left-0 z-10 border-r border-[rgba(0,0,0,0.2)] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">{footers.fTickets.name}</td>
              {MONTHS.map((m) => <td key={m} style={{ backgroundColor: colors.tableBg }} className="py-2 px-3 min-w-[90px] text-right border-r border-[rgba(0,0,0,0.2)]">{new Intl.NumberFormat('th-TH').format(footers.fTickets[m])}</td>)}
              <td style={{ backgroundColor: colors.tableBg }} className="py-2 px-3 min-w-[90px] text-right text-white font-bold">{new Intl.NumberFormat('th-TH').format(footers.fTickets.total)}</td>
            </tr>
            <tr style={{ backgroundColor: colors.tableBg }} className="text-white/90 font-medium text-[13px]">
              <td style={{ backgroundColor: colors.tableBg }} className="py-2 px-5 text-right sticky left-0 z-10 border-r border-[rgba(0,0,0,0.2)] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">{footers.fAvg.name}</td>
              {MONTHS.map((m) => <td key={m} style={{ backgroundColor: colors.tableBg }} className="py-2 px-3 min-w-[90px] text-right border-r border-[rgba(0,0,0,0.2)]">{new Intl.NumberFormat('th-TH', {maximumFractionDigits:0}).format(footers.fAvg[m])}</td>)}
              <td style={{ backgroundColor: colors.tableBg }} className="py-2 px-3 min-w-[90px] text-right text-white font-bold">{new Intl.NumberFormat('th-TH', {maximumFractionDigits:0}).format(footers.fAvg.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="p-6 border-t border-slate-100 bg-white/50">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
          <h4 className="text-sm font-extrabold text-slate-700 flex items-center"><BarChart2 size={16} className="mr-2 text-blue-500" /> ยอดขายปี {year}</h4>
          <div className="flex bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
            <button onClick={() => setSortBy('sales')} className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded-md transition-colors ${sortBy === 'sales' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>เรียงตามยอดขาย</button>
            <button onClick={() => setSortBy('avg')} className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded-md transition-colors ${sortBy === 'avg' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>เรียงตามเฉลี่ยต่อบิล</button>
          </div>
        </div>
        
        <div className="h-[350px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 20, right: 40, left: -10, bottom: 5 }} barSize={12}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#475569', fontWeight: 600}} width={70} interval={0} />
                <XAxis type="number" hide />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} formatter={(value, name) => [new Intl.NumberFormat('th-TH').format(value), name === 'sales' ? 'ยอดขายสะสม' : 'ยอดเฉลี่ยต่อบิล']} />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#64748b' }} iconType="circle" payload={[{ value: 'ยอดขายสะสม (MTO)', type: 'circle', id: 'sales', color: barColor }, { value: 'ยอดเฉลี่ยต่อบิล', type: 'circle', id: 'avg', color: avgColor }]} />
                <Bar dataKey="sales" fill={barColor} radius={[0, 4, 4, 0]}>
                   <LabelList dataKey="sales" position="right" formatter={formatLabelM} style={{ fontSize: '10px', fontWeight: 'bold', fill: barColor }} />
                </Bar>
                <Bar dataKey="avg" fill={avgColor} radius={[0, 4, 4, 0]}>
                   <LabelList dataKey="avg" position="right" formatter={(val) => `฿${(val/1000).toFixed(0)}k`} style={{ fontSize: '10px', fontWeight: 'bold', fill: avgColor }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-full flex items-center justify-center text-slate-400 text-sm">ไม่พบข้อมูลในปี {year}</div>}
        </div>
      </div>
    </div>
  );
};

const SalesPerformanceView = ({ allSalesData, allSps, hiddenEmployees, colors }) => {
  const { data26, data23_25_det, data23_25_sum } = allSalesData;
  const baseSalesData = useMemo(() => {
    const det25 = data23_25_det.filter(d => d.year === '2025');
    return [...data26, ...det25];
  }, [data26, data23_25_det]);
  
  const activeSps = useMemo(() => allSps.filter(sp => !hiddenEmployees.has(sp)), [allSps, hiddenEmployees]);

  const areaChartData = useMemo(() => {
    return activeSps.map(sp => {
      const data = MONTHS.map(m => ({
        name: m,
        y2024: baseSalesData.filter(d => d.year === '2024' && d.month === m && d.salesperson === sp).reduce((s,d)=>s+d.curtain,0),
        y2025: baseSalesData.filter(d => d.year === '2025' && d.month === m && d.salesperson === sp).reduce((s,d)=>s+d.curtain,0),
        y2026: baseSalesData.filter(d => d.year === '2026' && d.month === m && d.salesperson === sp).reduce((s,d)=>s+d.curtain,0),
      }));
      const t24 = data.reduce((s,d)=>s+d.y2024,0);
      const t25 = data.reduce((s,d)=>s+d.y2025,0);
      const t26 = data.reduce((s,d)=>s+d.y2026,0);
      
      return { sp, data, t24, t25, t26, total: t24 + t25 + t26 };
    })
    .filter(item => item.total > 0) 
    .sort((a, b) => b.total - a.total); 
  }, [activeSps, baseSalesData]);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-fade-in pb-10">
      <div className="flex justify-between items-end border-b border-slate-200/60 pb-4 mb-6">
        <div>
           <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Sales Performance</h2>
           <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">ตารางสรุปผลงานยอดขาย MTO แบบละเอียดรายบุคคล</p>
        </div>
      </div>

      <YearlyPerformanceSection year="2026" detailedData={baseSalesData} summaryData={data23_25_sum} sps={activeSps} colors={colors} barColor={colors.y2026} avgColor={colors.Avg} />
      <YearlyPerformanceSection year="2025" detailedData={baseSalesData} summaryData={data23_25_sum} sps={activeSps} colors={colors} barColor={colors.y2025} avgColor={colors.Avg} />

      <div className="mt-12 pt-8 border-t-2 border-slate-200 border-dashed">
        <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center"><TrendingUp className="mr-2 text-emerald-500" /> กราฟเปรียบเทียบยอดขายรายเดือน (2024 - ปัจจุบัน)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {areaChartData.map(item => (
            <div key={item.sp} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
              <div className="flex-1 h-[220px]">
                <h4 className="text-[13px] font-extrabold text-slate-700 mb-2">{item.sp}</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={item.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`color24-${item.sp}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.y2024} stopOpacity={0.3}/><stop offset="95%" stopColor={colors.y2024} stopOpacity={0}/></linearGradient>
                      <linearGradient id={`color25-${item.sp}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.y2025} stopOpacity={0.3}/><stop offset="95%" stopColor={colors.y2025} stopOpacity={0}/></linearGradient>
                      <linearGradient id={`color26-${item.sp}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={colors.y2026} stopOpacity={0.3}/><stop offset="95%" stopColor={colors.y2026} stopOpacity={0}/></linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} interval={1} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${(val/1000).toFixed(0)}k`} tick={{fontSize: 9, fill: '#94a3b8'}} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} formatter={(val) => new Intl.NumberFormat('th-TH').format(val)} />
                    {item.t24 > 0 && <Area type="monotone" dataKey="y2024" name="ปี 2024" stroke={colors.y2024} fillOpacity={1} fill={`url(#color24-${item.sp})`} strokeWidth={2} />}
                    {item.t25 > 0 && <Area type="monotone" dataKey="y2025" name="ปี 2025" stroke={colors.y2025} fillOpacity={1} fill={`url(#color25-${item.sp})`} strokeWidth={2} />}
                    {item.t26 > 0 && <Area type="monotone" dataKey="y2026" name="ปี 2026" stroke={colors.y2026} fillOpacity={1} fill={`url(#color26-${item.sp})`} strokeWidth={2.5} />}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-28 flex flex-row sm:flex-col justify-center gap-3 border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-3">
                 {item.t26 > 0 && (
                   <div className="text-center sm:text-left">
                     <div className="text-[10px] font-bold text-slate-400 mb-0.5 flex items-center justify-center sm:justify-start"><div className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: colors.y2026}}></div>2026 Total</div>
                     <div className="text-[13px] font-black text-slate-800">{formatLabelM(item.t26)}</div>
                   </div>
                 )}
                 {item.t25 > 0 && (
                   <div className="text-center sm:text-left">
                     <div className="text-[10px] font-bold text-slate-400 mb-0.5 flex items-center justify-center sm:justify-start"><div className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: colors.y2025}}></div>2025 Total</div>
                     <div className="text-[13px] font-black text-slate-800">{formatLabelM(item.t25)}</div>
                   </div>
                 )}
                 {item.t24 > 0 && (
                   <div className="text-center sm:text-left">
                     <div className="text-[10px] font-bold text-slate-400 mb-0.5 flex items-center justify-center sm:justify-start"><div className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: colors.y2024}}></div>2024 Total</div>
                     <div className="text-[13px] font-black text-slate-800">{formatLabelM(item.t24)}</div>
                   </div>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 8. Quotation Report View (New)
// ==========================================
const QuotationTableSection = ({ title, rowsData, isCurrency = false, colors }) => {
  const footers = useMemo(() => {
    const f = { name: 'รวมทั้งหมด', total: 0 };
    MONTHS.forEach(m => f[m] = 0);
    rowsData.forEach(r => {
      MONTHS.forEach(m => f[m] += r[m]);
      f.total += r.total;
    });
    return f;
  }, [rowsData]);

  if (rowsData.length === 0) return null;

  const formatVal = (val) => val === 0 ? '-' : (isCurrency ? new Intl.NumberFormat('th-TH').format(val) : new Intl.NumberFormat('th-TH').format(val));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col mb-10">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
        <h3 className="text-[14px] font-extrabold text-slate-800 flex items-center"><FileText size={16} className="mr-2 text-blue-500" /> {title}</h3>
      </div>
      <div className="overflow-x-auto main-scrollbar pb-2">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead style={{ backgroundColor: colors.tableBg }} className="text-white border-b-2 border-[#263238]">
            <tr>
              <th style={{ backgroundColor: colors.tableBg }} className="py-3 px-4 font-bold border-r border-[rgba(0,0,0,0.2)] sticky left-0 z-10 min-w-[140px] text-[12px] uppercase shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] text-center">พนักงาน</th>
              {MONTHS.map((m) => <th key={m} style={{ backgroundColor: colors.tableBg }} className="py-3 px-2 min-w-[80px] text-right font-bold border-r border-[rgba(0,0,0,0.2)] uppercase text-[11px]">{m}</th>)}
              <th style={{ backgroundColor: colors.tableBg }} className="py-3 px-3 min-w-[100px] text-right font-bold uppercase text-[12px] text-white">รวมทั้งหมด</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rowsData.map((row) => (
              <tr key={row.name} className="group hover:bg-slate-50 transition-colors">
                <td className="py-2 px-4 font-bold text-slate-700 sticky left-0 z-10 bg-white group-hover:bg-slate-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] border-r border-slate-200 text-center">{row.name}</td>
                {MONTHS.map((m) => <td key={m} className={`py-2 px-2 text-right border-r border-slate-200 ${row[m] > 0 ? 'text-slate-700 font-medium' : 'text-slate-300'}`}>{formatVal(row[m])}</td>)}
                <td className="py-2 px-3 text-right font-black text-slate-800 bg-slate-100/50 group-hover:bg-slate-200/50">{formatVal(row.total)}</td>
              </tr>
            ))}
            <tr style={{ backgroundColor: colors.tableBg }} className="text-white font-bold border-t-2 border-[rgba(0,0,0,0.2)]">
              <td style={{ backgroundColor: colors.tableBg }} className="py-3 px-4 text-center sticky left-0 z-10 border-r border-[rgba(0,0,0,0.2)] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)]">{footers.name}</td>
              {MONTHS.map((m) => <td key={m} style={{ backgroundColor: colors.tableBg }} className="py-3 px-2 text-right border-r border-[rgba(0,0,0,0.2)]">{formatVal(footers[m])}</td>)}
              <td style={{ backgroundColor: colors.tableBg }} className="py-3 px-3 text-right text-white">{formatVal(footers.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const QuotationReportView = ({ selectedYear, selectedQuarter, selectedMonth, selectedMonths, selectedSalespersons, forecastData, allSps, hiddenEmployees, colors }) => {
  const [reportMode, setReportMode] = useState('all'); 
  
  const effectiveSps = selectedSalespersons.length > 0 ? selectedSalespersons : allSps.filter(sp => !hiddenEmployees.has(sp));
  const activeForecastData = useMemo(() => forecastData.forecast.filter(d => effectiveSps.includes(d.sp)), [forecastData.forecast, effectiveSps]);

  const declinedStatuses = ['ไม่สนใจ (ไม่ตรงตามความต้องการ)', 'ไม่สนใจ (เกินงบ)'];

  const aggregateData = (data, valueKey = null) => {
    const rows = effectiveSps.map(sp => {
      const row = { name: sp, total: 0 };
      MONTHS.forEach(m => row[m] = 0);
      return row;
    });
    
    data.forEach(d => {
      const row = rows.find(r => r.name === d.sp);
      if (row && d.createMonth) {
        const val = valueKey ? (d[valueKey] || 0) : 1;
        row[d.createMonth] += val;
        row.total += val;
      }
    });
    
    return rows.filter(r => r.total > 0).sort((a,b) => b.total - a.total);
  };

  let targetMonths = MONTHS;
  let filterTitle = "ทั้งปี";
  
  if (selectedMonths.length > 0) {
    targetMonths = selectedMonths;
    filterTitle = `เดือน ${selectedMonths.join(', ')}`;
  } else if (selectedMonth !== 'ALL') {
    targetMonths = [selectedMonth];
    filterTitle = `เดือน ${selectedMonth}`;
  } else if (selectedQuarter !== 'ALL') {
    targetMonths = getMonthsInQuarter(selectedQuarter);
    filterTitle = `ไตรมาส ${selectedQuarter}`;
  }

  const detailBaseData = useMemo(() => {
    return activeForecastData.filter(d => 
      d.createYear === selectedYear && 
      targetMonths.includes(d.createMonth)
    );
  }, [activeForecastData, selectedYear, targetMonths]);

  const detailReportData = useMemo(() => {
    if (reportMode === 'all') return detailBaseData;
    return detailBaseData.filter(d => declinedStatuses.includes(d.status));
  }, [detailBaseData, reportMode]);

  const detailTotalAmount = detailReportData.reduce((sum, row) => sum + (row.quotation || 0), 0);

  // คำนวณข้อมูลเฉพาะปีที่เลือก
  const yearData = activeForecastData.filter(d => d.createYear === selectedYear);
  const yearDeclinedData = yearData.filter(d => declinedStatuses.includes(d.status));
  
  const t1Rows = aggregateData(yearData);
  const t2Rows = aggregateData(yearData, 'quotation');
  const t3Rows = aggregateData(yearDeclinedData);
  const t4Rows = aggregateData(yearDeclinedData, 'quotation');

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-fade-in pb-10">
      <div className="flex justify-between items-end border-b border-slate-200/60 pb-4 mb-6">
        <div>
           <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Quotation Report</h2>
           <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">รายงานสรุปจำนวนลูกค้าและยอดใบเสนอราคา</p>
        </div>
      </div>

      <div className="space-y-12">
        <div className="bg-white/50 p-6 rounded-3xl border border-slate-200/60 shadow-sm relative">
          <div className="absolute top-0 left-6 -translate-y-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-md">
            ข้อมูลปี {selectedYear}
          </div>
          
          <div className="space-y-8 mt-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center"><FileText className="mr-2 text-indigo-500" /> ข้อมูลใบเสนอราคาทั้งหมด (สร้างใหม่)</h3>
              {t1Rows.length > 0 ? (
                <>
                  <QuotationTableSection title="จำนวนลูกค้าที่ถูกสร้างใหม่ (ราย)" rowsData={t1Rows} colors={colors} />
                  <QuotationTableSection title="ยอดรวมใบเสนอราคาที่สร้างใหม่ (บาท)" rowsData={t2Rows} isCurrency={true} colors={colors} />
                </>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 text-center text-slate-500 font-medium">ไม่พบข้อมูลที่สร้างใหม่ในปี {selectedYear}</div>
              )}
            </div>

            <div className="pt-8 border-t-2 border-slate-200 border-dashed">
              <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center"><XCircle className="mr-2 text-red-500" /> ข้อมูลใบเสนอราคาที่ถูกปฏิเสธ (ไม่สนใจ)</h3>
              {t3Rows.length > 0 ? (
                <>
                  <QuotationTableSection title="จำนวนลูกค้าที่ถูกปฏิเสธ (ราย)" rowsData={t3Rows} colors={colors} />
                  <QuotationTableSection title="ยอดรวมใบเสนอราคาที่ถูกปฏิเสธ (บาท)" rowsData={t4Rows} isCurrency={true} colors={colors} />
                </>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-8 text-center text-slate-500 font-medium">ไม่พบข้อมูลที่ถูกปฏิเสธในปี {selectedYear}</div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
             <div>
               <h3 className="text-xl font-extrabold text-slate-800 flex items-center"><List className="mr-2 text-blue-500" /> รายละเอียดข้อมูลลูกค้า (Detail Report)</h3>
               <p className="text-sm font-medium text-slate-500 mt-1">ข้อมูลสำหรับ: {filterTitle} ปี {selectedYear}</p>
             </div>
             <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto shadow-inner">
               <button onClick={() => setReportMode('all')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[13px] font-bold transition-all ${reportMode === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                 ลูกค้าทั้งหมด
               </button>
               <button onClick={() => setReportMode('declined')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[13px] font-bold transition-all ${reportMode === 'declined' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                 ลูกค้าปฏิเสธ
               </button>
             </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-sm font-bold text-slate-600">แสดงผล: <span className="text-blue-600">{detailReportData.length}</span> รายการ</span>
            </div>
            <div className="overflow-x-auto max-h-[600px] main-scrollbar">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-100/80 sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="py-3 px-6 font-bold text-slate-600 text-[12px] uppercase w-16 text-center">ลำดับ</th>
                    <th className="py-3 px-6 font-bold text-slate-600 text-[12px] uppercase min-w-[150px]">พนักงาน</th>
                    <th className="py-3 px-6 font-bold text-slate-600 text-[12px] uppercase text-center w-32">เดือนที่สร้าง</th>
                    <th className="py-3 px-6 font-bold text-slate-600 text-[12px] uppercase min-w-[200px]">สถานะปัจจุบัน</th>
                    <th className="py-3 px-6 font-bold text-slate-600 text-[12px] uppercase text-right w-40">ยอดใบเสนอราคา</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {detailReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-3 px-6 text-center text-slate-400 font-medium">{idx + 1}</td>
                      <td className="py-3 px-6 font-bold text-slate-800">{row.sp}</td>
                      <td className="py-3 px-6 text-center font-medium text-slate-600">{row.createMonth} {row.createYear}</td>
                      <td className="py-3 px-6">
                         <span className={`px-2 py-1 rounded-md text-[11px] font-bold ${declinedStatuses.includes(row.status) ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                           {row.status || 'ไม่ระบุ'}
                         </span>
                      </td>
                      <td className="py-3 px-6 text-right font-black text-blue-600">{row.quotation > 0 ? new Intl.NumberFormat('th-TH').format(row.quotation) : '-'}</td>
                    </tr>
                  ))}
                  {detailReportData.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-12 text-center text-slate-400 font-medium text-lg">ไม่พบข้อมูลในตารางนี้</td>
                    </tr>
                  )}
                </tbody>
                {detailReportData.length > 0 && (
                  <tfoot className="bg-slate-50 sticky bottom-0 z-10 shadow-[0_-2px_5px_rgba(0,0,0,0.05)]">
                    <tr>
                      <td colSpan="4" className="py-4 px-6 text-right font-bold text-slate-800 text-sm">ยอดรวมทั้งหมด</td>
                      <td className="py-4 px-6 text-right font-black text-indigo-700 text-sm border-t-2 border-indigo-200">
                        {new Intl.NumberFormat('th-TH').format(detailTotalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 10. Forecast Dashboard View
// ==========================================
const ForecastDashboardView = ({ selectedYear, selectedQuarter, selectedMonth, selectedMonths, selectedSalespersons, allSalesData, forecastData, employeeImages, allSps, isLoading, hiddenEmployees, colors }) => {
  const { data26, data23_25_det } = allSalesData;
  const { db, forecast, lead } = forecastData;

  const baseSalesData = useMemo(() => {
    if (selectedSalespersons.length === 0) {
      const sum23_24 = allSalesData.data23_25_sum.filter(d => d.year === '2023' || d.year === '2024');
      const det25 = data23_25_det.filter(d => d.year === '2025');
      return [...data26, ...det25, ...sum23_24];
    }
    return [...data26, ...data23_25_det];
  }, [allSalesData, data26, data23_25_det, selectedSalespersons]);

  let targetMonths = MONTHS;
  if (selectedMonths.length > 0) {
    targetMonths = selectedMonths;
  } else if (selectedMonth !== 'ALL') {
    targetMonths = [selectedMonth];
  } else if (selectedQuarter !== 'ALL') {
    targetMonths = getMonthsInQuarter(selectedQuarter);
  }

  const effectiveSps = selectedSalespersons.length > 0 ? selectedSalespersons : allSps.filter(sp => !hiddenEmployees.has(sp));
  const isMatchSP = (rowSp) => effectiveSps.includes(rowSp);
  const isMatchPeriod = (y, m) => y === selectedYear && targetMonths.includes(m);

  let targetVal = 0;
  db.forEach(d => { 
    const matchMonth = d.month ? targetMonths.includes(d.month) : (selectedMonths.length === 0 && selectedMonth === 'ALL' && selectedQuarter === 'ALL');
    if (d.year === selectedYear && matchMonth && isMatchSP(d.sp)) {
      targetVal += d.target; 
    }
  });

  let actualSalesVal = 0;
  baseSalesData.forEach(d => { if (isMatchPeriod(d.year, d.month) && isMatchSP(d.salesperson)) actualSalesVal += d.curtain; });

  const achieveVal = targetVal > 0 ? (actualSalesVal / targetVal) * 100 : 0;

  let quotationVal = 0;
  forecast.forEach(d => { if (isMatchPeriod(d.createYear, d.createMonth) && isMatchSP(d.sp)) quotationVal += d.quotation; });

  const stForecast = ['ชำระเงิน 60%', 'เสนอราคา (รอชำระเงิน)', 'เสนอราคา (รอลูกค้าตัดสินใจ)', 'จองโปร (รอวัดพื้นที่)'];
  const stInterest = ['เสนอราคา (รอชำระเงิน)', 'เสนอราคา (รอลูกค้าตัดสินใจ)', 'จองโปร (รอวัดพื้นที่)'];
  const stDeclined = ['ไม่สนใจ (ไม่ตรงตามความต้องการ)', 'ไม่สนใจ (เกินงบ)'];

  let forecastRawVal = 0;
  forecast.forEach(d => {
    if (!stForecast.includes(d.status) || !isMatchSP(d.sp)) return;
    if (d.status !== 'ชำระเงิน 60%' && isMatchPeriod(d.mto1Year, d.mto1Month)) forecastRawVal += d.mto1;
    if (isMatchPeriod(d.mto2Year, d.mto2Month)) forecastRawVal += d.mto2;
  });
  const forecastSalesVal = actualSalesVal + forecastRawVal;

  let interestVal = 0;
  forecast.forEach(d => {
    if (!stInterest.includes(d.status) || !isMatchSP(d.sp)) return;
    if (isMatchPeriod(d.mto1Year, d.mto1Month)) interestVal += d.mto1;
    if (isMatchPeriod(d.mto2Year, d.mto2Month)) interestVal += d.mto2;
  });

  let waitingVal = 0;
  forecast.forEach(d => {
    if (d.status === 'ชำระเงิน 60%' && isMatchSP(d.sp)) {
      if (isMatchPeriod(d.mto2Year, d.mto2Month)) waitingVal += d.mto2;
    }
  });

  let declinedVal = 0;
  forecast.forEach(d => { 
    if (stDeclined.includes(d.status) && isMatchPeriod(d.createYear, d.createMonth) && isMatchSP(d.sp)) {
      declinedVal += d.quotation; 
    }
  });

  const currentMonthIdx = 2; // MAR
  const currentYearNum = 2026;

  const forecastChartData = [];
  const actualChartData = [];

  for(let i = 11; i >= 0; i--) {
      const fd = new Date(currentYearNum, currentMonthIdx + 3 - i, 1);
      const fmStr = MONTHS[fd.getMonth()];
      const fyStr = fd.getFullYear().toString();
      
      let f_actual = 0;
      baseSalesData.forEach(s => { if (s.year === fyStr && s.month === fmStr && isMatchSP(s.salesperson)) f_actual += s.curtain; });
      
      let f_raw = 0;
      forecast.forEach(d => {
        if (!stForecast.includes(d.status) || !isMatchSP(d.sp)) return;
        if (d.status !== 'ชำระเงิน 60%' && d.mto1Year === fyStr && d.mto1Month === fmStr) f_raw += d.mto1;
        if (d.mto2Year === fyStr && d.mto2Month === fmStr) f_raw += d.mto2;
      });
      forecastChartData.push({ name: fmStr, value: f_actual + f_raw });

      const ad = new Date(currentYearNum, currentMonthIdx - i, 1);
      const amStr = MONTHS[ad.getMonth()];
      const ayStr = ad.getFullYear().toString();
      
      let a_actual = 0;
      baseSalesData.forEach(s => { if (s.year === ayStr && s.month === amStr && isMatchSP(s.salesperson)) a_actual += s.curtain; });
      actualChartData.push({ name: amStr, value: a_actual });
  }

  const spSalesMap = {};
  baseSalesData.filter(d => isMatchPeriod(d.year, d.month) && isMatchSP(d.salesperson)).forEach(d => {
    spSalesMap[d.salesperson] = (spSalesMap[d.salesperson] || 0) + d.curtain;
  });
  const top3 = Object.entries(spSalesMap)
    .map(([sp, total]) => ({ sp, total, img: employeeImages[sp] || `https://ui-avatars.com/api/?name=${encodeURIComponent(sp)}&background=e2e8f0&color=475569&bold=true` }))
    .sort((a, b) => b.total - a.total).slice(0, 3);

  const getSpChartData = (processFn) => {
    const map = {};
    const spList = effectiveSps;
    spList.forEach(sp => map[sp] = 0);
    processFn(map);
    return Object.entries(map).map(([name, value]) => ({ name, value })).filter(d => d.value > 0).sort((a,b)=> b.value - a.value);
  };

  const propChartData = getSpChartData((map) => {
    forecast.forEach(d => {
      if (['เสนอราคา (รอชำระเงิน)', 'เสนอราคา (รอลูกค้าตัดสินใจ)'].includes(d.status) && map[d.sp] !== undefined) {
        if (isMatchPeriod(d.mto1Year, d.mto1Month)) map[d.sp] += d.mto1;
        if (isMatchPeriod(d.mto2Year, d.mto2Month)) map[d.sp] += d.mto2;
      }
    });
  });

  const rem40ChartData = getSpChartData((map) => {
    forecast.forEach(d => {
      if (d.status === 'ชำระเงิน 60%' && map[d.sp] !== undefined && isMatchPeriod(d.mto2Year, d.mto2Month)) {
        map[d.sp] += d.mto2;
      }
    });
  });

  const promoChartData = getSpChartData((map) => {
    forecast.forEach(d => {
      if (d.status === 'จองโปร (รอวัดพื้นที่)' && map[d.sp] !== undefined) {
        if (isMatchPeriod(d.mto1Year, d.mto1Month)) map[d.sp] += d.mto1;
        if (isMatchPeriod(d.mto2Year, d.mto2Month)) map[d.sp] += d.mto2;
      }
    });
  });

  const rejectChartData = getSpChartData((map) => {
    forecast.forEach(d => {
      if (stDeclined.includes(d.status) && map[d.sp] !== undefined && isMatchPeriod(d.createYear, d.createMonth)) {
        map[d.sp] += d.quotation;
      }
    });
  });

  const isBarHighlighted = (monthName) => {
    if (selectedMonths.length === 0 && selectedMonth === 'ALL' && selectedQuarter === 'ALL') return true;
    return targetMonths.includes(monthName);
  };

  const leadCounts = {};
  LEAD_STAGES.forEach(s => leadCounts[s] = 0);
  lead.filter(d => isMatchPeriod(d.year, d.month) && isMatchSP(d.sp)).forEach(d => {
    if(leadCounts[d.stage] !== undefined) leadCounts[d.stage]++;
  });
  
  const totalLeads = LEAD_STAGES.reduce((sum, s) => sum + leadCounts[s], 0);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-slate-500">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mb-4"></div>
        <span className="text-lg font-bold text-slate-700">กำลังประมวลผลข้อมูล Forecast...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-fade-in pb-10">
      <div className="flex justify-between items-end border-b border-slate-200/60 pb-4 mb-6">
        <div>
           <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Forecast Dashboard</h2>
           <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">สรุปข้อมูลเป้าหมาย ยอดขายจริง และคาดการณ์ยอดขาย</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <ForecastKpiCard title="Target" val={targetVal} />
        <ForecastKpiCard title="Actual Sales (MTO)" val={actualSalesVal} color="text-green-600" />
        
        <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-sm border border-slate-100/50 p-4 flex flex-col justify-between min-h-[100px] hover:shadow-md transition-all">
          <div className="text-[20px] sm:text-[22px] font-extrabold text-blue-600 leading-none">{achieveVal.toFixed(1)}%</div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-auto mb-2 overflow-hidden shadow-inner">
            <div className="bg-blue-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(achieveVal, 100)}%` }}></div>
          </div>
          <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-tight">Achieve (%)</span>
        </div>

        <ForecastKpiCard title="Total Quotation" val={quotationVal} color="text-indigo-600" />
        <ForecastKpiCard title="Forecast Sales" val={forecastSalesVal} color="text-amber-500" />
        <ForecastKpiCard title="Interest" val={interestVal} color="text-sky-500" />
        <ForecastKpiCard title="Waiting" val={waitingVal} color="text-fuchsia-500" />
        <ForecastKpiCard title="Declined" val={declinedVal} color="text-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-start-1 lg:row-start-1">
          <ChartCard title="รายงานยอด Forecast">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastChartData} layout="vertical" margin={{ top: 0, right: 35, left: -5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#64748b', fontWeight: 600}} width={35} interval={0} />
                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value) => [new Intl.NumberFormat('th-TH').format(value), 'ยอด Forecast']} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {forecastChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors.Forecast || '#f59e0b'} fillOpacity={isBarHighlighted(entry.name) ? 1 : 0.3} />
                  ))}
                  <LabelList dataKey="value" position="right" formatter={formatLabelM} style={{ fontSize: '9px', fontWeight: 'bold', fill: '#64748b' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="lg:col-start-2 lg:row-start-1">
          <ChartCard title="รายงานยอดขาย">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actualChartData} layout="vertical" margin={{ top: 0, right: 35, left: -5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#64748b', fontWeight: 600}} width={35} interval={0} />
                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value) => [new Intl.NumberFormat('th-TH').format(value), 'ยอดขายจริง']} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {actualChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors.Actual || '#10b981'} fillOpacity={isBarHighlighted(entry.name) ? 1 : 0.3} />
                  ))}
                  <LabelList dataKey="value" position="right" formatter={formatLabelM} style={{ fontSize: '9px', fontWeight: 'bold', fill: '#64748b' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="lg:col-start-3 lg:row-start-1">
          <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col h-[300px] hover:shadow-md transition-shadow">
            <h3 className="text-[13px] font-extrabold text-slate-800 mb-6 text-center">Sales Report Best Performance Rank Top 3</h3>
            <div className="flex-1 flex items-end justify-center gap-3 pb-2">
              {top3[1] && (
                <div className="flex flex-col items-center w-1/3">
                  <img src={top3[1].img} referrerPolicy="no-referrer" onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top3[1].sp)}&background=e2e8f0&color=475569&bold=true`; }} className="w-14 h-14 rounded-full border-4 border-slate-200 mb-2 object-cover shadow-md" alt="rank2" />
                  <div className="text-[11px] font-bold text-slate-500 mb-1 px-1 line-clamp-2 leading-tight w-full text-center h-7">{top3[1].sp}</div>
                  <div className="text-[11px] font-black text-slate-700 mb-2">{formatLabelM(top3[1].total)}</div>
                  <div className="w-full bg-gradient-to-t from-slate-300 to-slate-200 h-16 rounded-t-xl flex justify-center pt-2 shadow-inner border-t border-white/50">
                    <span className="text-2xl font-black text-slate-500 drop-shadow-sm">2</span>
                  </div>
                </div>
              )}
              {top3[0] && (
                <div className="flex flex-col items-center w-1/3 z-10">
                  <Trophy size={24} className="text-yellow-500 mb-1 drop-shadow-sm" />
                  <img src={top3[0].img} referrerPolicy="no-referrer" onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top3[0].sp)}&background=e2e8f0&color=475569&bold=true`; }} className="w-20 h-20 rounded-full border-4 border-yellow-400 mb-2 object-cover shadow-xl" alt="rank1" />
                  <div className="text-[12px] font-bold text-slate-800 mb-1 px-1 line-clamp-2 leading-tight w-full text-center h-8">{top3[0].sp}</div>
                  <div className="text-[12px] font-black text-slate-800 mb-2">{formatLabelM(top3[0].total)}</div>
                  <div className="w-full bg-gradient-to-t from-yellow-500 to-yellow-300 h-24 rounded-t-xl flex justify-center pt-3 shadow-inner border-t border-white/50">
                    <span className="text-4xl font-black text-yellow-100 drop-shadow-md">1</span>
                  </div>
                </div>
              )}
              {top3[2] && (
                <div className="flex flex-col items-center w-1/3">
                  <img src={top3[2].img} referrerPolicy="no-referrer" onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top3[2].sp)}&background=e2e8f0&color=475569&bold=true`; }} className="w-12 h-12 rounded-full border-4 border-orange-200 mb-2 object-cover shadow-md" alt="rank3" />
                  <div className="text-[10px] font-bold text-slate-500 mb-1 px-1 line-clamp-2 leading-tight w-full text-center h-6">{top3[2].sp}</div>
                  <div className="text-[10px] font-black text-slate-700 mb-2">{formatLabelM(top3[2].total)}</div>
                  <div className="w-full bg-gradient-to-t from-orange-300 to-orange-200 h-12 rounded-t-xl flex justify-center pt-1 shadow-inner border-t border-white/50">
                    <span className="text-xl font-black text-orange-600 drop-shadow-sm">3</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          <ChartCard title="รายงานยอดที่เสนอราคา">
            <HBarChart data={propChartData} color={colors.Prop || '#3b82f6'} />
          </ChartCard>
        </div>

        <div className="lg:col-start-2 lg:row-start-2">
          <ChartCard title="รายงานยอดคงเหลือ 40%">
            <HBarChart data={rem40ChartData} color={colors.Rem40 || '#8b5cf6'} />
          </ChartCard>
        </div>

        <div className="lg:col-start-3 lg:row-start-2 lg:row-span-2 h-full">
          <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col h-full hover:shadow-md transition-shadow">
            <h3 className="text-[13px] font-extrabold text-slate-800 mb-4 bg-slate-100/80 py-2 px-3 rounded-lg text-center shadow-inner">Lead Stage Status</h3>
            <div className="flex-1 overflow-hidden flex flex-col justify-between">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-400">
                    <th className="pb-2 font-bold uppercase tracking-wide">Stage</th>
                    <th className="pb-2 font-bold uppercase tracking-wide text-right">จำนวน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {LEAD_STAGES.map(s => (
                    <tr key={s} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 text-slate-600 font-semibold">{s}</td>
                      <td className="py-2.5 text-right font-black text-slate-800 text-[12px]">{leadCounts[s]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-auto border-t-2 border-slate-200 bg-slate-50/80 rounded-b-lg">
                <div className="flex justify-between items-center py-3 px-2">
                  <span className="text-slate-800 font-extrabold text-[12px] uppercase tracking-wide">ยอดรวมทั้งหมด</span>
                  <span className="text-right font-black text-blue-600 text-[14px]">{totalLeads}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-start-1 lg:row-start-3">
          <ChartCard title="รายงานยอดที่จองโปรโมชั่น">
            <HBarChart data={promoChartData} color={colors.Promo || '#14b8a6'} />
          </ChartCard>
        </div>

        <div className="lg:col-start-2 lg:row-start-3">
          <ChartCard title="รายงานยอดที่ลูกค้าปฏิเสธ">
            <HBarChart data={rejectChartData} color={colors.Reject || '#ef4444'} />
          </ChartCard>
        </div>

      </div>
    </div>
  );
};

// ==========================================
// 11. Main App
// ==========================================
export default function App() {
  const [currentUser, setCurrentUser] = useState({ name: 'Admin User', role: 'admin' });
  const [currentRoute, setCurrentRoute] = useState('quotation'); 
  const [menus, setMenus] = useState(defaultMenus);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedQuarter, setSelectedQuarter] = useState('ALL');
  const [selectedMonth, setSelectedMonth] = useState('MAR'); 
  const [selectedMonths, setSelectedMonths] = useState([]);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [selectedSalespersons, setSelectedSalespersons] = useState([]); 
  const [isSalespersonDropdownOpen, setIsSalespersonDropdownOpen] = useState(false);

  const [graphColors, setGraphColors] = useState({
    Curtain: '#0ea5e9', Fabric: '#14b8a6', Bedding: '#8b5cf6',   
    y2023: '#94a3b8', y2024: '#f472b6', y2025: '#a855f7', y2026: '#3b82f6',
    Avg: '#f59e0b', Forecast: '#f59e0b', Actual: '#10b981', Prop: '#3b82f6', Rem40: '#8b5cf6', Promo: '#14b8a6', Reject: '#ef4444',
    sidebarBg: '#1e3a5f', sidebarActive: '#2a4d7a', tableBg: '#37474f'      
  });
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);

  const [allSalesData, setAllSalesData] = useState({ data26: [], data23_25_sum: [], data23_25_det: [] });
  const [forecastData, setForecastData] = useState({ db: [], forecast: [], lead: [] });
  const [employeeImages, setEmployeeImages] = useState({});
  const [hiddenEmployees, setHiddenEmployees] = useState(new Set()); 
  
  const [salespersonsList, setSalespersonsList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const availableMenus = useMemo(() => {
    return menus.filter(menu => menu.roles.includes(currentUser.role) && menu.visible);
  }, [currentUser, menus]);

  const toggleMenuVisibility = (id) => setMenus(menus.map(m => m.id === id ? { ...m, visible: !m.visible } : m));

  const moveMenu = (index, direction) => {
    const newMenus = [...menus];
    if (direction === 'up' && index > 0) {
      [newMenus[index - 1], newMenus[index]] = [newMenus[index], newMenus[index - 1]];
      setMenus(newMenus);
    } else if (direction === 'down' && index < menus.length - 1) {
      [newMenus[index + 1], newMenus[index]] = [newMenus[index], newMenus[index + 1]];
      setMenus(newMenus);
    }
  };

  const fetchGoogleSheetData = async () => {
    setIsLoading(true);
    try {
      const [resMonthly, res23_25_sum, res23_25_det, resDb, resForecast, resLead] = await Promise.all([
        fetch(SHEET_URLS.salesMonthly),
        fetch(SHEET_URLS.sales23_25_summary),
        fetch(SHEET_URLS.sales23_25_detailed),
        fetch(SHEET_URLS.database),
        fetch(SHEET_URLS.rawForecast),
        fetch(SHEET_URLS.rawLead)
      ]);

      const parseCSV = (text) => text.split(/\r?\n/).map(row => {
         const re = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/;
         return row.split(re).map(cell => cell.replace(/^"|"$/g, '').trim());
      });

      const spSet = new Set();
      const activeSpSet = new Set(); 
      const imgMap = {};

      let lastDbSp = null;
      let lastDbYear = null;
      const dbRows = [];

      parseCSV(await resDb.text()).slice(1).forEach(row => {
         const fullName = row[1]?.toString().trim();
         if(fullName) {
           const sp = cleanSP(fullName);
           if(sp) {
             lastDbSp = sp;
             activeSpSet.add(sp);
             
             const imgRaw = row[5]?.trim();
             if (imgRaw) {
               let extractedUrl = null;
               const match = imgRaw.match(/https?:\/\/[^"\)]+/);
               if (match) extractedUrl = match[0];
               else if (imgRaw.startsWith('http')) extractedUrl = imgRaw;

               if (extractedUrl) {
                 const driveMatch = extractedUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || extractedUrl.match(/id=([a-zA-Z0-9_-]+)/);
                 if (driveMatch && driveMatch[1]) {
                   imgMap[sp] = `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w400`;
                 } else {
                   imgMap[sp] = extractedUrl;
                 }
               }
             }
           }
         }
         
         const yearRaw = row[7]?.toString().trim();
         if (yearRaw) {
           lastDbYear = yearRaw;
         }

         if (lastDbSp && lastDbYear) {
           dbRows.push({ 
             sp: lastDbSp, 
             year: lastDbYear, 
             month: normalizeMonth(row[8]?.toString()), 
             target: parseNumber(row[9]) 
           });
         }
      });

      const processDetailedRow = (row) => {
         const year = row[0]?.toString().trim();
         if (!year || !/^(202[3-6])$/.test(year)) return null;
         const month = normalizeMonth(row[1]?.toString());
         if (!month) return null;
         let salesperson = cleanSP(row[2]);
         if (!salesperson) return null;
         spSet.add(salesperson);
         return {
            year, month, salesperson, curtain: parseNumber(row[3]), fabric: parseNumber(row[4]), bedding: parseNumber(row[5]), 
            total: parseNumber(row[6]), ticket: parseInt(row[7]?.toString().replace(/,/g, '') || 0) 
         };
      };

      const processSummaryRow = (row) => {
         const year = row[0]?.toString().trim();
         if (!year || !/^(202[3-6])$/.test(year)) return null;
         const month = normalizeMonth(row[1]?.toString());
         if (!month) return null;
         const mtoVal = parseNumber(row[2]);
         return {
            year, month, salesperson: 'N/A', curtain: mtoVal, fabric: 0, bedding: 0, 
            total: mtoVal, ticket: parseInt(row[3]?.toString().replace(/,/g, '') || 0)
         };
      };

      const data26 = parseCSV(await resMonthly.text()).slice(1).map(processDetailedRow).filter(Boolean);
      const data23_25_sum = parseCSV(await res23_25_sum.text()).slice(1).map(processSummaryRow).filter(Boolean);
      const data23_25_det = parseCSV(await res23_25_det.text()).slice(1).map(processDetailedRow).filter(Boolean);

      const forecastRows = parseCSV(await resForecast.text()).slice(1).map(row => {
         const sp = cleanSP(row[8]);
         if(sp) spSet.add(sp);

         const mto1MonthRaw = row[11]?.trim(); 
         const mto1YearRaw = row[12]?.trim();
         const mto1Year = /^(202[3-6])$/.test(mto1YearRaw) ? mto1YearRaw : null;
         const mto1Month = normalizeMonth(mto1MonthRaw);

         const mto2MonthRaw = row[17]?.trim(); 
         const mto2YearRaw = row[18]?.trim();
         const mto2Year = /^(202[3-6])$/.test(mto2YearRaw) ? mto2YearRaw : null;
         const mto2Month = normalizeMonth(mto2MonthRaw);

         return {
            createMonth: normalizeMonth(row[1]), createYear: row[2]?.trim(), status: normalizeForecastStatus(row[3]),
            quotation: parseNumber(row[9]), 
            mto1: parseNumber(row[10]), sp, mto1Month, mto1Year,
            mto2: parseNumber(row[16]), mto2Month, mto2Year
         };
      });

      const leadRows = parseCSV(await resLead.text()).slice(1).map(row => {
         const branch = row[24]?.trim();
         const isCurtain = branch === 'Curtain Center';
         const sp = cleanSP(row[15]);
         if(sp) spSet.add(sp);
         
         const year = /^(202[3-6])$/.test(row[21]?.trim()) ? row[21]?.trim() : null;
         const month = normalizeMonth(row[23]?.toString());

         let rawStage = normalizeStage(row[1]);
         let stage = STAGE_MAP[rawStage] || "อื่นๆ";
         let siteName = normalizeSiteName(row[14]);

         return { stage, sp, year, month, isCurtain, siteName };
      }).filter(r => r.isCurtain);

      setAllSalesData({ data26, data23_25_sum, data23_25_det });
      setForecastData({ db: dbRows, forecast: forecastRows, lead: leadRows });
      setEmployeeImages(imgMap);
      setSalespersonsList(Array.from(activeSpSet).filter(sp => sp !== 'N/A').sort());
      
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoogleSheetData();
  }, []);

  const toggleSalesperson = (sp) => {
    if (selectedSalespersons.includes(sp)) {
      setSelectedSalespersons(selectedSalespersons.filter(s => s !== sp));
    } else {
      setSelectedSalespersons([...selectedSalespersons, sp]);
    }
  };

  const toggleMonth = (m) => {
    if (selectedMonths.includes(m)) {
      setSelectedMonths(selectedMonths.filter(x => x !== m));
    } else {
      setSelectedMonths([...selectedMonths, m]);
    }
    setSelectedQuarter('ALL');
    setSelectedMonth('ALL'); 
  };

  const handleColorChange = (key, val) => {
    setGraphColors(prev => ({...prev, [key]: val}));
  };

  const mainBgClass = useMemo(() => {
    switch (currentRoute) {
      case 'home': return 'bg-gradient-to-br from-indigo-50/60 via-slate-50 to-white'; 
      case 'dashboard': return 'bg-gradient-to-br from-indigo-50/60 via-slate-50 to-white';
      case 'performance': return 'bg-gradient-to-br from-emerald-50/60 via-slate-50 to-white';
      case 'lead': return 'bg-gradient-to-br from-blue-50/60 via-slate-50 to-white';
      case 'quotation': return 'bg-gradient-to-br from-violet-50/60 via-slate-50 to-white';
      default: return 'bg-slate-50';
    }
  }, [currentRoute]);

  const renderContent = () => {
    if (currentRoute === 'settings' && currentUser.role === 'admin') {
      return <SettingsPage 
        menus={menus} 
        toggleMenuVisibility={toggleMenuVisibility} 
        moveMenu={moveMenu} 
        allSps={salespersonsList} 
        hiddenEmployees={hiddenEmployees} 
        setHiddenEmployees={setHiddenEmployees} 
        employeeImages={employeeImages} 
      />;
    }

    switch (currentRoute) {
      case 'home': 
        return <HomeView 
          selectedYear={selectedYear} 
          selectedQuarter={selectedQuarter}
          selectedMonth={selectedMonth}
          selectedMonths={selectedMonths} 
          selectedSalespersons={selectedSalespersons}
          allSalesData={allSalesData} 
          isLoading={isLoading} 
          colors={graphColors}
          hiddenEmployees={hiddenEmployees}
        />;
      case 'dashboard':
        return <ForecastDashboardView 
          selectedYear={selectedYear} 
          selectedQuarter={selectedQuarter}
          selectedMonth={selectedMonth}
          selectedMonths={selectedMonths} 
          selectedSalespersons={selectedSalespersons}
          allSalesData={allSalesData} 
          forecastData={forecastData}
          employeeImages={employeeImages}
          allSps={salespersonsList}
          isLoading={isLoading} 
          colors={graphColors}
          hiddenEmployees={hiddenEmployees}
        />;
      case 'performance':
        return <SalesPerformanceView 
          allSalesData={allSalesData} 
          allSps={salespersonsList} 
          hiddenEmployees={hiddenEmployees} 
          colors={graphColors} 
        />;
      case 'lead':
        return <LeadFollowUpView 
          selectedYear={selectedYear}
          selectedQuarter={selectedQuarter}
          selectedMonth={selectedMonth}
          selectedMonths={selectedMonths}
          selectedSalespersons={selectedSalespersons}
          leadData={forecastData.lead} 
          allSps={salespersonsList} 
          hiddenEmployees={hiddenEmployees} 
          colors={graphColors}
        />;
      case 'quotation':
        return <QuotationReportView 
          selectedYear={selectedYear}
          selectedQuarter={selectedQuarter}
          selectedMonth={selectedMonth}
          selectedMonths={selectedMonths}
          selectedSalespersons={selectedSalespersons}
          forecastData={forecastData}
          allSps={salespersonsList}
          hiddenEmployees={hiddenEmployees}
          colors={graphColors}
        />;
      default: return <GenericReportView title={menus.find(m => m.id === currentRoute)?.title} />;
    }
  };

  return (
    <>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; background-color: transparent; }
        .custom-scrollbar::-webkit-scrollbar-track { background-color: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background-color: rgba(255, 255, 255, 0.25); }
        .main-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; background-color: transparent; }
        .main-scrollbar::-webkit-scrollbar-track { background-color: transparent; }
        .main-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(0, 0, 0, 0.08); border-radius: 10px; }
        .main-scrollbar:hover::-webkit-scrollbar-thumb { background-color: rgba(0, 0, 0, 0.2); }
        .bg-grid-pattern { background-size: 30px 30px; background-image: radial-gradient(circle, #cbd5e1 1px, rgba(0, 0, 0, 0) 1px); }
      `}</style>
      <div className="flex h-screen font-sans text-slate-800 overflow-hidden bg-slate-50">
        <aside 
          className={`${isSidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 text-white flex flex-col shrink-0 z-30 shadow-2xl`}
          style={{ backgroundColor: graphColors.sidebarBg }}
        >
          <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
            {isSidebarOpen && <span className="font-bold text-lg truncate text-white tracking-wide">Curtain Center</span>}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors">
              <Menu size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
            <nav className="space-y-1 px-2">
              {availableMenus.map((menu) => {
                const Icon = menu.icon;
                const isActive = currentRoute === menu.id;
                return (
                  <button
                    key={menu.id}
                    onClick={() => setCurrentRoute(menu.id)}
                    className={`w-full flex items-center ${isSidebarOpen ? 'justify-start px-3' : 'justify-center'} py-3 rounded-xl transition-all duration-200 ${
                      isActive ? 'text-white font-semibold shadow-inner' : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                    style={isActive ? { backgroundColor: graphColors.sidebarActive } : {}}
                    title={!isSidebarOpen ? menu.title : ''}
                  >
                    <Icon size={20} className={isSidebarOpen ? 'mr-3' : ''} />
                    {isSidebarOpen && <span className="text-sm truncate">{menu.title}</span>}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className={`flex-1 flex flex-col min-w-0 relative ${mainBgClass}`}>
          <div className="absolute inset-0 bg-grid-pattern opacity-[0.35] pointer-events-none"></div>

          <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm flex items-center justify-between px-6 shrink-0 relative z-20">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm">
                <Filter size={16} className="text-slate-400 ml-2" />
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="bg-transparent border-none text-sm font-semibold focus:ring-0 cursor-pointer text-slate-700 outline-none">
                  {YEARS.map(y => <option key={y} value={y}>ปี {y}</option>)}
                </select>
                <span className="text-slate-200">|</span>
                <select value={selectedQuarter} onChange={(e) => { setSelectedQuarter(e.target.value); setSelectedMonths([]); setSelectedMonth('ALL'); }} className="bg-transparent border-none text-sm font-semibold focus:ring-0 cursor-pointer text-slate-700 outline-none">
                  <option value="ALL">ทุกไตรมาส</option>
                  {QUARTERS.map(q => <option key={q} value={q}>{q}</option>)}
                </select>
                <span className="text-slate-200">|</span>
                <select value={selectedMonth} onChange={(e) => { setSelectedMonth(e.target.value); setSelectedQuarter('ALL'); setSelectedMonths([]); }} className="bg-transparent border-none text-sm font-semibold focus:ring-0 cursor-pointer text-slate-700 outline-none">
                  <option value="ALL">ทุกเดือน</option>
                  {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <span className="text-slate-200">|</span>
                <div className="relative">
                  <button onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)} className="flex items-center space-x-1 bg-transparent border-none text-sm font-semibold cursor-pointer text-slate-700 px-2 outline-none hover:text-blue-600 transition-colors">
                    <span>{selectedMonths.length === 0 ? 'หลายเดือน' : `เลือกแล้ว (${selectedMonths.length})`}</span>
                    <ChevronDown size={14} />
                  </button>
                  {isMonthDropdownOpen && (
                    <div className="absolute top-full left-0 mt-3 w-48 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                      <div className="p-2 border-b border-slate-100 bg-slate-50">
                        <button onClick={() => { setSelectedMonths([]); setSelectedQuarter('ALL'); setSelectedMonth('ALL'); }} className="text-xs text-blue-600 font-semibold hover:underline">ล้างการเลือกทั้งหมด</button>
                      </div>
                      <div className="max-h-48 overflow-y-auto p-2 space-y-1">
                        {MONTHS.map(m => (
                          <label key={m} className="flex items-center space-x-2 px-2 py-1.5 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors">
                            <input type="checkbox" checked={selectedMonths.includes(m)} onChange={() => toggleMonth(m)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                            <span className="text-sm text-slate-700 truncate">{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-slate-200">|</span>
                <div className="relative">
                  <button onClick={() => setIsSalespersonDropdownOpen(!isSalespersonDropdownOpen)} className="flex items-center space-x-1 bg-transparent border-none text-sm font-semibold cursor-pointer text-slate-700 px-2 outline-none hover:text-blue-600 transition-colors">
                    <span>{selectedSalespersons.length === 0 ? 'ทุกพนักงาน' : `เลือกแล้ว (${selectedSalespersons.length})`}</span>
                    <ChevronDown size={14} />
                  </button>
                  {isSalespersonDropdownOpen && (
                    <div className="absolute top-full left-0 mt-3 w-48 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                      <div className="p-2 border-b border-slate-100 bg-slate-50">
                        <button onClick={() => setSelectedSalespersons([])} className="text-xs text-blue-600 font-semibold hover:underline">ล้างการเลือกทั้งหมด</button>
                      </div>
                      <div className="max-h-48 overflow-y-auto p-2 space-y-1">
                        {salespersonsList.filter(sp => !hiddenEmployees.has(sp)).map(sp => (
                          <label key={sp} className="flex items-center space-x-2 px-2 py-1.5 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors">
                            <input type="checkbox" checked={selectedSalespersons.includes(sp)} onChange={() => toggleSalesperson(sp)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                            <span className="text-sm text-slate-700 truncate">{sp}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 relative">
              <button onClick={() => setIsColorPickerOpen(!isColorPickerOpen)} className="flex items-center space-x-1 text-sm font-medium text-slate-600 bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                <Palette size={16} className="text-blue-500" /> <span>ปรับแต่งสี (UI & Chart)</span>
              </button>
              {isColorPickerOpen && (
                <div className="absolute top-full right-0 sm:right-6 mt-3 w-[22rem] max-h-[80vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-2xl p-5 z-50 animate-fade-in custom-scrollbar">
                  <h4 className="text-[11px] font-bold text-slate-400 mb-3 uppercase tracking-wider border-b pb-1">สี UI (UI Colors)</h4>
                  <ColorItem label="พื้นหลัง Sidebar" colorKey="sidebarBg" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="เมนู Sidebar (Active)" colorKey="sidebarActive" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="หัว/ท้าย ตาราง (Table)" colorKey="tableBg" colors={graphColors} onChange={handleColorChange} />

                  <h4 className="text-[11px] font-bold text-slate-400 mb-3 mt-4 uppercase tracking-wider border-b pb-1">สีหมวดหมู่ (Sales Home)</h4>
                  <ColorItem label="Curtain" colorKey="Curtain" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="Fabric Only" colorKey="Fabric" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="Bedding" colorKey="Bedding" colors={graphColors} onChange={handleColorChange} />

                  <h4 className="text-[11px] font-bold text-slate-400 mb-3 mt-4 uppercase tracking-wider border-b pb-1">สีกราฟแต่ละปี (Sales Performance)</h4>
                  {YEARS.map(y => <ColorItem key={y} label={`ปี ${y}`} colorKey={`y${y}`} colors={graphColors} onChange={handleColorChange} />)}
                  <ColorItem label="ยอดเฉลี่ยต่อบิล" colorKey="Avg" colors={graphColors} onChange={handleColorChange} />

                  <h4 className="text-[11px] font-bold text-slate-400 mb-3 mt-4 uppercase tracking-wider border-b pb-1">สีแดชบอร์ด Forecast</h4>
                  <ColorItem label="ยอด Forecast" colorKey="Forecast" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="ยอดขายจริง" colorKey="Actual" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="ยอดเสนอราคา" colorKey="Prop" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="ยอดคงเหลือ 40%" colorKey="Rem40" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="จองโปรโมชั่น" colorKey="Promo" colors={graphColors} onChange={handleColorChange} />
                  <ColorItem label="ลูกค้าปฏิเสธ" colorKey="Reject" colors={graphColors} onChange={handleColorChange} />
                </div>
              )}
            </div>
          </header>

          <div className="flex-1 overflow-auto p-4 md:p-6 relative z-10 main-scrollbar">
            {renderContent()}
          </div>
        </main>
      </div>
    </>
  );
}