// 影音清單（手動維護，自動抓物件不會覆蓋它）
// 每支影片一行，新的放最上面：
//   { url: "影片網址", kind: "知識" 或 "開箱", title: "影片標題", date: "2026-12-02", code: "UA 物件編號（開箱才要）" },
// 規則：
//   ・開箱影片：那件物件還在架上，才會出現（影音專區＋該物件頁）；
//     物件成交／下架／禁廣 → 自動不顯示。榕榕說要留當成交案例，才加 keep: true
//   ・禁廣物件的影片預設不放，只有榕榕明確要求才可以加
//   ・影片裡有門牌、屋主或客戶的臉，要先確認可以公開
window.VIDEOS = [
  // { url: "https://youtube.com/shorts/xxxxxxxxxxx", kind: "知識", title: "丁建、乙工差在哪？", date: "2026-12-02" },
  // { url: "https://youtube.com/shorts/yyyyyyyyyyy", kind: "開箱", title: "青埔挑高天車廠房開箱", date: "2026-12-02", code: "UA11115471" },
];
