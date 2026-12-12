import { simulateAsync } from './apiClient';
import { INITIAL_USERS } from '../data/mockUsers';
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage';
import { createAvatarDataUri } from '../assets/visuals';

export function getSeededUsers() {
  return readStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
}

export async function fetchUsers() {
  return simulateAsync(() => getSeededUsers(), 90);
}

export async function createUser(payload, currentUsers) {
  return simulateAsync(() => {
    const nextNum = currentUsers.length + 1001 + Math.floor(Math.random() * 90);
    const id = `USR-${nextNum}`;
    const newUser = {
      id,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      role: payload.role,
      status: payload.status,
      department: payload.role === 'Customer' ? 'Customer Account' : 'Operations',
      segment: payload.role === 'Customer' ? 'New' : 'Internal',
      location: payload.location || 'San Francisco, CA',
      avatar: createAvatarDataUri(payload.fullName, id),
      registrationDate: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };
    const updated = [newUser, ...currentUsers];
    writeStorage(STORAGE_KEYS.USERS, updated);
    return newUser;
  }, 110);
}

export async function updateUser(id, updates, currentUsers) {
  return simulateAsync(() => {
    let updatedUser = null;
    const nextList = currentUsers.map((user) => {
      if (user.id !== id) return user;
      updatedUser = {
        ...user,
        ...updates,
        avatar:
          updates.fullName && updates.fullName !== user.fullName
            ? createAvatarDataUri(updates.fullName, user.id)
            : user.avatar,
      };
      return updatedUser;
    });
    writeStorage(STORAGE_KEYS.USERS, nextList);
    return updatedUser;
  }, 100);
}

export async function deleteUsers(ids, currentUsers) {
  return simulateAsync(() => {
    const idSet = new Set(Array.isArray(ids) ? ids : [ids]);
    const nextList = currentUsers.filter((u) => !idSet.has(u.id));
    writeStorage(STORAGE_KEYS.USERS, nextList);
    return Array.from(idSet);
  }, 100);
}
