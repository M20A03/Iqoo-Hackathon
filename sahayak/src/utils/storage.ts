// src/utils/storage.ts
import { openDB, IDBPDatabase } from 'idb';

let dbPromise: Promise<IDBPDatabase> | null = null;

export interface SavedItem {
  id?: number;
  type: 'scan' | 'command' | 'response' | 'prescription' | 'triage';
  content: string;
  timestamp: number;
}

export async function initDB() {
  if (dbPromise) return dbPromise;
  dbPromise = openDB('SahayakDB', 2, {
    blocking(_current,_blocked,event){(event.target as IDBDatabase|null)?.close();dbPromise=null;},
    terminated(){dbPromise=null;},
    upgrade(upgradeDb, _oldVersion, _newVersion) {
      if (!upgradeDb.objectStoreNames.contains('items')) {
        const store = upgradeDb.createObjectStore('items', { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('type', 'type');
        store.createIndex('timestamp', 'timestamp');
      }
      if (!upgradeDb.objectStoreNames.contains('settings')) {
        upgradeDb.createObjectStore('settings', { keyPath: 'key' });
      }
    }
  }).catch(error => { dbPromise = null; throw error; });
  return dbPromise;
}

export async function saveItem(item: Omit<SavedItem, 'id'>) {
  const database = await initDB();
  const tx = database.transaction('items', 'readwrite');
  const store = tx.objectStore('items');
  const id = await store.add(item);
  await tx.done;

  // Only broadcast non-sensitive metadata; never mirror medical text by default.
  try { localStorage.setItem('sahayak_super_clipboard', JSON.stringify({timestamp: Date.now(),lastAction: item.type})); } catch { /* storage event is optional */ }

  return id;
}

export async function getAllItems(): Promise<SavedItem[]> {
  const database = await initDB();
  const tx = database.transaction('items', 'readonly');
  const store = tx.objectStore('items');
  const items = await store.getAll();
  await tx.done;
  return items.sort((a, b) => b.timestamp - a.timestamp);
}

export async function deleteItem(id: number) {
  const database = await initDB();
  const tx = database.transaction('items', 'readwrite');
  const store = tx.objectStore('items');
  await store.delete(id);
  await tx.done;
}

export async function clearAllItems() {
  const database = await initDB();
  const tx = database.transaction('items', 'readwrite');
  const store = tx.objectStore('items');
  await store.clear();
  await tx.done;
}

export async function getSetting(key: string): Promise<any> {
  const database = await initDB();
  const tx = database.transaction('settings', 'readonly');
  const store = tx.objectStore('settings');
  const result = await store.get(key);
  await tx.done;
  return result?.value;
}

export async function setSetting(key: string, value: any) {
  const database = await initDB();
  const tx = database.transaction('settings', 'readwrite');
  const store = tx.objectStore('settings');
  await store.put({ key, value });
  await tx.done;
}

/** Non-sensitive scratch round trip; no existing user data is read or changed. */
export async function testLocalDatabase(){const db=await initDB();const key='qa-probe-'+Date.now()+'-'+Math.random();const tx=db.transaction('settings','readwrite');await tx.store.put({key,value:'probe'});const result=await tx.store.get(key);await tx.store.delete(key);await tx.done;return result?.value==='probe';}

/** Atomic update to avoid losing concurrent local edits. */
export async function updateSetting<T>(key:string,update:(old:unknown)=>T):Promise<T>{const db=await initDB();const tx=db.transaction('settings','readwrite');const row=await tx.store.get(key);let next:T;try{next=update(row?.value);}catch(error){tx.abort();await tx.done.catch(()=>{});throw error;}await tx.store.put({key,value:next});await tx.done;return next;}
