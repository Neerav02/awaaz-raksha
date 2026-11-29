import type { FraudReportFields } from '../engine/extract';
import type { LangCode } from '../engine/i18n';
import type { RiskLevel } from '../engine/detect';

export type UserRole = 'citizen' | 'senior' | 'helper';
export type PrimaryNeed = 'report_fraud' | 'check_call' | 'both';

export interface UserProfile {
  id: string;
  name: string;
  phone?: string;
  emergencyContact?: string;
  language: LangCode;
  role: UserRole;
  primaryNeed: PrimaryNeed;
  createdAt: string;
  updatedAt: string;
}

export interface FraudCaseRecord {
  id: string;
  userId: string;
  title: string;
  transcript: string;
  fields: FraudReportFields;
  goldenHourChecked: Record<string, boolean>;
  status: 'draft' | 'confirmed';
  createdAt: string;
  updatedAt: string;
}

export interface CallCheckRecord {
  id: string;
  userId: string;
  transcript: string;
  risk: RiskLevel;
  signCount: number;
  createdAt: string;
}

export interface AwaazDatabase {
  version: 2;
  activeUserId: string | null;
  profiles: UserProfile[];
  cases: FraudCaseRecord[];
  callChecks: CallCheckRecord[];
}

const DB_KEY = 'awaaz_raksha_db_v2';

function createEmptyDb(): AwaazDatabase {
  return {
    version: 2,
    activeUserId: null,
    profiles: [],
    cases: [],
    callChecks: [],
  };
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function readDb(): AwaazDatabase {
  if (typeof localStorage === 'undefined') return createEmptyDb();
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return createEmptyDb();
    const parsed = JSON.parse(raw) as Partial<AwaazDatabase>;
    if (parsed.version !== 2) return createEmptyDb();
    return {
      version: 2,
      activeUserId: parsed.activeUserId ?? null,
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      callChecks: Array.isArray(parsed.callChecks) ? parsed.callChecks : [],
    };
  } catch {
    return createEmptyDb();
  }
}

function writeDb(db: AwaazDatabase): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}

export function listProfiles(): UserProfile[] {
  return readDb().profiles;
}

export function getActiveProfile(): UserProfile | null {
  const db = readDb();
  if (!db.activeUserId) return null;
  return db.profiles.find((p) => p.id === db.activeUserId) ?? null;
}

export function setActiveProfile(userId: string | null): void {
  const db = readDb();
  db.activeUserId = userId;
  writeDb(db);
}

export function createProfile(input: {
  name: string;
  phone?: string;
  emergencyContact?: string;
  language: LangCode;
  role: UserRole;
  primaryNeed: PrimaryNeed;
}): UserProfile {
  const db = readDb();
  const now = new Date().toISOString();
  const profile: UserProfile = {
    id: generateId('usr'),
    name: input.name.trim(),
    phone: input.phone?.trim() || undefined,
    emergencyContact: input.emergencyContact?.trim() || undefined,
    language: input.language,
    role: input.role,
    primaryNeed: input.primaryNeed,
    createdAt: now,
    updatedAt: now,
  };
  db.profiles.push(profile);
  db.activeUserId = profile.id;
  writeDb(db);
  return profile;
}

export function updateProfileLanguage(userId: string, language: LangCode): UserProfile | null {
  const db = readDb();
  const target = db.profiles.find((p) => p.id === userId);
  if (!target) return null;
  target.language = language;
  target.updatedAt = new Date().toISOString();
  writeDb(db);
  return target;
}

export function saveFraudCase(input: {
  id?: string;
  userId: string;
  title: string;
  transcript: string;
  fields: FraudReportFields;
  goldenHourChecked: Record<string, boolean>;
  status: 'draft' | 'confirmed';
}): FraudCaseRecord {
  const db = readDb();
  const now = new Date().toISOString();
  const existingIdx = input.id ? db.cases.findIndex((c) => c.id === input.id) : -1;

  if (existingIdx >= 0) {
    const updated: FraudCaseRecord = {
      ...db.cases[existingIdx],
      title: input.title,
      transcript: input.transcript,
      fields: input.fields,
      goldenHourChecked: input.goldenHourChecked,
      status: input.status,
      updatedAt: now,
    };
    db.cases[existingIdx] = updated;
    writeDb(db);
    return updated;
  }

  const created: FraudCaseRecord = {
    id: input.id ?? generateId('case'),
    userId: input.userId,
    title: input.title,
    transcript: input.transcript,
    fields: input.fields,
    goldenHourChecked: input.goldenHourChecked,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };
  db.cases.unshift(created);
  writeDb(db);
  return created;
}

export function listUserCases(userId: string): FraudCaseRecord[] {
  return readDb().cases.filter((c) => c.userId === userId);
}

export function deleteFraudCase(caseId: string): void {
  const db = readDb();
  db.cases = db.cases.filter((c) => c.id !== caseId);
  writeDb(db);
}

export function saveCallCheck(input: {
  userId: string;
  transcript: string;
  risk: RiskLevel;
  signCount: number;
}): CallCheckRecord {
  const db = readDb();
  const record: CallCheckRecord = {
    id: generateId('call'),
    userId: input.userId,
    transcript: input.transcript,
    risk: input.risk,
    signCount: input.signCount,
    createdAt: new Date().toISOString(),
  };
  db.callChecks.unshift(record);
  writeDb(db);
  return record;
}

export function listUserCallChecks(userId: string): CallCheckRecord[] {
  return readDb().callChecks.filter((c) => c.userId === userId);
}

export function deleteUserData(userId: string): void {
  const db = readDb();
  db.cases = db.cases.filter((c) => c.userId !== userId);
  db.callChecks = db.callChecks.filter((c) => c.userId !== userId);
  writeDb(db);
}

export function wipeAllDatabase(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem('awaaz_raksha_saved_report_v1');
  } catch {
    // ignore
  }
}

