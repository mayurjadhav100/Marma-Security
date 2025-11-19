'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DNS extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      DNS.belongsToMany(models.User, { through: "UserDNS", foreignKey: "DNSId" });
    }
  }
  DNS.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true
    },
    DNS: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'DNS',
    tableName: 'DNS'
  });
  return DNS;
};