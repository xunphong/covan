// Port nghiệp vụ từ js/core.js
export type Parent={id:string;studentId:string;relation:'father'|'mother';fullName:string;phone:string};
export type Student={id:string;code:string;fullName:string;gender:string;dob:string;role:string;photo:string};
export type Notice={id:string;publicToken:string;title:string;content:string;type:'poll'|'info';agreeLabel:string;disagreeLabel:string;allowOther:boolean;audience:string;status:'sent'|'draft';createdAt:string;updatedAt:string;dueDate:string};
export type Choice='agree'|'disagree'|'other';
export type Response={id:string;noticeId:string;studentId:string;choice:Choice;comment:string;submittedAt:string;changeRequest:{reason:string;requestedAt:string;resolved:boolean}|null};
export type Homework={id:string;title:string;assignedDate:string;dueDate:string;items:{subject:string;content:string}[];reminder:string;createdAt:string};
export type DB={version:number;className:string;teacherName:string;students:Student[];parents:Parent[];notices:Notice[];responses:Response[];homework:Homework[]};
export const DEFAULT_ROLES=['Học sinh','Lớp trưởng','Lớp phó học tập','Lớp phó văn nghệ','Lớp phó lao động','Bí thư chi đoàn','Ủy viên','Tổ trưởng tổ 1','Tổ trưởng tổ 2','Tổ trưởng tổ 3','Tổ phó','Thư ký lớp'];
export const HW_SUBJECTS=['Toán','Tiếng Việt'];
const KEY='co_van_2c1_v2',pad=(n:number)=>String(n).padStart(2,'0'),uid=(p:string)=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const norm=(s:unknown)=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
export const normPhone=(s:unknown)=>String(s??'').replace(/\D/g,'');
export const toISODate=(v:string|Date)=>{if(v instanceof Date&&!isNaN(v.getTime()))return `${v.getFullYear()}-${pad(v.getMonth()+1)}-${pad(v.getDate())}`;let s=String(v??'').trim(),m=/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(s);if(m)return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;m=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);if(m)return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;const d=new Date(s);return isNaN(d.getTime())?'':`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
export const fmtDateVN=(s:string)=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s||'').slice(0,10));return m?`${pad(+m[3])}/${pad(+m[2])}/${m[1]}`:String(s||'')};
export const fmtDateTimeVN=(s:string)=>{const d=new Date(s);return !s||isNaN(d.getTime())?String(s||''):`${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
export const token=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};
export function placeholderPhoto(name:string,i=0){const initials=norm(name).split(' ').filter(Boolean).slice(-2).map(x=>x[0].toUpperCase()).join('')||'?',colors=['#4169e1','#19866a','#b87513','#9b4dca','#d1495b','#0f766e','#7c3aed','#0369a1'];const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="220" height="220" rx="24" fill="${colors[Math.abs(i)%colors.length]}"/><text x="110" y="128" font-family="Arial" font-size="76" font-weight="700" fill="#fff" text-anchor="middle">${initials}</text></svg>`;return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
export const hwStatus=(h:Homework)=>{const due=h.dueDate||'';if(!due)return{label:'Chưa đặt hạn',cls:'gray'};const t=toISODate(new Date());if(due<t)return{label:'Đã quá hạn',cls:'red'};if(due===t)return{label:'Nộp hôm nay',cls:'amber'};return{label:'Còn hạn',cls:'green'}};
