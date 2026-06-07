/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('applications', {
    id: {
      type: 'VARCHAR(50)',
      primaryKey: true,
    },
    user_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    job_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: '"jobs"',
      onDelete: 'CASCADE',
    },
    cover_letter: {
      type: 'TEXT',
    },
    status: {
      type: 'VARCHAR(20)',
      notNull: true,
      default: 'pending',
    },
    created_at: {
      type: 'TIMESTAMP',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'TIMESTAMP',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Unique constraint: 1 user hanya bisa apply 1 kali per job
  pgm.addConstraint('applications', 'unique_user_job_application', 'UNIQUE(user_id, job_id)');
};

exports.down = (pgm) => {
  pgm.dropTable('applications');
};
