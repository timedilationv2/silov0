import test from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import { openStore, ConflictError } from "../scripts/workspace/storage.mjs";
import { makeDocument, FORMATS } from "../scripts/workspace/model.mjs";

test("upgrade v2 in place and retain the previous record on the first edit", async () => {
  const old = { ...makeDocument("Existing", "original"), revision: 42 };
  await new Promise((resolve, reject) => {
    const request = indexedDB.open("silov0-workspace", 2);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("documents", { keyPath: "id" }).add(old);
      request.result.createObjectStore("legacy-v1", { keyPath: "id" });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
    request.onerror = () => reject(request.error);
  });
  const store = await openStore();
  const [before] = await store.list();
  assert.equal(before.content, old.content);
  assert.deepEqual(await store.history(old.id), []);
  await store.save({ ...before, content: "edited" });
  assert.deepEqual(await store.history(old.id), [before]);
  store.close();
});

test("retain 20 saves across reopen, reject stale writes and isolate deletions", async () => {
  let store = await openStore();
  const other = await store.save(makeDocument("Other"));
  await store.save({ ...other, title: "Renamed" });
  for (const format of FORMATS) {
    const original = await store.save(makeDocument("Draft", "", "Docs", format));
    let doc = original;
    for (let i = 1; i <= 24; i++)
      doc = await store.save({ ...doc, content: String(i) });
    store.close();
    store = await openStore();
    await assert.rejects(store.save(original), ConflictError);
    await assert.rejects(store.remove(original), ConflictError);
    const rows = await store.history(doc.id);
    assert.deepEqual(rows.map(r => r.content), Array.from({length: 20}, (_,i) => String(23-i)));
    assert.ok(rows.every(r => r.format === format && r.collection === "Docs"));
    await store.remove(doc);
    assert.deepEqual(await store.history(doc.id), []);
  }
  assert.deepEqual(await store.history(other.id), [other]);
  store.close();
});
