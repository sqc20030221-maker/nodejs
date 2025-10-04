const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// 中间件配置
app.use(helmet()); // 安全中间件
app.use(cors()); // 跨域中间件
app.use(morgan('combined')); // 日志中间件
app.use(express.json({ limit: '10mb' })); // 解析JSON
app.use(express.urlencoded({ extended: true })); // 解析URL编码

// 数据库连接
const connectDB = require('./config/database');
connectDB();

// 路由配置
const userRoutes = require('./routes/userRoutes');
const dataRoutes = require('./routes/dataRoutes');
app.use('/api/users', userRoutes);
app.use('/', dataRoutes);
 
// 根路由
app.get('/', (req, res) => {
  
  res.json({
    message: 'Node.js + Express + MongoDB API Server',
    version: '1.0.0',
    status: 'running'
  });
});

// 404错误处理 - 修改这里
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 导出 Express 应用实例
module.exports = app;