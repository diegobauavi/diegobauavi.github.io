(function () {
  "use strict";

  var el = document.getElementById("travel-map");
  if (!el || typeof jsVectorMap === "undefined") return;

  // Countries visited (ISO 3166-1 alpha-2).
  var VISITED = [
    "CL", "AR", "MX", "BR", "US", "CA", "ES", "FR", "GB", "IT", "CH",
    "NL", "AT", "SI", "SK", "TN", "HU", "TR", "DE", "HR", "ME", "CZ"
  ];

  // Colours come from css/style.css (.travel-map .jvm-region / .is-visited),
  // so the map follows the light/dark theme without being rebuilt.
  var map = new jsVectorMap({
    selector: "#travel-map",
    map: "world",
    zoomButtons: true,
    zoomOnScroll: false,
    regionsSelectable: false,
    backgroundColor: "transparent"
  });

  VISITED.forEach(function (code) {
    var region = el.querySelector('[data-code="' + code + '"]');
    if (region) region.classList.add("is-visited");
  });

  window.addEventListener("resize", function () {
    if (map && map.updateSize) map.updateSize();
  });
})();
