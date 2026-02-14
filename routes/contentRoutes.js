const express = require('express');
const router = express.Router();
const ContentRecord = require('../models/contentRecord');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

// 1. 图片上传接口（复用 Cloudinary，逻辑不变）
router.post('/upload-image', async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({
        success: false,
        message: '请上传图片（Base64格式）'
      });
    }

    const imageUrl = await uploadToCloudinary(base64Image, 'content-images'); // 分类存储到content-images文件夹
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

// 2. 提交内容记录（类型+文字+图片+备注）
router.post('/records', async (req, res) => {
    try {
      // 🌟 修改：解构时新增 remark 字段
      const { userId, type, description, imageUrl, remark } = req.body;
      // 校验必填字段（备注非必填，无需校验）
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
        remark: remark || '', // 🌟 新增：存入备注（无则为空）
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

// 3. 按类型查询用户的内容记录（核心：类型筛选）
router.get('/records/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.query; // 前端传递类型参数，如 ?type=生活
    let query = { userId };
    if (type) query.type = type; // 按类型筛选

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

// 4. 获取所有类型的记录（管理员/全量查看）
router.get('/records', async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type) query.type = type;

    const records = await ContentRecord.find(query).sort({ createTime: -1 });
    res.status(200).json({
      success: true,
      message: '获取所有记录成功',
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

// 5. 删除记录（可选）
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