import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_avatar" AS ENUM('fox', 'owl', 'bear', 'frog', 'cat', 'sun', 'mountain', 'leaf');
  ALTER TABLE "users" ADD COLUMN "avatar" "enum_users_avatar";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" DROP COLUMN "avatar";
  DROP TYPE "public"."enum_users_avatar";`)
}
