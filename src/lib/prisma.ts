import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";

const prismaClientSingleton = () => {
  // 1. Setup the standard Node-Postgres pool
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  // 2. Wrap it in the Prisma 7 Driver Adapter
  const adapter = new PrismaPg(pool);

  // 3. Pass the adapter to the client
  return new PrismaClient({  
    adapter,
    log: ["query", "info", "warn", "error"] 
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;

export default prisma;

