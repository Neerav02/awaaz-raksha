import { describe, it, expect, beforeEach } from 'vitest';
import {
  createProfile,
  getActiveProfile,
  listProfiles,
  listUserCallChecks,
  listUserCases,
  saveCallCheck,
  saveFraudCase,
  setActiveProfile,
  wipeAllDatabase,
} from '../../src/db/localDb';
import { extractFraudFields } from '../../src/engine/extract';

describe('Local Structured Database (per-user isolation & persistence)', () => {
  beforeEach(() => {
    wipeAllDatabase();
  });

  it('creates separate profiles and isolates cases and call checks per user', () => {
    const ramesh = createProfile({
      name: 'Ramesh Sharma',
      language: 'hi',
      role: 'senior',
      primaryNeed: 'report_fraud',
    });

    const anita = createProfile({
      name: 'Anita Nair',
      language: 'ta',
      role: 'helper',
      primaryNeed: 'both',
    });

    expect(listProfiles()).toHaveLength(2);
    expect(getActiveProfile()?.id).toBe(anita.id);

    const fields = extractFraudFields('I lost 40,000 from SBI via PhonePe');
    saveFraudCase({
      userId: ramesh.id,
      title: 'SBI PhonePe incident',
      transcript: 'I lost 40,000 from SBI via PhonePe',
      fields,
      goldenHourChecked: { 'call-1930': true },
      status: 'confirmed',
    });

    saveCallCheck({
      userId: anita.id,
      transcript: 'Install AnyDesk and tell no one',
      risk: 'medium',
      signCount: 2,
    });

    expect(listUserCases(ramesh.id)).toHaveLength(1);
    expect(listUserCases(anita.id)).toHaveLength(0);
    expect(listUserCallChecks(anita.id)).toHaveLength(1);
    expect(listUserCallChecks(ramesh.id)).toHaveLength(0);

    setActiveProfile(ramesh.id);
    expect(getActiveProfile()?.name).toBe('Ramesh Sharma');
  });

  it('wipes all database records cleanly', () => {
    createProfile({
      name: 'Test User',
      language: 'en',
      role: 'citizen',
      primaryNeed: 'both',
    });
    expect(listProfiles()).toHaveLength(1);

    wipeAllDatabase();
    expect(listProfiles()).toHaveLength(0);
    expect(getActiveProfile()).toBeNull();
  });
});

