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

// 2. 提交内容记录（新增subType字段，兼容原有逻辑）
router.post('/records', async (req, res) => {
  try {
    // 🌟 新增subType字段（宠物场景的子类型：wantAdopt/beAdopted）
    const { userId, type, subType, description, imageUrl, remark } = req.body;
    
    // 核心校验：userId/type/description仍为必填（兼容环境/厕所场景）
    if (!userId || !type || !description) {
      return res.status(400).json({
        success: false,
        message: '用户ID、核心类型（宠物/环境/厕所）、说明文字为必填项'
      });
    }

    const record = new ContentRecord({
      userId,
      type, // 核心类型：宠物/环境/厕所（fixedType）
      subType: subType || '', // 子类型：wantAdopt/beAdopted（仅宠物场景用）
      description, // 宠物场景：用-拼接的表单数据；环境/厕所：原有描述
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
    const { type, subType } = req.query; // 🌟 新增subType筛选
    let query = { userId };
    
    // 核心类型筛选（宠物/环境/厕所）
    if (type) query.type = type;
    // 子类型筛选（仅宠物场景：wantAdopt/beAdopted）
    if (subType) {
      if (subType.includes(',')) {
        query.subType = { $in: subType.split(',') }; // 支持多子类型筛选
      } else {
        query.subType = subType;
      }
    }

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

// 4. 获取指定类型的所有用户记录（优化版，支持subType筛选）
// 调用示例1：GET /api/content/records?type=宠物 → 所有用户的宠物类型记录
// 调用示例2：GET /api/content/records?type=宠物&subType=wantAdopt → 所有用户的宠物-想领养记录
// 调用示例3：GET /api/content/records?type=宠物&subType=wantAdopt,beAdopted → 所有用户的宠物领养相关记录
router.get('/records', async (req, res) => {
  try {
    const { type, subType } = req.query;
    let query = {};
    
    // 核心：筛选固定类型（宠物/环境/厕所）
    if (type) {
      query.type = type;
    }

    // 🌟 新增：筛选子类型（仅宠物场景用）
    if (subType) {
      // 支持多子类型（如 wantAdopt,beAdopted）
      if (subType.includes(',')) {
        query.subType = { $in: subType.split(',') };
      } else {
        query.subType = subType;
      }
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