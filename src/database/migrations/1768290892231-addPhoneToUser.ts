import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPhoneToUser1768290892231 implements MigrationInterface {
    name = 'AddPhoneToUser1768290892231'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "phone" character varying NOT NULL DEFAULT 'UNKNOWN'`);
        await queryRunner.query(`ALTER TABLE "product" ADD "vendorId" uuid`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "role"`);
        await queryRunner.query(`CREATE TYPE "public"."user_role_enum" AS ENUM('CUSTOMER', 'VENDOR', 'ADMIN')`);
        await queryRunner.query(`ALTER TABLE "user" ADD "role" "public"."user_role_enum" NOT NULL DEFAULT 'CUSTOMER'`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "status"`);
        await queryRunner.query(`CREATE TYPE "public"."product_status_enum" AS ENUM('AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED', 'PENDING', 'APPROVED', 'REJECTED')`);
        await queryRunner.query(`ALTER TABLE "product" ADD "status" "public"."product_status_enum" NOT NULL DEFAULT 'AVAILABLE'`);
        await queryRunner.query(`ALTER TABLE "vendor" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "vendor" ADD "userId" uuid`);
        await queryRunner.query(`ALTER TABLE "vendor" ADD CONSTRAINT "UQ_ac9f553292e6053115be74e4e59" UNIQUE ("userId")`);
        await queryRunner.query(`ALTER TABLE "product" ADD CONSTRAINT "FK_921582066aa70b502e78ea92012" FOREIGN KEY ("vendorId") REFERENCES "vendor"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "vendor" ADD CONSTRAINT "FK_ac9f553292e6053115be74e4e59" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vendor" DROP CONSTRAINT "FK_ac9f553292e6053115be74e4e59"`);
        await queryRunner.query(`ALTER TABLE "product" DROP CONSTRAINT "FK_921582066aa70b502e78ea92012"`);
        await queryRunner.query(`ALTER TABLE "vendor" DROP CONSTRAINT "UQ_ac9f553292e6053115be74e4e59"`);
        await queryRunner.query(`ALTER TABLE "vendor" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "vendor" ADD "userId" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."product_status_enum"`);
        await queryRunner.query(`ALTER TABLE "product" ADD "status" character varying NOT NULL DEFAULT 'PENDING'`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."user_role_enum"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "role" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "vendorId"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "product" ADD "phone" character varying NOT NULL`);
    }

}
