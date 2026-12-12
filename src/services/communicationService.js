import { INITIAL_NOTIFICATIONS } from '../data/mockNotifications';
import { INITIAL_CONVERSATIONS } from '../data/mockMessages';
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage';

export function getSeededNotifications() {
  return readStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export function persistNotifications(list) {
  writeStorage(STORAGE_KEYS.NOTIFICATIONS, list);
}

export function getSeededConversations() {
  return readStorage(STORAGE_KEYS.MESSAGES, INITIAL_CONVERSATIONS);
}

export function persistConversations(list) {
  writeStorage(STORAGE_KEYS.MESSAGES, list);
}
