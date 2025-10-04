const mongoose = require('mongoose');

function getDb() {
  return mongoose.connection.useDb('xunlie', { useCache: true });
}

const definitions = require('../config/collections');

function mapType(t) {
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
}

function ensureModel(dbConn, name) {
  if (dbConn.models[name]) return dbConn.models[name];

  const def = definitions.find(d => d.name === name);
  if (!def) throw new Error(`No definition found for model ${name}`);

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

  return dbConn.model(name, schema, name);
}

// 添加 history 文档
exports.addHistory = async (req, res, next) => {
  try {
    const { title, protxt } = req.body || {};
    if (!title || !protxt) {
      return res.status(400).json({ success: false, message: 'title 和 protxt 为必填' });
    }
    const db = getDb();
    const History = ensureModel(db, 'history');
    const doc = await History.create({ title, protxt });
    return res.status(201).json({ success: true, id: doc._id });
  } catch (err) {
    next(err);
  }
};

// 添加 person 文档
exports.addPerson = async (req, res, next) => {
  try {
    const { name, ontime, fitnumber, mainfive, label, mainimg } = req.body || {};

    if (!name || fitnumber === undefined || !Array.isArray(mainfive) || !label || !mainimg) {
      return res.status(400).json({
        success: false,
        message: 'name、fitnumber、mainfive(数组)、label、mainimg 为必填'
      });
    }

    const db = getDb();
    const Person = ensureModel(db, 'person');

    const payload = { name, fitnumber, mainfive, label, mainimg };
    if (ontime) payload.ontime = ontime; // 不传则走 schema 默认 now

    const doc = await Person.create(payload);
    return res.status(201).json({ success: true, id: doc._id });
  } catch (err) {
    next(err);
  }
};