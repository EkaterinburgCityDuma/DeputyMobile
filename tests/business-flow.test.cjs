const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers.cjs');

test('calendar includes a multi-day event on the intervening day', () => {
    const { eventOccursOnDate } = load('utils.ts', {});
    const event = { start_at: '2026-12-01T22:00:00', end_at: '2026-12-03T08:00:00' };
    assert.equal(eventOccursOnDate(event, '2026-12-02'), true);
    assert.equal(eventOccursOnDate(event, '2026-12-04'), false);
});

test('document status update uses API route and returns the same model as a catalog listing', async () => {
    let request;
    const { documentService } = load('api/documentService.ts', {
        './api': { apiClient: { post: async (...args) => {
            request = args;
            return { status: 200, data: { id: 'doc-1', file_name: 'Отчёт', file_name_encoded: 'report.pdf', size: 15, status: 'Done' } };
        } } },
    });

    const document = await documentService.updateDocumentStatus('doc-1', 'Done');
    assert.equal(request[0], '/api/Documents/update');
    assert.equal(request[2].params.documentId, 'doc-1');
    assert.equal(document.file_size, 15);
    assert.equal(document.status, 'Done');
});

test('switching accounts resets cached screens and keeps separate offline caches', async () => {
    let userId = 'user-1';
    const listeners = [];
    const values = new Map();
    const { sessionCacheStorage, resetOnAccountChange } = load('store/sessionCache.ts', {
        '@/api/auth': { AuthManager: {
            initialize: async () => {},
            getUserId: () => userId,
            addListener: (listener) => listeners.push(listener),
        } },
        '@react-native-async-storage/async-storage': {
            setItem: async (name, value) => values.set(name, value),
            getItem: async (name) => values.get(name) ?? null,
        },
    });
    await sessionCacheStorage.setItem('dashboard', 'first account');
    let screen = 'first account';
    resetOnAccountChange({
        getInitialState: () => null,
        setState: (value) => { screen = value; sessionCacheStorage.setItem('dashboard', value); },
        persist: { rehydrate() {} },
    });
    await Promise.resolve();

    userId = 'user-2';
    listeners.forEach((listener) => listener());
    assert.equal(screen, null);
    assert.equal(await sessionCacheStorage.getItem('dashboard'), null);
    await sessionCacheStorage.setItem('dashboard', 'second account');
    userId = 'user-1';
    listeners.forEach((listener) => listener());
    assert.equal(await sessionCacheStorage.getItem('dashboard'), 'first account');
});
