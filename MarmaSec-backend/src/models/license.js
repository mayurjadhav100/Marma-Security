'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class License extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      License.belongsTo(models.User, {
        foreignKey: 'UserId'
      });
    }
  }
  License.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true
    },
    LicenseKey: {
      type: DataTypes.STRING
    },
    Start: {
      type: DataTypes.DATE
    },
    End: {
      type: DataTypes.DATE
    },
    DeviceLimit: {
      type: DataTypes.NUMBER
    },
    CurrentDeviceCount: {
      type: DataTypes.NUMBER
    },
    UserId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    }
  },
    {
      sequelize,
      modelName: 'License',
    });
  return License;
};