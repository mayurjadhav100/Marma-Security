'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true
      },
      UserId: {
        type: Sequelize.UUID,
        allowNull: true,
        unique: true
      },
      UserName: {
        type: Sequelize.STRING(20),
        allowNull: true,
        unique: true,
      },
      Email:{
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },
      FirstName:{
        type: Sequelize.STRING(20),
        allowNull: true
      },
      LastName:{
        type: Sequelize.STRING(20),
        allowNull: true
      },
      PhoneNumber: {
        type: Sequelize.STRING(20), // Allows numbers with country code
        allowNull: true,
        unique: true,
        validate: {
          isNumeric: true, // Ensures only digits are stored
          len: [10, 15], // Ensures the length is between 10 and 15 characters
        },
      },
      PasswordHash:Sequelize.STRING,
      Token:Sequelize.STRING,
      RefreshToken:Sequelize.STRING,
      RoleId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Roles',
          key: 'id'
        }
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Users');
  }
};