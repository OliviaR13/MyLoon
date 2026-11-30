/*
 * WeatherKit WK3（iOS / macOS 27.3 beta，/api/v3/weather/）下一小时降水补全 · 实验版 0.3.0
 *
 * 苹果在部分地区（如中国大陆）不返回 forecastNextHour。本脚本在 v3 响应缺少该数据时，
 * 用彩云天气的分钟级降水预报生成，并把它作为第 5 号根数据槽插入响应；其他数据原样保留。
 * 生成逻辑（分钟、摘要、条件）移植自 NSRingo/WeatherKit v3.3.2（Apache-2.0）。
 *
 * 0.2.1：App 会单独发只请求 forecastNextHour 的请求，苹果对国内返回 12 字节的空根表，旧版把空根表当成异常放行，现已支持。
 * 0.3.0：苹果不返回空气质量（根表第 0 槽）时，用彩云实时空气质量补全（国标 HJ 633，仅 CN/HK/MO）。
 * 空气质量的污染物类型与单位的 v3 编号 = v2 +1，已由国内、美国真实样本逐项印证。
 *
 * 已验证（来自真实 v3 样本）：下一小时数据位于 v3 根表第 5 槽，其表结构与 v2 相同；
 * 无降水与「正在下雨、之后停」两种真实样本的枚举取值（见下方 V3 常量）。
 * v3 的 ForecastToken / ConditionType / ParameterType 与 v2 相比整体 +1（0 变为未设置），
 * 已被上述样本印证，其余取值按此规律推得；摘要里的降水类型只验证了无降水=8、RAIN=12。
 * 因此只处理「无降水」和「雨」；彩云返回雪、雨夹雪、冰雹等时不注入，原样放行。
 */
(function () {
    "use strict";
    var TAG = "WK3NH";
    function log() {
        console.log(TAG + " " + Array.prototype.slice.call(arguments).join(" "));
    }
    function pass(reason) {
        if (reason) log("passthrough:", reason);
        $done({});
    }

    var MINUTELY_COUNTRIES = ["CN", "HK", "MO", "TW", "IT", "LT", "MT", "FR", "SK", "NO", "BY", "IS", "CZ", "SI", "DE", "ES", "UA", "DK", "PL", "FI", "SE", "HR", "RU", "RO", "PT", "EE", "RS", "AT", "GR", "HU", "FJ", "GU", "MH", "NC", "TR", "BH", "SA", "ID", "IR", "SG", "OM", "PH", "IN", "KH", "CY", "MY", "VN", "KW", "TH", "KR", "KP", "CA", "BS", "KY", "MX", "PA", "MQ", "CU", "BM", "PR", "CW", "GP", "NI", "BR", "GF", "CO", "GY", "PY", "AR"];
    var LANGUAGES = {
        "": "zh_CN", ja: "ja", "ja-jp": "ja", en: "en_US", "en-gb": "en_GB", "en-au": "en_US", "en-ca": "en_US", "en-us": "en_US",
        zh: "zh_CN", "zh-cn": "zh_CN", "zh-hans": "zh_CN", "zh-hans-cn": "zh_CN", "zh-sg": "zh_CN",
        "zh-hant": "zh_TW", "zh-hant-hk": "zh_TW", "zh-hant-mo": "zh_TW", "zh-hant-tw": "zh_TW", "zh-hk": "zh_TW", "zh-mo": "zh_TW", "zh-tw": "zh_TW",
    };
    var EXPIRATION = 10 * 60; // iOS 27 在元数据超过 15 分钟后会隐藏下一小时数据
    var NEXTHOUR_SLOT = 5; // v3 根表中 forecastNextHour 的槽位（v2 为 4）
    var AIR_SLOT = 0; // airQuality
    // v3 枚举 = v2 编号 +1。已由真实样本印证：Token CLEAR=1、STOP=3；Condition CLEAR=1、RAIN=7；Parameter 类型 FIRST_AT=1。
    var V3 = {
        SOURCE_MODELED: 1,
        TOKEN: { CLEAR: 1, START: 2, STOP: 3, START_STOP: 4, STOP_START: 5, CONSTANT: 6 },
        CONDITION: { CLEAR: 1, HEAVY_RAIN: 6, RAIN: 7, DRIZZLE: 8, POSSIBLE_DRIZZLE: 9 },
        PARAM: { FIRST_AT: 1, SECOND_AT: 2 },
        // 摘要里的降水类型（样本验证：无降水=8，雨=12；其他类型未知）
        SUMMARY: { CLEAR: 8, RAIN: 12 },
        // 空气质量：污染物类型与单位（真实样本印证 = v2 +1）
        POLLUTANT: { NOT_AVAILABLE: 1, NO: 5, NO2: 6, NOX: 7, OZONE: 8, PM2_5: 9, SO2: 10, PM10: 11, CO: 12 },
        UNIT_UGM3: 2,
    };
    var AIR_COUNTRIES = ["CN", "HK", "MO"];
    var AQ_SCALE = "HJ6332012.2604";
    // HJ 633-2012 分项指数分段 [IAQI 下限, IAQI 上限, 浓度下限, 浓度上限]（浓度单位 µg/m3，CO 为 mg/m3）
    var IAQI = {
        SO2: [[0, 50, 0, 150], [51, 100, 151, 500], [101, 150, 501, 650], [151, 200, 651, 800], [201, 300, 801, 1600], [301, 400, 1601, 2100], [401, 500, 2101, 2620]],
        NO2: [[0, 50, 0, 100], [51, 100, 101, 200], [101, 150, 201, 700], [151, 200, 701, 1200], [201, 300, 1201, 2340], [301, 400, 2341, 3090], [401, 500, 3091, 3840]],
        PM10: [[0, 50, 0, 50], [51, 100, 51, 150], [101, 150, 151, 250], [151, 200, 251, 350], [201, 300, 351, 420], [301, 400, 421, 500], [401, 500, 501, 600]],
        PM2_5: [[0, 50, 0, 35], [51, 100, 36, 75], [101, 150, 76, 115], [151, 200, 116, 150], [201, 300, 151, 250], [301, 400, 251, 350], [401, 500, 351, 500]],
        CO: [[0, 50, 0, 5], [51, 100, 6, 10], [101, 150, 11, 35], [151, 200, 36, 60], [201, 300, 61, 90], [301, 400, 91, 120], [401, 500, 121, 150]],
        OZONE: [[0, 50, 0, 160], [51, 100, 161, 200], [101, 150, 201, 300], [151, 200, 301, 400], [201, 300, 401, 800], [301, 400, 801, 1000], [401, 500, 1001, 1200]],
    };
    var CATEGORY_UPPER = [50, 100, 150, 200, 300]; // 对应 categoryIndex 1..5，更高为 6

    // ---------------------------------------------------------------- 参数与请求
    function readArgs() {
        var a = typeof $argument !== "undefined" ? $argument : {};
        if (typeof a === "string") {
            try { a = JSON.parse(a); } catch (e) { a = {}; }
        }
        return a && typeof a === "object" ? a : {};
    }
    function clean(v) {
        if (v === undefined || v === null) return "";
        v = String(v).trim();
        return v === "null" || v === "undefined" ? "" : v;
    }
    function parseRequest(url) {
        var m = String(url).match(/^https?:\/\/weatherkit\.apple\.com\/api\/v3\/weather\/([^\/?#]+)\/(-?[0-9.]+)\/(-?[0-9.]+)(?:\?([^#]*))?/);
        if (!m) return null;
        var query = {};
        String(m[4] || "").split("&").forEach(function (kv) {
            var i = kv.indexOf("=");
            if (i > 0) query[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
        });
        return { language: decodeURIComponent(m[1]), latitude: Number(m[2]), longitude: Number(m[3]), country: query.country || "", dataSets: query.dataSets || "" };
    }

    // ---------------------------------------------------------------- 彩云数据 → 下一小时
    function precipitationTypeOf(sentence) {
        var table = [["晴朗", "CLEAR"], ["雨夹雪", "SLEET"], ["rain", "RAIN"], ["雨", "RAIN"], ["snow", "SNOW"], ["雪", "SNOW"], ["冰雹", "HAIL"]];
        sentence = String(sentence || "");
        for (var i = 0; i < table.length; i++) if (sentence.indexOf(table[i][0]) !== -1) return table[i][1];
        return "CLEAR";
    }
    var RANGE = { NO: [0, 0.08], LIGHT: [0.08, 3.44], MODERATE: [3.44, 11.33], HEAVY: [11.33, 51.3] };
    function perceived(p) {
        var r = RANGE, v = 0;
        if (p === 0) v = 0;
        else if (p > r.NO[0] && p <= r.NO[1]) v = 0;
        else if (p > r.LIGHT[0] && p <= r.LIGHT[1]) v = Math.min(1, (p - r.LIGHT[0]) / (r.LIGHT[1] - r.LIGHT[0]));
        else if (p > r.MODERATE[0] && p <= r.MODERATE[1]) v = 1 + Math.min(1, (p - r.MODERATE[0]) / (r.MODERATE[1] - r.MODERATE[0]));
        else if (p > r.HEAVY[0]) v = 2 + Math.min(1, (p - r.HEAVY[0]) / (r.HEAVY[1] - r.HEAVY[0]));
        return Math.trunc(v * 1000) / 1000;
    }
    function buildMinutes(minutes, description) {
        var type = precipitationTypeOf(description);
        return minutes.map(function (minute) {
            minute.precipitationIntensity = Math.trunc(minute.precipitationIntensity * 1000000) / 1000000;
            minute.perceivedPrecipitationIntensity = perceived(minute.precipitationIntensity);
            var pi = minute.perceivedPrecipitationIntensity;
            if (pi > 2) minute.condition = type === "RAIN" ? "HEAVY_RAIN" : type === "SNOW" ? "HEAVY_SNOW" : type;
            else if (pi > 1) minute.condition = type;
            else if (pi > 0.1) minute.condition = type === "RAIN" ? "DRIZZLE" : type === "SNOW" ? "FLURRIES" : type;
            else if (pi > 0) minute.condition = type === "RAIN" ? "POSSIBLE_DRIZZLE" : type === "SNOW" ? "POSSIBLE_FLURRIES" : "POSSIBLE_" + type;
            if (pi > 0) { minute.summaryCondition = type; minute.clear = false; }
            else { minute.condition = "CLEAR"; minute.summaryCondition = "CLEAR"; minute.clear = true; }
            return minute;
        });
    }
    function buildSummary(minutes) {
        var out = [];
        var s = { condition: "CLEAR", startTime: 0, precipitationChance: 0, precipitationIntensity: 0, maxCondition: "", clear: true };
        var length = Math.min(71, minutes.length);
        function push() { var c = {}; for (var k in s) c[k] = s[k]; out.push(c); }
        for (var i = 0; i < length; i++) {
            var m = minutes[i], prev = minutes[i - 1];
            if (i === 0) {
                s.startTime = m.startTime; s.condition = m.summaryCondition; s.precipitationChance = m.precipitationChance;
                s.precipitationIntensity = m.precipitationIntensity; s.maxCondition = m.condition; s.clear = m.clear;
            }
            if (i === length - 1) {
                if (i !== 0 && m.summaryCondition !== prev.summaryCondition) {
                    s.endTime = m.startTime; push();
                    s.startTime = m.startTime; s.condition = m.summaryCondition; s.precipitationChance = m.precipitationChance;
                    s.precipitationIntensity = m.precipitationIntensity; s.maxCondition = m.condition; s.clear = m.clear;
                } else if (i !== 0) {
                    s.precipitationChance = Math.max(s.precipitationChance, m.precipitationChance);
                    s.precipitationIntensity = Math.max(s.precipitationIntensity, m.precipitationIntensity);
                }
                s.endTime = 0; s.clear = m.clear; push();
            } else if (i !== 0) {
                if (m.summaryCondition !== prev.summaryCondition) {
                    s.endTime = m.startTime; push();
                    s.startTime = m.startTime; s.condition = m.summaryCondition; s.precipitationChance = m.precipitationChance;
                    s.precipitationIntensity = m.precipitationIntensity; s.maxCondition = m.condition; s.clear = m.clear;
                } else {
                    s.precipitationChance = Math.max(s.precipitationChance, m.precipitationChance);
                    s.precipitationIntensity = Math.max(s.precipitationIntensity, m.precipitationIntensity);
                    if (s.precipitationIntensity === m.precipitationIntensity) s.maxCondition = m.condition;
                }
            }
        }
        return out;
    }
    // 与官方脚本的 Condition() 一致：把「晴/雨」交替的摘要转成条件列表
    function buildConditions(summaries) {
        var out = [];
        for (var i = 1; i < summaries.length; i++) if (summaries[i - 1].clear === summaries[i].clear) return out;
        for (i = 0; i < summaries.length; i++) {
            var cur = summaries[i], next = summaries[i + 1], after = summaries[i + 2], c;
            if (cur.clear) {
                if (!next) c = { token: "CLEAR", begin: cur.maxCondition, end: cur.maxCondition, params: [] };
                else if (after) c = { token: "START_STOP", begin: next.maxCondition, end: next.maxCondition, params: [["FIRST_AT", next.startTime], ["SECOND_AT", next.endTime]] };
                else c = { token: "START", begin: next.maxCondition, end: next.maxCondition, params: [["FIRST_AT", next.startTime]] };
            } else if (!next) c = { token: "CONSTANT", begin: cur.maxCondition, end: cur.maxCondition, params: [] };
            else if (after) c = { token: "STOP_START", begin: cur.maxCondition, end: after.maxCondition, params: [["FIRST_AT", cur.endTime], ["SECOND_AT", after.startTime]] };
            else c = { token: "STOP", begin: cur.maxCondition, end: cur.maxCondition, params: [["FIRST_AT", cur.endTime]] };
            c.startTime = cur.startTime;
            c.endTime = cur.endTime || 0;
            out.push(c);
        }
        return out;
    }
    function fromColorfulClouds(body, nowSec) {
        var mm = body && body.result && body.result.minutely;
        if (!body || body.status !== "ok" || !mm || mm.status !== "ok" || !Array.isArray(mm.precipitation_2h)) throw new Error("彩云返回异常: " + JSON.stringify(body && (body.status || body)).slice(0, 200));
        var prob = (mm.probability || []).map(function (p) { return Math.round(p * 100); });
        var start = Math.floor(body.server_time / 60) * 60 - 60;
        var minutes = mm.precipitation_2h.slice(0, 85).map(function (intensity, index) {
            var chance = index < 30 ? prob[0] : index < 60 ? prob[1] : index < 90 ? prob[2] : prob[3];
            return { perceivedPrecipitationIntensity: 0, precipitationChance: chance || 0, precipitationIntensity: intensity, startTime: start + 60 * index };
        });
        var end = start + 60 * minutes.length;
        var type = precipitationTypeOf(mm.description);
        minutes = buildMinutes(minutes, mm.description);
        var summary = buildSummary(minutes);
        var wet = summary.some(function (x) { return !x.clear; });
        if (wet && type !== "RAIN") throw new Error("暂不支持的降水类型: " + type);
        var conditions = buildConditions(summary);
        conditions.forEach(function (c) {
            if (!(c.begin in V3.CONDITION) || !(c.end in V3.CONDITION)) throw new Error("暂不支持的条件: " + c.begin + "/" + c.end);
        });
        return {
            metadata: {
                attributionUrl: "https://www.caiyunapp.com/h5", expireTime: nowSec + EXPIRATION, language: "zh-CN",
                latitude: body.location && body.location[0], longitude: body.location && body.location[1],
                providerLogo: "https://raw.githubusercontent.com/NSRingo/WeatherKit/main/images/icon/v2/ColorfulClouds.png",
                providerName: "彩云天气", readTime: nowSec, reportedTime: body.server_time, temporarilyUnavailable: false,
            },
            forecastStart: start, forecastEnd: end, minutes: minutes, summary: summary,
            conditions: conditions,
        };
    }

    // ---------------------------------------------------------------- 彩云实时空气质量
    function iaqiOf(type, amount) {
        var rows = IAQI[type];
        if (!rows || !(amount >= 0)) return -1;
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (amount <= r[3] || i === rows.length - 1) {
                var lo = r[2], hi = r[3];
                return Math.round(((r[1] - r[0]) / (hi - lo)) * (Math.min(amount, hi) - lo) + r[0]);
            }
        }
        return -1;
    }
    function fromColorfulCloudsAir(body, nowSec) {
        var rt = body && body.result && body.result.realtime;
        var aq = rt && rt.air_quality;
        if (!body || body.status !== "ok" || !rt || rt.status !== "ok" || !aq || !aq.aqi || !(aq.aqi.chn >= 0)) throw new Error("彩云空气质量异常: " + JSON.stringify(body && (body.status || body)).slice(0, 200));
        if (aq.description && aq.description.usa === "") throw new Error("彩云不支持该位置的空气质量");
        var map = [["pm25", "PM2_5"], ["pm10", "PM10"], ["o3", "OZONE"], ["so2", "SO2"], ["no2", "NO2"], ["co", "CO"]];
        var pollutants = [], best = { type: "NOT_AVAILABLE", index: -1 };
        map.forEach(function (m) {
            var v = aq[m[0]];
            if (typeof v !== "number" || !(v >= 0)) return;
            var idx = iaqiOf(m[1], v);
            pollutants.push({ type: m[1], amount: m[1] === "CO" ? v * 1000 : v });
            if (idx > best.index) best = { type: m[1], index: idx };
        });
        if (!pollutants.length) throw new Error("彩云没有返回污染物");
        var index = Math.round(aq.aqi.chn);
        var category = 6;
        for (var i = 0; i < CATEGORY_UPPER.length; i++) if (index <= CATEGORY_UPPER[i]) { category = i + 1; break; }
        return {
            metadata: {
                attributionUrl: "https://www.caiyunapp.com/h5", expireTime: nowSec + 60 * 60, language: "zh-CN",
                latitude: body.location && body.location[0], longitude: body.location && body.location[1],
                providerLogo: "https://raw.githubusercontent.com/NSRingo/WeatherKit/main/images/icon/v2/ColorfulClouds.png",
                providerName: "彩云天气", readTime: nowSec, reportedTime: aq.obs_time || body.server_time || nowSec, temporarilyUnavailable: false,
            },
            index: index, categoryIndex: category, isSignificant: category >= 3,
            primaryPollutant: best.index > 50 ? best.type : "NOT_AVAILABLE",
            pollutants: pollutants,
        };
    }

    // ---------------------------------------------------------------- FlatBuffers 写入
    function utf8(s) {
        var e = unescape(encodeURIComponent(String(s))), out = new Uint8Array(e.length);
        for (var i = 0; i < e.length; i++) out[i] = e.charCodeAt(i);
        return out;
    }
    function Prefix() {
        this.buf = new Uint8Array(1 << 16);
        this.dv = new DataView(this.buf.buffer);
        this.len = 4; // 前 4 字节留给根偏移
        this.fix = [];
    }
    Prefix.prototype.alloc = function (size, align) {
        while (this.len % align) this.len++;
        var p = this.len;
        this.len += size;
        if (this.len > this.buf.length) throw new Error("prefix overflow");
        return p;
    };
    Prefix.prototype.ref = function (field, target) { this.dv.setUint32(field, target - field, true); };
    Prefix.prototype.string = function (s) {
        var b = utf8(s), p = this.alloc(4 + b.length + 1, 4);
        this.dv.setUint32(p, b.length, true);
        this.buf.set(b, p + 4);
        return p;
    };
    Prefix.prototype.vector = function (n) {
        var p = this.alloc(4 + 4 * n, 4);
        this.dv.setUint32(p, n, true);
        return p;
    };
    // spec: [{slot, type: "u8"|"i16"|"i32"|"f32"|"off", value}]，值为 0 的标量按默认值省略
    Prefix.prototype.table = function (spec) {
        var fields = spec.filter(function (f) { return f.type === "off" || f.value; });
        var offs = {}, o = 4, maxSlot = -1;
        fields.filter(function (f) { return f.type === "off" || f.type === "i32" || f.type === "f32"; }).forEach(function (f) { offs[f.slot] = o; o += 4; });
        fields.filter(function (f) { return f.type === "i16"; }).forEach(function (f) { offs[f.slot] = o; o += 2; });
        fields.filter(function (f) { return f.type === "u8"; }).forEach(function (f) { offs[f.slot] = o; o += 1; });
        fields.forEach(function (f) { if (f.slot > maxSlot) maxSlot = f.slot; });
        var tsize = (o + 3) & ~3, vslots = maxSlot + 1, vsize = 4 + 2 * vslots;
        var vt = this.alloc(vsize, 2), tp = this.alloc(tsize, 4);
        this.dv.setUint16(vt, vsize, true);
        this.dv.setUint16(vt + 2, tsize, true);
        for (var i = 0; i < vslots; i++) this.dv.setUint16(vt + 4 + 2 * i, offs[i] || 0, true);
        this.dv.setInt32(tp, tp - vt, true);
        var dv = this.dv;
        fields.forEach(function (f) {
            var a = tp + offs[f.slot];
            if (f.type === "u8") dv.setUint8(a, f.value & 255);
            else if (f.type === "i16") dv.setInt16(a, f.value, true);
            else if (f.type === "i32") dv.setInt32(a, f.value | 0, true);
            else if (f.type === "f32") dv.setFloat32(a, f.value, true);
        });
        return { pos: tp, field: function (slot) { return tp + offs[slot]; } };
    };

    function writeMetadata(p, md) {
        var mt = p.table([
            { slot: 0, type: "off" }, { slot: 1, type: "i32", value: md.expireTime }, { slot: 2, type: "off" }, { slot: 3, type: "f32", value: md.latitude },
            { slot: 4, type: "f32", value: md.longitude }, { slot: 5, type: "off" }, { slot: 6, type: "off" }, { slot: 7, type: "i32", value: md.readTime },
            { slot: 8, type: "i32", value: md.reportedTime }, { slot: 9, type: "u8", value: md.temporarilyUnavailable ? 1 : 0 }, { slot: 10, type: "u8", value: V3.SOURCE_MODELED },
        ]);
        p.ref(mt.field(0), p.string(md.attributionUrl));
        p.ref(mt.field(2), p.string(md.language));
        p.ref(mt.field(5), p.string(md.providerLogo));
        p.ref(mt.field(6), p.string(md.providerName));
        return mt;
    }
    function writeNextHour(p, nh) {
        var nextHour = p.table([{ slot: 0, type: "off" }, { slot: 1, type: "off" }, { slot: 2, type: "off" }, { slot: 3, type: "i32", value: nh.forecastStart }, { slot: 4, type: "i32", value: nh.forecastEnd }, { slot: 5, type: "off" }]);
        p.ref(nextHour.field(0), writeMetadata(p, nh.metadata).pos);

        // condition
        var conds = nh.conditions;
        var cv = p.vector(conds.length);
        p.ref(nextHour.field(1), cv);
        conds.forEach(function (c, i) {
            var ct = p.table([
                { slot: 0, type: "i32", value: c.startTime }, { slot: 1, type: "i32", value: c.endTime },
                { slot: 2, type: "u8", value: V3.TOKEN[c.token] }, { slot: 3, type: "u8", value: V3.CONDITION[c.begin] },
                { slot: 4, type: "u8", value: V3.CONDITION[c.end] }, { slot: 5, type: "off" },
            ]);
            p.ref(cv + 4 + 4 * i, ct.pos);
            var pv = p.vector(c.params.length);
            p.ref(ct.field(5), pv);
            c.params.forEach(function (q, j) {
                var pt = p.table([{ slot: 0, type: "u8", value: V3.PARAM[q[0]] }, { slot: 1, type: "i32", value: q[1] }]);
                p.ref(pv + 4 + 4 * j, pt.pos);
            });
        });

        // summary
        var sv = p.vector(nh.summary.length);
        p.ref(nextHour.field(2), sv);
        nh.summary.forEach(function (s, i) {
            var st = p.table([
                { slot: 0, type: "i32", value: s.startTime }, { slot: 1, type: "i32", value: s.endTime || 0 },
                { slot: 2, type: "u8", value: V3.SUMMARY[s.condition] || 0 }, { slot: 3, type: "u8", value: s.precipitationChance },
                { slot: 4, type: "f32", value: s.precipitationIntensity },
            ]);
            p.ref(sv + 4 + 4 * i, st.pos);
        });

        // minutes
        var mv = p.vector(nh.minutes.length);
        p.ref(nextHour.field(5), mv);
        nh.minutes.forEach(function (m, i) {
            var t = p.table([
                { slot: 0, type: "i32", value: m.startTime }, { slot: 1, type: "u8", value: m.precipitationChance },
                { slot: 2, type: "f32", value: m.precipitationIntensity }, { slot: 3, type: "f32", value: m.perceivedPrecipitationIntensity },
            ]);
            p.ref(mv + 4 + 4 * i, t.pos);
        });
        return nextHour;
    }
    function writeAirQuality(p, aq) {
        var t = p.table([
            { slot: 0, type: "off" }, { slot: 1, type: "u8", value: aq.categoryIndex }, { slot: 2, type: "i16", value: aq.index },
            { slot: 3, type: "u8", value: aq.isSignificant ? 1 : 0 }, { slot: 4, type: "off" }, { slot: 6, type: "u8", value: V3.POLLUTANT[aq.primaryPollutant] },
            { slot: 7, type: "off" },
        ]);
        p.ref(t.field(0), writeMetadata(p, aq.metadata).pos);
        var pv = p.vector(aq.pollutants.length);
        p.ref(t.field(4), pv);
        aq.pollutants.forEach(function (x, i) {
            var pt = p.table([{ slot: 0, type: "u8", value: V3.POLLUTANT[x.type] }, { slot: 1, type: "f32", value: x.amount }, { slot: 2, type: "u8", value: V3.UNIT_UGM3 }]);
            p.ref(pv + 4 + 4 * i, pt.pos);
        });
        p.ref(t.field(7), p.string(AQ_SCALE));
        return t;
    }

    // 读取根表现有的槽位
    function readRoot(src) {
        var dv = new DataView(src.buffer, src.byteOffset, src.byteLength);
        var rootPos = dv.getUint32(0, true);
        if (rootPos < 4 || rootPos + 4 > src.length) throw new Error("根偏移无效");
        var rootVt = rootPos - dv.getInt32(rootPos, true);
        if (rootVt < 0 || rootVt + 4 > src.length) throw new Error("根 vtable 无效");
        var vsize = dv.getUint16(rootVt, true), nslots = (vsize - 4) / 2;
        if (nslots < 0 || nslots > 40) throw new Error("根槽数量异常: " + nslots);
        var old = [];
        for (var i = 0; i < nslots; i++) {
            var off = dv.getUint16(rootVt + 4 + 2 * i, true);
            if (!off) continue;
            var fp = rootPos + off;
            if (fp + 4 > src.length) throw new Error("根槽越界: " + i);
            var target = fp + dv.getUint32(fp, true);
            // 目标必须是一个表：其 vtable 在文件内
            if (target + 4 > src.length) throw new Error("根槽目标越界: " + i);
            var tvt = target - dv.getInt32(target, true);
            if (tvt < 0 || tvt + 4 > src.length) throw new Error("根槽目标不是表: " + i);
            old.push({ slot: i, target: target });
        }
        return old;
    }
    function hasSlot(old, slot) {
        return old.some(function (x) { return x.slot === slot; });
    }
    // 把新数据写在旧缓冲区前面，旧数据整体后移（8 字节的整数倍），仅新根表指向旧表
    function splice(src, old, nh, aq) {
        var p = new Prefix();
        var spec = old.map(function (x) { return { slot: x.slot, type: "off" }; });
        if (aq) spec.push({ slot: AIR_SLOT, type: "off" });
        if (nh) spec.push({ slot: NEXTHOUR_SLOT, type: "off" });
        var root = p.table(spec);
        old.forEach(function (x) { p.fix.push([root.field(x.slot), x.target]); });
        if (aq) p.ref(root.field(AIR_SLOT), writeAirQuality(p, aq).pos);
        if (nh) p.ref(root.field(NEXTHOUR_SLOT), writeNextHour(p, nh).pos);

        var shift = (p.len + 7) & ~7;
        var out = new Uint8Array(shift + src.length);
        out.set(p.buf.subarray(0, p.len), 0);
        var odv = new DataView(out.buffer);
        p.fix.forEach(function (f) { odv.setUint32(f[0], f[1] + shift - f[0], true); });
        odv.setUint32(0, root.pos, true);
        out.set(src, shift);
        return out;
    }

    // ---------------------------------------------------------------- 主流程
    try {
        var args = readArgs();
        var req = parseRequest($request.url);
        if (!req) return pass("请求地址不是 v3 天气接口");
        if (String($response.status) !== "200" || !$response.bodyBytes) return pass("响应不是 200 或没有二进制正文");
        var sets = req.dataSets ? req.dataSets.split(",") : [];
        var src = new Uint8Array($response.bodyBytes);
        var root = readRoot(src);
        var nhProvider = clean(args["NextHour.Provider"]) || "ColorfulClouds";
        var aqProvider = clean(args["AirQuality.Current.Pollutants.Provider"]) || "ColorfulClouds";
        var wantNH = nhProvider === "ColorfulClouds" && (!sets.length || sets.indexOf("forecastNextHour") !== -1) && MINUTELY_COUNTRIES.indexOf(req.country) !== -1 && !hasSlot(root, NEXTHOUR_SLOT);
        var wantAQ = aqProvider === "ColorfulClouds" && (!sets.length || sets.indexOf("airQuality") !== -1) && AIR_COUNTRIES.indexOf(req.country) !== -1 && !hasSlot(root, AIR_SLOT);
        if (!wantNH && !wantAQ) return pass("无需补全 nextHour=" + hasSlot(root, NEXTHOUR_SLOT) + " air=" + hasSlot(root, AIR_SLOT) + " country=" + req.country + " dataSets=" + req.dataSets);

        var token = clean(args["API.ColorfulClouds.Token"]) || "Y2FpeXVuX25vdGlmeQ==";
        var lang = LANGUAGES[req.language.toLowerCase()] || LANGUAGES[""];
        var base = "https://api.caiyunapp.com/v2.6/" + token + "/" + req.longitude + "," + req.latitude;
        var result = { nh: null, aq: null }, pending = 0, finished = false;
        var timer = setTimeout(function () { log("彩云请求超时"); finish(); }, 8000);
        function finish() {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            try {
                if (!result.nh && !result.aq) return pass("没有可注入的数据");
                var out = splice(src, root, result.nh, result.aq);
                log("injected" + (result.nh ? " nextHour(minutes=" + result.nh.minutes.length + ",summary=" + result.nh.summary.length + ",conditions=" + result.nh.conditions.length + ")" : "") + (result.aq ? " airQuality(index=" + result.aq.index + ",pollutants=" + result.aq.pollutants.length + ")" : ""));
                $done({ bodyBytes: out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength) });
            } catch (e) {
                pass("处理失败: " + (e && e.message || e));
            }
        }
        function fetchPart(path, key, convert) {
            pending++;
            $httpClient.get({ url: base + path, headers: { Referer: "https://caiyunapp.com/" }, timeout: 6 }, function (error, resp, data) {
                try {
                    if (error) log(key + " 彩云请求失败: " + error);
                    else result[key] = convert(JSON.parse(data || "{}"), Math.floor(Date.now() / 1000));
                } catch (e) {
                    log(key + " 跳过: " + (e && e.message || e));
                }
                if (--pending === 0) finish();
            });
        }
        if (wantNH) fetchPart("/minutely?unit=metric:v2&lang=" + lang, "nh", fromColorfulClouds);
        if (wantAQ) fetchPart("/realtime?lang=" + lang + "&alert=true", "aq", fromColorfulCloudsAir);
    } catch (e) {
        pass("异常: " + (e && e.message || e));
    }
})();
