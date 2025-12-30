const sequelize = require('../config/database');
const User = require('./User')

// 统一导出模型,多个模型接在后面即可
const db = {User,sequelize};
module.exports = db;