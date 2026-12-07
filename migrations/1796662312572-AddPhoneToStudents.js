
export class AddPhoneToStudents1796662312572 {
  name = 'AddPhoneToStudents1796662312572';

  async up(queryRunner) {
    await queryRunner.query(
      'ALTER TABLE `students` ADD `phone` varchar(20) NULL',
    );
  }

  async down(queryRunner) {
    await queryRunner.query(
      'ALTER TABLE `students` DROP COLUMN `phone`',
    );
  }
}
