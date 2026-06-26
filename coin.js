var API_KEY = "CG-46GpGMZA3jMqY9zEZf6drx7y";

var priceChart = null;

var urlParams = new URLSearchParams(window.location.search);
var coinId = urlParams.get("id");

function loadTheme() {
  var saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light");
  }
  updateThemeButton();
}

function toggleTheme() {
  document.body.classList.toggle("light");
  if (document.body.classList.contains("light")) {
    localStorage.setItem("theme", "light");
  } else {
    localStorage.setItem("theme", "dark");
  }
  updateThemeButton();
}

function updateThemeButton() {
  var btn = document.getElementById("theme-btn");
  if (!btn) return;

  var isLight = document.body.classList.contains("light");

  if (btn.textContent.trim().length <= 2) {
    btn.textContent = isLight ? "🌙" : "☀️";
  } else {
    btn.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
  }
}

function loadCoinData() {
  if (!coinId) {
    window.location.href = "index.html";
    return;
  }

  var url =
    "https://api.coingecko.com/api/v3/coins/" +
    coinId +
    "?localization=false" +
    "&tickers=false" +
    "&market_data=true" +
    "&community_data=true" +
    "&developer_data=true" +
    "&sparkline=false" +
    "&x_cg_demo_api_key=" +
    API_KEY;

  fetch(url)
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      document.getElementById("page-loading").style.display = "none";
      var coinPage = document.getElementById("coin-page");
      coinPage.style.display = "block";

      coinPage.dataset.coinId = data.id;
      coinPage.dataset.coinName = data.name;
      coinPage.dataset.coinSymbol = data.symbol;
      coinPage.dataset.coinImage = data.image.large;
      coinPage.dataset.coinPrice = data.market_data.current_price.usd;

      fillHero(data);
      fillStats(data);
      fillDeveloper(data);
      fillLinks(data);
      fillDescription(data);

      loadChart(30, document.querySelector(".chart-btn.active"));

      refreshTradePanel();
    })
    .catch(function (err) {
      console.log("Greška:", err);
      document.getElementById("page-loading").innerHTML =
        '<p style="color:var(--red)"> Greška pri učitavanju. <a href="index.html">Nazad</a></p>';
    });
}

function fillHero(data) {
  var market = data.market_data;

  document.getElementById("coin-img").src = data.image.large;
  document.getElementById("coin-img").alt = data.name;
  document.getElementById("coin-name").textContent = data.name;
  document.getElementById("coin-symbol-badge").textContent =
    data.symbol.toUpperCase();
  document.title = data.name + " — Crypto Tracker";

  var catContainer = document.getElementById("coin-categories");
  if (data.categories && data.categories.length > 0) {
    var cats = data.categories.slice(0, 4);
    cats.forEach(function (cat) {
      if (!cat) return;
      var tag = document.createElement("span");
      tag.className = "cat-tag";
      tag.textContent = cat;
      catContainer.appendChild(tag);
    });
  }

  var price = market.current_price.usd;
  document.getElementById("coin-price").textContent = "$" + formatPrice(price);

  var change = market.price_change_percentage_24h;
  var changeEl = document.getElementById("coin-change-badge");
  changeEl.className =
    "change-badge " + (change >= 0 ? "positive" : "negative");
  changeEl.textContent =
    (change >= 0 ? "+" : "") + change.toFixed(2) + "% (24h)";

  var updated = new Date(market.last_updated);
  document.getElementById("coin-updated").textContent =
    "Ažurirano: " + updated.toLocaleString("sr-RS");
}

function fillStats(data) {
  var m = data.market_data;
  var grid = document.getElementById("stats-grid");

  var stats = [
    {
      label: "Tržišna kapitalizacija",
      value: "$" + formatBig(m.market_cap.usd),
    },
    { label: "Volumen (24h)", value: "$" + formatBig(m.total_volume.usd) },
    {
      label: "Max 24h",
      value: "$" + formatPrice(m.high_24h.usd),
      cls: "green",
    },
    { label: "Min 24h", value: "$" + formatPrice(m.low_24h.usd), cls: "red" },
    { label: "ATH (sve vreme max)", value: "$" + formatPrice(m.ath.usd) },
    { label: "ATH datum", value: formatDate(m.ath_date.usd) },
    {
      label: "ATH promena %",
      value: m.ath_change_percentage.usd.toFixed(2) + "%",
      cls: m.ath_change_percentage.usd >= 0 ? "green" : "red",
    },
    { label: "ATL (sve vreme min)", value: "$" + formatPrice(m.atl.usd) },
    { label: "ATL datum", value: formatDate(m.atl_date.usd) },
    {
      label: "Promena 7 dana",
      value:
        (m.price_change_percentage_7d >= 0 ? "+" : "") +
        m.price_change_percentage_7d.toFixed(2) +
        "%",
      cls: m.price_change_percentage_7d >= 0 ? "green" : "red",
    },
    {
      label: "Promena 30 dana",
      value:
        (m.price_change_percentage_30d >= 0 ? "+" : "") +
        m.price_change_percentage_30d.toFixed(2) +
        "%",
      cls: m.price_change_percentage_30d >= 0 ? "green" : "red",
    },
    {
      label: "Promena 1 godina",
      value: m.price_change_percentage_1y
        ? (m.price_change_percentage_1y >= 0 ? "+" : "") +
          m.price_change_percentage_1y.toFixed(2) +
          "%"
        : "N/A",
      cls: m.price_change_percentage_1y >= 0 ? "green" : "red",
    },
    {
      label: "Ukupna ponuda",
      value: m.total_supply ? formatBig(m.total_supply) : "∞",
    },
    {
      label: "Maks. ponuda",
      value: m.max_supply ? formatBig(m.max_supply) : "∞",
    },
    {
      label: "Kružeća ponuda",
      value: m.circulating_supply ? formatBig(m.circulating_supply) : "N/A",
    },
    {
      label: "Rank po tržišnoj kap.",
      value: data.market_cap_rank ? "#" + data.market_cap_rank : "N/A",
    },
    { label: "Genesis datum", value: data.genesis_date || "N/A" },
    {
      label: "CoinGecko skor",
      value: data.coingecko_score
        ? data.coingecko_score.toFixed(1) + " / 100"
        : "N/A",
    },
    {
      label: "Ocena likvidnosti",
      value: data.liquidity_score
        ? data.liquidity_score.toFixed(1) + " / 100"
        : "N/A",
    },
    {
      label: "Javni interes",
      value: data.public_interest_score
        ? data.public_interest_score.toFixed(2)
        : "N/A",
    },
  ];

  stats.forEach(function (stat) {
    var card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML =
      '<div class="stat-label">' +
      stat.label +
      "</div>" +
      '<div class="stat-value ' +
      (stat.cls || "") +
      '">' +
      stat.value +
      "</div>";
    grid.appendChild(card);
  });
}

function fillDeveloper(data) {
  var d = data.developer_data;
  var list = document.getElementById("developer-list");

  var items = [
    { label: "GitHub zvezde", value: d.stars ? formatBig(d.stars) : "N/A" },
    { label: "GitHub forkovi", value: d.forks ? formatBig(d.forks) : "N/A" },
    {
      label: "GitHub pratilaca",
      value: d.subscribers ? formatBig(d.subscribers) : "N/A",
    },
    {
      label: "Otvoreni problemi",
      value: d.total_issues ? d.total_issues : "N/A",
    },
    {
      label: "Zatvoreni problemi",
      value: d.closed_issues ? d.closed_issues : "N/A",
    },
    {
      label: "Pull requestova (mer.)",
      value: d.pull_requests_merged ? d.pull_requests_merged : "N/A",
    },
    {
      label: "Contributors",
      value: d.pull_request_contributors ? d.pull_request_contributors : "N/A",
    },
    {
      label: "Commit-ovi (4 nedelje)",
      value: d.commit_count_4_weeks ? d.commit_count_4_weeks : "N/A",
    },
  ];

  items.forEach(function (item) {
    var row = document.createElement("div");
    row.className = "info-row";
    row.innerHTML =
      '<span class="info-row-label">' +
      item.label +
      "</span>" +
      '<span class="info-row-value">' +
      item.value +
      "</span>";
    list.appendChild(row);
  });
}

function fillLinks(data) {
  var links = data.links;
  var grid = document.getElementById("links-grid");

  var allLinks = [
    { label: "Zvaničan sajt", urls: links.homepage },
    {
      label: "Whitepaper",
      urls: links.whitepaper ? [links.whitepaper] : [],
    },
    { label: "GitHub", urls: links.repos_url ? links.repos_url.github : [] },
    {
      label: "Twitter",
      urls: links.twitter_screen_name
        ? ["https://twitter.com/" + links.twitter_screen_name]
        : [],
    },
    {
      label: "Reddit",
      urls: links.subreddit_url ? [links.subreddit_url] : [],
    },
    {
      label: "Telegram",
      urls: links.telegram_channel_identifier
        ? ["https://t.me/" + links.telegram_channel_identifier]
        : [],
    },
    { label: "Blockchain explorer", urls: links.blockchain_site },
    {
      label: "Facebook",
      urls: links.facebook_username
        ? ["https://facebook.com/" + links.facebook_username]
        : [],
    },
  ];

  allLinks.forEach(function (linkDef) {
    if (!linkDef.urls) return;

    var url = "";
    for (var i = 0; i < linkDef.urls.length; i++) {
      if (linkDef.urls[i] && linkDef.urls[i].trim() !== "") {
        url = linkDef.urls[i];
        break;
      }
    }

    if (!url) return;

    var a = document.createElement("a");
    a.className = "link-btn";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = linkDef.label;
    grid.appendChild(a);
  });
}

function fillDescription(data) {
  var descEl = document.getElementById("coin-description");

  if (
    data.description &&
    data.description.en &&
    data.description.en.trim() !== ""
  ) {
    descEl.innerHTML = data.description.en;
  } else {
    descEl.innerHTML = "<em>Nema dostupnog opisa za ovu kriptovalutu.</em>";
  }
}

function loadChart(days, btn) {
  var allBtns = document.querySelectorAll(".chart-btn");
  allBtns.forEach(function (b) {
    b.classList.remove("active");
  });
  if (btn) btn.classList.add("active");

  var url =
    "https://api.coingecko.com/api/v3/coins/" +
    coinId +
    "/market_chart?vs_currency=usd&days=" +
    days +
    "&x_cg_demo_api_key=" +
    API_KEY;

  fetch(url)
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      drawChart(data.prices, days);
    })
    .catch(function () {
      console.log("Greška pri učitavanju grafikona.");
    });
}

function drawChart(prices, days) {
  var labels = prices.map(function (item) {
    var d = new Date(item[0]);
    if (days <= 7) {
      return d.getDate() + "." + (d.getMonth() + 1) + ". " + d.getHours() + "h";
    }
    return d.getDate() + "." + (d.getMonth() + 1) + ".";
  });

  var values = prices.map(function (item) {
    return item[1];
  });

  var isUp = values[values.length - 1] >= values[0];
  var lineColor = isUp ? "#0ecb81" : "#f6465d";
  var fillColor = isUp ? "rgba(14,203,129,0.08)" : "rgba(246,70,93,0.08)";

  if (priceChart) {
    priceChart.destroy();
    priceChart = null;
  }

  var ctx = document.getElementById("price-chart").getContext("2d");

  priceChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Cena (USD)",
          data: values,
          borderColor: lineColor,
          backgroundColor: fillColor,
          borderWidth: 2,
          pointRadius: 0,
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              return " $" + formatPrice(ctx.raw);
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            maxTicksLimit: 8,
            color: "#9ca3af",
            font: { size: 11 },
          },
          grid: { display: false },
        },
        y: {
          position: "right",
          ticks: {
            color: "#9ca3af",
            font: { size: 11 },
            callback: function (val) {
              return "$" + formatPrice(val);
            },
          },
          grid: {
            color: "rgba(150,150,150,0.07)",
          },
        },
      },
    },
  });
}

function formatPrice(price) {
  if (price >= 1)
    return price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (price >= 0.01) return price.toFixed(4);
  return price.toFixed(8);
}

function formatBig(num) {
  if (!num && num !== 0) return "N/A";
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
  return num.toLocaleString("en-US");
}

function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  var d = new Date(dateStr);
  return d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear() + ".";
}

loadTheme();
loadCoinData();

var _tradeTab = "buy";

function switchTab(tab) {
  _tradeTab = tab;
  document.getElementById("trade-buy").style.display =
    tab === "buy" ? "block" : "none";
  document.getElementById("trade-sell").style.display =
    tab === "sell" ? "block" : "none";

  var tabBuy = document.getElementById("tab-buy");
  var tabSell = document.getElementById("tab-sell");
  tabBuy.className = "trade-tab" + (tab === "buy" ? " active-buy" : "");
  tabSell.className = "trade-tab" + (tab === "sell" ? " active-sell" : "");

  refreshTradePanel();
}

function refreshTradePanel() {
  var coinPage = document.getElementById("coin-page");
  if (!coinPage) return;

  var price = parseFloat(coinPage.dataset.coinPrice) || 0;
  var id = coinPage.dataset.coinId || coinId;
  var symbol = coinPage.dataset.coinSymbol || "";

  var user = getCurrentUser();
  var balance = user ? user.balance : 0;
  var holding =
    user && user.portfolio && user.portfolio[id]
      ? user.portfolio[id].amount
      : 0;
  var holdingUsd = holding * price;

  if (document.getElementById("tp-price"))
    document.getElementById("tp-price").textContent = "$" + formatPrice(price);
  if (document.getElementById("tp-balance"))
    document.getElementById("tp-balance").textContent =
      "$" + balance.toLocaleString("en-US", { maximumFractionDigits: 2 });

  if (document.getElementById("ts-price"))
    document.getElementById("ts-price").textContent = "$" + formatPrice(price);
  if (document.getElementById("ts-holding"))
    document.getElementById("ts-holding").textContent =
      "$" + holdingUsd.toLocaleString("en-US", { maximumFractionDigits: 2 });

  var buyInput = document.getElementById("tp-buy-amount");
  var sellInput = document.getElementById("tp-sell-amount");

  if (buyInput && !buyInput._bound) {
    buyInput._bound = true;
    buyInput.addEventListener("input", function () {
      var amt = parseFloat(this.value) || 0;
      var est = document.getElementById("tp-buy-estimate");
      est.textContent =
        amt > 0
          ? "≈ " + (amt / price).toFixed(6) + " " + symbol.toUpperCase()
          : "";
    });
  }

  if (sellInput && !sellInput._bound) {
    sellInput._bound = true;
    sellInput.addEventListener("input", function () {
      var usd = parseFloat(this.value) || 0;
      var est = document.getElementById("tp-sell-estimate");
      est.textContent =
        usd > 0
          ? "≈ " + (usd / price).toFixed(6) + " " + symbol.toUpperCase()
          : "";
    });
  }
}

function tradeBuy() {
  var coinPage = document.getElementById("coin-page");
  var id = coinPage.dataset.coinId;
  var name = coinPage.dataset.coinName;
  var symbol = coinPage.dataset.coinSymbol;
  var price = parseFloat(coinPage.dataset.coinPrice);
  var amt = parseFloat(document.getElementById("tp-buy-amount").value);

  var errEl = document.getElementById("tp-buy-error");
  var sucEl = document.getElementById("tp-buy-success");
  errEl.style.display = "none";
  sucEl.style.display = "none";

  var result = buyCoin(id, name, symbol, price, amt);

  if (!result.ok) {
    errEl.textContent = result.msg;
    errEl.style.display = "block";
    return;
  }

  document.getElementById("tp-buy-amount").value = "";
  document.getElementById("tp-buy-estimate").textContent = "";
  sucEl.textContent =
    "Kupljeno " + result.coinAmount.toFixed(6) + " " + symbol.toUpperCase();
  sucEl.style.display = "block";
  setTimeout(function () {
    sucEl.style.display = "none";
  }, 3000);

  renderAuthHeader();
  refreshTradePanel();
}

function tradeSell() {
  var coinPage = document.getElementById("coin-page");
  var id = coinPage.dataset.coinId;
  var symbol = coinPage.dataset.coinSymbol;
  var price = parseFloat(coinPage.dataset.coinPrice);
  var usd = parseFloat(document.getElementById("tp-sell-amount").value);

  var errEl = document.getElementById("tp-sell-error");
  var sucEl = document.getElementById("tp-sell-success");
  errEl.style.display = "none";
  sucEl.style.display = "none";

  if (!usd || usd <= 0) {
    errEl.textContent = "Unesite ispravan iznos u USD.";
    errEl.style.display = "block";
    return;
  }

  var coinAmt = usd / price;
  var result = sellCoin(id, price, coinAmt);

  if (!result.ok) {
    errEl.textContent = result.msg;
    errEl.style.display = "block";
    return;
  }

  document.getElementById("tp-sell-amount").value = "";
  document.getElementById("tp-sell-estimate").textContent = "";
  sucEl.textContent = "✅ Prodato za $" + result.earned.toFixed(2);
  sucEl.style.display = "block";
  setTimeout(function () {
    sucEl.style.display = "none";
  }, 3000);

  renderAuthHeader();
  refreshTradePanel();
}
