import { z } from 'zod';
// Shared client/server contract for the renovation workspace.

export const PANEL_KEY = 'remont.panel.v1';
const id = z.string().min(1).max(100);
const text = z.string().trim().min(1).max(500);
const note = z.string().max(4000).default('');
const money = z.number().int().min(0).max(100_000_000_000);
export const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => {
  const d = new Date(v + 'T12:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
}, 'Podaj poprawną datę RRRR-MM-DD');
const date = day.nullable().default(null);
const link = z.string().url().max(2048).refine(v => new URL(v).protocol === 'https:').nullable().default(null);
const base = { id, createdAt: z.string().datetime(), archived: z.boolean().default(false) };

export const expenseSchema = z.object({
  ...base, title: text, projectId: id.nullable().default(null),
  category: z.enum(['materials', 'labor', 'transport', 'tools', 'other']),
  amount: money, paid: money.default(0), state: z.enum(['planned', 'ordered', 'settled', 'cancelled']),
  dueDate: date, purchaseDate: date, supplier: z.string().max(200).default(''),
  documentId: id.nullable().default(null), orderId: id.nullable().default(null), notes: note,
}).strict().refine(v => v.paid <= v.amount, 'Zapłacono więcej niż wartość pozycji')
  .refine(v => v.state !== 'settled' || v.paid === v.amount, 'Rozliczona pozycja musi być w całości opłacona');
export const taskSchema = z.object({
  ...base, title: text, projectId: id.nullable().default(null), dueDate: date,
  status: z.enum(['todo', 'doing', 'done']), assignee: z.string().max(200).default(''),
  dependsOn: z.array(id).max(100).default([]), orderIds: z.array(id).max(100).default([]),
  compatibilityIds:z.array(id).max(30).default([]),
  notBefore: z.string().datetime().nullable().default(null),
  waitReason: z.string().max(1000).default(''), sourceUrl: link, notes: note,
}).strict();
export const orderSchema = z.object({
  ...base, title: text, projectId: id.nullable().default(null), supplier: z.string().max(200).default(''),
  status: z.enum(['planned', 'ordered', 'dispatched', 'received', 'cancelled']),
  needBy: date, arrivalDate: date, confirmedAt: z.string().datetime().nullable().default(null),
  validUntil: z.string().datetime().nullable().default(null), availability: z.enum(['unknown', 'confirmed', 'unavailable']),
  goods: money.nullable().default(null), shipping: money.nullable().default(null), carrying: money.nullable().default(null),
  sourceUrl: link, reference: z.string().max(200).default(''), accessNotes: note,
  items:z.array(z.object({productId:id,name:text,packages:z.number().int().positive(),packageSize:z.number().positive(),unit:z.string().max(40),amount:money}).strict()).max(500).default([]),
}).strict();
export const defectSchema = z.object({
  ...base, title: text, projectId: id.nullable().default(null), location: z.string().max(200).default(''),
  assignee: z.string().max(200).default(''), dueDate: date,
  status: z.enum(['open', 'repairing', 'ready', 'accepted']), documentIds: z.array(id).max(20).default([]),
  notes: note, acceptedAt: z.string().datetime().nullable().default(null),
}).strict();
export const inspectionSchema = z.object({
  ...base, title: text, projectId: id.nullable().default(null),
  defectIds:z.array(id).max(100).default([]),
  checks: z.array(z.object({id, title:text, result:z.enum(['pending','pass','fail','not-applicable']), notes:note, documentIds:z.array(id).max(20).default([])}).strict()).max(100),
  specialistRequired:z.boolean().default(false), professionalRecord:z.string().max(1000).default(''),
  status:z.enum(['draft','accepted']), acceptedAt:z.string().datetime().nullable().default(null),
}).strict();
export const stockSchema = z.object({
  ...base, name: text, quantity: z.number().finite().min(0).max(1_000_000), unit: z.string().trim().min(1).max(20),
  location: z.string().max(200).default(''), model: z.string().max(200).default(''), color: z.string().max(200).default(''),
  returnBy: date, returnTerms: note, warrantyUntil: date, documentId:id.nullable().default(null),
  allocations:z.array(z.object({id, quantity:z.number().positive().max(1_000_000), room:text, at:z.string().datetime()}).strict()).max(1000).default([]),
}).strict();
export const documentSchema = z.object({
  ...base, title:text, kind:z.enum(['receipt','warranty','photo','technical','other']),
  mime:z.enum(['image/jpeg','image/png','application/pdf','text/plain']),
  // Bounded inline files remain portable in local backups and shared workspaces.
  data:z.string().min(4).max(2_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/), notes:note,
}).strict();
export const scopeSchema = z.object({...base,title:text,category:z.enum(['materials','labor','transport','waste','preparation','other'])}).strict();
export const bidSchema = z.object({
  ...base, contractor:text, validUntil:date,
  lines:z.array(z.object({scopeId:id, coverage:z.enum(['included','excluded','unknown']),amount:money.nullable()}).strict()).max(100),
  startDate:date, endDate:date, notes:note,
}).strict();
export const changeSchema = z.object({
  ...base,title:text,projectId:id.nullable().default(null),amount:money,delayDays:z.number().int().min(0).max(365),
  status:z.enum(['proposed','approved','rejected']),reason:note,author:id,
  decidedBy:id.nullable().default(null),decidedAt:z.string().datetime().nullable().default(null),
  expenseId:id.nullable().default(null),
}).strict();
export const compatibilitySchema = z.object({
  ...base,title:text,system:z.enum(['paint','tile','floor','other']),
  products:z.string().max(2000),substrate:z.string().max(500),conditions:note,
  profile:z.enum(['unknown','ceresit-cm17-pro-2026','mapegum-wps']).default('unknown'),
  place:z.enum(['unknown','inside','outside','immersion']).default('unknown'),
  substrateType:z.enum(['unknown','cement','anhydrite','gypsum','osb','tiles','other']).default('unknown'),
  primer:z.enum(['unknown','ct17profi','cn94','ct19','other']).default('unknown'),
  moisturePct:z.number().min(0).max(100).nullable().default(null),
  airTemperature:z.number().min(-50).max(70).nullable().default(null),
  substrateTemperature:z.number().min(-50).max(70).nullable().default(null),
  boardThickness:z.number().min(0).max(200).nullable().default(null),
  risingDamp:z.enum(['unknown','yes','no']).default('unknown'),
  checks:z.array(z.object({id,title:text,result:z.enum(['unknown','confirmed','conflict']),sourceUrl:link,notes:note}).strict()).max(30),
}).strict();
export const panelSchema = z.object({
  version:z.literal(1), id, name:text, revision:z.number().int().min(0), budget:money.nullable(), reserve:money,
  projectIds:z.array(id).max(100),
  projects:z.array(z.object({id,name:text,jobName:z.string().max(200),roomName:z.string().max(200).nullable()}).strict()).max(100),
  expenses:z.array(expenseSchema).max(2000),tasks:z.array(taskSchema).max(1000),orders:z.array(orderSchema).max(500),
  defects:z.array(defectSchema).max(1000),inspections:z.array(inspectionSchema).max(500),stock:z.array(stockSchema).max(1000),
  documents:z.array(documentSchema).max(150),scope:z.array(scopeSchema).max(100),bids:z.array(bidSchema).max(50),
  changes:z.array(changeSchema).max(500),compatibility:z.array(compatibilitySchema).max(100),
  history:z.array(z.object({id,at:z.string().datetime(),actor:id,action:text}).strict()).max(2000),
}).strict();
export type Panel = z.infer<typeof panelSchema>;
export type Expense = z.infer<typeof expenseSchema>;
export type Task = z.infer<typeof taskSchema>;
export type Order = z.infer<typeof orderSchema>;
export type Role = 'owner'|'editor'|'contractor'|'viewer';
export const emptyPanel = (panelId:string,name='Mój remont'):Panel => panelSchema.parse({
  version:1,id:panelId,name,revision:0,budget:null,reserve:0,projectIds:[],projects:[],
  expenses:[],tasks:[],orders:[],defects:[],inspections:[],stock:[],documents:[],scope:[],bids:[],changes:[],compatibility:[],history:[],
});
