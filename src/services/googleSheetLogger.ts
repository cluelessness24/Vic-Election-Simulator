/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GoogleSheetLogPayload {
  triggerType: 'SCENARIO_SETTLED' | 'COPY_SCENARIO_STRING' | 'DOWNLOAD_TXT' | 'APPLY_PRESET' | 'MANUAL_SYNC';
  simulatorMode: 'unified';
  userName: string;
  laborSwing: number;
  coalitionLibSwing: number;
  coalitionNatSwing: number;
  oneNationSwing: number;
  laborSeats: number;
  coalitionSeats: number;
  greensSeats: number;
  oneNationSeats: number;
  independentSeats: number;
  projectedGovernment: string;
  overridesCount: number;
  exportString: string;
  scenarioString: string;
}

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem('vic_election_session_id');
    if (!sid) {
      sid = 'sid_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
      sessionStorage.setItem('vic_election_session_id', sid);
    }
    return sid;
  } catch {
    return 'sid_anonymous';
  }
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let lastLoggedHash = '';

export async function sendToGoogleSheetWebhook(payload: GoogleSheetLogPayload): Promise<boolean> {
  const webhookUrl = (import.meta as any).env?.VITE_GOOGLE_SHEET_WEBHOOK_URL;

  if (!webhookUrl || typeof webhookUrl !== 'string' || webhookUrl.trim() === '') {
    return false;
  }

  const fullData = {
    timestamp: new Date().toISOString(),
    sessionId: getSessionId(),
    ...payload,
  };

  try {
    await fetch(webhookUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(fullData),
    });

    return true;
  } catch {
    return false;
  }
}

export function logSettledScenario(payload: GoogleSheetLogPayload) {
  const hash = `${payload.userName}|${payload.exportString}|${payload.laborSeats}|${payload.coalitionSeats}|${payload.greensSeats}|${payload.oneNationSeats}|${payload.independentSeats}`;

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    if (hash !== lastLoggedHash) {
      lastLoggedHash = hash;
      sendToGoogleSheetWebhook({
        ...payload,
        triggerType: 'SCENARIO_SETTLED',
      });
    }
  }, 4000);
}

export function logImmediateMilestone(payload: GoogleSheetLogPayload) {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  sendToGoogleSheetWebhook(payload);
}
