require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const contentRoutes = require('./routes/contentRoutes'); // 替换为新路由

const app = express();
// 中间件：支持大体积Base64图片、跨域
app.use(express.json({ limit: '20mb' }));
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// 复用：优化MongoDB连接（避免冷启动超时）
let isConnected = false;
const connectToDB = async () => {
  if (isConnected) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    isConnected = true;
    console.log('MongoDB 连接成功 ✅');
  } catch (err) {
    console.error('MongoDB 连接失败 ❌:', err.message);
    throw err;
  }
};

// 中间件：每次请求前确保数据库连接
app.use(async (req, res, next) => {
  try {
    await connectToDB();
    next();
  } catch (err) {
    res.status(500).json({
      success: false,
      message: '数据库连接失败：' + err.message
    });
  }
});

// 挂载新路由（替换原有health路由）
app.use('/api/content', contentRoutes);

// 根路由测试
app.get('/', (req, res) => {
  res.send('Content API 运行中（按类型上传图片+文字）');
});

// Vercel Serverless适配
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`本地服务运行在 http://localhost:${PORT}`);
  });
}

module.exports = app;