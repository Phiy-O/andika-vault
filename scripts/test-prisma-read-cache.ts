import assert from "node:assert/strict";
import {
  createReadCache,
  createReadCacheKey,
  queryWithStaleFallback,
} from "../src/lib/prisma-read-cache";
import { isTransientConnectionError } from "../src/lib/prisma-retry";

async function main(): Promise<void> {
  const cache = createReadCache({ ttlMs: 1000, maxEntries: 2 });
  cache.remember("findMany:{}", [{ id: 1 }]);
  assert.deepEqual(cache.getStale("findMany:{}"), [{ id: 1 }]);
  assert.equal(cache.getStale("count:{}"), undefined, "unknown key has no stale value");

  cache.remember("a", 1);
  cache.remember("b", 2);
  assert.equal(cache.getStale("a"), 1, "recency is preserved on read");
  cache.remember("c", 3);
  assert.equal(cache.getStale("b"), undefined, "least recently used entry is evicted");
  assert.equal(cache.getStale("c"), 3);

  cache.clear();
  assert.equal(cache.getStale("c"), undefined, "clear removes entries");

  const expired = createReadCache({ ttlMs: -1 });
  expired.remember("k", "v");
  assert.equal(expired.getStale("k"), undefined, "expired entries are not served");

  assert.equal(
    createReadCacheKey(
      "findMany",
      { where: { id: 1 }, orderBy: { sortOrder: "asc" } },
      "skill"
    ),
    'skill:findMany:{"where":{"id":1},"orderBy":{"sortOrder":"asc"}}'
  );
  assert.notEqual(
    createReadCacheKey("findMany", { where: { isVisible: true } }, "skill"),
    createReadCacheKey("findMany", { where: { isVisible: true } }, "project"),
    "same args on different models must not share a cache entry"
  );
  assert.equal(
    createReadCacheKey("findMany", { where: { id: BigInt(1) } }),
    'client:findMany:{"where":{"id":"1n"}}',
    "BigInt args are serializable"
  );

  let calls = 0;
  const cacheWithFallback = createReadCache();
  const run = async (): Promise<string[]> => {
    calls += 1;
    if (calls === 1) return ["fresh"];
    throw { code: "P1001" };
  };
  const options = {
    operation: "findMany",
    key: "findMany:{}",
    cache: cacheWithFallback,
    isTransient: isTransientConnectionError,
    run,
  };
  assert.deepEqual(await queryWithStaleFallback(options), ["fresh"]);
  assert.deepEqual(
    await queryWithStaleFallback(options),
    ["fresh"],
    "stale value is served after a connection failure"
  );
  assert.equal(calls, 2);

  await assert.rejects(
    queryWithStaleFallback({
      operation: "findMany",
      key: "missing",
      cache: createReadCache(),
      isTransient: isTransientConnectionError,
      run: async () => {
        throw { code: "P1001" };
      },
    }),
    "missing cache entries still throw"
  );
  await assert.rejects(
    queryWithStaleFallback({
      operation: "findMany",
      key: "findMany:{}",
      cache: cacheWithFallback,
      isTransient: isTransientConnectionError,
      run: async () => {
        throw { code: "P2002" };
      },
    }),
    "non-connection errors still throw"
  );

  console.log("prisma read cache tests passed");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
