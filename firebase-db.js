import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { 
    getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where, orderBy, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==========================================
// 一、兒童練習紀錄 (practice_records)
// ==========================================
export async function savePracticeRecord(userId, gestureId, gestureName, durationSec, hintTriggered, skipped = false) {
    try {
        const docRef = await addDoc(collection(db, "practice_records"), {
            user_id: userId,
            gesture_id: gestureId,
            gesture_name: gestureName,
            duration_sec: Number(durationSec.toFixed(1)),
            hint_triggered: hintTriggered,
            skipped: skipped,
            completed_at: serverTimestamp()
        });
        console.log("紀錄寫入成功，ID:", docRef.id);
        return true;
    } catch (e) {
        console.error("寫入失敗:", e);
        return false;
    }
}

export async function fetchPracticeRecords(filterUserId = "") {
    const recordsRef = collection(db, "practice_records");
    let q;

    if (filterUserId.trim() !== "") {
        q = query(recordsRef, where("user_id", "==", filterUserId.trim().toUpperCase()), orderBy("completed_at", "desc"));
    } else {
        q = query(recordsRef, orderBy("completed_at", "desc"));
    }

    const querySnapshot = await getDocs(q);
    const records = [];
    querySnapshot.forEach((docSnap) => {
        records.push({ id: docSnap.id, ...docSnap.data() });
    });
    return records;
}

// ==========================================
// 二、治療師自訂手勢庫 (custom_gestures)
// ==========================================

// 新增自訂手勢
export async function addCustomGesture(gestureData) {
    try {
        const docRef = await addDoc(collection(db, "custom_gestures"), {
            name: gestureData.name,
            emoji: gestureData.emoji || "✨",
            steps: gestureData.steps || [],
            hint: gestureData.hint || "跟著示範擺出一樣的手勢喔",
            ot_goal: gestureData.ot_goal || "自訂手部動作訓練",
            landmarks: gestureData.landmarks, // 21 個標準化 {x, y, z} 關節點
            created_at: serverTimestamp()
        });
        return docRef.id;
    } catch (e) {
        console.error("新增手勢失敗:", e);
        throw e;
    }
}

// 讀取所有自訂手勢
export async function fetchCustomGestures() {
    try {
        const q = query(collection(db, "custom_gestures"), orderBy("created_at", "asc"));
        const snap = await getDocs(q);
        const list = [];
        snap.forEach((docSnap) => {
            list.push({ docId: docSnap.id, ...docSnap.data() });
        });
        return list;
    } catch (e) {
        console.error("讀取自訂手勢失敗:", e);
        return [];
    }
}

// 刪除自訂手勢
export async function deleteCustomGesture(docId) {
    try {
        await deleteDoc(doc(db, "custom_gestures", docId));
        return true;
    } catch (e) {
        console.error("刪除手勢失敗:", e);
        return false;
    }
}