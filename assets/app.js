/* GOLDITY AUTH MODAL — HARD CLOSE CONTROLLER */

(() => {

  const close = () => {

    const modal = document.getElementById("loginModal");

    if (!modal) return false;


    modal.hidden = true;

    modal.setAttribute("aria-hidden", "true");

    modal.classList.remove("open", "active", "is-open");

    document.documentElement.classList.remove("modal-open");

    document.body.classList.remove("modal-open", "no-scroll");

    document.body.style.removeProperty("overflow");

    return true;

  };


  const isCloseTarget = target => {

    if (!(target instanceof Element)) return false;

    return Boolean(

      target.closest("#closeLogin") ||

      target.closest("[data-close-login=\"true\"]")

    );

  };


  // Capture phase: this remains independent of the rest of app.js.

  ["pointerdown", "mousedown", "click"].forEach(type => {

    document.addEventListener(type, event => {

      if (!isCloseTarget(event.target)) return;

      event.preventDefault();

      event.stopImmediatePropagation();

      close();

    }, true);

  });


  document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    const modal = document.getElementById("loginModal");

    if (!modal || modal.hidden) return;

    event.preventDefault();

    event.stopImmediatePropagation();

    close();

  }, true);


  // Handles dynamically inserted/re-rendered close buttons too.

  const bindDirect = () => {

    const button = document.getElementById("closeLogin");

    if (!button || button.dataset.goldityCloseBound === "1") return;

    button.dataset.goldityCloseBound = "1";

    button.addEventListener("click", event => {

      event.preventDefault();

      event.stopImmediatePropagation();

      close();

    }, true);

  };


  if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", bindDirect, { once: true });

  } else {

    bindDirect();

  }

})();


const API_BASE = "";


const GDTY =

  "0x76D89e26502d0aA9bf83DA222cfCF12a27Ead801";


const USDT =

  "0x55d398326f99059fF775485246999027B3197955";




const PANCAKESWAP_URL =

  `https://pancakeswap.finance/swap?chain=bsc&inputCurrency=${USDT}&outputCurrency=${GDTY}`;


const PANCAKESWAP_BNB_URL =

  `https://pancakeswap.finance/swap?chain=bsc&inputCurrency=BNB&outputCurrency=${GDTY}`;


const PANCAKESWAP_XRP_URL =

  `https://pancakeswap.finance/swap?chain=bsc&inputCurrency=0x1D2F0da169ceB9fC7B3144628dB156f3F6c60dBE&outputCurrency=${GDTY}`;


const PANCAKESWAP_BTC_URL =

  `https://pancakeswap.finance/swap?chain=bsc&inputCurrency=0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c&outputCurrency=${GDTY}`;


const UNISWAP_URL =

  `https://app.uniswap.org/swap?chain=bnb&inputCurrency=${USDT}&outputCurrency=${GDTY}`;


const COINGECKO_SEARCH =

  "https://www.coingecko.com/en/search?query=GDTY";


const $ = id => document.getElementById(id);



/* =========================================================

   FORMATTERS

========================================================= */


const money = value => {

  if (value == null || !Number.isFinite(Number(value))) {

    return "—";

  }


  const number = Number(value);


  return `$${number.toLocaleString(undefined, {

    minimumFractionDigits: number < 1 ? 4 : 2,

    maximumFractionDigits: number < 1 ? 4 : 2

  })}`;

};



const compact = value => {

  if (value == null || !Number.isFinite(Number(value))) {

    return "—";

  }


  return `$${Number(value).toLocaleString(undefined, {

    maximumFractionDigits: 2

  })}`;

};



const numberFormat = value => {

  if (value == null || !Number.isFinite(Number(value))) {

    return "—";

  }


  return Number(value).toLocaleString(undefined, {

    maximumFractionDigits: 6

  });

};



/* =========================================================

   MARKET

========================================================= */



let candles = [];



async function loadMarket() {

  try {

    const response = await fetch(

      `${API_BASE}/api/market`,

      {

        cache: "no-store"

      }

    );


    const data = await response.json();


    if (!data.ok) {

      throw new Error(

        data.error || "Market data is refreshing"

      );

    }


    const referencePriceText =

      money(data.referencePrice);


    if ($("price")) {

      $("price").textContent =

        referencePriceText;

    }


    if ($("sidePrice")) {

      $("sidePrice").textContent =

        referencePriceText;

    }


    if ($("status")) {

      $("status").textContent =

        data.dataStatus === "live"

          ? "LIVE"

          : "UNAVAILABLE";

      $("status").classList.toggle(

        "is-down",

        data.dataStatus !== "live"

      );

    }


    if ($("updated")) {

      $("updated").textContent =

        data.lastUpdated

          ? `Updated ${new Date(

              data.lastUpdated

            ).toLocaleTimeString()}`

          : "—";

    }


    if ($("liq")) {

      $("liq").textContent =

        compact(data.liquidityUsd);

    }
  
if ($("totalUsdtReserve")) {
  // Use the API total when available; otherwise sum live pool reserves.
  const pools = Object.values(data.markets || {}).filter(
    pool => pool &&
      pool.status === "live" &&
      Number.isFinite(Number(pool.usdtReserve))
  );

  const usdtReserve =
    data.totalUsdtReserve != null &&
    Number.isFinite(Number(data.totalUsdtReserve))
      ? Number(data.totalUsdtReserve)
      : pools.length
        ? pools.reduce(
            (sum, pool) => sum + Number(pool.usdtReserve),
            0
          )
        : null;

  $("totalUsdtReserve").textContent =
    numberFormat(usdtReserve);
}


if ($("totalGdtyReserve")) {
  $("totalGdtyReserve").textContent =
    numberFormat(data.totalGdtyReserve);
}

    if ($("network")) {

      $("network").textContent =

        data.network ||

        "BNB Smart Chain";

    }
    // Extra pools (XRP, BTC) count toward liquidity and GDTY reserves, not the reference price.
    {
      const m = data.markets || {};
      const extra = [["GDTY/XRP", m.pancakeswapXrp], ["GDTY/BTC", m.pancakeswapBtc]]
        .filter(([, p]) => p && p.status === "live" && Number.isFinite(Number(p.liquidityUsd)));
      const live = Object.values(m).filter((p) => p && p.status === "live").length;
      if ($("poolCountGdty") && live) $("poolCountGdty").textContent = `${live} V2 POOLS`;
      if ($("poolCountFoot") && live) $("poolCountFoot").textContent = `LIVE · ${live} V2 POOLS`;
      if ($("extraPools")) {
        if (extra.length) {
          $("extraPools").textContent =
            "Also counted in liquidity and reserves: " +
            extra.map(([n, p]) => `${n} on PancakeSwap V2 (${compact(p.liquidityUsd)})`).join(" · ") +
            ". These pools are not part of the reference price.";
          $("extraPools").hidden = false;
        } else {
          $("extraPools").hidden = true;
        }
      }
    }



    /*

      Optional market fields.

      These only update when the HTML contains

      the corresponding IDs.

    */


    if ($("uniswapLiquidity")) {

      $("uniswapLiquidity").textContent =

        compact(data.uniswapLiquidityUsd);

    }


    if ($("pancakeLiquidity")) {

      $("pancakeLiquidity").textContent =

        compact(data.pancakeLiquidityUsd);

    }


    if ($("referenceSource")) {

      $("referenceSource").textContent =

        data.referencePrice != null

          ? "UNISWAP V2 + PANCAKESWAP V2 + SUSHISWAP V2 + PANCAKESWAP (BNB)"

          : "PRICE UNAVAILABLE";

    }


  } catch (error) {

    console.error("Market:", error);


    if ($("price")) {

      $("price").textContent = "—";

    }


    if ($("sidePrice")) {

      $("sidePrice").textContent = "—";

    }


    if ($("status")) {

      $("status").textContent =

        "UNAVAILABLE";

      $("status").classList.add("is-down");

    }


    if ($("updated")) {

      $("updated").textContent =

        error.message || "Refreshing";

    }


    if ($("referenceSource")) {

      $("referenceSource").textContent =

        "PRICE UNAVAILABLE";

    }

  }

}



/* =========================================================

   CHART

   GOLDITY / XALGO-LIKE MINIMAL MARKET STYLE

========================================================= */


const CHART_POOL_URL = "https://www.geckoterminal.com/bsc/pools/0x9b1893e468189cbbbd6b73a77092fff9cd92d504";
const chartView = { range: "1D", points: [], hover: null, bound: false };

function chartPrice(v) {
  return v >= 100 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toFixed(6);
}

function chartTime(ts, range, longSpan) {
  const d = new Date(ts * 1000);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const day = d.toLocaleDateString([], { month: "short", day: "numeric" });
  if (range === "1D") return longSpan ? day + " " + time : time;
  return day + (range === "1W" ? " " + time : "");
}

function chartMessage(text, withLink) {
  const state = $("chartState");
  if (!state) return;
  state.textContent = text || "";
  state.style.maxWidth = "88%";
  state.style.textAlign = "center";
  state.style.whiteSpace = "normal";
  if (text && withLink) {
    const link = document.createElement("a");
    link.href = CHART_POOL_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open the live chart on GeckoTerminal ↗";
    link.style.cssText = "color:#e8b44c;font-size:11px";
    state.appendChild(link);
  }
}

function drawChart() {
  const wrap = $("chartWrap");
  if (!wrap) return;
  const real = chartView.points;
  let cv = wrap.querySelector("canvas");
  if (real.length < 1) {
    if (cv) cv.remove();
    return;
  }
  const single = real.length === 1;
  const pts = single ? [[real[0][0] - 3600, real[0][1]], real[0]] : real;
  if (!cv) {
    cv = document.createElement("canvas");
    cv.setAttribute("role", "img");
    wrap.appendChild(cv);
    cv.addEventListener("pointermove", (ev) => {
      const cur = chartView.points;
      if (cur.length < 2) return;
      const box = cv.getBoundingClientRect();
      const a = cur[0][0], b = cur[cur.length - 1][0];
      const fx = (ev.clientX - box.left - 10) / Math.max(1, box.width - 10 - 62);
      const target = a + Math.min(1, Math.max(0, fx)) * (b - a);
      let best = 0;
      for (let i = 1; i < cur.length; i++) {
        if (Math.abs(cur[i][0] - target) < Math.abs(cur[best][0] - target)) best = i;
      }
      chartView.hover = best;
      drawChart();
    });
    cv.addEventListener("pointerleave", () => {
      chartView.hover = null;
      drawChart();
    });
  }
  const dpr = window.devicePixelRatio || 1;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const L = 10, R = 62, T = 16, B = 22;
  let lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
  const flat = hi - lo < hi * 0.0005;
  if (hi - lo < hi * 0.002) { lo = hi * 0.99; hi = hi * 1.01; }
  const pad = (hi - lo) * 0.1;
  lo -= pad; hi += pad;
  const t0 = pts[0][0], t1 = pts[pts.length - 1][0];
  const X = (ts) => L + (ts - t0) / Math.max(1, t1 - t0) * (w - L - R);
  const Y = (p) => T + (1 - (p - lo) / (hi - lo)) * (h - T - B);
  ctx.font = "10px Inter, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const v = lo + (hi - lo) * (i / 3), y = Math.round(Y(v)) + 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w - R, y); ctx.stroke();
    ctx.fillStyle = "#7a7264";
    ctx.textAlign = "left";
    ctx.fillText(chartPrice(v), w - R + 8, y);
  }
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#7a7264";
  const longSpan = t1 - t0 > 20 * 3600;
  if (!single) {
    ctx.textAlign = "left";
    ctx.fillText(chartTime(t0, chartView.range, longSpan), L, h - 6);
    ctx.textAlign = "right";
    ctx.fillText(chartTime(t1, chartView.range, longSpan), w - R, h - 6);
  } else {
    ctx.textAlign = "right";
    ctx.fillText("now", w - R, h - 6);
  }
  const grad = ctx.createLinearGradient(0, T, 0, h - B);
  grad.addColorStop(0, "rgba(232,180,76,0.22)");
  grad.addColorStop(1, "rgba(232,180,76,0)");
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
  ctx.lineTo(X(t1), h - B); ctx.lineTo(X(t0), h - B); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
  ctx.strokeStyle = "#e8b44c"; ctx.lineWidth = 1.8; ctx.lineJoin = "round";
  if (single) ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  const lastP = pts[pts.length - 1];
  ctx.beginPath(); ctx.arc(X(lastP[0]), Y(lastP[1]), 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#f1c972"; ctx.fill();
  const notes = [];
  const windowSec = { "1D": 86400, "1W": 604800, "1M": 2592000 }[chartView.range];
  if (single) notes.push("Recording started. History builds up here");
  else if (flat) notes.push("Price is steady in this period");
  if (!single && (!windowSec || t1 - t0 < windowSec * 0.8)) {
    notes.push("Recorded since " + new Date(real[0][0] * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }));
  }
  if (notes.length) {
    ctx.font = "10px Inter, system-ui, sans-serif";
    ctx.fillStyle = "#7a7264"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const joined = notes.join("  ·  ");
    if (ctx.measureText(joined).width <= w - L - R) ctx.fillText(joined, L + 2, 10);
    else notes.forEach((n, i) => ctx.fillText(n, L + 2, 10 + i * 12));
  }
  if (!single && chartView.hover !== null && pts[chartView.hover]) {
    const p = pts[chartView.hover], x = X(p[0]), y = Y(p[1]);
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, T); ctx.lineTo(Math.round(x) + 0.5, h - B); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    const label = chartPrice(p[1]) + " USDT  ·  " + chartTime(p[0], chartView.range, longSpan);
    ctx.font = "11px Inter, system-ui, sans-serif";
    const tw = ctx.measureText(label).width + 16;
    const bx = Math.min(Math.max(x - tw / 2, L), w - R - tw + 40);
    ctx.fillStyle = "rgba(10,10,9,0.92)"; ctx.strokeStyle = "rgba(232,180,76,0.35)";
    ctx.beginPath(); ctx.rect(bx, 4, tw, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f1eadf"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 8, 15);
  }
  cv.setAttribute("aria-label", "GDTY price chart, " + chartView.range + ": from " + chartPrice(pts[0][1]) + " to " + chartPrice(lastP[1]) + " USDT");
}

async function loadChart(range) {
  const wrap = $("chartWrap");
  if (!wrap) return;
  if (range) chartView.range = range;
  if (!chartView.bound) {
    chartView.bound = true;
    let bar = $("chartRanges");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "ranges";
      bar.id = "chartRanges";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "Chart range");
      bar.style.marginTop = "14px";
      ["1D", "1W", "1M", "ALL"].forEach((r) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-range", r);
        b.textContent = r;
        if (r === chartView.range) b.className = "active";
        bar.appendChild(b);
      });
      wrap.parentNode.insertBefore(bar, wrap);
    }
    if (bar) {
      bar.addEventListener("click", (ev) => {
        const btn = ev.target.closest("button[data-range]");
        if (!btn) return;
        bar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        chartView.hover = null;
        loadChart(btn.getAttribute("data-range"));
      });
    }
    let timer = null;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(drawChart, 150);
    });
    setInterval(() => {
      if (!document.hidden) loadChart();
    }, 300000);
  }
  try {
    const response = await fetch(API_BASE + "/api/price-history?range=" + encodeURIComponent(chartView.range));
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok || !Array.isArray(data.points)) {
      if (!chartView.points.length) chartMessage("The chart is refreshing. Please check back shortly.", true);
      return;
    }
    chartView.points = data.points;
    if (data.points.length < 1) {
      drawChart();
      chartMessage("Price history is being recorded. The chart fills in over the next hours.", true);
      return;
    }
    chartMessage("");
    drawChart();
  } catch {
    if (!chartView.points.length) chartMessage("The chart is refreshing. Please check back shortly.", true);
  }
}
function short(address) {

  return address

    ? `${address.slice(0, 6)}…${address.slice(-4)}`

    : "—";

}



function hexAddress(address) {

  return address

    .toLowerCase()

    .replace(/^0x/, "")

    .padStart(64, "0");

}



async function ethCall(

  to,

  data

) {

  return window.ethereum.request({

    method: "eth_call",

    params: [

      {

        to,

        data

      },

      "latest"

    ]

  });

}



async function tokenBalance(

  token,

  account

) {

  const data =

    "0x70a08231" +

    hexAddress(account);


  const raw =

    await ethCall(

      token,

      data

    );


  return Number(

    BigInt(raw)

  ) / 1e18;

}



async function nativeBalance(account) {

  const raw =

    await window.ethereum.request({

      method: "eth_getBalance",

      params: [

        account,

        "latest"

      ]

    });


  return Number(

    BigInt(raw)

  ) / 1e18;

}






/* =========================================================

   DEX

========================================================= */


async function openDex(url) {

  window.location.href =

    url;

}



/* =========================================================

   COPY CONTRACT

========================================================= */


async function copyContract() {

  const address =

    GDTY;


  try {

    await navigator.clipboard.writeText(

      address

    );


    const button =

      $("copyContract");


    if (button) {

      const original =

        button.textContent;


      button.textContent =

        "Copied";


      setTimeout(

        () => {

          button.textContent =

            original;

        },

        1500

      );

    }


  } catch {

    alert(

      `GDTY Contract:\n${address}`

    );

  }

}









/* =========================================================

   COPY / DEX BUTTONS

========================================================= */


if ($("copyContract")) {

  $("copyContract").addEventListener(

    "click",

    copyContract

  );

}

/* =========================================================
   ADD TO WALLET (EIP-6963 wallet picker)
========================================================= */
const discoveredWalletsHome = [];

window.addEventListener("eip6963:announceProvider", event => {
  const detail = event.detail;
  if (!detail?.info?.uuid) return;
  if (discoveredWalletsHome.some(w => w.info.uuid === detail.info.uuid)) return;
  discoveredWalletsHome.push(detail);
});
window.dispatchEvent(new Event("eip6963:requestProvider"));

function isMobileDeviceHome() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function showMobileWalletRedirectHome() {
  const currentUrl = window.location.href;
  const bareUrl = currentUrl.replace(/^https?:\/\//, "");
  const options = [
    { name: "Trust Wallet", url: `https://link.trustwallet.com/open_url?coin_id=20000714&url=${encodeURIComponent(currentUrl)}` },
    { name: "MetaMask", url: `https://metamask.app.link/dapp/${bareUrl}` },
    { name: "Coinbase Wallet", url: `https://go.cb-wallet.com/dapp?cb_url=${encodeURIComponent(currentUrl)}` },
    { name: "OKX Wallet", url: `https://web3.okx.com/download?deeplink=${encodeURIComponent('okx://wallet/dapp/url?dappUrl=' + encodeURIComponent(currentUrl))}` }
  ];
  const overlay = document.createElement("div");
  overlay.className = "wallet-picker-overlay";
  overlay.innerHTML = `
    <div class="wallet-picker" role="dialog" aria-label="Open in your wallet app">
      <h3>Open in your wallet app</h3>
      <p class="wallet-picker-hint">Your wallet app isn't detected in this browser. Tap your wallet below to open this page inside it.</p>
      <div class="wallet-picker-list">
        ${options.map(o => `<a class="wallet-picker-item" href="${escHtml(o.url)}">${escHtml(o.name)}</a>`).join("")}
      </div>
      <button type="button" class="wallet-picker-cancel">Cancel</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const cleanup = () => overlay.remove();
  overlay.querySelector(".wallet-picker-cancel")?.addEventListener("click", cleanup);
  overlay.addEventListener("click", e => { if (e.target === overlay) cleanup(); });
}

function pickHomeWalletProvider() {
  return new Promise(resolve => {
    setTimeout(() => {
      if (discoveredWalletsHome.length === 0) {
        if (!window.ethereum && isMobileDeviceHome()) { showMobileWalletRedirectHome(); resolve(null); return; }
        resolve(window.ethereum || null);
        return;
      }
      if (discoveredWalletsHome.length === 1) { resolve(discoveredWalletsHome[0].provider); return; }
      showHomeWalletPicker(discoveredWalletsHome, chosen => resolve(chosen ? chosen.provider : null));
    }, 150);
  });
}

// SECURITY: escape text before putting it into innerHTML templates.
function escHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function showHomeWalletPicker(wallets, onChoose) {
  const overlay = document.createElement("div");
  overlay.className = "wallet-picker-overlay";
  overlay.innerHTML = `
    <div class="wallet-picker" role="dialog" aria-label="Choose a wallet">
      <h3>Choose a wallet</h3>
      <div class="wallet-picker-list">
        ${wallets.map((w, i) => `
          <button type="button" class="wallet-picker-item" data-idx="${i}">
            <img src="${escHtml(w.info.icon)}" alt="" width="26" height="26">
            <span>${escHtml(w.info.name)}</span>
          </button>
        `).join("")}
      </div>
      <button type="button" class="wallet-picker-cancel">Cancel</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const cleanup = result => { overlay.remove(); onChoose(result); };
  overlay.querySelectorAll(".wallet-picker-item").forEach(btn => {
    btn.addEventListener("click", () => cleanup(wallets[Number(btn.dataset.idx)]));
  });
  overlay.querySelector(".wallet-picker-cancel")?.addEventListener("click", () => cleanup(null));
  overlay.addEventListener("click", e => { if (e.target === overlay) cleanup(null); });
}

if ($("addToMetaMask")) {

  $("addToMetaMask").addEventListener(

    "click",

    async () => {

      const provider = await pickHomeWalletProvider();

      if (!provider) {

        alert(

          "Please open this page inside your wallet's browser (e.g. MetaMask app)."

        );

        return;

      }

      try {

        await provider.request({

          method: "eth_requestAccounts"

        });

        try {

          await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x38" }] });

        } catch (switchError) {

          if (switchError?.code === 4902) {

            await provider.request({

              method: "wallet_addEthereumChain",

              params: [{

                chainId: "0x38",

                chainName: "BNB Smart Chain",

                nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },

                rpcUrls: ["https://bsc-dataseed.binance.org/"],

                blockExplorerUrls: ["https://bscscan.com"]

              }]

            });

          } else {

            throw switchError;

          }

        }

        await provider.request({

          method: "wallet_watchAsset",

          params: {

            type: "ERC20",

            options: {

              address: "0x76D89e26502d0aA9bf83DA222cfCF12a27Ead801",

              symbol: "GDTY",

              decimals: 18,

              image: `${window.location.origin}/favicon.png`

            }

          }

        });

      } catch (error) {

        console.error("Add to wallet:", error);

        alert("Please switch your wallet to BNB Smart Chain, then try again.");

      }

    }

  );

}






if ($("buyUniswap")) {

  $("buyUniswap").addEventListener(

    "click",

    () =>

      openDex(

        UNISWAP_URL

      )

  );

}

if ($("buyPancakeBnb")) {
  $("buyPancakeBnb").addEventListener("click", () => openDex(PANCAKESWAP_BNB_URL));
}

if ($("buyPancakeXrp")) {
  $("buyPancakeXrp").addEventListener("click", () => openDex(PANCAKESWAP_XRP_URL));
}

if ($("buyPancakeBtc")) {
  $("buyPancakeBtc").addEventListener("click", () => openDex(PANCAKESWAP_BTC_URL));
}

if ($("buySushi")) {
  $("buySushi").addEventListener("click", () => {
    openDex("https://www.sushi.com/bsc/swap?token0=0x55d398326f99059ff775485246999027b3197955&token1=0x76d89e26502d0aa9bf83da222cfCF12a27ead801");
  });
}



if ($("buyPancake")) {

  $("buyPancake").addEventListener(

    "click",

    () =>

      openDex(

        PANCAKESWAP_URL

      )

  );

}



/* =========================================================

   COINGECKO

========================================================= */


if ($("coinGecko")) {

  $("coinGecko").addEventListener(

    "click",

    () => {

      window.open(

        COINGECKO_SEARCH,

        "_blank",

        "noopener,noreferrer"

      );

    }

  );

}






/* =========================================================

   ACCOUNT / AUTH

========================================================= */


function setAccountState(user) {

  const menu =

    $("accountMenu");


  const label =

    $("accountLabel");


  const guest =

    $("accountGuest");


  const signedIn =

    $("accountSignedIn");


  const userName =

    $("accountUserName");


  const userEmail =

    $("accountUserEmail");


  const mobileLogin =

    $("mobileLogin");


  const mobileRegister =

    document.querySelector(

      '.mobile-account-links a[href="/register.html"]'

    );



  if (user) {


    const name =

      user.firstName ||

      user.email ||

      "Account";



    if (menu) {

      menu.classList.add(

        "signed-in"

      );

    }


    if (label) {

      label.textContent =

        `My Account · ${name}`;

    }


    if (guest) {

      guest.hidden = true;

    }


    if (signedIn) {

      signedIn.hidden = false;

    }


    if (userName) {

      userName.textContent =

        name;

    }


    if (userEmail) {

      userEmail.textContent =

        user.email ||

        "Signed in";

    }


    if (mobileLogin) {

      mobileLogin.textContent =

        "Sign Out";


      mobileLogin.classList.add(

        "account-mobile-signed"

      );

    }


    if (mobileRegister) {

      mobileRegister.hidden =

        true;

    }


  } else {


    if (menu) {

      menu.classList.remove(

        "signed-in"

      );

    }


    if (label) {

      label.textContent =

        "Sign In";

    }


    if (guest) {

      guest.hidden = false;

    }


    if (signedIn) {

      signedIn.hidden = true;

    }


    if (userName) {

      userName.textContent =

        "Account";

    }


    if (userEmail) {

      userEmail.textContent =

        "Signed out";

    }


    if (mobileLogin) {

      mobileLogin.textContent =

        "Sign In";


      mobileLogin.classList.remove(

        "account-mobile-signed"

      );

    }


    if (mobileRegister) {

      mobileRegister.hidden =

        false;

    }

  }

}



function closeLoginModal() {

  const modal =

    $("loginModal");


  if (!modal) {

    return;

  }


  modal.hidden = true;


  modal.setAttribute(

    "aria-hidden",

    "true"

  );

}



function openLoginModal() {

  const modal =

    $("loginModal");


  if (!modal) {

    return;

  }


  const menu =

    $("accountMenu");


  if (menu) {

    menu.open = false;

  }


  modal.hidden = false;


  modal.setAttribute(

    "aria-hidden",

    "false"

  );


  const state =

    $("loginState");


  if (state) {

    state.textContent = "";


    state.className =

      "status-text";

  }


  setTimeout(

    () => {

      $("loginEmail")?.focus();

    },

    0

  );

}



async function loadAccountSession() {

  try {

    const response =

      await fetch(

        `${API_BASE}/api/me`,

        {

          method: "GET",

          credentials:

            "same-origin",

          cache: "no-store"

        }

      );


    const data =

      await response

        .json()

        .catch(() => ({}));


    if (

      response.ok &&

      data.ok &&

      data.user

    ) {

      setAccountState(

        data.user

      );


      return data.user;

    }


  } catch (error) {

    console.error(

      "Account session:",

      error

    );

  }


  setAccountState(null);


  return null;

}



async function signIn(event) {

  event.preventDefault();


  const email =

    $("loginEmail")?.value.trim() ||

    "";


  const password =

    $("loginPassword")?.value ||

    "";


  const submit =

    $("loginSubmit");


  const state =

    $("loginState");



  if (!email || !password) {


    if (state) {

      state.className =

        "status-text error";


      state.textContent =

        "Please enter your email and password.";

    }


    return;

  }



  if (submit) {

    submit.disabled = true;


    submit.textContent =

      "Signing in…";

  }



  if (state) {

    state.className =

      "status-text";


    state.textContent =

      "Checking your account…";

  }



  try {


    const response =

      await fetch(

        `${API_BASE}/api/login`,

        {

          method: "POST",

          credentials:

            "same-origin",

          headers: {

            "content-type":

              "application/json"

          },

          body:

            JSON.stringify({

              email,

              password

            })

        }

      );



    const data =

      await response

        .json()

        .catch(() => ({}));



    if (

      !response.ok ||

      !data.ok

    ) {


      const messages = {


        invalid_credentials:

          "Please check your email and password and try again.",


        email_not_verified:

          "Please verify your email before signing in.",


        rate_limited:

          "Please try again in a moment.",


        registration_not_configured:

          "The account service is refreshing. Please try again shortly."

      };



      throw new Error(

        messages[data.error] ||

        data.message ||

        "Please check your details and sign in again."

      );

    }



    setAccountState(

      data.user ||

      null

    );


    closeLoginModal();



    if (data.user) {

      window.location.href =

        "/dashboard.html";

    }


  } catch (error) {


    console.error(

      "Sign in:",

      error

    );


    if (state) {

      state.className =

        "status-text error";


      state.textContent =

        error.message ||

        "Please check your details and sign in again.";

    }


  } finally {


    if (submit) {

      submit.disabled = false;


      submit.textContent =

        "Sign In";

    }

  }

}



async function signOut() {

  try {


    await fetch(

      `${API_BASE}/api/logout`,

      {

        method: "POST",

        credentials:

          "same-origin",

        headers: {

          "content-type":

            "application/json"

        }

      }

    );


  } catch (error) {


    console.error(

      "Sign out:",

      error

    );

  }


  setAccountState(null);


  const menu =

    $("accountMenu");


  if (menu) {

    menu.open = false;

  }

}



/* =========================================================

   LOGIN EVENTS

========================================================= */


const openLogin =

  $("openLogin");


if (openLogin) {

  openLogin.addEventListener(

    "click",

    openLoginModal

  );

}



const mobileLogin =

  $("mobileLogin");


if (mobileLogin) {

  mobileLogin.addEventListener(

    "click",

    async () => {


      const signedIn =

        $("accountMenu")

          ?.classList

          .contains(

            "signed-in"

          );


      const mobileNav =

        document.querySelector(

          ".mobile-nav"

        );


      if (mobileNav) {

        mobileNav.open = false;

      }


      if (signedIn) {

        await signOut();

      } else {

        openLoginModal();

      }

    }

  );

}



const accountLogout =

  $("accountLogout");


if (accountLogout) {

  accountLogout.addEventListener(

    "click",

    signOut

  );

}



const closeLogin =

  $("closeLogin");


if (closeLogin) {

  closeLogin.addEventListener(

    "click",

    closeLoginModal

  );

}



const loginModal =

  $("loginModal");


if (loginModal) {

  loginModal.addEventListener(

    "click",

    event => {


      if (

        event.target.matches(

          '[data-close-login="true"]'

        )

      ) {

        closeLoginModal();

      }

    }

  );

}



const loginForm =

  $("loginForm");


if (loginForm) {

  loginForm.addEventListener(

    "submit",

    signIn

  );

}



document.addEventListener(

  "keydown",

  event => {


    if (

      event.key === "Escape" &&

      !$("loginModal")?.hidden

    ) {

      closeLoginModal();

    }

  }

);



/* =========================================================

   START

========================================================= */


loadMarket();


loadChart();






loadAccountSession();



/*

  Refresh live market data

  every 15 seconds.

*/


setInterval(

  loadMarket,

  15000

);




/* =========================================================
   HEADER MENUS: close account menu on outside click
========================================================= */
document.addEventListener("click", function (e) {
  var accountMenu = document.getElementById("accountMenu");

  if (accountMenu && accountMenu.open && !accountMenu.contains(e.target)) {
    accountMenu.open = false;
  }
});

// Giveaway bar on the home page: the header is fixed, so keep it just under the bar and let it rise to the top when the bar scrolls away.
(() => {
  const bar = document.querySelector(".gw-bar");
  const header = document.querySelector(".site-header");
  if (!bar || !header) return;
  let ticking = false;
  const place = () => {
    ticking = false;
    const h = bar.offsetHeight;
    header.style.top = Math.max(0, h - window.scrollY) + "px";
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(place); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);
  place();
})();
