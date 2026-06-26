var API_KEY = "CG-46GpGMZA3jMqY9zEZf6drx7y";

var URL_TOP20 =
  "https://api.coingecko.com/api/v3/coins/markets" +
  "?vs_currency=usd" +
  "&order=market_cap_desc" +
  "&per_page=20" +
  "&page=1" +
  "&sparkline=false" +
  "&price_change_percentage=24h" +
  "&x_cg_demo_api_key=" +
  API_KEY;

var URL_GLOBAL =
  "https://api.coingecko.com/api/v3/global" + "?x_cg_demo_api_key=" + API_KEY;

var allCoins = [];

var currentFilter = "all";

function loadTheme() {
  var savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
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

function loadCoins() {
  fetch(URL_TOP20)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (!Array.isArray(data) || data.length === 0) {
        showTableMessage("Nema podataka. Pokušajte ponovo.");
        return;
      }

      allCoins = data.filter(function (c) {
        return c.current_price != null && c.market_cap_rank != null;
      });
      renderTicker(allCoins);
      filterCoins();
    })
    .catch(function (error) {
      console.log("Greška pri učitavanju:", error);
      showTableMessage(
        "⚠️ Greška pri učitavanju podataka. Provjerite internet vezu.",
      );
    });

  fetch(URL_GLOBAL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (!data || !data.data) return;
      renderGlobalStats(data.data);
    })
    .catch(function (error) {
      console.log("Greška pri učitavanju globalnih statistika:", error);
    });
}

function showTableMessage(msg) {
  var tbody = document.getElementById("coins-tbody");
  tbody.innerHTML =
    '<tr><td colspan="9" class="table-loading">' + msg + "</td></tr>";
}

function renderGlobalStats(g) {
  var mcapEl = document.getElementById("total-mcap");
  var volEl = document.getElementById("total-vol");
  var domEl = document.getElementById("btc-dom");

  if (mcapEl && g.total_market_cap && g.total_market_cap.usd) {
    mcapEl.textContent = "$" + formatBigNumber(g.total_market_cap.usd);
  }
  if (volEl && g.total_volume && g.total_volume.usd) {
    volEl.textContent = "$" + formatBigNumber(g.total_volume.usd);
  }
  if (domEl && g.market_cap_percentage && g.market_cap_percentage.btc) {
    domEl.textContent = g.market_cap_percentage.btc.toFixed(1) + "%";
  }
}

function renderTicker(coins) {
  var track = document.getElementById("ticker-track");
  if (!track) return;

  track.innerHTML = "";

  var doubled = coins.concat(coins);

  for (var i = 0; i < doubled.length; i++) {
    var coin = doubled[i];
    var change = coin.price_change_percentage_24h;
    var changeClass = change >= 0 ? "up" : "down";
    var changeSign = change >= 0 ? "+" : "";
    var changeText =
      change !== null && change !== undefined
        ? changeSign + change.toFixed(2) + "%"
        : "—";

    var item = document.createElement("div");
    item.className = "ticker-item";
    item.innerHTML =
      '<img src="' +
      coin.image +
      '" alt="' +
      coin.name +
      '" />' +
      '<span class="ticker-name">' +
      coin.symbol.toUpperCase() +
      "</span>" +
      '<span class="ticker-price">$' +
      formatPrice(coin.current_price) +
      "</span>" +
      '<span class="ticker-change ' +
      changeClass +
      '">' +
      changeText +
      "</span>";

    track.appendChild(item);
  }
}

function renderCoins(coins) {
  var tbody = document.getElementById("coins-tbody");

  if (coins.length === 0) {
    showTableMessage("Nije pronađena nijedna kriptovaluta.");
    return;
  }
  tbody.innerHTML = "";

  for (var i = 0; i < coins.length; i++) {
    var coin = coins[i];

    var change = coin.price_change_percentage_24h;
    var changeClass = change >= 0 ? "cell-up" : "cell-down";
    var changeSign = change >= 0 ? "+" : "";
    var changeText =
      change !== null && change !== undefined
        ? changeSign + change.toFixed(2) + "%"
        : "N/A";

    var fav = isFavorite(coin.id);
    var favClass = fav ? "fav-btn active" : "fav-btn";
    var favIcon = fav ? "★" : "☆";

    var row = document.createElement("tr");
    row.innerHTML =
      '<td class="td-rank">' +
      coin.market_cap_rank +
      "</td>" +
      '<td class="td-name">' +
      '<div class="coin-row-info">' +
      '<img src="' +
      coin.image +
      '" alt="' +
      coin.name +
      '" />' +
      '<div class="coin-row-text">' +
      '<div class="coin-row-name">' +
      coin.name +
      "</div>" +
      '<div class="coin-row-sym">' +
      coin.symbol +
      "</div>" +
      "</div>" +
      "</div>" +
      "</td>" +
      '<td class="td-price">$' +
      formatPrice(coin.current_price) +
      "</td>" +
      '<td class="td-change ' +
      changeClass +
      '">' +
      changeText +
      "</td>" +
      '<td class="td-mcap">$' +
      formatBigNumber(coin.market_cap) +
      "</td>" +
      '<td class="td-vol">$' +
      formatBigNumber(coin.total_volume) +
      "</td>" +
      '<td class="td-supply">' +
      formatBigNumber(coin.circulating_supply) +
      " " +
      coin.symbol.toUpperCase() +
      "</td>" +
      '<td class="td-fav"><button class="' +
      favClass +
      '" type="button">' +
      favIcon +
      "</button></td>" +
      '<td class="td-buy"><button class="buy-coin-btn" type="button" onclick="event.stopPropagation();openBuyModal(\'' +
      coin.id +
      "','" +
      coin.name.replace(/'/g, "\\'") +
      "','" +
      coin.symbol +
      "','" +
      coin.image +
      "'," +
      coin.current_price +
      ')">Kupi</button></td>';

    row.addEventListener(
      "click",
      (function (id) {
        return function (e) {
          if (e.target.closest(".fav-btn")) return;
          window.location.href = "coin.html?id=" + id;
        };
      })(coin.id),
    );

    var favBtn = row.querySelector(".fav-btn");
    favBtn.addEventListener(
      "click",
      (function (id, btn) {
        return function (e) {
          e.stopPropagation();

          var user = getCurrentUser();
          if (!user) {
            window.location.href = "login.html";
            return;
          }

          var added = toggleFavorite(id);
          btn.classList.toggle("active", added);
          btn.textContent = added ? "★" : "☆";

          if (currentFilter === "favorites") {
            filterCoins();
          }
        };
      })(coin.id, favBtn),
    );

    tbody.appendChild(row);
  }
}

function filterCoins() {
  var searchInput = document.getElementById("search-input");
  var query = searchInput ? searchInput.value.toLowerCase() : "";

  var filtered = allCoins.filter(function (coin) {
    var matchesSearch =
      coin.name.toLowerCase().includes(query) ||
      coin.symbol.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    if (currentFilter === "gainers") {
      return coin.price_change_percentage_24h > 0;
    }
    if (currentFilter === "losers") {
      return coin.price_change_percentage_24h < 0;
    }
    if (currentFilter === "favorites") {
      return isFavorite(coin.id);
    }

    return true;
  });

  renderCoins(filtered);
}

function setFilter(type, btn) {
  currentFilter = type;

  var allBtns = document.querySelectorAll(".filter-btn");
  allBtns.forEach(function (b) {
    b.classList.remove("active");
  });
  if (btn) btn.classList.add("active");

  filterCoins();
}

function formatPrice(price) {
  if (price === null || price === undefined) return "N/A";
  if (price >= 1) {
    return price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  } else {
    return price.toFixed(6);
  }
}

function formatBigNumber(num) {
  if (num === null || num === undefined) return "N/A";
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
  return num.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

loadTheme();

renderAuthHeader();

loadCoins();

var _buyId, _buyName, _buySymbol, _buyImg, _buyPrice;

function openBuyModal(id, name, symbol, image, price) {
  _buyId = id;
  _buyName = name;
  _buySymbol = symbol;
  _buyImg = image;
  _buyPrice = price;

  var user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  document.getElementById("bm-img").src = image;
  document.getElementById("bm-name").textContent = name;
  document.getElementById("bm-price-label").textContent =
    "$" + formatPrice(price);
  document.getElementById("bm-balance").textContent =
    "$" + user.balance.toLocaleString("en-US", { maximumFractionDigits: 2 });
  document.getElementById("bm-amount").value = "";
  document.getElementById("bm-estimate").textContent = "";
  document.getElementById("bm-error").style.display = "none";
  document.getElementById("bm-error").textContent = "";
  document.getElementById("buy-modal-overlay").classList.add("active");
}

function closeBuyModal() {
  document.getElementById("buy-modal-overlay").classList.remove("active");
  document.getElementById("bm-confirm-btn").style.display = "";
  document.getElementById("bm-success").style.display = "none";
}

function confirmBuy() {
  var amt = parseFloat(document.getElementById("bm-amount").value);
  var errEl = document.getElementById("bm-error");
  var sucEl = document.getElementById("bm-success");
  errEl.style.display = "none";
  sucEl.style.display = "none";

  if (!amt || amt <= 0) {
    errEl.textContent = "Unesite ispravan iznos u USD.";
    errEl.style.display = "block";
    return;
  }

  var result = buyCoin(_buyId, _buyName, _buySymbol, _buyPrice, amt);

  if (!result.ok) {
    errEl.textContent = result.msg;
    errEl.style.display = "block";
    return;
  }

  document.getElementById("bm-amount").value = "";
  document.getElementById("bm-estimate").textContent = "";
  document.getElementById("bm-confirm-btn").style.display = "none";
  sucEl.textContent =
    "Uspješno ste kupili " +
    result.coinAmount.toFixed(6) +
    " " +
    _buySymbol.toUpperCase() +
    "!";
  sucEl.style.display = "block";

  renderAuthHeader();

  setTimeout(function () {
    closeBuyModal();
  }, 2000);
}

(function () {
  var overlay = document.getElementById("buy-modal-overlay");
  if (!overlay) return;

  overlay.addEventListener("click", function (e) {
    if (e.target === this) closeBuyModal();
  });

  document.getElementById("bm-amount").addEventListener("input", function () {
    var amt = parseFloat(this.value) || 0;
    var coins = amt / (_buyPrice || 1);
    document.getElementById("bm-estimate").textContent =
      amt > 0
        ? "≈ " + coins.toFixed(6) + " " + (_buySymbol || "").toUpperCase()
        : "";

    var user = getCurrentUser();
    if (user) {
      document.getElementById("bm-balance").textContent =
        "$" +
        user.balance.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }
  });
})();
