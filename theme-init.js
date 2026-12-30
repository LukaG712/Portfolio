(function () {
  try {
    var t = localStorage.getItem("luka-bw-theme");
    if (t !== "light" && t !== "dark") t = "dark";
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#FAFAFA" : "#020202");
    var lang = localStorage.getItem("luka-bw-lang");
    if (lang === "nl" || lang === "en") document.documentElement.lang = lang;
  } catch (e) {}
})();
