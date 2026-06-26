function getUsers() {
  var raw = localStorage.getItem("ct_users");
  return raw ? JSON.parse(raw) : {};
}
 
function saveUsers(users) {
  localStorage.setItem("ct_users", JSON.stringify(users));
}
 
function getCurrentUser() {
  var username = localStorage.getItem("ct_current_user");
  if (!username) return null;
  return getUsers()[username] || null;
}
 
function registerUser(username, email, password) {
  var users = getUsers();
  if (users[username])     return { ok: false, msg: "Korisničko ime je zauzeto." };
  if (username.length < 3) return { ok: false, msg: "Ime mora imati najmanje 3 karaktera." };
  if (password.length < 6) return { ok: false, msg: "Lozinka mora imati najmanje 6 karaktera." };
 
  users[username] = {
    username: username,
    email: email,
    password: password,
    balance: 10000,
    portfolio: {},
    favorites: [],
    joined: new Date().toLocaleDateString("sr-RS")
  };
  saveUsers(users);
  return { ok: true };
}
 
function loginUser(username, password) {
  var users = getUsers();
  if (!users[username])                      return { ok: false, msg: "Korisnik ne postoji." };
  if (users[username].password !== password) return { ok: false, msg: "Pogrešna lozinka." };
  localStorage.setItem("ct_current_user", username);
  return { ok: true };
}
 
function logoutUser() {
  localStorage.removeItem("ct_current_user");
  window.location.href = "register.html";
}
 
function saveCurrentUser(user) {
  var users = getUsers();
  users[user.username] = user;
  saveUsers(users);
}
 
function toggleFavorite(coinId) {
  var user = getCurrentUser();
  if (!user) { window.location.href = "register.html"; return false; }
  var idx = user.favorites.indexOf(coinId);
  if (idx === -1) { user.favorites.push(coinId); }
  else            { user.favorites.splice(idx, 1); }
  saveCurrentUser(user);
  return idx === -1;
}
 
function isFavorite(coinId) {
  var user = getCurrentUser();
  if (!user) return false;
  return user.favorites.indexOf(coinId) !== -1;
}
 
function buyCoin(coinId, coinName, coinSymbol, priceUsd, amountUsd) {
  var user = getCurrentUser();
  if (!user)                    return { ok: false, msg: "Morate biti prijavljeni." };
  if (amountUsd <= 0)           return { ok: false, msg: "Unesite ispravan iznos." };
  if (amountUsd > user.balance) return { ok: false, msg: "Nemate dovoljno sredstava." };
 
  var coinAmount = amountUsd / priceUsd;
 
  if (!user.portfolio[coinId]) {
    user.portfolio[coinId] = { name: coinName, symbol: coinSymbol, amount: 0, avgBuy: 0, invested: 0 };
  }
 
  var pos = user.portfolio[coinId];
  var newAmount   = pos.amount + coinAmount;
  var newInvested = pos.invested + amountUsd;
  pos.avgBuy   = newInvested / newAmount;
  pos.amount   = newAmount;
  pos.invested = newInvested;
 
  user.balance -= amountUsd;
  saveCurrentUser(user);
  return { ok: true, coinAmount: coinAmount };
}
 
function sellCoin(coinId, priceUsd, amountCoin) {
  var user = getCurrentUser();
  if (!user) return { ok: false, msg: "Morate biti prijavljeni." };
 
  var pos = user.portfolio[coinId];
  if (!pos || pos.amount < amountCoin) return { ok: false, msg: "Nemate dovoljno coins-a." };
  if (amountCoin <= 0)                 return { ok: false, msg: "Unesite ispravan iznos." };
 
  var earned = amountCoin * priceUsd;
  pos.amount   -= amountCoin;
  pos.invested -= amountCoin * pos.avgBuy;
  if (pos.amount < 0.000001) delete user.portfolio[coinId];
 
  user.balance += earned;
  saveCurrentUser(user);
  return { ok: true, earned: earned };
}
 
function requireAuth() {
  if (!getCurrentUser()) window.location.href = "register.html";
}
 
function renderAuthHeader() {
  var container = document.getElementById("auth-header");
  if (!container) return;
  var user = getCurrentUser();
 
  if (user) {
    container.innerHTML =
      '<a href="portfolio.html" class="nav-link">💼 Portfolio</a>' +
      '<span class="header-balance">$' + user.balance.toLocaleString("en-US", { maximumFractionDigits: 2 }) + '</span>' +
      '<a href="profile.html" class="nav-link nav-user">👤 ' + user.username + '</a>' +
      '<button class="btn-logout" onclick="logoutUser()">Odjava</button>';
  } else {
    container.innerHTML =
      '<a href="login.html" class="btn-login-header">Prijava</a>' +
      '<a href="register.html" class="btn-register-header">Registracija</a>';
  }
}