require('dotenv').config();
const {Sequelize} = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
        define : {
            timestamps: true,
            underscored: true
        },
        // 增加下面的配置内容，解决创建表的时候出现ECONNRESET错误。
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        connectTimeout: 10000 // 增加连接超时时间
    }
);
module.exports = sequelize;