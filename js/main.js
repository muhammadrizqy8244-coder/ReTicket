"use strict";
/* ReTicket - main.js
   Semua logika halaman. Halaman dipilih lewat atribut data-page di <body>.
   Data tersimpan di LocalStorage: users, session, tickets, orders, sold. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=document.body.dataset.base||"",PG=document.body.dataset.page,q=new URLSearchParams(location.search);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rp=n=>"Rp"+Number(n).toLocaleString("id-ID");
const fmtDate=d=>new Date(d+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
const href=p=>p==="index"?B+"index.html":B+"pages/"+p+".html";
const me=()=>store.get("session",null);
const allTickets=()=>[...store.get("tickets",[]),...TICKETS];
const isSold=id=>store.get("sold",[]).includes(id);
const badge=s=>`<span class="badge ${s}">${s}</span>`;
const app=$("#app"),R={};
// Akun demo
if(!store.get("users",null))store.set("users",[{name:"Demo User",email:"demo@reticket.id",pass:"demo1234",phone:"081200000000"}]);

function toast(m){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";document.body.appendChild(t)}t.textContent=m;t.className="show";clearTimeout(t._t);t._t=setTimeout(()=>t.className="",2600)}
function modal(html){const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="mb" role="dialog" aria-modal="true">${html}</div>`;m.onclick=e=>{if(e.target===m)m.remove()};document.body.appendChild(m);return m}

// Poster dibuat sebagai gambar SVG (tidak perlu internet)
function poster(t){const s=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${t.h},70%,45%)'/><stop offset='1' stop-color='hsl(${(t.h+60)%360},60%,14%)'/></linearGradient></defs><rect width='300' height='400' fill='url(#g)'/><circle cx='225' cy='95' r='72' fill='white' fill-opacity='.12'/><circle cx='225' cy='95' r='36' fill='white' fill-opacity='.14'/><text x='22' y='318' font-family='Arial' font-weight='800' font-size='30' fill='white'>${esc(t.artist)}</text><text x='22' y='348' font-family='Arial' font-size='16' fill='white' fill-opacity='.85'>${esc(t.name)}</text></svg>`;return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}
function card(t){const st=isSold(t.id)?"Sold":t.status;return`<a class="card" href="${href("detail")}?id=${t.id}"><div class="ph"><img src="${poster(t)}" alt="Poster ${esc(t.name)}" loading="lazy">${badge(st)}</div><div class="cb"><h3>${esc(t.name)}</h3><p class="mut">${esc(t.artist)}</p><p class="mut sm">${esc(t.city)}, ${fmtDate(t.date)}</p><div class="pr"><b>${rp(t.price)}</b><s>${rp(t.orig)}</s></div></div></a>`}

// Navbar + footer
function layout(){const u=me();
$("#nav").innerHTML=`<header class="nav"><div class="wrap nb"><a class="logo" href="${href("index")}">Re<span>Ticket</span></a><button class="burger" aria-label="Buka menu" aria-expanded="false">☰</button><nav class="links" id="links"><a href="${href("explore")}">Explore</a><a href="${href("sell")}">Jual tiket</a>${u?`<a href="${href("dashboard")}">Dashboard</a><a href="${href("transactions")}">Transaksi</a><a href="${href("profile")}">${esc(u.name.split(" ")[0])}</a><button class="btn ghost sm" id="logout">Keluar</button>`:`<a href="${href("login")}">Masuk</a><a class="btn sm" href="${href("register")}">Daftar</a>`}</nav></div></header>`;
$(".burger").onclick=e=>{const o=$("#links").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)};
const lo=$("#logout");if(lo)lo.onclick=()=>{store.set("session",null);location.href=href("index")};
$$("#links a").forEach(a=>{if(a.href===location.href.split("?")[0])a.classList.add("on")});
$("#foot").innerHTML=`<footer><div class="wrap fb"><div><div class="logo">Re<span>Ticket</span></div><p>Project akademik. Semua data dan transaksi hanyalah simulasi.</p></div><nav><a href="${href("explore")}">Explore</a><a href="${href("sell")}">Jual tiket</a><a href="${href("login")}">Masuk</a></nav></div></footer>`}

// Helper form
const field=(id,l,type="text",ex="")=>`<label class="fld" for="${id}">${l}<input id="${id}" name="${id}" type="${type}" ${ex}><small class="err" id="e-${id}"></small></label>`;
const setErr=(id,m)=>{$("#e-"+id).textContent=m||"";return!m};
const val=id=>$("#"+id).value.trim();

// ---------- HOME ----------
R.home=()=>{const v=allTickets().filter(t=>t.status==="Verified"&&!isSold(t.id));
const sec=(t,s,l)=>`<section class="wrap sec"><div class="sh"><h2>${t}</h2>${l?`<a class="more" href="${href("explore")}">Lihat semua</a>`:""}</div><div class="grid">${s.map(card).join("")}</div></section>`;
const why=[["Bukti pembelian diperiksa","Penjual wajib mengunggah foto tiket dan bukti beli. Hanya tiket Verified yang bisa dibeli."],["Harga tetap wajar","Harga jual dibatasi maksimal 120% dari harga asli, jadi tidak ada harga calo."],["Alur jelas","Konfirmasi pesanan, bayar, lalu konfirmasi tiket diterima. Statusnya selalu terlihat."]];
app.innerHTML=`<section class="hero wrap"><div><h1>Tiket konser yang tak terpakai, siap dipakai orang lain.</h1><p class="lead">Beli dan jual tiket konser secondhand dengan bukti pembelian yang sudah diperiksa.</p><form class="search" id="hs"><input name="q" placeholder="Cari konser atau artis" aria-label="Cari konser atau artis"><button class="btn">Cari tiket</button></form></div><div class="stubs" aria-hidden="true">${v.slice(0,2).map((t,i)=>`<div class="stub s${i}"><img src="${poster(t)}" alt=""><div><b>${esc(t.artist)}</b><small>${esc(t.city)}</small></div></div>`).join("")}</div></section>`
+sec("Konser pilihan",v.slice(0,4),1)+sec("Tiket populer",[...v].sort((a,b)=>b.pop-a.pop).slice(0,4))+sec("Baru ditambahkan",[...v].sort((a,b)=>b.id-a.id).slice(0,4))
+`<section class="wrap sec"><h2 style="margin-bottom:20px">Kenapa ReTicket</h2><div class="why">${why.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>`;
$("#hs").onsubmit=e=>{e.preventDefault();location.href=href("explore")+"?q="+encodeURIComponent(e.target.q.value)}};

// ---------- EXPLORE ----------
R.explore=()=>{const all=allTickets().filter(t=>t.status==="Verified");
const opt=a=>[...new Set(a)].sort().map(c=>`<option>${esc(c)}</option>`).join("");
app.innerHTML=`<section class="wrap sec"><h1 class="ph1">Explore tiket</h1><form class="filters" id="f"><input id="fq" placeholder="Cari konser atau artis" aria-label="Cari" value="${esc(q.get("q")||"")}"><select id="fc" aria-label="Lokasi"><option value="">Semua lokasi</option>${opt(all.map(t=>t.city))}</select><select id="fk" aria-label="Kategori"><option value="">Semua kategori</option>${opt(all.map(t=>t.cat))}</select><select id="fp" aria-label="Harga"><option value="0">Semua harga</option><option value="1000000">Hingga Rp1 juta</option><option value="2500000">Hingga Rp2,5 juta</option><option value="5000000">Hingga Rp5 juta</option></select><select id="fs" aria-label="Urutkan"><option value="new">Terbaru</option><option value="low">Harga termurah</option></select></form><p class="mut" id="cnt"></p><div class="grid" id="g"></div></section>`;
const run=()=>{const k=val("fq").toLowerCase(),c=$("#fc").value,cat=$("#fk").value,p=+$("#fp").value;
let r=all.filter(t=>(!k||(t.name+" "+t.artist).toLowerCase().includes(k))&&(!c||t.city===c)&&(!cat||t.cat===cat)&&(!p||t.price<=p));
r.sort($("#fs").value==="low"?(a,b)=>a.price-b.price:(a,b)=>b.id-a.id);
$("#cnt").textContent=r.length+" tiket ditemukan";
$("#g").innerHTML=r.length?r.map(card).join(""):`<div class="empty" style="grid-column:1/-1">Tidak ada tiket yang cocok. Coba ubah kata kunci atau filter.</div>`};
$$("#f input,#f select").forEach(e=>e.addEventListener("input",run));$("#f").onsubmit=e=>e.preventDefault();run()};

// ---------- DETAIL + PEMBELIAN ----------
R.detail=()=>{const t=allTickets().find(x=>x.id===+q.get("id"));
if(!t){app.innerHTML=`<section class="wrap sec empty"><h1>Tiket tidak ditemukan</h1><a class="btn" href="${href("explore")}">Kembali ke Explore</a></section>`;return}
const sd=isSold(t.id),can=t.status==="Verified"&&!sd,disc=Math.round((1-t.price/t.orig)*100);
const vt=t.status==="Verified"?"Foto tiket dan bukti pembelian sudah diperiksa":t.status==="Pending"?"Menunggu pemeriksaan":"Ditolak";
app.innerHTML=`<section class="wrap sec dt"><img class="big" src="${poster(t)}" alt="Poster ${esc(t.name)}"><div class="info">${badge(sd?"Sold":t.status)}<h1>${esc(t.name)}</h1><p class="lead">${esc(t.artist)}</p><dl class="meta"><dt>Tanggal</dt><dd>${fmtDate(t.date)}</dd><dt>Lokasi</dt><dd>${esc(t.venue)}, ${esc(t.city)}</dd><dt>Kategori</dt><dd>${esc(t.cat)}</dd><dt>Harga asli</dt><dd>${rp(t.orig)}</dd><dt>Penjual</dt><dd>${esc(t.seller)}</dd><dt>Verifikasi</dt><dd>${vt}</dd></dl><div class="buy"><div><small class="mut">Harga jual</small><div class="big-p">${rp(t.price)}</div>${disc>0?`<small class="mut">Hemat ${disc}% dari harga asli</small>`:""}</div><button class="btn" id="buy" ${can?"":"disabled"}>${can?"Buy Now":sd?"Sudah terjual":"Belum bisa dibeli"}</button></div></div></section>`;
$("#buy").onclick=()=>buyFlow(t)};

function buyFlow(t){const u=me();
if(!u){location.href=href("login")+"?next=detail&id="+t.id;return}
if(t.sellerEmail===u.email){toast("Kamu tidak bisa membeli tiket milikmu sendiri");return}
const fee=Math.round(t.price*.05),total=t.price+fee;
const m=modal(`<h2>Konfirmasi pesanan</h2><div class="sum"><p>${esc(t.name)}<br><small class="mut">${esc(t.cat)}, ${fmtDate(t.date)}</small></p><div class="row"><span>Harga tiket</span><b>${rp(t.price)}</b></div><div class="row"><span>Biaya layanan 5%</span><b>${rp(fee)}</b></div><div class="row tot"><span>Total</span><b>${rp(total)}</b></div></div><div class="act"><button class="btn ghost" data-x>Batal</button><button class="btn" data-n>Lanjut ke pembayaran</button></div>`);
const bind=()=>$$("[data-x]",m).forEach(b=>b.onclick=()=>m.remove());bind();
$("[data-n]",m).onclick=()=>{$(".mb",m).innerHTML=`<h2>Simulasi pembayaran</h2><p class="mut">Tidak ada uang sungguhan yang dipindahkan.</p><div class="opts">${["Transfer Bank","E-Wallet","Kartu Kredit"].map((x,i)=>`<label class="opt"><input type="radio" name="pm" value="${x}" ${i?"":"checked"}>${x}</label>`).join("")}</div><div class="act"><button class="btn ghost" data-x>Batal</button><button class="btn" data-p>Bayar ${rp(total)}</button></div>`;bind();
$("[data-p]",m).onclick=e=>{e.target.disabled=true;e.target.textContent="Memproses...";
setTimeout(()=>{const o={id:"RT"+Date.now().toString().slice(-8),ticketId:t.id,name:t.name,artist:t.artist,total,method:$("input[name=pm]:checked",m).value,status:"Dibayar",buyer:u.email,date:new Date().toISOString()};
store.set("orders",[o,...store.get("orders",[])]);store.set("sold",[...store.get("sold",[]),t.id]);
$(".mb",m).innerHTML=`<h2>Pembayaran berhasil</h2><p>Pesanan <b>${o.id}</b> berstatus Dibayar. Konfirmasi setelah tiket kamu terima.</p><div class="act"><a class="btn" href="${href("transactions")}">Lihat transaksi</a></div>`;R.detail()},1200)}}}

// ---------- AUTH ----------
function login(u){store.set("session",{name:u.name,email:u.email,phone:u.phone||""});const n=q.get("next");
location.href=["sell","dashboard","profile","transactions","explore"].includes(n)?href(n):n==="detail"?href("detail")+"?id="+(+q.get("id")):href("dashboard")}
const mail=/^\S+@\S+\.\S+$/;
R.login=()=>{app.innerHTML=`<section class="wrap auth"><form class="panel" id="lf" novalidate><h1>Masuk</h1><p class="mut">Akun demo: demo@reticket.id / demo1234</p>${field("email","Email","email")}${field("pass","Kata sandi","password")}<button class="btn lg">Masuk</button><p class="mut">Belum punya akun? <a href="${href("register")}" style="color:var(--p2)">Daftar</a></p></form></section>`;
$("#lf").onsubmit=e=>{e.preventDefault();const em=val("email").toLowerCase(),pw=$("#pass").value;
let ok=setErr("email",mail.test(em)?"":"Masukkan email yang valid");ok=setErr("pass",pw?"":"Kata sandi wajib diisi")&&ok;if(!ok)return;
const u=store.get("users",[]).find(x=>x.email===em&&x.pass===pw);if(!u){setErr("pass","Email atau kata sandi salah");return}login(u)}};
R.register=()=>{app.innerHTML=`<section class="wrap auth"><form class="panel" id="rf" novalidate><h1>Buat akun</h1>${field("name","Nama lengkap")}${field("email","Email","email")}${field("pass","Kata sandi (min. 6 karakter)","password")}${field("pass2","Ulangi kata sandi","password")}<button class="btn lg">Daftar</button><p class="mut">Sudah punya akun? <a href="${href("login")}" style="color:var(--p2)">Masuk</a></p></form></section>`;
$("#rf").onsubmit=e=>{e.preventDefault();const em=val("email").toLowerCase(),us=store.get("users",[]);
let ok=setErr("name",val("name").length>=3?"":"Nama minimal 3 karakter");
ok=setErr("email",!mail.test(em)?"Masukkan email yang valid":us.some(x=>x.email===em)?"Email sudah terdaftar":"")&&ok;
ok=setErr("pass",$("#pass").value.length>=6?"":"Minimal 6 karakter")&&ok;
ok=setErr("pass2",$("#pass2").value===$("#pass").value?"":"Kata sandi tidak sama")&&ok;if(!ok)return;
const u={name:val("name"),email:em,pass:$("#pass").value,phone:""};store.set("users",[...us,u]);login(u)}};

// ---------- SELL ----------
R.sell=()=>{app.innerHTML=`<section class="wrap sec narrow"><h1 class="ph1">Jual tiket</h1><p class="mut" style="margin-bottom:20px">Tiketmu diperiksa dulu. Hanya tiket Verified yang tampil di Explore.</p><form class="panel" id="sf" novalidate><div class="two">${field("name","Nama konser")}${field("artist","Nama artis")}${field("venue","Lokasi (venue)")}${field("city","Kota")}${field("date","Tanggal","date")}<label class="fld" for="cat">Kategori tiket<select id="cat">${["Festival","VIP","CAT 1","CAT 2","Tribun"].map(c=>`<option>${c}</option>`).join("")}</select><small class="err"></small></label>${field("orig","Harga asli (Rp)","number","min=1")}${field("price","Harga jual (Rp)","number","min=1")}</div><p class="hint" id="hint">Harga jual maksimal 120% dari harga asli.</p>${field("photo","Foto tiket","file",'accept="image/*"')}${field("proof","Bukti pembelian asli","file",'accept="image/*,.pdf"')}<button class="btn lg">Ajukan tiket</button></form></section>`;
$("#orig").oninput=()=>{const o=+$("#orig").value;$("#hint").textContent=o>0?`Harga jual maksimal ${rp(Math.floor(o*1.2))} (120% dari harga asli).`:"Harga jual maksimal 120% dari harga asli."};
$("#sf").onsubmit=e=>{e.preventDefault();let ok=true;
["name","artist","venue","city"].forEach(id=>{ok=setErr(id,val(id)?"":"Wajib diisi")&&ok});
ok=setErr("date",val("date")?"":"Pilih tanggal")&&ok;
const o=+val("orig"),p=+val("price");
ok=setErr("orig",o>0?"":"Masukkan harga asli")&&ok;
ok=setErr("price",!(p>0)?"Masukkan harga jual":p>o*1.2?`Maksimal ${rp(Math.floor(o*1.2))} (120% harga asli)`:"")&&ok;
["photo","proof"].forEach(id=>{ok=setErr(id,$("#"+id).files.length?"":"File wajib diunggah")&&ok});
if(!ok)return;const u=me();
store.set("tickets",[{id:Date.now(),name:val("name"),artist:val("artist"),venue:val("venue"),city:val("city"),date:val("date"),cat:$("#cat").value,orig:o,price:p,status:"Pending",seller:u.name,sellerEmail:u.email,pop:0,h:Math.floor(Math.random()*360),photo:$("#photo").files[0].name,proof:$("#proof").files[0].name},...store.get("tickets",[])]);
location.href=href("dashboard")+"?new=1"}};

// ---------- DASHBOARD / TRANSAKSI / PROFIL ----------
const ordersTable=(list,act)=>list.length?`<div class="tw"><table><thead><tr><th>Pesanan</th><th>Konser</th><th>Total</th><th>Metode</th><th>Status</th>${act?"<th></th>":""}</tr></thead><tbody>${list.map(o=>`<tr><td>${o.id}<br><small class="mut">${new Date(o.date).toLocaleDateString("id-ID")}</small></td><td>${esc(o.name)}<br><small class="mut">${esc(o.artist)}</small></td><td>${rp(o.total)}</td><td>${o.method}</td><td>${badge(o.status)}</td>${act?`<td>${o.status==="Dibayar"?`<button class="btn sm" data-done="${o.id}">Tiket diterima</button>`:""}</td>`:""}</tr>`).join("")}</tbody></table></div>`:`<div class="empty">Belum ada transaksi. <br><a class="btn" href="${href("explore")}">Cari tiket</a></div>`;
R.dashboard=()=>{const u=me(),mine=store.get("tickets",[]).filter(t=>t.sellerEmail===u.email),ord=store.get("orders",[]).filter(o=>o.buyer===u.email);
if(q.get("new")){toast("Tiket diajukan dengan status Pending");history.replaceState(null,"",location.pathname)}
const st=[["Tiket dijual",mine.length],["Terverifikasi",mine.filter(t=>t.status==="Verified").length],["Pembelian",ord.length],["Total belanja",rp(ord.reduce((a,o)=>a+o.total,0))]];
app.innerHTML=`<section class="wrap sec dash"><h1 class="ph1">Halo, ${esc(u.name)}</h1><p class="mut">${esc(u.email)}</p><div class="stats">${st.map(([l,v])=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
<div class="sh"><h2 style="margin:0">Tiket yang saya jual</h2><a class="btn sm" href="${href("sell")}">Jual tiket</a></div>${mine.length?`<div class="tw"><table><thead><tr><th>Konser</th><th>Harga jual</th><th>Status</th><th>Simulasi admin</th></tr></thead><tbody>${mine.map(t=>`<tr><td>${esc(t.name)}<br><small class="mut">${esc(t.artist)}</small></td><td>${rp(t.price)}</td><td>${badge(t.status)}</td><td>${t.status==="Pending"?`<button class="btn sm" data-v="${t.id}:Verified">Verifikasi</button> <button class="btn ghost sm" data-v="${t.id}:Rejected">Tolak</button>`:""}</td></tr>`).join("")}</tbody></table></div><p class="mut sm">Kolom terakhir menggantikan peran admin supaya kamu bisa mencoba alur verifikasi.</p>`:`<div class="empty">Kamu belum menjual tiket.</div>`}
<h2>Transaksi terbaru</h2>${ordersTable(ord.slice(0,5))}</section>`;
$$("[data-v]").forEach(b=>b.onclick=()=>{const[id,s]=b.dataset.v.split(":");store.set("tickets",store.get("tickets",[]).map(t=>t.id===+id?{...t,status:s}:t));toast("Status diubah menjadi "+s);R.dashboard()})};
R.transactions=()=>{const u=me();app.innerHTML=`<section class="wrap sec"><h1 class="ph1">Riwayat transaksi</h1><div style="height:16px"></div>${ordersTable(store.get("orders",[]).filter(o=>o.buyer===u.email),1)}</section>`;
$$("[data-done]").forEach(b=>b.onclick=()=>{store.set("orders",store.get("orders",[]).map(o=>o.id===b.dataset.done?{...o,status:"Selesai"}:o));toast("Pesanan selesai");R.transactions()})};
R.profile=()=>{const u=me();app.innerHTML=`<section class="wrap auth"><form class="panel" id="pf" novalidate><h1>Profil</h1>${field("name","Nama lengkap","text",`value="${esc(u.name)}"`)}${field("email","Email","email",`value="${esc(u.email)}" disabled`)}${field("phone","Nomor telepon","tel",`value="${esc(u.phone||"")}"`)}<button class="btn lg">Simpan perubahan</button></form></section>`;
$("#pf").onsubmit=e=>{e.preventDefault();const ph=val("phone");
let ok=setErr("name",val("name").length>=3?"":"Nama minimal 3 karakter");ok=setErr("phone",!ph||/^[0-9+]{8,15}$/.test(ph)?"":"Gunakan 8-15 digit angka")&&ok;if(!ok)return;
const n={...u,name:val("name"),phone:ph};store.set("session",n);store.set("users",store.get("users",[]).map(x=>x.email===u.email?{...x,name:n.name,phone:ph}:x));toast("Profil tersimpan");layout()}};

// ---------- START ----------
if(["sell","dashboard","profile","transactions"].includes(PG)&&!me()){location.replace(href("login")+"?next="+PG)}
else{layout();R[PG]()}
