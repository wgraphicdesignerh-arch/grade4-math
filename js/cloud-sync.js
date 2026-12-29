/* ========================================================= */
/* Cloud Sync Module — Pure Fetch Firestore REST API          */
/* Offline-first: localStorage is always primary; cloud sync  */
/* runs silently in background when FIREBASE_CONFIG is ready. */
/* ========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudSync = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var pushTimer = null;
  var pendingSnapshot = null;

  function getConfig() {
    var cfg = (typeof window !== 'undefined' && window.FIREBASE_CONFIG)
      ? window.FIREBASE_CONFIG
      : (typeof globalThis !== 'undefined' && globalThis.FIREBASE_CONFIG ? globalThis.FIREBASE_CONFIG : null);
    if (!cfg || typeof cfg !== 'object') {
      return { enabled: false, projectId: '', apiKey: '', collection: 'students' };
    }
    return {
      enabled: cfg.enabled === true,
      projectId: String(cfg.projectId || '').trim(),
      apiKey: String(cfg.apiKey || '').trim(),
      collection: String(cfg.collection || 'students').trim() || 'students'
    };
  }

  function isConfigured() {
    var cfg = getConfig();
    return cfg.enabled && cfg.projectId.length > 0 && cfg.apiKey.length > 0;
  }

  /**
   * Deterministic ASCII-safe Firestore document ID from a normalized student key.
   * Uses UTF-8 bytes + two independent 32-bit hashes so Arabic names map cleanly.
   */
  function makeDocId(studentKey) {
    var s = String(studentKey || '').trim();
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    var h3 = 0x27d4eb2d;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i * 31) & 0xffffffff;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      h3 ^= (c * 17 + i) & 0xffffffff;
      h3 = Math.imul(h3, 0xc2b2ae35) >>> 0;
    }
    var p1 = ('00000000' + h1.toString(16)).slice(-8);
    var p2 = ('00000000' + h2.toString(16)).slice(-8);
    var p3 = ('00000000' + h3.toString(16)).slice(-8);
    return 'st_' + p1 + p2 + p3;
  }

  function getBaseUrl(cfg) {
    return 'https://firestore.googleapis.com/v1/projects/' +
      encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/' +
      encodeURIComponent(cfg.collection);
  }

  function encodeSnapshotToFirestoreDoc(snapshot) {
    var payload = {
      sessions: Array.isArray(snapshot.sessions) ? snapshot.sessions : [],
      practice: snapshot.practice && typeof snapshot.practice === 'object' ? snapshot.practice : {},
      independent: snapshot.independent && typeof snapshot.independent === 'object' ? snapshot.independent : {}
    };
    return {
      fields: {
        key: { stringValue: String(snapshot.key || '') },
        name: { stringValue: String(snapshot.name || '') },
        updatedAt: { stringValue: String(snapshot.updatedAt || new Date().toISOString()) },
        payloadJson: { stringValue: JSON.stringify(payload) }
      }
    };
  }

  function decodeFirestoreDoc(doc) {
    if (!doc || typeof doc !== 'object' || !doc.fields) return null;
    var f = doc.fields;
    var key = f.key && typeof f.key.stringValue === 'string' ? f.key.stringValue : '';
    var name = f.name && typeof f.name.stringValue === 'string' ? f.name.stringValue : '';
    var updatedAt = f.updatedAt && typeof f.updatedAt.stringValue === 'string' ? f.updatedAt.stringValue : '';
    var rawJson = f.payloadJson && typeof f.payloadJson.stringValue === 'string' ? f.payloadJson.stringValue : '{}';
    if (!key && !name) return null;
    var payload = {};
    try {
      payload = JSON.parse(rawJson) || {};
    } catch (err) {
      payload = {};
    }
    return {
      key: key,
      name: name,
      updatedAt: updatedAt,
      sessions: Array.isArray(payload.sessions) ? payload.sessions : [],
      practice: payload.practice && typeof payload.practice === 'object' ? payload.practice : {},
      independent: payload.independent && typeof payload.independent === 'object' ? payload.independent : {}
    };
  }

  function pushStudentRecord(snapshot) {
    if (!isConfigured() || !snapshot || !snapshot.key || !snapshot.name) {
      return Promise.resolve({ ok: false, skipped: true });
    }
    if (typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, error: 'no-fetch' });
    }
    var cfg = getConfig();
    var docId = makeDocId(snapshot.key);
    var url = getBaseUrl(cfg) + '/' + encodeURIComponent(docId) + '?key=' + encodeURIComponent(cfg.apiKey);
    var body = JSON.stringify(encodeSnapshotToFirestoreDoc(snapshot));
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: body
    }).then(function (res) {
      if (!res.ok) {
        return { ok: false, status: res.status };
      }
      return { ok: true, docId: docId };
    }).catch(function () {
      return { ok: false, error: 'network' };
    });
  }

  function schedulePush(snapshot, delayMs) {
    if (!isConfigured() || !snapshot || !snapshot.key || !snapshot.name) return;
    pendingSnapshot = snapshot;
    if (pushTimer) {
      clearTimeout(pushTimer);
    }
    var wait = typeof delayMs === 'number' ? delayMs : 900;
    pushTimer = setTimeout(function () {
      var snap = pendingSnapshot;
      pendingSnapshot = null;
      pushTimer = null;
      if (snap) pushStudentRecord(snap);
    }, wait);
  }

  function flushPush() {
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (!pendingSnapshot) return Promise.resolve({ ok: true, skipped: true });
    var snap = pendingSnapshot;
    pendingSnapshot = null;
    return pushStudentRecord(snap);
  }

  function fetchAllStudents() {
    if (!isConfigured()) {
      return Promise.resolve({ ok: false, configured: false, students: [] });
    }
    if (typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, configured: true, error: 'no-fetch', students: [] });
    }
    var cfg = getConfig();
    var collected = [];

    function fetchPage(pageToken) {
      var url = getBaseUrl(cfg) + '?pageSize=300&key=' + encodeURIComponent(cfg.apiKey);
      if (pageToken) {
        url += '&pageToken=' + encodeURIComponent(pageToken);
      }
      return fetch(url, { method: 'GET' }).then(function (res) {
        if (!res.ok) {
          return { ok: false, configured: true, status: res.status, students: collected };
        }
        return res.json().then(function (data) {
          var docs = data && Array.isArray(data.documents) ? data.documents : [];
          for (var i = 0; i < docs.length; i++) {
            var decoded = decodeFirestoreDoc(docs[i]);
            if (decoded) collected.push(decoded);
          }
          if (data && data.nextPageToken) {
            return fetchPage(data.nextPageToken);
          }
          return { ok: true, configured: true, students: collected };
        });
      });
    }

    return fetchPage('').catch(function () {
      return { ok: false, configured: true, error: 'network', students: collected };
    });
  }

  function deleteStudentRemote(studentKey) {
    if (!isConfigured() || !studentKey) {
      return Promise.resolve({ ok: false, skipped: true });
    }
    if (typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, error: 'no-fetch' });
    }
    var cfg = getConfig();
    var docId = makeDocId(studentKey);
    var url = getBaseUrl(cfg) + '/' + encodeURIComponent(docId) + '?key=' + encodeURIComponent(cfg.apiKey);
    return fetch(url, { method: 'DELETE' }).then(function (res) {
      return { ok: res.ok || res.status === 404, status: res.status };
    }).catch(function () {
      return { ok: false, error: 'network' };
    });
  }

  return {
    getConfig: getConfig,
    isConfigured: isConfigured,
    makeDocId: makeDocId,
    encodeSnapshotToFirestoreDoc: encodeSnapshotToFirestoreDoc,
    decodeFirestoreDoc: decodeFirestoreDoc,
    pushStudentRecord: pushStudentRecord,
    schedulePush: schedulePush,
    flushPush: flushPush,
    fetchAllStudents: fetchAllStudents,
    deleteStudentRemote: deleteStudentRemote
  };
});
