const mongoose = require('mongoose');

const contentRecordSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  // 🌟 修改1：替换类型枚举值（宠物/环境/厕所）
  type: {
    type: String,
    required: true,
    enum: ['宠物', '环境', '厕所'] // 替换原有「生活/工作/学习/旅行/其他」
  },
  description: { // 原有的「说明文字」保留
    type: String,
    required: true,
    trim: true
  },
  // 🌟 修改2：新增「备注」字段（可选，默认空字符串）
  remark: {
    type: String,
    default: '',
    trim: true
  },
  imageUrl: {
    type: String,
    default: ''
  },
  createTime: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ContentRecord', contentRecordSchema);