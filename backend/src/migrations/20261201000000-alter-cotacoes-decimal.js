'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Cotacao', 'valorCompra', {
      type: Sequelize.DECIMAL(18, 6),
      allowNull: false,
    });
    await queryInterface.changeColumn('Cotacao', 'valorVenda', {
      type: Sequelize.DECIMAL(18, 6),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Cotacao', 'valorCompra', {
      type: Sequelize.DECIMAL(10, 4),
      allowNull: false,
    });
    await queryInterface.changeColumn('Cotacao', 'valorVenda', {
      type: Sequelize.DECIMAL(10, 4),
      allowNull: false,
    });
  },
};