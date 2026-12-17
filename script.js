
/* =========================
   一、商品初始資料
========================= */

const initialProducts = [

    {
        id: 1,
        name: "日常帆布袋",
        price: 280,
        stock: 8,
        emoji: "👜"
    },

    {
        id: 2,
        name: "陶作隨行杯",
        price: 420,
        stock: 5,
        emoji: "☕"
    },

    {
        id: 3,
        name: "香氛小蠟燭",
        price: 350,
        stock: 12,
        emoji: "🕯️"
    },

    {
        id: 4,
        name: "手帳記事本",
        price: 180,
        stock: 3,
        emoji: "📔"
    }

];


/* =========================
   二、讀取資料
========================= */

function load(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        return value
            ? JSON.parse(value)
            : fallback;

    } catch (error) {

        return fallback;

    }

}


// 商品資料
let products = load(
    "mori_products",
    initialProducts
);


// 購物車資料
let cart = load(
    "mori_cart",
    []
);


// 訂單資料
let orders = load(
    "mori_orders",
    []
);


/* =========================
   三、儲存資料
========================= */

function save() {

    localStorage.setItem(
        "mori_products",
        JSON.stringify(products)
    );

    localStorage.setItem(
        "mori_cart",
        JSON.stringify(cart)
    );

    localStorage.setItem(
        "mori_orders",
        JSON.stringify(orders)
    );

}


// 金額格式
const money = n =>
    "NT$ " + Number(n).toLocaleString("zh-TW");


// 防止使用者輸入的文字被當成 HTML
function safe(value) {

    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

}


/* =========================
   四、頁面切換
========================= */

function showPage(id) {

    document.querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active");
        });

    document.getElementById(id)
        .classList.add("active");


    if (id === "shop") {
        renderShop();
    }

    if (id === "cart") {
        renderCart();
    }

    if (id === "orders") {
        renderOrders();
    }

    if (id === "admin") {
        renderAdmin();
    }

    window.scrollTo(0, 0);

}


/* =========================
   五、商品首頁
========================= */

function renderShop() {

    const grid = document.getElementById("productGrid");

    grid.innerHTML = products.map(p => `

        <article class="card">

            <div class="product-art">
                ${safe(p.emoji || "📦")}
            </div>

            <div class="product-info">

                <h3>${safe(p.name)}</h3>

                <div class="muted">
                    庫存：${p.stock} 件
                </div>

                <div class="price">
                    ${money(p.price)}
                </div>

                <div class="product-bottom">

                    <span class="muted">
                        ${p.stock > 0 ? "現貨供應" : "目前缺貨"}
                    </span>

                    <button
                        ${p.stock <= 0 ? "disabled" : ""}
                        onclick="addToCart(${p.id})">

                        加入購物車

                    </button>

                </div>

            </div>

        </article>

    `).join("") || '<div class="empty">目前沒有商品</div>';


    updateCartCount();

}


/* =========================
   六、加入購物車
========================= */

function addToCart(id) {

    const product = products.find(p => p.id === id);

    if (!product || product.stock <= 0) {

        return alert("商品目前沒有庫存");

    }


    const item = cart.find(x => x.id === id);

    const count = item ? item.qty : 0;


    if (count >= product.stock) {

        return alert("購買數量已達庫存上限");

    }


    if (item) {

        item.qty++;

    } else {

        cart.push({
            id: id,
            qty: 1
        });

    }


    save();

    updateCartCount();

    alert("已加入購物車！");

}


// 更新購物車數量
function updateCartCount() {

    const count = cart.reduce(
        (sum, item) => sum + item.qty,
        0
    );

    document.getElementById("cartCount")
        .textContent = count;

}


// 計算購物車總金額
function cartTotal() {

    return cart.reduce((sum, item) => {

        const product = products.find(
            p => p.id === item.id
        );

        return sum + (
            product
                ? product.price * item.qty
                : 0
        );

    }, 0);

}


/* =========================
   七、購物車畫面
========================= */

function renderCart() {

    const el = document.getElementById("cartContent");


    // 移除已不存在的商品
    cart = cart.filter(item =>
        products.some(p => p.id === item.id)
    );


    if (!cart.length) {

        el.innerHTML = `
            <div class="empty">
                購物車目前是空的。
            </div>
        `;

        updateCartCount();

        return;

    }


    el.innerHTML = cart.map(item => {

        const product = products.find(
            p => p.id === item.id
        );


        return `

            <div class="cart-row">

                <div>

                    <b>${safe(product.name)}</b>

                    <div class="muted">
                        ${money(product.price)}／件
                        · 庫存 ${product.stock}
                    </div>

                </div>


                <div class="qty">

                    <button
                        class="secondary"
                        onclick="changeQty(${product.id}, -1)">

                        −

                    </button>

                    <b>${item.qty}</b>

                    <button
                        class="secondary"
                        onclick="changeQty(${product.id}, 1)">

                        ＋

                    </button>

                    <button
                        class="danger"
                        onclick="removeCart(${product.id})">

                        移除

                    </button>

                </div>

            </div>

        `;

    }).join("");


    el.innerHTML += `

        <div class="total">
            合計：${money(cartTotal())}
        </div>

        <button onclick="goCheckout()">
            前往結帳
        </button>

    `;


    updateCartCount();

}


/* =========================
   八、調整購物車數量
========================= */

function changeQty(id, change) {

    const item = cart.find(x => x.id === id);

    const product = products.find(p => p.id === id);


    if (!item || !product) {
        return;
    }


    const newQty = item.qty + change;


    if (newQty < 1) {

        removeCart(id);

        return;

    }


    if (newQty > product.stock) {

        return alert("數量不能超過目前庫存");

    }


    item.qty = newQty;

    save();

    renderCart();

}


// 移除購物車商品
function removeCart(id) {

    cart = cart.filter(
        item => item.id !== id
    );

    save();

    renderCart();

}


/* =========================
   九、前往結帳
========================= */

function goCheckout() {

    if (!cart.length) {

        return alert("購物車是空的");

    }


    for (const item of cart) {

        const product = products.find(
            p => p.id === item.id
        );


        if (!product || item.qty > product.stock) {

            return alert("商品庫存不足，請返回購物車調整");

        }

    }


    const summary = document.getElementById(
        "checkoutSummary"
    );


    summary.innerHTML = `

        <h3>訂單摘要</h3>

        ${cart.map(item => {

            const product = products.find(
                p => p.id === item.id
            );

            return `

                <p>
                    ${safe(product.name)}
                    × ${item.qty}
                    ${money(product.price * item.qty)}
                </p>

            `;

        }).join("")}

        <h3>總金額：${money(cartTotal())}</h3>

    `;


    showPage("checkout");

}


/* =========================
   十、建立訂單
========================= */

function placeOrder() {

    const name = document.getElementById("buyerName")
        .value.trim();

    const phone = document.getElementById("buyerPhone")
        .value.trim();

    const address = document.getElementById("buyerAddress")
        .value.trim();


    if (!name || !phone || !address) {

        return alert("請填寫收件人、電話及地址");

    }


    // 再次檢查庫存
    for (const item of cart) {

        const product = products.find(
            p => p.id === item.id
        );


        if (!product || item.qty > product.stock) {

            return alert("庫存已變動，請重新確認購物車");

        }

    }


    // 扣除庫存並建立商品明細
    const items = cart.map(item => {

        const product = products.find(
            p => p.id === item.id
        );


        product.stock -= item.qty;


        return {

            id: product.id,

            name: product.name,

            price: product.price,

            qty: item.qty

        };

    });


    // 建立訂單
    const order = {

        id: Date.now(),

        date: new Date().toLocaleString("zh-TW"),

        name: name,

        phone: phone,

        address: address,

        note: document.getElementById("buyerNote").value,

        items: items,

        total: items.reduce(
            (sum, item) =>
                sum + item.price * item.qty,
            0
        ),

        status: "已成立"

    };


    orders.unshift(order);


    // 清空購物車
    cart = [];


    // 儲存資料
    save();


    alert("訂單成立！");


    showPage("orders");

}


/* =========================
   十一、我的訂單
========================= */

function renderOrders() {

    const el = document.getElementById("orderList");


    if (!orders.length) {

        el.innerHTML = `
            <div class="empty">
                尚無訂單
            </div>
        `;

        return;

    }


    el.innerHTML = orders.map(order => `

        <div class="order-row">

            <div>

                <b>
                    訂單 #${order.id.toString().slice(-6)}
                </b>

                <div class="muted">
                    ${safe(order.date)}
                    · ${safe(order.name)}
                </div>

                <div class="small">

                    ${order.items.map(item =>
                        safe(item.name) + " × " + item.qty
                    ).join("、")}

                </div>

            </div>


            <div>

                <b>${money(order.total)}</b>

                <div class="muted">
                    ${safe(order.status)}
                </div>

            </div>

        </div>

    `).join("");

}


/* =========================
   十二、管理後台
========================= */

function renderAdmin() {

    const productArea = document.getElementById(
        "adminProducts"
    );

    const orderArea = document.getElementById(
        "adminOrders"
    );


    // 顯示商品資料
    productArea.innerHTML = products.map(product => `

        <div class="admin-product">

            <div>

                <b>
                    ${safe(product.emoji || "📦")}
                    ${safe(product.name)}
                </b>

                <div class="muted">

                    ${money(product.price)}

                    ·

                    <span class="${product.stock <= 3 ? "stock-low" : ""}">
                        庫存 ${product.stock}
                    </span>

                </div>

            </div>


            <div class="qty">

                <button
                    class="secondary"
                    onclick="adjustStock(${product.id}, -1)">

                    −

                </button>

                <button
                    class="secondary"
                    onclick="adjustStock(${product.id}, 1)">

                    ＋

                </button>

                <button
                    class="danger"
                    onclick="deleteProduct(${product.id})">

                    刪除

                </button>

            </div>

        </div>

    `).join("") || '<div class="empty">尚無商品</div>';


    // 顯示訂單資料
    orderArea.innerHTML = orders.map(order => `

        <div class="order-row">

            <div>

                <b>
                    #${order.id.toString().slice(-6)}
                    · ${safe(order.name)}
                </b>

                <div class="muted">

                    ${order.items.map(item =>
                        safe(item.name) + " × " + item.qty
                    ).join("、")}

                </div>

            </div>


            <div>

                <b>${money(order.total)}</b>

                <div class="muted">
                    ${safe(order.status)}
                </div>

                ${
                    order.status !== "已取消"

                    ? `

                        <button
                            class="danger small"
                            onclick="cancelOrder(${order.id})">

                            取消訂單並回補庫存

                        </button>

                    `

                    : ""

                }

            </div>

        </div>

    `).join("") || '<div class="empty">尚無訂單</div>';

}


/* =========================
   十三、新增商品
========================= */

function addProduct() {

    const name = document.getElementById("newName")
        .value.trim();

    const price = Number(
        document.getElementById("newPrice").value
    );

    const stock = Number(
        document.getElementById("newStock").value
    );

    const emoji = document.getElementById("newEmoji")
        .value.trim() || "📦";


    if (
        !name ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {

        return alert("請輸入正確的商品名稱、價格及庫存");

    }


    products.push({

        id: Date.now(),

        name: name,

        price: price,

        stock: stock,

        emoji: emoji

    });


    save();


    // 清空輸入欄位
    [
        "newName",
        "newPrice",
        "newStock",
        "newEmoji"

    ].forEach(id => {

        document.getElementById(id).value = "";

    });


    renderAdmin();

}


/* =========================
   十四、調整庫存
========================= */

function adjustStock(id, change) {

    const product = products.find(
        p => p.id === id
    );


    if (product) {

        product.stock = Math.max(
            0,
            product.stock + change
        );


        save();

        renderAdmin();

    }

}


/* =========================
   十五、刪除商品
========================= */

function deleteProduct(id) {

    if (!confirm("確定刪除此商品？")) {

        return;

    }


    products = products.filter(
        p => p.id !== id
    );


    cart = cart.filter(
        item => item.id !== id
    );


    save();

    renderAdmin();

}


/* =========================
   十六、取消訂單及回補庫存
========================= */

function cancelOrder(id) {

    const order = orders.find(
        o => o.id === id
    );


    if (!order || order.status === "已取消") {

        return;

    }


    if (!confirm("確定取消訂單並回補庫存？")) {

        return;

    }


    // 回補商品庫存
    order.items.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );


        if (product) {

            product.stock += item.qty;

        }

    });


    order.status = "已取消";


    save();

    renderAdmin();

}


/* =========================
   十七、恢復初始資料
========================= */

function resetDemo() {

    if (!confirm("確定恢復初始商品並清除示範訂單與購物車？")) {

        return;

    }


    products = initialProducts.map(
        product => ({ ...product })
    );

    cart = [];

    orders = [];


    save();

    renderAdmin();

    alert("已恢復初始資料");

}


/* =========================
   十八、啟動網站
========================= */

// 網頁開啟時顯示商品
renderShop();
