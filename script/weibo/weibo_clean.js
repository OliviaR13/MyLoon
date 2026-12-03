/*
 * 微博：屏蔽首页（关注 / 推荐）顶部直播条、签到卡片
 * - /2/live/media_homelist  : data 置为空数组（客户端要求数组，不能是 {}）
 * - /2/ug/checkin/stream    : 去掉 category 为 card 的条目
 * 用法：Loon [Script] http-response，需要 requires-body=true
 * 去广告其余规则转自 ddgksf2013/Rewrite（见 plugin/weibo.plugin 文件头）
 */
const url = $request.url;
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (/\/live\/media_homelist/.test(url)) {
    obj.data = [];
    body = JSON.stringify(obj);
  } else if (/\/ug\/checkin\/stream/.test(url) && Array.isArray(obj.items)) {
    obj.items = obj.items.filter((i) => i.category !== "card");
    body = JSON.stringify(obj);
  }
} catch (e) {
  console.log("weibo_clean: " + e);
}
$done({ body });
