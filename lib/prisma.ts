import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  BUILD_READ_RETRY,
  IDEMPOTENT_WRITE_RETRY,
  READ_RETRY,
  isIdempotentWriteOperation,
  isTransientConnectionError,
  withTransientRetry,
} from "@/src/lib/prisma-retry";
import {
  createReadCache,
  createReadCacheKey,
  queryWithStaleFallback,
} from "@/src/lib/prisma-read-cache";

/**
 * Build workers are limited separately in next.config.ts (experimental.cpus),
 * so the pool itself can stay at pg's normal size at runtime. A too-small
 * pool turns ordinary page concurrency into 10-second queue timeouts.
 */
export function resolvePoolMax(): number {
  const configured = Number(process.env.PRISMA_POOL_MAX);
  if (Number.isInteger(configured) && configured > 0) return configured;
  // Supabase's session pooler allows only 15 clients. Build workers are the
  // only phase that opens several clients in one process, so keep them small.
  if (process.env.NEXT_PHASE === "phase-production-build") return 2;
  return 10;
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const adapter = new PrismaPg({
  connectionString,
  max: resolvePoolMax(),
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

const READ_OPERATIONS = new Set([
  "findMany",
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "count",
  "aggregate",
  "groupBy",
  "findRaw",
  "aggregateRaw",
]);

function createBasePrisma() {
  return new PrismaClient({ adapter });
}

type BasePrisma = ReturnType<typeof createBasePrisma>;
type ExtendedPrisma = ReturnType<typeof extendPrisma>;

const readCache = createReadCache();

// Build workers can afford to wait out an outage; requests cannot.
const readRetry =
  process.env.NEXT_PHASE === "phase-production-build"
    ? BUILD_READ_RETRY
    : READ_RETRY;

function extendPrisma(client: BasePrisma) {
  return client.$extends({
    query: {
      async $allOperations({ model, operation, args, query }) {
        if (READ_OPERATIONS.has(operation)) {
          const key = createReadCacheKey(operation, args, model);
          return queryWithStaleFallback({
            operation,
            key,
            cache: readCache,
            isTransient: isTransientConnectionError,
            run: () => withTransientRetry(() => query(args), readRetry),
            onFallback: (failedOperation) =>
              console.warn(
                `[prisma] ${failedOperation} could not reach the database; serving the last known good result from this process.`
              ),
          });
        }

        // Idempotent writes can be safely replayed after a lost connection.
        if (isIdempotentWriteOperation(operation)) {
          const result = await withTransientRetry(
            () => query(args),
            IDEMPOTENT_WRITE_RETRY
          );
          readCache.clear();
          return result;
        }

        const result = await query(args);
        // Mutations invalidate everything cached earlier in this process.
        readCache.clear();
        return result;
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrisma | undefined;
  basePrisma: BasePrisma | undefined;
};

export const basePrisma = globalForPrisma.basePrisma ?? createBasePrisma();
export const prisma = globalForPrisma.prisma ?? extendPrisma(basePrisma);

// Cache unconditionally. Next bundles this module into several production
// chunks; if the cache is dev-only, every chunk opens its own pg pool and the
// parallel prerender workers exhaust Supabase's 15-client session limit.
// globalThis is process-scoped, so this keeps exactly one pool per worker.
globalForPrisma.basePrisma = basePrisma;
globalForPrisma.prisma = prisma;
