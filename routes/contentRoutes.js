const express = require('express');
const router = express.Router();
const ContentRecord = require('../models/contentRecord');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

// 1. 图片上传接口（逻辑不变，保留）
router.post('/upload-image', async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({
        success: false,
        message: '请上传图片（Base64格式）'
      });
    }

    const imageUrl = await uploadToCloudinary(base64Image, 'content-images');
    res.status(200).json({
      success: true,
      message: '图片上传成功',
      data: { imageUrl }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '图片上传失败：' + error.message
    });
  }
});

// 2. 提交内容记录（逻辑不变，保留）
router.post('/records', async (req, res) => {
  try {
    const { userId, type, description, imageUrl, remark } = req.body;
    if (!userId || !type || !description) {
      return res.status(400).json({
        success: false,
        message: '用户ID、类型、说明文字为必填项'
      });
    }

    const record = new ContentRecord({
      userId,
      type,
      description,
      remark: remark || '',
      imageUrl: imageUrl || ''
    });
    await record.save();

    res.status(201).json({
      success: true,
      message: '记录提交成功',
      data: record
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: '提交失败：' + error.message
    });
  }
});

// 3. 按类型查询用户的内容记录（保留原有逻辑，兼容旧请求）
router.get('/records/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.query;
    let query = { userId };
    if (type) query.type = type;

    const records = await ContentRecord.find(query).sort({ createTime: -1 });
    res.status(200).json({
      success: true,
      total: records.length,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取记录失败：' + error.message
    });
  }
});

// 4. 获取指定类型的所有用户记录（优化版，适配你的需求）
// 调用示例：GET /api/content/records?type=宠物 → 返回所有用户的「宠物」类型记录
router.get('/records', async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    
    // 核心：如果传了type，只筛选该类型的所有用户记录；否则返回所有记录（慎用）
    if (type) {
      query.type = type;
    }

    // 查询并按创建时间倒序（最新的在前）
    const records = await ContentRecord.find(query).sort({ createTime: -1 });
    
    res.status(200).json({
      success: true,
      message: type ? `获取所有【${type}】类型记录成功` : '获取所有记录成功',
      total: records.length,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取所有记录失败：' + error.message
    });
  }
});

// 5. 删除记录（可选，保留）
router.delete('/records/:id', async (req, res) => {
  try {
    const record = await ContentRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: '记录不存在'
      });
    }
    res.status(200).json({
      success: true,
      message: '记录删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除失败：' + error.message
    });
  }
});

module.exports = router;