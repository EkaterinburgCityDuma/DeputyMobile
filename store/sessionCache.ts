import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';
import { AuthManager } from '@/api/auth';

let resetting = false;

export const sessionCacheStorage: StateStorage = {
    async getItem(name) {
        await AuthManager.initialize();
        const userId = AuthManager.getUserId();
        if (!userId) return null;
        const value = await AsyncStorage.getItem(`${name}:${userId}`);
        return userId === AuthManager.getUserId() ? value : null;
    },
    setItem(name, value) {
        const userId = AuthManager.getUserId();
        if (userId && !resetting) return AsyncStorage.setItem(`${name}:${userId}`, value);
    },
    removeItem(name) {
        const userId = AuthManager.getUserId();
        if (userId) return AsyncStorage.removeItem(`${name}:${userId}`);
    },
};

export function resetOnAccountChange<T>(store: {
    getInitialState(): T;
    setState(state: T, replace: true): void;
    persist: { rehydrate(): Promise<void> | void };
}) {
    let activeUserId = AuthManager.getUserId();
    void AuthManager.initialize().then(() => { activeUserId = AuthManager.getUserId(); }).catch(() => {});
    AuthManager.addListener(() => {
        const userId = AuthManager.getUserId();
        if (userId === activeUserId) return;
        activeUserId = userId;
        resetting = true;
        try {
            store.setState(store.getInitialState(), true);
        } finally {
            resetting = false;
        }
        void store.persist.rehydrate();
    });
}
