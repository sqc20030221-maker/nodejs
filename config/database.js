const mongoose = require('mongoose');

async function connectDB() {
  try {
    const uri = (process.env.MONGODB_URI || 'mongodb+srv://2137736132:Sqc200302219437@sqcone.huj2v.mongodb.net/').trim();
    const conn = await mongoose.connect(uri, {
      dbName: process.env.DB_NAME || undefined
    });

    // 读取集合定义，支持按库创建
    const definitions = require('./collections');

    // 最小类型映射
    const mapType = (t) => {
      const T = String(t || '').toLowerCase();
      switch (T) {
        case 'string': return String;
        case 'number': return Number;
        case 'boolean': return Boolean;
        case 'date': return Date;
        case 'objectid': return mongoose.Schema.Types.ObjectId;
        case 'array': return Array;
        default: return mongoose.Schema.Types.Mixed;
      }
    };

    // 当前连接的默认库名（来源于连接串或 Mongoose 默认）
    const defaultDbName = mongoose.connection.name;

    for (const def of definitions) {
      const targetDbName = def.db || defaultDbName;
      const targetConn = targetDbName === defaultDbName
        ? mongoose.connection
        : mongoose.connection.useDb(targetDbName, { useCache: true });

      console.log(`[DB Bootstrap] ${targetDbName}.${def.name} → ensure collection & model`);

      // 构建 Schema
      const schemaDef = {};
      for (const key of Object.keys(def.schema || {})) {
        const cfg = def.schema[key];
        const typeStr = typeof cfg === 'string' ? cfg : cfg.type;
        const field = { type: mapType(typeStr) };
        if (cfg && typeof cfg === 'object') {
          if (cfg.required !== undefined) field.required = cfg.required;
          if (cfg.default !== undefined) {
            field.default = (String(typeStr).toLowerCase() === 'date' && cfg.default === 'now') ? Date.now : cfg.default;
          }
          if (cfg.enum) field.enum = cfg.enum;
        }
        schemaDef[key] = field;
      }

      const schema = new mongoose.Schema(schemaDef, {
        strict: def.strict !== undefined ? !!def.strict : true,
        timestamps: true,
      });

      // 注册模型（按库隔离）
      const model = targetConn.models[def.name] || targetConn.model(def.name, schema, def.name);

      // 通过模型创建集合（更稳妥）
      const exists = await targetConn.db.listCollections({ name: def.name }).toArray();
      if (exists.length === 0) {
        await model.createCollection();
        console.log(`[DB Bootstrap] created: ${targetDbName}.${def.name}`);
      } else {
        console.log(`[DB Bootstrap] exists: ${targetDbName}.${def.name}`);
      }
    }

    console.log(`✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;