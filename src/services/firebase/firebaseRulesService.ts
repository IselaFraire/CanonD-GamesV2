import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import type { IRulesService } from "../IRulesService";
import type { RuleItem } from "../../types";
import { RULES_DATA } from "../../data/infoData";
import { getFirebaseServices } from "../../config/firebaseConfig";

interface FirestoreRuleDoc {
  id: number;
  order?: number;
  description: string;
}

export class FirebaseRulesService implements IRulesService {
  async getRules(): Promise<RuleItem[]> {
    const { db } = getFirebaseServices();
    const snapshot = await getDocs(collection(db, "rules"));

    if (snapshot.empty) {
      return [...RULES_DATA];
    }

    const docs = snapshot.docs.map((docSnap) => {
      const raw = docSnap.data() as FirestoreRuleDoc;
      const numericId = Number(raw.id || docSnap.id);
      return {
        id: Number.isNaN(numericId) ? 0 : numericId,
        order: typeof raw.order === "number" ? raw.order : numericId,
        description: String(raw.description || ""),
      };
    });

    docs.sort((a, b) => a.order - b.order || a.id - b.id);
    return docs.map(({ id, description }) => ({ id, description }));
  }

  async addRule(description: string): Promise<RuleItem> {
    const { db } = getFirebaseServices();
    const existing = await this.getRules();
    const nextId =
      existing.length > 0 ? Math.max(...existing.map((r) => r.id)) + 1 : 1;
    const cleanDescription = description.trim();

    await setDoc(doc(db, "rules", String(nextId)), {
      id: nextId,
      order: nextId,
      description: cleanDescription,
    });

    return {
      id: nextId,
      description: cleanDescription,
    };
  }

  async updateRule(id: number, description: string): Promise<boolean> {
    const { db } = getFirebaseServices();
    const ruleRef = doc(db, "rules", String(id));
    const snap = await getDoc(ruleRef);
    if (!snap.exists()) return false;

    await updateDoc(ruleRef, {
      description: description.trim(),
    });
    return true;
  }

  async deleteRule(id: number): Promise<boolean> {
    const { db } = getFirebaseServices();
    const ruleRef = doc(db, "rules", String(id));
    const snap = await getDoc(ruleRef);
    if (!snap.exists()) return false;

    await deleteDoc(ruleRef);
    return true;
  }

  async resetToDefaults(): Promise<RuleItem[]> {
    const { db } = getFirebaseServices();
    const existingSnapshot = await getDocs(collection(db, "rules"));
    const batch = writeBatch(db);

    existingSnapshot.docs.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });

    RULES_DATA.forEach((rule, idx) => {
      batch.set(doc(db, "rules", String(rule.id)), {
        id: rule.id,
        order: idx + 1,
        description: rule.description,
      });
    });

    await batch.commit();
    return [...RULES_DATA];
  }
}
