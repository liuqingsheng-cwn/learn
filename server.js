// 编写路由
require('dotenv').config();
const express = require('express');
const {User,sequelize} = require('./models');  // index.js可写可不写

const app = express();
const PORT = 3000;

app.use(express.json());

// 测试数据连接
sequelize.authenticate()
    .then(()=>{
        console.log('数据库连接成功');
    })
    .catch(err=>{
        console.error('数据库连接失败',err);
    });

// 自动同步模型到数据库（自动创建表）
sequelize.sync({alter: true}).then(()=>{
    console.log('数据表创建完成');
});

// 路由
// 获取所有用户
app.get('/users',async (req,res)=>{
    try{
        const users = await User.findAll();
        res.json(users);
    }catch(err){
        res.status(500).json({error:'查询失败',details:err.message});
    }
});

// 获取单个用户
app.get('/users/:id',async (req,res)=>{
    try{
        const user = await User.findByPk(req.params.id)
        if(!user){
            return res.status(404).json({error:'用户不存在'});
        }
        res.json(user);
    }catch(err){
        res.status(500).json({error:'查询失败'});
    }
});

// 创建用户
app.post('/users', async (req,res)=>{
    const {name,email} = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'name 和 email 为必填项' });
    }
    try{
        const user = await User.create({name,email});
        res.status(201).json(user);
    }catch(err){
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: '邮箱已存在' });
        }
        if (err.name === 'SequelizeValidationError') {
            return res.status(400).json({ error: '邮箱格式无效' });
        }
        res.status(500).json({ error: '创建失败', details: err.message });
    }
});

// 更新用户
app.put('/users/:id',async (req,res)=>{
    const { name, email } = req.body;
    if (!name && !email) {
        return res.status(400).json({ error: '至少提供 name 或 email 之一' });
    }

    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: '用户不存在' });
        }
        await user.update({ name, email });
        res.json(user);
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: '邮箱已被其他用户使用' });
        }
        res.status(500).json({ error: '更新失败' });
    }
});

// 删除用户
app.delete('/users/:id',async (req,res)=>{
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: '用户不存在' });
        }
        await user.destroy();
        res.status(204).send(); // 成功删除，无返回内容
    } catch (err) {
        res.status(500).json({ error: '删除失败' });
    }
});


app.listen(PORT,()=>{
    console.log(`服务器启动 -> http://localhost:${PORT}`);
});

