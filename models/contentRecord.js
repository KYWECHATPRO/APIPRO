const mongoose = require('mongoose');

const contentRecordSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  // 🌟 保留原有逻辑：仅枚举宠物/环境/厕所，无任何改动
  type: {
    type: String,
    required: true,
    enum: ['宠物', '环境', '厕所'] // 完全保留你的原始枚举值
  },
  // 🌟 新增：仅宠物类型使用的子类型（环境/厕所默认空字符串，无影响）
  subType: {
    type: String,
    default: '', // 环境/厕所不传该字段时，自动存空字符串
    trim: true,
    // 可选：限制子类型取值（仅宠物场景用，不影响环境/厕所）
    enum: ['', 'wantAdopt', 'beAdopted'] 
  },
  description: { // 完全保留原有字段
    type: String,
    required: true,
    trim: true
  },
  remark: { // 完全保留原有字段
    type: String,
    default: '',
    trim: true
  },
  imageUrl: { // 完全保留原有字段
    type: String,
    default: ''
  },
  createTime: { // 完全保留原有字段
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ContentRecord', contentRecordSchema);