import {
  COLLECTIONS,
  fetchCollection as firestoreFetchCollection,
  saveDocument as firestoreSaveDocument,
  removeDocument as firestoreRemoveDocument,
  seedInitialCollectionIfEmpty as firestoreSeedInitialCollectionIfEmpty,
  seedSettingsIfEmpty as firestoreSeedSettingsIfEmpty
} from './firestoreService';
import {
  isMysqlDriver,
  mysqlFetchCollection,
  mysqlSaveDocument,
  mysqlRemoveDocument
} from './mysqlApiService';

export { COLLECTIONS, isMysqlDriver };

export async function fetchCollection<T extends { id: string }>(collectionName: string): Promise<T[]> {
  if (isMysqlDriver()) {
    return mysqlFetchCollection<T>(collectionName);
  }
  return firestoreFetchCollection<T>(collectionName);
}

export async function saveDocument<T extends { id: string }>(collectionName: string, data: T): Promise<void> {
  if (isMysqlDriver()) {
    return mysqlSaveDocument<T>(collectionName, data);
  }
  return firestoreSaveDocument<T>(collectionName, data);
}

export async function removeDocument(collectionName: string, id: string): Promise<void> {
  if (isMysqlDriver()) {
    return mysqlRemoveDocument(collectionName, id);
  }
  return firestoreRemoveDocument(collectionName, id);
}

export async function seedInitialCollectionIfEmpty<T extends { id: string }>(
  collectionName: string,
  initialData: T[]
): Promise<boolean> {
  if (isMysqlDriver()) {
    // In MySQL hosting mode, schema.sql handles database creation & initial seed safely on the server.
    return false;
  }
  return firestoreSeedInitialCollectionIfEmpty<T>(collectionName, initialData);
}

export async function seedSettingsIfEmpty(
  collectionName: string,
  docId: string,
  defaultData: Record<string, any>
): Promise<boolean> {
  if (isMysqlDriver()) {
    return false;
  }
  return firestoreSeedSettingsIfEmpty(collectionName, docId, defaultData);
}
