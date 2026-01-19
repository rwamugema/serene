import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeRelationship1767970602068 implements MigrationInterface {
    name = 'ChangeRelationship1767970602068'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "serviceId"`);
        await queryRunner.query(`ALTER TABLE "product" ADD "serviceId" uuid`);
        await queryRunner.query(`ALTER TABLE "product" ADD CONSTRAINT "FK_87a0fc4290ef89ae946b4efb5f5" FOREIGN KEY ("serviceId") REFERENCES "service"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" DROP CONSTRAINT "FK_87a0fc4290ef89ae946b4efb5f5"`);
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "serviceId"`);
        await queryRunner.query(`ALTER TABLE "product" ADD "serviceId" character varying NOT NULL`);
    }

}
