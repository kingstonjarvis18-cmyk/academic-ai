import { getDB, STORES } from './db';
import { StudyPlanRecord, StudySessionRecord, SessionStatus } from '../types';

export async function saveStudyPlan(plan: StudyPlanRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.STUDY_PLANS, STORES.STUDY_SESSIONS], 'readwrite');
    const planStore = tx.objectStore(STORES.STUDY_PLANS);
    const sessionStore = tx.objectStore(STORES.STUDY_SESSIONS);

    planStore.put(plan);

    // Also put all sessions with planId
    if (plan.sessions && Array.isArray(plan.sessions)) {
      for (const session of plan.sessions) {
        const sessionRecord: StudySessionRecord = {
          ...session,
          planId: plan.id,
        };
        sessionStore.put(sessionRecord);
      }
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save study plan'));
  });
}

export async function getStudyPlanById(id: string): Promise<StudyPlanRecord | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.STUDY_PLANS, 'readonly');
    const store = tx.objectStore(STORES.STUDY_PLANS);
    const req = store.get(id);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to get study plan'));
  });
}

export async function getAllStudyPlans(): Promise<StudyPlanRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.STUDY_PLANS, 'readonly');
    const store = tx.objectStore(STORES.STUDY_PLANS);
    const req = store.getAll();

    req.onsuccess = () => {
      const plans: StudyPlanRecord[] = req.result || [];
      plans.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(plans);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get study plans'));
  });
}

export async function getAllStudySessions(): Promise<StudySessionRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.STUDY_SESSIONS, 'readonly');
    const store = tx.objectStore(STORES.STUDY_SESSIONS);
    const req = store.getAll();

    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error || new Error('Failed to get study sessions'));
  });
}

export async function updateSessionStatus(
  planId: string,
  sessionId: string,
  status: SessionStatus
): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.STUDY_PLANS, STORES.STUDY_SESSIONS], 'readwrite');
    const planStore = tx.objectStore(STORES.STUDY_PLANS);
    const sessionStore = tx.objectStore(STORES.STUDY_SESSIONS);

    // Update in session store
    const sessionReq = sessionStore.get(sessionId);
    sessionReq.onsuccess = () => {
      const sess = sessionReq.result;
      if (sess) {
        sess.status = status;
        sessionStore.put(sess);
      }
    };

    // Update in plan record
    const planReq = planStore.get(planId);
    planReq.onsuccess = () => {
      const plan: StudyPlanRecord = planReq.result;
      if (plan && plan.sessions) {
        const sessionToUpdate = plan.sessions.find((s) => s.id === sessionId);
        if (sessionToUpdate) {
          sessionToUpdate.status = status;
        }
        plan.updatedAt = Date.now();
        planStore.put(plan);
      }
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to update session status'));
  });
}

export async function deleteStudyPlan(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.STUDY_PLANS, STORES.STUDY_SESSIONS], 'readwrite');
    const planStore = tx.objectStore(STORES.STUDY_PLANS);
    const sessionStore = tx.objectStore(STORES.STUDY_SESSIONS);

    planStore.delete(id);

    // Also delete associated sessions
    const index = sessionStore.index('planId');
    const req = index.getAllKeys(id);
    req.onsuccess = () => {
      const keys = req.result;
      for (const key of keys) {
        sessionStore.delete(key);
      }
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to delete study plan'));
  });
}

export async function clearAllStudyPlans(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.STUDY_PLANS, STORES.STUDY_SESSIONS], 'readwrite');
    tx.objectStore(STORES.STUDY_PLANS).clear();
    tx.objectStore(STORES.STUDY_SESSIONS).clear();

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to clear study plans'));
  });
}
