'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.hasMany(models.License, {
        foreignKey: 'UserId'
      });

      User.hasMany(models.Agent, {
        foreignKey: 'UserId'
      });

      User.belongsTo(models.Role, {
        foreignKey: 'RoleId'
      });

      User.belongsToMany(models.DNS, { through: "UserDNS", foreignKey: "UserId"});

      User.hasOne(models.UserConfiguration, {
        foreignKey: 'UserId'
      });
      
    }
  }
  User.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.NUMBER,
      allowNull: true,
      unique: true
    },
    UserName: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: true,
    },
    Email:{
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    FirstName:{
      type: DataTypes.STRING(20),
      allowNull: true
    },
    LastName:{
      type: DataTypes.STRING(20),
      allowNull: true
    },
    PhoneNumber: {
      type: DataTypes.STRING(20), // Allows numbers with country code
      allowNull: true,
      unique: true,
      validate: {
        isNumeric: true, // Ensures only digits are stored
        len: [10, 15], // Ensures the length is between 10 and 15 characters
      },
    },
    PasswordHash:DataTypes.STRING,
    Token:DataTypes.STRING,
    RefreshToken:DataTypes.STRING,
    RoleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Roles',
        key: 'id'
      }
    }
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};