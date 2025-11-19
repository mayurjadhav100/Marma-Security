'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.changeColumn('Users', 'Email', {
      type: Sequelize.STRING(100),
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.changeColumn('Users', 'Email', {
      type: Sequelize.STRING(20),
    });
  }
};
