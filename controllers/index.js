
'use strict';

const customerController = require('./customerController.js');

module.exports = {
  customerController,
  ...customerController,
};
