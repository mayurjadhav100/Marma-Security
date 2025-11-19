'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Step 1: Add new column with INTEGER type
    await queryInterface.addColumn('Users', 'UserId_temp', {
      type: Sequelize.INTEGER,
      allowNull: true,
      unique: true
    });

    // Step 2 (optional): Migrate data - skipped because UUID can't convert to INT

    // Step 3: Remove original UUID column
    await queryInterface.removeColumn('Users', 'UserId');

    // Step 4: Rename temp column to original name
    await queryInterface.renameColumn('Users', 'UserId_temp', 'UserId');
  },

  down: async (queryInterface, Sequelize) => {
    // Rollback: Add original UUID column
    await queryInterface.addColumn('Users', 'UserId_temp', {
      type: Sequelize.UUID,
      allowNull: true,
      defaultValue: Sequelize.UUIDV4,
      unique: true
    });

    await queryInterface.removeColumn('Users', 'UserId');
    await queryInterface.renameColumn('Users', 'UserId_temp', 'UserId');
  }
};
