import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatusToUser1768818190202 implements MigrationInterface {
    name = 'AddStatusToUser1768818190202'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."user_status_enum" AS ENUM('AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED', 'PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "user" ADD "status" "public"."user_status_enum" NOT NULL DEFAULT 'PENDING'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."user_status_enum"`);
    }

}
