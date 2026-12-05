(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&n(i)}).observe(document,{childList:!0,subtree:!0});function a(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=a(s);fetch(s.href,o)}})();const q="stockpulse_auth",G="".replace(/\/$/,"");function J(){try{const t=localStorage.getItem(q);if(!t)return null;const e=JSON.parse(t);return e.expiresAt&&new Date(e.expiresAt)<=new Date?(localStorage.removeItem(q),null):e}catch{return localStorage.removeItem(q),null}}function Z(t){if(!t){localStorage.removeItem(q);return}localStorage.setItem(q,JSON.stringify(t))}class X extends Error{constructor(e,a,n=null){super(e),this.name="ApiError",this.status=a,this.details=n}}let O=null;function tt(t){O=t}async function g(t,e={}){const a=J(),n={...e.body?{"Content-Type":"application/json"}:{},...a!=null&&a.token?{Authorization:`Bearer ${a.token}`}:{},...e.headers},s=await fetch(`${G}${t}`,{...e,headers:n});if(s.status===204)return null;const r=(s.headers.get("content-type")||"").includes("json")?await s.json().catch(()=>null):await s.text().catch(()=>"");if(!s.ok){s.status===401&&O&&!t.startsWith("/api/auth/")&&O();let c="An unexpected error occurred.";throw r&&typeof r=="object"?r.errors&&typeof r.errors=="object"?c=Object.values(r.errors).flat()[0]||r.detail||r.title||c:c=r.detail||r.message||r.title||c:typeof r=="string"&&r.trim()&&(c=r),new X(c,s.status,r)}return r}function R(t){const e=new URLSearchParams;Object.entries(t||{}).forEach(([n,s])=>{s!=null&&s!==""&&e.set(n,String(s))});const a=e.toString();return a?`?${a}`:""}const h={login:(t,e)=>g("/api/auth/login",{method:"POST",body:JSON.stringify({username:t,password:e})}),register:(t,e,a)=>g("/api/auth/register",{method:"POST",body:JSON.stringify({username:t,password:e,fullName:a})}),getDashboardSummary:()=>g("/api/dashboard/summary"),getCategories:()=>g("/api/categories"),createCategory:t=>g("/api/categories",{method:"POST",body:JSON.stringify(t)}),updateCategory:(t,e)=>g(`/api/categories/${t}`,{method:"PUT",body:JSON.stringify(e)}),deleteCategory:t=>g(`/api/categories/${t}`,{method:"DELETE"}),getProducts:t=>g(`/api/products${R(t)}`),getProductById:t=>g(`/api/products/${t}`),createProduct:t=>g("/api/products",{method:"POST",body:JSON.stringify(t)}),updateProduct:(t,e)=>g(`/api/products/${t}`,{method:"PUT",body:JSON.stringify(e)}),deleteProduct:t=>g(`/api/products/${t}`,{method:"DELETE"}),addStock:(t,e,a)=>g(`/api/products/${t}/stock-in`,{method:"POST",body:JSON.stringify({quantity:e,notes:a})}),removeStock:(t,e,a)=>g(`/api/products/${t}/stock-out`,{method:"POST",body:JSON.stringify({quantity:e,notes:a})}),getProductTransactions:t=>g(`/api/products/${t}/transactions`),getTransactions:t=>g(`/api/transactions${R(t)}`)},F="stockpulse_theme",N={auth:J(),activeTab:"dashboard",theme:localStorage.getItem(F)||"light",categories:[],dashboard:null},H=new Set;function Q(){return N}function et(t){return H.add(t),()=>H.delete(t)}function L(t){Object.assign(N,t),H.forEach(e=>e(N))}function B(t){Z(t),L({auth:t,activeTab:"dashboard",dashboard:null,categories:[]})}function at(){const t=N.theme==="dark"?"light":"dark";localStorage.setItem(F,t),document.documentElement.setAttribute("data-theme",t),L({theme:t})}function U(){var t;return((t=N.auth)==null?void 0:t.role)==="Admin"}function d(t){return t==null?"":String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function j(t){const e=Number(t||0);return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2}).format(e)}function k(t){return new Intl.NumberFormat("en-US").format(Number(t||0))}function P(t){if(!t)return"—";const e=new Date(t);return new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(e)}function st(t){if(!t)return"";const e=Math.round((Date.now()-new Date(t).getTime())/1e3);if(e<60)return"just now";const a=Math.floor(e/60);if(a<60)return`${a}m ago`;const n=Math.floor(a/60);if(n<24)return`${n}h ago`;const s=Math.floor(n/24);return s<30?`${s}d ago`:P(t)}function W(t){return t.quantityInStock===0?'<span class="badge badge-danger">Out of Stock</span>':t.quantityInStock<=t.lowStockThreshold?'<span class="badge badge-warning">Low Stock</span>':'<span class="badge badge-success">In Stock</span>'}function ot(t,e,a){const n=c=>`"${String(c??"").replaceAll('"','""')}"`,s=[e.map(n).join(","),...a.map(c=>c.map(n).join(","))].join(`\r
`),o=new Blob([s],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(o),r=document.createElement("a");r.href=i,r.download=t,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(i)}const nt=4e3;function b(t,e="info"){const a=document.getElementById("toast-root");if(!a)return;const n=document.createElement("div");n.className=`toast toast-${e}`,n.innerHTML=`
    <span class="toast-dot"></span>
    <span class="toast-message">${d(t)}</span>
    <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
  `;const s=()=>{n.classList.add("toast-leaving"),setTimeout(()=>n.remove(),200)};n.querySelector(".toast-close").addEventListener("click",s),a.appendChild(n),setTimeout(s,nt)}function rt(t){let e="login";const a=()=>{t.innerHTML=`
      <div class="auth-shell">
        <div class="auth-showcase">
          <div class="brand-mark">
            <div class="brand-icon">SP</div>
            <div>
              <strong>StockPulse</strong>
              <span>Inventory Control Suite</span>
            </div>
          </div>
          <h1>Precision stock control for modern warehouses.</h1>
          <p>
            Track SKUs across categories, prevent stockouts with threshold alerts, and maintain an immutable
            audit trail for every stock-in and stock-out movement.
          </p>
          <div class="showcase-metrics">
            <div class="showcase-pill">
              <strong>Clean Architecture</strong>
              <span>ASP.NET Core 9 + CQRS + PostgreSQL</span>
            </div>
            <div class="showcase-pill">
              <strong>Role-Based Security</strong>
              <span>JWT Auth with Admin & Viewer roles</span>
            </div>
          </div>
        </div>

        <div class="auth-card-wrap">
          <div class="auth-card">
            <div class="auth-tabs">
              <button type="button" class="auth-tab ${e==="login"?"active":""}" data-mode="login">Sign In</button>
              <button type="button" class="auth-tab ${e==="register"?"active":""}" data-mode="register">Create Account</button>
            </div>

            <h2>${e==="login"?"Welcome back":"Create viewer account"}</h2>
            <p class="muted">${e==="login"?"Sign in with your account or use one of the demo workspaces below.":"New accounts receive read-only Viewer permissions for inventory browsing."}</p>

            <form id="auth-form" class="stack-md">
              ${e==="register"?`
                  <label class="field">
                    <span>Full Name</span>
                    <input type="text" name="fullName" placeholder="e.g. Alex Morgan" required maxlength="100" />
                  </label>
                `:""}
              <label class="field">
                <span>Username</span>
                <input type="text" name="username" placeholder="Enter username" required autocomplete="username" />
              </label>
              <label class="field">
                <span>Password</span>
                <input type="password" name="password" placeholder="Enter password" required autocomplete="${e==="login"?"current-password":"new-password"}" />
              </label>
              <div id="auth-error" class="form-error hidden"></div>
              <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
                ${e==="login"?"Sign In to Workspace":"Create Account"}
              </button>
            </form>

            ${e==="login"?`
                <div class="demo-box">
                  <span class="demo-title">Quick Demo Access</span>
                  <div class="demo-grid">
                    <button type="button" class="demo-btn" data-demo-user="admin" data-demo-pass="Admin123!">
                      <strong>Admin Demo</strong>
                      <span>Full CRUD &amp; Stock Ops</span>
                      <code>admin / Admin123!</code>
                    </button>
                    <button type="button" class="demo-btn" data-demo-user="user" data-demo-pass="User123!">
                      <strong>Viewer Demo</strong>
                      <span>Read-only Analytics</span>
                      <code>user / User123!</code>
                    </button>
                  </div>
                </div>
              `:""}
          </div>
        </div>
      </div>
    `,t.querySelectorAll("[data-mode]").forEach(r=>{r.addEventListener("click",()=>{e=r.dataset.mode,a()})});const n=t.querySelector("#auth-form"),s=t.querySelector("#auth-error"),o=t.querySelector("#auth-submit"),i=async(r,c,p="")=>{s.classList.add("hidden"),o.disabled=!0,o.textContent=e==="login"?"Signing in...":"Creating account...";try{const u=e==="login"?await h.login(r,c):await h.register(r,c,p);B(u),b(`Signed in as ${d(u.fullName||u.username)} (${u.role})`,"success")}catch(u){s.textContent=u.message,s.classList.remove("hidden"),o.disabled=!1,o.textContent=e==="login"?"Sign In to Workspace":"Create Account"}};n.addEventListener("submit",r=>{r.preventDefault();const c=new FormData(n);i(String(c.get("username")||"").trim(),String(c.get("password")||""),String(c.get("fullName")||"").trim())}),t.querySelectorAll("[data-demo-user]").forEach(r=>{r.addEventListener("click",()=>{const c=r.dataset.demoUser,p=r.dataset.demoPass;n.username.value=c,n.password.value=p,i(c,p)})})};a()}const V=["#4f46e5","#0ea5e9","#10b981","#f59e0b","#ec4899","#8b5cf6"];function it(t){if(!t||t.length===0)return'<div class="empty-inline">No category valuation data yet.</div>';const e=Math.max(...t.map(a=>Number(a.inventoryValue||0)),1);return`
    <div class="bar-chart">
      ${t.map((a,n)=>{const s=Number(a.inventoryValue||0),o=Math.max(4,Math.round(s/e*100)),i=V[n%V.length];return`
            <div class="bar-row">
              <div class="bar-meta">
                <span class="bar-label">
                  <span class="color-dot" style="background:${i}"></span>
                  ${d(a.categoryName)}
                </span>
                <span class="bar-value">${j(s)} <small>(${k(a.totalUnits)} units)</small></span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${o}%;background:${i}"></div>
              </div>
            </div>
          `}).join("")}
    </div>
  `}function ct({totalProducts:t,lowStockCount:e,outOfStockCount:a}){const n=Number(t||0);if(n===0)return'<div class="empty-inline">Add products to inspect stock health.</div>';const s=Number(a||0),o=Number(e||0),i=Math.max(0,n-s-o),r=52,c=2*Math.PI*r,p=[{label:"Healthy",count:i,color:"#10b981"},{label:"Low Stock",count:o,color:"#f59e0b"},{label:"Out of Stock",count:s,color:"#ef4444"}];let u=0;const y=p.filter(v=>v.count>0).map(v=>{const l=v.count/n*c,S=`${l} ${c-l}`,A=-u;return u+=l,`<circle cx="70" cy="70" r="${r}" fill="none" stroke="${v.color}" stroke-width="16" stroke-dasharray="${S}" stroke-dashoffset="${A}" stroke-linecap="butt" transform="rotate(-90 70 70)"/>`}).join("");return`
    <div class="donut-layout">
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 140 140" class="donut-svg">
          <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="16" />
          ${y}
        </svg>
        <div class="donut-center">
          <strong>${k(n)}</strong>
          <span>SKUs</span>
        </div>
      </div>
      <div class="donut-legend">
        ${p.map(v=>`
            <div class="legend-item">
              <span class="legend-left">
                <span class="color-dot" style="background:${v.color}"></span>
                ${v.label}
              </span>
              <strong>${k(v.count)}</strong>
            </div>
          `).join("")}
      </div>
    </div>
  `}let C=null;function E(){const t=document.getElementById("modal-root");t&&(t.innerHTML=""),C&&(document.removeEventListener("keydown",C),C=null)}function T({title:t,subtitle:e="",bodyHtml:a,size:n="md",onMount:s}){E();const o=document.getElementById("modal-root");if(!o)return;o.innerHTML=`
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-dialog modal-${n}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-header">
          <div>
            <h2 id="modal-title" class="modal-title">${d(t)}</h2>
            ${e?`<p class="modal-subtitle">${d(e)}</p>`:""}
          </div>
          <button type="button" class="icon-btn" data-modal-close aria-label="Close modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">${a}</div>
      </div>
    </div>
  `;const i=o.querySelector("[data-modal-backdrop]");i.addEventListener("click",r=>{r.target===i&&E()}),o.querySelectorAll("[data-modal-close]").forEach(r=>{r.addEventListener("click",E)}),C=r=>{r.key==="Escape"&&E()},document.addEventListener("keydown",C),typeof s=="function"&&s(o.querySelector(".modal-dialog"),E)}async function dt(t){const e=U(),a={pageNumber:1,pageSize:8,searchName:"",searchSku:"",categoryId:"",stockStatus:"",sortBy:"newest"};let n=[],s={items:[],totalCount:0,totalPages:1,pageNumber:1};t.innerHTML=`
    <div class="page-header">
      <div>
        <h1>Products Catalog</h1>
        <p class="muted">Manage SKUs, pricing, thresholds, and real-time stock quantities.</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" id="export-csv-btn">Export CSV</button>
        ${e?'<button type="button" class="btn btn-primary" id="new-product-btn">+ Add Product</button>':""}
      </div>
    </div>

    <section class="card stack-md">
      <div class="filters-bar">
        <input type="search" id="filter-name" class="input" placeholder="Search product name..." />
        <input type="search" id="filter-sku" class="input" placeholder="Search SKU..." />
        <select id="filter-category" class="input">
          <option value="">All Categories</option>
        </select>
        <select id="filter-status" class="input">
          <option value="">All Stock States</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <select id="filter-sort" class="input">
          <option value="newest">Sort: Newest</option>
          <option value="name">Sort: Name (A-Z)</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="stock_asc">Stock: Low to High</option>
          <option value="stock_desc">Stock: High to Low</option>
        </select>
      </div>

      <div id="products-table-wrap">
        <div class="loading-panel">Loading products...</div>
      </div>
    </section>
  `;const o=t.querySelector("#products-table-wrap"),i=t.querySelector("#filter-category"),r=async()=>{try{n=await h.getCategories(),i.innerHTML='<option value="">All Categories</option>'+n.map(l=>`<option value="${l.id}">${d(l.name)}</option>`).join("")}catch{n=[]}},c=async()=>{try{s=await h.getProducts(a),p()}catch(l){o.innerHTML=`<div class="empty-state"><p>${d(l.message)}</p></div>`,b(l.message,"error")}},p=()=>{const{items:l,totalCount:S,totalPages:A,pageNumber:M}=s;if(!l||l.length===0){o.innerHTML=`
        <div class="empty-state">
          <h3>No matching products</h3>
          <p class="muted">Try adjusting your search or filter criteria.</p>
        </div>
      `;return}o.innerHTML=`
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Product / SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${l.map(m=>`
              <tr>
                <td>
                  <div class="cell-title">${d(m.name)}</div>
                  <div class="cell-sub"><code>${d(m.sku)}</code></div>
                </td>
                <td>${d(m.categoryName)}</td>
                <td>${j(m.price)}</td>
                <td>
                  <strong>${k(m.quantityInStock)}</strong>
                  <span class="muted">units</span>
                </td>
                <td>${W(m)}</td>
                <td class="text-right">
                  <div class="row-actions">
                    <button type="button" class="btn btn-xs btn-ghost" data-history="${m.id}">History</button>
                    ${e?`
                        <button type="button" class="btn btn-xs btn-success-soft" data-stock-in="${m.id}">+ In</button>
                        <button type="button" class="btn btn-xs btn-warning-soft" data-stock-out="${m.id}">- Out</button>
                        <button type="button" class="btn btn-xs btn-secondary" data-edit="${m.id}">Edit</button>
                        <button type="button" class="btn btn-xs btn-danger-soft" data-delete="${m.id}">Delete</button>
                      `:""}
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar">
        <span class="muted">Showing ${l.length} of ${k(S)} products &middot; Page ${M} of ${Math.max(1,A)}</span>
        <div class="pagination-btns">
          <button type="button" class="btn btn-xs btn-secondary" id="prev-page" ${M<=1?"disabled":""}>Previous</button>
          <button type="button" class="btn btn-xs btn-secondary" id="next-page" ${M>=A?"disabled":""}>Next</button>
        </div>
      </div>
    `,o.querySelector("#prev-page").addEventListener("click",()=>{a.pageNumber>1&&(a.pageNumber-=1,c())}),o.querySelector("#next-page").addEventListener("click",()=>{a.pageNumber<A&&(a.pageNumber+=1,c())}),o.querySelectorAll("[data-history]").forEach(m=>{m.addEventListener("click",()=>{const f=l.find($=>$.id===m.dataset.history);f&&ut(f)})}),e&&(o.querySelectorAll("[data-stock-in]").forEach(m=>{m.addEventListener("click",()=>{const f=l.find($=>$.id===m.dataset.stockIn);f&&D(f,"in",c)})}),o.querySelectorAll("[data-stock-out]").forEach(m=>{m.addEventListener("click",()=>{const f=l.find($=>$.id===m.dataset.stockOut);f&&D(f,"out",c)})}),o.querySelectorAll("[data-edit]").forEach(m=>{m.addEventListener("click",()=>{const f=l.find($=>$.id===m.dataset.edit);f&&K(f,n,c)})}),o.querySelectorAll("[data-delete]").forEach(m=>{m.addEventListener("click",()=>{const f=l.find($=>$.id===m.dataset.delete);f&&lt(f,c)})}))};let u=null;const y=()=>{clearTimeout(u),u=setTimeout(()=>{a.pageNumber=1,c()},250)};t.querySelector("#filter-name").addEventListener("input",l=>{a.searchName=l.target.value,y()}),t.querySelector("#filter-sku").addEventListener("input",l=>{a.searchSku=l.target.value,y()}),i.addEventListener("change",l=>{a.categoryId=l.target.value,a.pageNumber=1,c()}),t.querySelector("#filter-status").addEventListener("change",l=>{a.stockStatus=l.target.value,a.pageNumber=1,c()}),t.querySelector("#filter-sort").addEventListener("change",l=>{a.sortBy=l.target.value,a.pageNumber=1,c()}),t.querySelector("#export-csv-btn").addEventListener("click",()=>{const l=s.items||[];if(l.length===0){b("No products to export.","warning");return}ot(`inventory-page-${s.pageNumber}.csv`,["Name","SKU","Category","Price","QuantityInStock","LowStockThreshold","UpdatedAt"],l.map(S=>[S.name,S.sku,S.categoryName,S.price,S.quantityInStock,S.lowStockThreshold,S.updatedAt])),b("CSV exported.","success")});const v=t.querySelector("#new-product-btn");v&&v.addEventListener("click",()=>K(null,n,c)),await r(),await c()}function D(t,e,a){const n=e==="in";T({title:n?`Add Stock — ${t.name}`:`Remove Stock — ${t.name}`,subtitle:`SKU: ${t.sku} · Current stock: ${t.quantityInStock} units`,bodyHtml:`
      <form id="stock-op-form" class="stack-md">
        <label class="field">
          <span>Quantity</span>
          <input type="number" name="quantity" min="1" ${n?"":`max="${t.quantityInStock}"`} value="1" required />
        </label>
        <label class="field">
          <span>Movement Notes</span>
          <textarea name="notes" rows="3" maxlength="500" placeholder="${n?"e.g. Supplier shipment #402":"e.g. Dispatched to order #118"}"></textarea>
        </label>
        <div id="stock-op-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn ${n?"btn-primary":"btn-danger"}" id="stock-op-submit">
            ${n?"Confirm Stock In":"Confirm Stock Out"}
          </button>
        </div>
      </form>
    `,onMount:(s,o)=>{const i=s.querySelector("#stock-op-form"),r=s.querySelector("#stock-op-error"),c=s.querySelector("#stock-op-submit");i.addEventListener("submit",async p=>{p.preventDefault(),r.classList.add("hidden"),c.disabled=!0;const u=new FormData(i),y=Number(u.get("quantity")),v=String(u.get("notes")||"").trim();try{n?(await h.addStock(t.id,y,v),b(`Added ${y} units to ${t.name}.`,"success")):(await h.removeStock(t.id,y,v),b(`Removed ${y} units from ${t.name}.`,"success")),o(),a&&await a()}catch(l){r.textContent=l.message,r.classList.remove("hidden"),c.disabled=!1}})}})}function K(t,e,a){const n=!!t;if(e.length===0){b("Create at least one category before adding a product.","warning");return}T({title:n?`Edit ${t.name}`:"Create New Product",subtitle:n?`SKU: ${t.sku}`:"Add a new SKU to the inventory catalog.",bodyHtml:`
      <form id="product-form" class="stack-md">
        <div class="form-grid-2">
          <label class="field">
            <span>Product Name</span>
            <input type="text" name="name" value="${d((t==null?void 0:t.name)||"")}" required maxlength="150" />
          </label>
          <label class="field">
            <span>SKU</span>
            <input type="text" name="sku" value="${d((t==null?void 0:t.sku)||"")}" required maxlength="50" />
          </label>
        </div>

        <div class="form-grid-2">
          <label class="field">
            <span>Category</span>
            <select name="categoryId" required>
              ${e.map(s=>`<option value="${s.id}" ${s.id===(t==null?void 0:t.categoryId)?"selected":""}>${d(s.name)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>Unit Price ($)</span>
            <input type="number" name="price" step="0.01" min="0" value="${t?t.price:"0.00"}" required />
          </label>
        </div>

        <div class="form-grid-2">
          ${n?"":`
              <label class="field">
                <span>Opening Stock</span>
                <input type="number" name="quantityInStock" min="0" value="0" required />
              </label>
            `}
          <label class="field">
            <span>Low Stock Alert Threshold</span>
            <input type="number" name="lowStockThreshold" min="0" value="${t?t.lowStockThreshold:10}" required />
          </label>
        </div>

        <label class="field">
          <span>Description</span>
          <textarea name="description" rows="3" maxlength="1000">${d((t==null?void 0:t.description)||"")}</textarea>
        </label>

        <div id="product-form-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn btn-primary" id="product-form-submit">
            ${n?"Save Changes":"Create Product"}
          </button>
        </div>
      </form>
    `,onMount:(s,o)=>{const i=s.querySelector("#product-form"),r=s.querySelector("#product-form-error"),c=s.querySelector("#product-form-submit");i.addEventListener("submit",async p=>{p.preventDefault(),r.classList.add("hidden"),c.disabled=!0;const u=new FormData(i),y={name:String(u.get("name")||"").trim(),sku:String(u.get("sku")||"").trim(),categoryId:String(u.get("categoryId")||""),price:Number(u.get("price")),lowStockThreshold:Number(u.get("lowStockThreshold")),description:String(u.get("description")||"").trim()};try{n?(await h.updateProduct(t.id,y),b("Product updated.","success")):(y.quantityInStock=Number(u.get("quantityInStock")),await h.createProduct(y),b("Product created.","success")),o(),await a()}catch(v){r.textContent=v.message,r.classList.remove("hidden"),c.disabled=!1}})}})}function lt(t,e){T({title:"Delete Product",subtitle:"This performs a soft delete while preserving historical stock audit records.",size:"sm",bodyHtml:`
      <p>Are you sure you want to delete <strong>${d(t.name)}</strong> (<code>${d(t.sku)}</code>)?</p>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="button" class="btn btn-danger" id="confirm-delete-btn">Delete Product</button>
      </div>
    `,onMount:(a,n)=>{const s=a.querySelector("#confirm-delete-btn");s.addEventListener("click",async()=>{s.disabled=!0;try{await h.deleteProduct(t.id),b(`Deleted ${t.name}.`,"success"),n(),await e()}catch(o){b(o.message,"error"),s.disabled=!1}})}})}async function ut(t){T({title:`Audit History — ${t.name}`,subtitle:`SKU: ${t.sku} · Current Stock: ${t.quantityInStock} units`,size:"lg",bodyHtml:'<div class="loading-panel">Loading transaction history...</div>',onMount:async e=>{const a=e.querySelector(".modal-body");try{const n=await h.getProductTransactions(t.id);if(!n||n.length===0){a.innerHTML='<div class="empty-inline">No stock movements recorded for this product.</div>';return}a.innerHTML=`
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Balance After</th>
                  <th>Performed By</th>
                  <th>Notes</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                ${n.map(s=>{const o=s.type===1||s.typeName==="StockIn";return`
                    <tr>
                      <td><span class="tx-pill ${o?"tx-in":"tx-out"}">${o?"Stock In":"Stock Out"}</span></td>
                      <td><strong>${o?"+":"-"}${s.quantity}</strong></td>
                      <td>${s.balanceAfter}</td>
                      <td>${d(s.performedBy)}</td>
                      <td>${d(s.notes||"—")}</td>
                      <td class="muted">${P(s.createdAt)}</td>
                    </tr>
                  `}).join("")}
              </tbody>
            </table>
          </div>
        `}catch(n){a.innerHTML=`<div class="form-error">${d(n.message)}</div>`}}})}async function pt(t){t.innerHTML=`
    <div class="page-header">
      <div>
        <h1>Inventory Overview</h1>
        <p class="muted">Live stock valuation, threshold alerts, and recent warehouse activity.</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" id="refresh-dashboard-btn">Refresh</button>
        <button type="button" class="btn btn-primary" id="goto-products-btn">Browse Products</button>
      </div>
    </div>
    <div id="dashboard-content" class="loading-panel">Loading dashboard analytics...</div>
  `,t.querySelector("#goto-products-btn").addEventListener("click",()=>{L({activeTab:"products"})});const e=async()=>{const a=t.querySelector("#dashboard-content");try{const n=await h.getDashboardSummary();L({dashboard:n}),mt(a,n,e)}catch(n){a.innerHTML=`<div class="empty-state"><p>${d(n.message)}</p></div>`,b(n.message,"error")}};t.querySelector("#refresh-dashboard-btn").addEventListener("click",e),await e()}function mt(t,e,a){const n=U();t.className="stack-lg",t.innerHTML=`
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Inventory Value</span>
        <strong class="kpi-value">${j(e.totalInventoryValue)}</strong>
        <span class="kpi-sub">${k(e.totalUnitsInStock)} total units in stock</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Active Products</span>
        <strong class="kpi-value">${k(e.totalProducts)}</strong>
        <span class="kpi-sub">Across ${k(e.totalCategories)} categories</span>
      </div>
      <div class="kpi-card kpi-warn">
        <span class="kpi-label">Low Stock Alerts</span>
        <strong class="kpi-value">${k(e.lowStockCount)}</strong>
        <span class="kpi-sub">At or below threshold</span>
      </div>
      <div class="kpi-card kpi-danger">
        <span class="kpi-label">Out of Stock</span>
        <strong class="kpi-value">${k(e.outOfStockCount)}</strong>
        <span class="kpi-sub">Immediate restock needed</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <h3>Valuation by Category</h3>
            <p class="muted">Stock value and unit distribution</p>
          </div>
        </div>
        ${it(e.categoryBreakdown)}
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Stock Health Breakdown</h3>
            <p class="muted">SKU availability ratio</p>
          </div>
        </div>
        ${ct(e)}
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <h3>Restock Attention Required</h3>
            <p class="muted">Lowest-stock SKUs across the catalog</p>
          </div>
        </div>
        ${e.lowStockProducts.length===0?'<div class="empty-inline">All products are comfortably stocked above their thresholds.</div>':`
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Stock</th>
                    <th>Status</th>
                    ${n?'<th class="text-right">Action</th>':""}
                  </tr>
                </thead>
                <tbody>
                  ${e.lowStockProducts.map(o=>`
                    <tr>
                      <td>
                        <div class="cell-title">${d(o.name)}</div>
                        <div class="cell-sub"><code>${d(o.sku)}</code> &middot; ${d(o.categoryName)}</div>
                      </td>
                      <td><strong>${o.quantityInStock}</strong> <span class="muted">/ ${o.lowStockThreshold}</span></td>
                      <td>${W(o)}</td>
                      ${n?`<td class="text-right">
                              <button type="button" class="btn btn-xs btn-secondary" data-quick-restock="${o.id}">+ Restock</button>
                            </td>`:""}
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `}
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Recent Stock Movements</h3>
            <p class="muted">Latest audit trail entries</p>
          </div>
          <button type="button" class="btn btn-xs btn-ghost" id="view-all-tx-btn">View All</button>
        </div>
        ${e.recentTransactions.length===0?'<div class="empty-inline">No stock transactions recorded yet.</div>':`
            <div class="activity-list">
              ${e.recentTransactions.map(o=>{const i=o.type===1||o.typeName==="StockIn";return`
                    <div class="activity-item">
                      <span class="tx-pill ${i?"tx-in":"tx-out"}">${i?"+":"-"}${o.quantity}</span>
                      <div class="activity-body">
                        <div class="activity-title">
                          <strong>${d(o.productName||"Product")}</strong>
                          <span class="muted">(${d(o.productSku||"")})</span>
                        </div>
                        <div class="activity-meta">
                          ${d(o.notes||(i?"Stock added":"Stock removed"))} &middot;
                          by <strong>${d(o.performedBy)}</strong> &middot;
                          ${st(o.createdAt)}
                        </div>
                      </div>
                      <span class="tx-balance">Bal: ${o.balanceAfter}</span>
                    </div>
                  `}).join("")}
            </div>
          `}
      </section>
    </div>
  `;const s=t.querySelector("#view-all-tx-btn");s&&s.addEventListener("click",()=>L({activeTab:"transactions"})),t.querySelectorAll("[data-quick-restock]").forEach(o=>{o.addEventListener("click",()=>{const i=e.lowStockProducts.find(r=>r.id===o.dataset.quickRestock);i&&D(i,"in",a)})})}async function bt(t){const e=U();t.innerHTML=`
    <div class="page-header">
      <div>
        <h1>Categories</h1>
        <p class="muted">Organize inventory items into logical product lines.</p>
      </div>
      <div class="page-actions">
        ${e?'<button type="button" class="btn btn-primary" id="new-category-btn">+ Add Category</button>':""}
      </div>
    </div>
    <div id="categories-grid-wrap" class="loading-panel">Loading categories...</div>
  `;const a=t.querySelector("#categories-grid-wrap"),n=async()=>{try{const o=await h.getCategories();if(!o||o.length===0){a.className="",a.innerHTML='<div class="empty-state"><h3>No categories yet</h3></div>';return}a.className="category-grid",a.innerHTML=o.map(i=>`
          <article class="card category-card">
            <div class="category-card-top">
              <div>
                <h3>${d(i.name)}</h3>
                <span class="badge badge-neutral">${k(i.productCount)} products</span>
              </div>
              ${e?`
                  <div class="row-actions">
                    <button type="button" class="btn btn-xs btn-secondary" data-edit-cat="${i.id}">Edit</button>
                    <button type="button" class="btn btn-xs btn-danger-soft" data-del-cat="${i.id}">Delete</button>
                  </div>
                `:""}
            </div>
            <p class="muted category-desc">${d(i.description||"No description provided.")}</p>
            <div class="category-foot muted">Updated ${P(i.updatedAt)}</div>
          </article>
        `).join(""),e&&(a.querySelectorAll("[data-edit-cat]").forEach(i=>{i.addEventListener("click",()=>{const r=o.find(c=>c.id===i.dataset.editCat);r&&_(r,n)})}),a.querySelectorAll("[data-del-cat]").forEach(i=>{i.addEventListener("click",()=>{const r=o.find(c=>c.id===i.dataset.delCat);r&&vt(r,n)})}))}catch(o){a.className="",a.innerHTML=`<div class="empty-state"><p>${d(o.message)}</p></div>`,b(o.message,"error")}},s=t.querySelector("#new-category-btn");s&&s.addEventListener("click",()=>_(null,n)),await n()}function _(t,e){const a=!!t;T({title:a?`Edit ${t.name}`:"Create Category",size:"sm",bodyHtml:`
      <form id="category-form" class="stack-md">
        <label class="field">
          <span>Category Name</span>
          <input type="text" name="name" value="${d((t==null?void 0:t.name)||"")}" required maxlength="100" />
        </label>
        <label class="field">
          <span>Description</span>
          <textarea name="description" rows="3" maxlength="500">${d((t==null?void 0:t.description)||"")}</textarea>
        </label>
        <div id="cat-form-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn btn-primary" id="cat-form-submit">
            ${a?"Save Changes":"Create Category"}
          </button>
        </div>
      </form>
    `,onMount:(n,s)=>{const o=n.querySelector("#category-form"),i=n.querySelector("#cat-form-error"),r=n.querySelector("#cat-form-submit");o.addEventListener("submit",async c=>{c.preventDefault(),i.classList.add("hidden"),r.disabled=!0;const p=new FormData(o),u={name:String(p.get("name")||"").trim(),description:String(p.get("description")||"").trim()};try{a?(await h.updateCategory(t.id,u),b("Category updated.","success")):(await h.createCategory(u),b("Category created.","success")),s(),await e()}catch(y){i.textContent=y.message,i.classList.remove("hidden"),r.disabled=!1}})}})}function vt(t,e){T({title:"Delete Category",size:"sm",bodyHtml:`
      <p>Are you sure you want to delete <strong>${d(t.name)}</strong>?</p>
      <div id="del-cat-error" class="form-error hidden"></div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="button" class="btn btn-danger" id="confirm-del-cat">Delete Category</button>
      </div>
    `,onMount:(a,n)=>{const s=a.querySelector("#confirm-del-cat"),o=a.querySelector("#del-cat-error");s.addEventListener("click",async()=>{o.classList.add("hidden"),s.disabled=!0;try{await h.deleteCategory(t.id),b(`Deleted ${t.name}.`,"success"),n(),await e()}catch(i){o.textContent=i.message,o.classList.remove("hidden"),s.disabled=!1}})}})}async function gt(t){const e={pageNumber:1,pageSize:12,type:""};t.innerHTML=`
    <div class="page-header">
      <div>
        <h1>Stock Movement Ledger</h1>
        <p class="muted">Complete immutable audit trail of every stock-in and stock-out event.</p>
      </div>
      <div class="page-actions">
        <select id="tx-type-filter" class="input">
          <option value="">All Movements</option>
          <option value="1">Stock In Only</option>
          <option value="2">Stock Out Only</option>
        </select>
      </div>
    </div>

    <section class="card">
      <div id="tx-table-wrap" class="loading-panel">Loading stock transactions...</div>
    </section>
  `;const a=t.querySelector("#tx-table-wrap"),n=async()=>{try{const s=await h.getTransactions(e),{items:o,totalCount:i,totalPages:r,pageNumber:c}=s;if(!o||o.length===0){a.innerHTML='<div class="empty-state"><h3>No stock transactions found</h3></div>';return}a.innerHTML=`
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Movement</th>
                <th>Quantity</th>
                <th>Balance After</th>
                <th>Performed By</th>
                <th>Notes</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              ${o.map(p=>{const u=p.type===1||p.typeName==="StockIn";return`
                    <tr>
                      <td>
                        <div class="cell-title">${d(p.productName||"Product")}</div>
                        <div class="cell-sub"><code>${d(p.productSku||"")}</code></div>
                      </td>
                      <td><span class="tx-pill ${u?"tx-in":"tx-out"}">${u?"Stock In":"Stock Out"}</span></td>
                      <td><strong>${u?"+":"-"}${k(p.quantity)}</strong></td>
                      <td>${k(p.balanceAfter)}</td>
                      <td>${d(p.performedBy)}</td>
                      <td>${d(p.notes||"—")}</td>
                      <td class="muted">${P(p.createdAt)}</td>
                    </tr>
                  `}).join("")}
            </tbody>
          </table>
        </div>
        <div class="pagination-bar">
          <span class="muted">Showing ${o.length} of ${k(i)} records &middot; Page ${c} of ${Math.max(1,r)}</span>
          <div class="pagination-btns">
            <button type="button" class="btn btn-xs btn-secondary" id="tx-prev" ${c<=1?"disabled":""}>Previous</button>
            <button type="button" class="btn btn-xs btn-secondary" id="tx-next" ${c>=r?"disabled":""}>Next</button>
          </div>
        </div>
      `,a.querySelector("#tx-prev").addEventListener("click",()=>{e.pageNumber>1&&(e.pageNumber-=1,n())}),a.querySelector("#tx-next").addEventListener("click",()=>{e.pageNumber<r&&(e.pageNumber+=1,n())})}catch(s){a.innerHTML=`<div class="empty-state"><p>${d(s.message)}</p></div>`,b(s.message,"error")}};t.querySelector("#tx-type-filter").addEventListener("change",s=>{e.type=s.target.value,e.pageNumber=1,n()}),await n()}const ht=[{id:"dashboard",label:"Overview",icon:"M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"},{id:"products",label:"Products",icon:"M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"},{id:"categories",label:"Categories",icon:"M4 6h16M4 12h16M4 18h10"},{id:"transactions",label:"Audit Log",icon:"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"}];tt(()=>{B(null),b("Your session expired. Please sign in again.","warning")});const w=document.getElementById("app");document.documentElement.setAttribute("data-theme",Q().theme);let I=null,x=null;function Y(){const t=Q();if(!t.auth){I=null,x=null,rt(w);return}const e=!w.querySelector(".app-shell"),a=I!==t.auth.token,n=x!==t.activeTab;if(e||a){I=t.auth.token,yt(t),z(t.activeTab),x=t.activeTab;return}n&&(x=t.activeTab,ft(t.activeTab),z(t.activeTab))}function yt(t){const e=(t.auth.fullName||t.auth.username||"U").split(" ").map(a=>a[0]).slice(0,2).join("").toUpperCase();w.innerHTML=`
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-icon">SP</div>
          <div>
            <strong>StockPulse</strong>
            <span>Inventory OS</span>
          </div>
        </div>

        <nav class="sidebar-nav" aria-label="Main navigation">
          ${ht.map(a=>`
            <button type="button" class="nav-link ${t.activeTab===a.id?"active":""}" data-nav="${a.id}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="${a.icon}"/>
              </svg>
              <span>${a.label}</span>
            </button>
          `).join("")}
        </nav>

        <div class="sidebar-footer">
          <a href="/swagger/index.html" target="_blank" rel="noopener noreferrer" class="swagger-link">
            API Docs (Swagger) &nearr;
          </a>
          <button type="button" class="btn btn-secondary btn-block" id="theme-toggle-btn">
            Toggle Theme
          </button>
          <div class="user-card">
            <div class="avatar">${d(e)}</div>
            <div class="user-meta">
              <strong>${d(t.auth.fullName||t.auth.username)}</strong>
              <span class="role-pill ${t.auth.role==="Admin"?"role-admin":""}">${d(t.auth.role)}</span>
            </div>
            <button type="button" class="icon-btn" id="logout-btn" title="Sign out" aria-label="Sign out">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <div id="view-container"></div>
      </main>
    </div>
  `,w.querySelectorAll("[data-nav]").forEach(a=>{a.addEventListener("click",()=>{L({activeTab:a.dataset.nav})})}),w.querySelector("#theme-toggle-btn").addEventListener("click",at),w.querySelector("#logout-btn").addEventListener("click",()=>{B(null),b("Signed out.","info")})}function ft(t){w.querySelectorAll("[data-nav]").forEach(e=>{e.classList.toggle("active",e.dataset.nav===t)})}function z(t){const e=document.getElementById("view-container");if(e)switch(t){case"products":dt(e);break;case"categories":bt(e);break;case"transactions":gt(e);break;default:pt(e);break}}et(Y);Y();
