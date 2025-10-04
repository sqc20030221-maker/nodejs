module.exports = [
  // 示例集合：products
  {
    // 示例集合：products
    db: 'xunlie',           // 新增：目标数据库名
    name: 'history',
    schema: {
      title: { type: 'String', required: true },
      protxt: { type: 'String', required: true },
    },
    strict: false // 严格模式（限制未定义字段）
  },

  // 示例集合：customers（非严格，允许动态字段）
  {
    // 示例集合：customers（非严格，允许动态字段）
    db: 'xunlie',           // 新增：目标数据库名
    name: 'person',
    schema: {
      name: { type: 'String', required: true },
      ontime: { type: 'Date', default: 'now' },
      fitnumber: { type: 'Number', required: true },
      mainfive: { type: 'Array', required: true },
      label: { type: 'String', required: true },
      mainimg: { type: 'String', required: true },
    },
    strict: false
  }
];