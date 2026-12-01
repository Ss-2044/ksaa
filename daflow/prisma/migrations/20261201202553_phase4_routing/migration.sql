-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "callbackUrl" TEXT,
ADD COLUMN     "requestHash" TEXT,
ADD COLUMN     "routingDecision" JSONB;
