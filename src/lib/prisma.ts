import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";

const prismaClientSingleton = () => {
  // connectionString is required for the Pool
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  // Create the adapter
  const adapter = new PrismaPg(pool);

  // Instantiate client with adapter
  return new PrismaClient({  
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"]
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;

export default prisma;
