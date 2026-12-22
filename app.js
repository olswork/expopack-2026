const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const img=(n,alt='',cls='')=>`<img src="img/${n}.webp" alt="${alt}" class="${cls}">`;
const rp=v=>'Rp '+v.toLocaleString('id-ID');
const SHIP=15000;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const zoom=html=>`<div class="zoom">${html}</div>`;
/* ganti foto dengan cross-fade; klik beruntun selalu berakhir di pilihan terakhir */
function swapImg(el,src){
 el.dataset.next=src;
 if(still.matches||!el.animate){el.src=src;return}
 const out=el.animate({opacity:[1,0]},{duration:140,fill:'forwards'});
 out.onfinish=()=>{
  if(el.dataset.next===src)el.src=src;
  const show=()=>{out.cancel();el.animate({opacity:[0,1]},{duration:260})};
  el.decode?el.decode().then(show,show):show();
 };
}
const PRODUCTS={
 lace:{name:'Lace-Up Sneakers',price:350000,motifs:{A:'lace-a',B:'lace-b',C:'lace-c'},def:'A'},
 slip:{name:'Slip-On Leather',price:400000,motifs:{A:'slip-a',B:'slip-b',C:'slip-c'},def:'B'},
 high:{name:'High-Top Sneakers',price:400000,motifs:{A:'high-a',B:'high-b',C:'high-c'},def:'C'}
};
const price=(id,m)=>id==='slip'&&m==='B'?280000:PRODUCTS[id].price;
const ICON={
 cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 13h11l2-9H6"/>',
 user:'<circle cx="12" cy="8" r="5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 compass:'<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>',
 bag:'<path d="M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 leaf:'<path d="M5 19C4 9 11 4 20 4c1 10-6 17-15 15zM3 21c3-6 7-9 11-11"/>',
 back:'<path d="M19 12H5m6-7-7 7 7 7"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 7v6m0 4h.01"/>',
 chat:'<path d="M3 21l2-5a9 9 0 1 1 3 3z"/>',
 pin:'<path d="M12 22s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
 insta:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>',
 ruler:'<path d="M3 16 16 3l5 5L8 21zM7 12l2 2m1-5 2 2m1-5 2 2"/>',
 check:'<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
 hammer:'<path d="m14 7 5 5 2-2-6-6-5 1zM13 10l-9 9 2 2 9-9"/>'
};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const btn=(href,label,icon,cls='')=>`<a class="btn ${cls}" href="${href}">${icon?ic(icon):''}${label}</a>`;

/* penyimpanan keranjang (hanya di browser ini) */
let cart=[];
try{cart=JSON.parse(localStorage.getItem('dina-cart'))||[]}catch(e){}
const save=()=>{try{localStorage.setItem('dina-cart',JSON.stringify(cart))}catch(e){}header()};
let user=null;try{user=JSON.parse(localStorage.getItem('dina-user'))}catch(e){}
function onGoogle(res){
 const b=res.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
 const p=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
 user={name:p.name,email:p.email,picture:p.picture};try{localStorage.setItem('dina-user',JSON.stringify(user))}catch(e){}
 header();welcome();
}
function initGoogle(){
 const box=$('#gbtn');if(!box||!window.GOOGLE_CLIENT_ID)return;
 if(!window.google){const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=initGoogle;document.head.append(s);return}
 google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:onGoogle});
 box.innerHTML='';google.accounts.id.renderButton(box,{theme:'outline',size:'large',shape:'pill',text:'continue_with',width:Math.min(400,box.clientWidth)});
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const count=()=>cart.reduce((a,c)=>a+c.qty,0);
const subtotal=()=>cart.reduce((a,c)=>a+price(c.id,c.motif)*c.qty,0);
function add(id,motif,size){
 const f=cart.find(c=>c.id===id&&c.motif===motif&&c.size===size);
 f?f.qty++:cart.push({id,motif,size,qty:1});save();
 modal(`<div class="dialog small"><button class="close" aria-label="Tutup">×</button>${img(PRODUCTS[id].motifs[motif],'')}<h3>Masuk keranjang</h3><p>${PRODUCTS[id].name} · Ukuran ${size}</p>${btn('#/cart','Lihat Keranjang','cart','dark')}</div>`);
}
const dlg=$('#modal');
let closing=0,opener=null,downOnBackdrop=false;
function modal(html){
 clearTimeout(closing);dlg.classList.remove('closing');
 dlg.innerHTML=html;$('.close',dlg)?.addEventListener('click',()=>closeModal());
 const h=$('h3',dlg);if(h)dlg.setAttribute('aria-label',h.textContent);
 if(!dlg.open){opener=document.activeElement;dlg.showModal()}
 document.documentElement.classList.add('locked');
}
function closeModal(now){
 if(!dlg.open)return;
 clearTimeout(closing);
 const done=()=>{dlg.classList.remove('closing');dlg.close()};
 if(now||still.matches)return done();
 dlg.classList.add('closing');closing=setTimeout(done,180);
}
dlg.addEventListener('close',()=>{
 if(dlg.open)return;
 clearTimeout(closing);dlg.classList.remove('closing');document.documentElement.classList.remove('locked');
 (opener&&opener.isConnected?opener:$('#app')).focus({preventScroll:true});
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
dlg.addEventListener('pointerdown',e=>downOnBackdrop=e.target===dlg);
dlg.addEventListener('click',e=>{if(e.target===dlg&&downOnBackdrop)closeModal();else if(e.target.closest('a'))closeModal(true)});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#app').focus()});

let lastCount=count();
function header(){
 const [r,anchor]=route();
 const here=r==='home'?(anchor==='about'?'#/home/about':'#/'):'#/'+r;
 const link=([h,l])=>`<a href="${h}"${h===here?' aria-current="page"':''}>${l}</a>`;
 const nav=['register','success'].includes(r)?link(['#/','Home']):
  [['#/','Home'],['#/product','Product'],['#/home/about','About'],['#/packaging','Packaging']].map(link).join('');
 const n=count(),pop=n>lastCount?' class="pop"':'';lastCount=n;
 $('#header').innerHTML=`<a href="#/" class="brand">${img('logo','Dina Collection')}</a><nav>${nav}</nav><div class="tools"><a href="#/cart" aria-label="Keranjang${n?`, ${n} barang`:''}">${ic('cart')}${n?`<b${pop}>${n}</b>`:''}</a><a href="#/login" aria-label="Akun">${user?`<img class="ava" src="${esc(user.picture)}" alt="${esc(user.name)}" referrerpolicy="no-referrer">`:ic('user')}</a></div>`;
}
function footer(){
 $('#footer').innerHTML=`<div class="cols"><div class="about"><h4 class="spaced">DINA COLLECTION</h4><p>Bringing Nature into Every Step. Discover the beauty of nature through handmade ecoprint footwear.</p></div>
 <div><h4>Quick Links</h4><a href="#/">Home</a><a href="#/product">Product</a><a href="#/home/about">About</a><a href="#/packaging">Packaging</a></div>
 <div><h4>Contact Us</h4><a href="https://wa.me/6288226368757" target="_blank" rel="noopener">${ic('chat')}+62 882-2636-8757</a><p>${ic('pin')}<span>Jl. Kemayoran Masjid No.2, Surabaya, Indonesia</span></p></div>
 <div><h4>Follow Us</h4><a href="${esc(window.INSTAGRAM_URL||'https://www.instagram.com/')}" target="_blank" rel="noopener">${ic('insta')}Instagram</a></div></div>
 <div class="bottom"><span>© 2026 Dina Collection · Prototype tugas UAS, bukan toko sungguhan. Ulasan hanya contoh.</span><button id="top">${ic('back')}Back To Top</button></div>`;
 $('#top').onclick=()=>scrollTo({top:0,behavior:still.matches?'auto':'smooth'});
}

const TABS=[['Bagian luar','box-out','Kemasan luar Dina Collection yang memuat identitas merek, ilustrasi, dan informasi produk.'],
 ['Bagian dalam','box-in','Bagian dalam kotak menyimpan sepasang sepatu ecoprint beserta penjelasan motifnya.'],
 ['Interaktif','box-play','Bagian atas kotak jadi media ecoprint: susun daun di atas kain, lalu pukul dengan palu.']];
const packaging=()=>`<section class="white pack" id="packaging"><h2 class="big">More Than Just a Shoe Box</h2><p class="lead">Tidak hanya sebagai tempat penyimpanan sepatu, kemasan Dina Collection juga menghadirkan pengalaman kreatif melalui aktivitas ecoprint sederhana. Pembeli dapat mencoba membuat motif alami menggunakan kain, daun, dan palu yang disediakan.</p>
 <div class="split"><div class="boxview">${zoom(img(TABS[0][1],'Kemasan Dina Collection'))}</div><div><h3>Explore Interactive Packaging</h3><div class="tabs" role="tablist" aria-label="Bagian kemasan">${TABS.map((t,i)=>`<button type="button" role="tab" id="tab-${i}" aria-controls="tabpanel" aria-selected="${!i}" tabindex="${i?-1:0}" class="pill ${i?'':'on'}" data-tab="${i}">${t[0]}</button>`).join('')}</div><div class="panel" id="tabpanel" role="tabpanel" aria-labelledby="tab-0" tabindex="0"><h3>${TABS[0][0]}</h3><p>${TABS[0][2]}</p></div>${btn('#/howto','How to Use','info','dark')}</div></div></section>`;

const VIEWS={};
VIEWS.home=()=>`
<section class="hero"><div><h1>Nature in<br>Every Step.</h1><p>Temukan keunikan sepatu ecoprint Dina Collection dengan motif alami yang terinspirasi dari keindahan tumbuhan.</p>${btn('#/product','Explore Product','compass','light')}${btn('#/order','Shop Now','bag','ghost')}</div></section>
<section class="green split" id="discover"><div class="gallery"><div class="stage"><div class="wave"></div>${img('high-a','Sepatu ecoprint','shoe')}</div><div class="thumbs">${['slip-brown','lace-b','high-a'].map((n,i)=>`<button data-shot="${n}" class="${i===2?'on':''}" aria-label="Foto ${i+1}">${img(n,'')}</button>`).join('')}</div></div>
<div><h2>Discover Our Ecoprint Shoes</h2><p>Dina Collection menghadirkan sepatu ecoprint yang memadukan fungsi alas kaki dengan keindahan motif alami. Terinspirasi dari bentuk dan pigmen daun, setiap motif memberikan karakter visual yang unik dan menarik.</p>${btn('#/product','View Product Details','eye','light')}</div></section>
<section class="cream beauty" id="about"><h2 class="big">The Beauty of Ecoprint</h2><h4>Inspired by Nature</h4><p>Ecoprint merupakan teknik yang memanfaatkan bentuk dan pigmen alami tumbuhan untuk menghasilkan motif pada kain. Melalui proses ini, daun menjadi inspirasi yang menghadirkan pola alami dengan karakteristik visual yang beragam.</p>
<div class="grid three">${[['01','leaf-select','Leaf Selection','Memilih daun sebagai sumber motif.'],['02','leaf-process','Ecoprint Process','Proses pemindahan bentuk dan pigmen daun.'],['03','leaf-result','Natural Pattern','Hasil motif alami pada kain.']].map(c=>`<article class="numcard" style="--bg:url(img/${c[1]}.webp)"><b>${c[0]}</b><h3>${c[2]}</h3><p>${c[3]}</p></article>`).join('')}</div>
${img('woman','','woman')}${btn('#/discover','Discover the Process','leaf','dark')}${btn('#/product','Explore Products','back','outline')}</section>
${packaging()}
<section class="green"><h2>Explore the Collection</h2><p>Lihat lebih dekat detail, motif, dan keunikan sepatu ecoprint Dina Collection.</p><div class="grid five">${['lace-c','slip-c','slip-b','high-a','lace-a'].map(n=>`<a class="tile" href="#/product">${zoom(img(n,'Sepatu ecoprint'))}</a>`).join('')}</div></section>
<section class="reviews"><h2 class="big">Review</h2><div class="grid three">${[['Alya Putri','Desainnya menarik dan detail motif daunnya menjadi daya tarik tersendiri. Suka dengan sentuhan alami pada sepatunya karena membuat penampilan terlihat lebih unik dan stylish.'],['Nadia Safitri','Sepatunya memiliki motif yang khas, ditambah kemasannya yang kreatif dan menarik'],['Dinda Maharani','Sepatunya cantik banget! Motif daun ecoprint-nya unik dan terlihat natural.']].map(r=>`<article><div class="who">${img('avatar','')}<div><strong>${r[0]}</strong><small>Customer</small></div></div><p>"${r[1]}"</p><div class="stars">★★★★★</div></article>`).join('')}</div></section>
<section class="sand cta"><div><h2 class="huge">Find Your<br>Favorite Pair!</h2><p>Tertarik dengan keunikan sepatu ecoprint Dina Collection? Dapatkan produk pilihanmu dan nikmati keindahan motif alami di setiap langkah.</p>${btn('#/order','Get the Product','cart','dark')}<a class="btn outline" href="https://wa.me/6288226368757" target="_blank" rel="noopener">${ic('chat')}Contact Us</a></div>${img('cta','Model memakai sepatu ecoprint')}</section>`;

VIEWS.packaging=()=>`<div class="pkgpage">${btn('#/','Kembali','back','outline')}${packaging()}</div>`;

const priceTag=(id,m)=>{const p=PRODUCTS[id].price,v=price(id,m);return v<p?`<s>${rp(p)}</s> ${rp(v)} <em class="off">30% OFF</em>`:rp(v)};
VIEWS.product=()=>{
 const items=[['high','C','featured'],['high','A'],['high','B'],['slip','A'],['slip','B'],['slip','C'],['lace','A'],['lace','B'],['lace','C']];
 return `<section class="promo"><div class="badge"><b>30%</b><span>OFF</span><small>Slip-On Leather Shoes</small></div><div><h1>SPECIAL <em>DISCOUNT!</em></h1><p>Nikmati keindahan motif alami dalam setiap langkah. Dapatkan sepatu ecoprint pilihan dengan harga spesial untuk waktu terbatas!</p></div>${img('promo','')}</section>
<section class="cream"><div class="catalog">${items.map(([id,m,cls=''])=>{const p=PRODUCTS[id],sale=price(id,m)<p.price;return `<article class="card ${cls}"><div class="cardhead"><h3>${p.name}</h3><small>Motif ${m}</small></div>${zoom(img(p.motifs[m],`${p.name} motif ${m}`))}${sale?'<span class="sale">30%<small>OFF</small></span>':''}<div class="price">${sale?`<s>${rp(p.price)}</s>`:''}${rp(price(id,m))}</div><button class="addbtn" data-pick="${id}" data-motif="${m}" aria-label="Tambah ${p.name} motif ${m}">${ic('cart')}+</button></article>`}).join('')}</div></section>`};

VIEWS.order=()=>`<section class="white intro">${btn('#/','Back to Home','back','plain')}<h1>How to Order</h1><p>Dapatkan sepatu ecoprint Dina Collection dalam empat langkah mudah. Pilih produk, tentukan ukuran, hubungi penjual, lalu selesaikan pesananmu.</p>${btn('#/product','Get the Product','','sage')}</section>
<section class="deep"><div class="grid four">${[['bag','01','Choose Your Product','Pilih sepatu ecoprint dengan motif yang kamu suka.'],['ruler','02','Confirm Your Choice','Pilih ukuran hingga motif yang tersedia untuk setiap produk.'],['chat','03','Contact the Seller','Hubungi penjual melalui saluran pemesanan.'],['check','04','Complete Your Order','Lanjutkan pembayaran dan tunggu pesananmu tiba.']].map(s=>`<article class="stepcard"><i>${ic(s[0])}</i><b>${s[1]}</b><h3>${s[2]}</h3><p>${s[3]}</p></article>`).join('')}</div></section>
<section class="cream"><div class="grid three">${Object.entries(PRODUCTS).map(([id,p])=>`<article class="picker" data-id="${id}" data-motif="${p.def}" data-size="40"><div class="view"><div class="main">${zoom(img(p.motifs[p.def],p.name))}</div><div class="motifs"><small>Pilih Motif</small>${Object.entries(p.motifs).map(([m,n])=>`<button data-m="${m}" class="${m===p.def?'on':''}" aria-label="Motif ${m}">${img(n,'')}</button>`).join('')}</div></div><h3>${p.name}</h3><p>Sepatu ecoprint dengan motif daun alami, lengkap dengan kemasan interaktif.</p><strong class="pr">${priceTag(id,p.def)}</strong><small>Pilih ukuran</small><div class="sizes">${[37,38,39,40,41].map(s=>`<button class="pill ${s===40?'on':''}" data-s="${s}">${s}</button>`).join('')}</div><button class="btn dark wide order">${ic('cart')}Add to Order</button></article>`).join('')}</div></section>
<section class="sagebg"><h2>What's in the Box</h2><div class="grid three">${[['box','Sepatu Ecoprint','Sepatu dengan motif alami yang unik di setiap pasang.'],['leaf','Kemasan Interaktif','Kemasan yang bisa dipakai sebagai media mencoba ecoprint.'],['hammer','Kain, Daun, dan Palu','Peralatan untuk mencoba membuat motif ecoprint sendiri.']].map(b=>`<article class="inbox"><i>${ic(b[0])}</i><div><h3>${b[1]}</h3><p>${b[2]}</p></div></article>`).join('')}</div></section>`;

VIEWS.discover=()=>`<section class="art"><div><h1>The Art of Ecoprint</h1><h3>Discover the Beauty of Nature on Fabric</h3><p>Ecoprint adalah proses kreatif yang mengubah bentuk dan pigmen alami tumbuhan menjadi motif unik pada kain. Setiap daun memiliki karakteristik tersendiri, menghasilkan pola yang berbeda dan tidak dapat disamakan.</p></div></section>
<section class="cream works-sec"><h2 class="big rule">How Ecoprint Works</h2><div class="grid two works">${[['step1','Selecting Natural Leaves','Memilih daun dengan bentuk, tekstur, dan kandungan pigmen alami yang sesuai untuk menghasilkan motif pada kain.'],['step2','Arranging the Leaves','Daun disusun di atas permukaan kain sesuai komposisi yang diinginkan untuk menciptakan pola yang menarik.'],['step3','Transferring Natural Pigments','Kain diproses menggunakan teknik pengukusan atau pemanasan agar bentuk dan pigmen alami daun berpindah ke permukaan kain.'],['step4','Unveiling the Pattern','Setelah proses selesai, kain dibuka untuk memperlihatkan motif alami yang terbentuk dari cetakan daun.']].map((s,i)=>`<figure><span>${i+1}</span>${zoom(img(s[0],s[1]))}<figcaption><b>${s[1]}</b>${s[2]}</figcaption></figure>`).join('')}</div></section>
<section class="white mats-sec"><h2 class="big rule">Materials &amp; Tools, What We Use</h2><div class="grid four mats">${[['mat1','Natural Leaves','Daun sebagai sumber bentuk dan pigmen alami.'],['mat2','Natural Fabric','Kain sebagai media untuk menghasilkan motif.'],['mat3','Natural Dyes','Bahan pendukung untuk proses pewarnaan alami.'],['mat4','Steaming Tools','Peralatan untuk membantu proses pemindahan pigmen.']].map(s=>`<figure>${zoom(img(s[0],s[1]))}<figcaption><b>${s[1]}</b>${s[2]}</figcaption></figure>`).join('')}</div></section>
<section class="sagebg result"><div><h2 class="big">The Final Result</h2><h3>Every Print Tells a Different Story</h3><p>Tidak ada dua hasil ecoprint yang benar-benar sama. Perbedaan bentuk daun, warna, dan susunan menghasilkan karakteristik motif yang unik. Keindahan ini menjadikan setiap kain memiliki identitas tersendiri.</p></div>${img('final','')}</section>`;

VIEWS.howto=()=>`<section class="howto">${btn('#/packaging','Kembali','back','light')}${['Ambil daun yang tersedia di dalam box.','Tata daun di atas kain sesuai kreativitasmu.','Lapisi susunan daun dengan plastik.','Pukul daun menggunakan palu secara merata hingga pigmennya tercetak pada kain. Lepaskan plastik dan daun. Lihat hasil ecoprint unik buatanmu!'].map((t,i)=>`<div class="use">${img('use'+(i+1),'Langkah '+(i+1))}<p>${t}</p></div>`).join('')}</section>`;

const field=(label,type,ph,name,auto,extra='')=>`<label>${label}<input type="${type}" name="${name}" placeholder="${ph}" autocomplete="${auto}" required ${extra}></label>`;
const head=(k,t,s)=>`<p class="kicker">${k}</p><h1>${t}</h1><p class="muted">${s}</p>`;
VIEWS.login=()=>user?`<section class="white auth"><div class="box"><h1>Halo, ${esc(user.name)}</h1><p>${esc(user.email)}</p><button class="btn outline" data-out>Keluar</button>${btn('#/','Ke Beranda','','dark')}</div></section>`:`<section class="white auth"><div class="box">${img('logo','Dina Collection','mark')}<h1>Welcome back</h1><div id="gbtn"><button type="button" class="btn outline wide" data-demo>${img('google','')}Continue with Google</button></div><p class="or">Or sign in with your email</p><form data-go="welcome">${field('Email','email','Email address','email','email')}${field('Password','password','Password','password','current-password')}<button class="btn dark wide">Sign In</button></form><p>Belum punya akun? <a href="#/register">Daftar</a></p><p class="muted">Ini demo. Jangan masukkan kata sandi asli, data tidak dikirim ke mana pun.</p></div></section>`;
VIEWS.register=()=>`<section class="cream page">${head('DINA COLLECTION','Buat Akun Baru','Daftar untuk menyimpan detail pesanan dan mempermudah proses belanja.')}<form class="box narrow" data-go="welcome">${field('Nama lengkap','text','Masukkan nama lengkap','name','name')}${field('Email','email','nama@email.com','email','email')}${field('Kata sandi','password','Minimal 8 karakter','password','new-password','minlength="8"')}${field('Konfirmasi kata sandi','password','Ulangi kata sandi','confirm','new-password','minlength="8"')}<button class="btn dark wide">Buat Akun</button><p>Sudah punya akun? <a href="#/login">Masuk</a></p><p class="muted">Ini demo. Jangan masukkan kata sandi asli.</p></form></section>`;

const lines=ctl=>cart.map((c,i)=>{const p=PRODUCTS[c.id];return `<div class="line ${ctl?'':'compact'}">${img(p.motifs[c.motif],p.name)}<div><h3>${p.name}</h3><span>Ukuran ${c.size} · ${c.qty} pasang</span><strong>${rp(price(c.id,c.motif)*c.qty)}</strong></div>${ctl?`<div class="qty"><button data-q="${i}" data-d="-1" aria-label="Kurangi">−</button><b>${c.qty}</b><button data-q="${i}" data-d="1" aria-label="Tambah">+</button></div><i class="br"></i><button class="btn outline" data-del="${i}">Hapus Produk</button>`:''}</div>`}).join('');
const empty=`<div class="box narrow center"><h2>Keranjangmu masih kosong</h2><p class="muted">Yuk, temukan sepatu ecoprint favorit dan tambahkan ke keranjang.</p>${btn('#/product','Mulai Belanja','','dark')}</div>`;
VIEWS.cart=()=>`<section class="cream page">${head('BELANJA ANDA','Keranjang Belanja',cart.length?'Satu langkah lagi menuju sepatu ecoprint pilihanmu.':'Periksa kembali produk pilihanmu sebelum melanjutkan.')}${cart.length?`<div class="cartgrid"><div class="box"><h3>Produk (${count()})</h3>${lines(true)}</div><div class="box"><h3>Ringkasan Belanja</h3><dl><dt>Subtotal</dt><dd>${rp(subtotal())}</dd><dt>Ongkir</dt><dd>Dihitung saat checkout</dd><dt class="total">Total sementara</dt><dd class="total">${rp(subtotal())}</dd></dl>${btn('#/checkout','Lanjut ke Checkout','','dark wide')}${btn('#/product','Lanjut Belanja','','outline wide')}</div></div>`:empty}</section>`;
VIEWS.checkout=()=>cart.length?`<section class="cream page">${head('SELESAIKAN PESANAN','Checkout','Lengkapi alamat dan pilih metode pembayaran untuk menyelesaikan pesanan.')}<div class="cartgrid"><form class="box" id="co"><h3>Informasi Penerima</h3>${field('Nama penerima','text','Nama lengkap penerima','name','name')}${field('Nomor WhatsApp','tel','08xxxxxxxxxx','tel','tel')}${field('Alamat lengkap','text','Jalan, nomor rumah, RT/RW','address','street-address')}${field('Kota / Kecamatan','text','Masukkan kota dan kecamatan','city','address-level2')}<h3>Metode Pembayaran</h3><button type="button" class="btn outline wide" data-pay="bank">Transfer Bank · Pilih</button><button type="button" class="btn outline wide" data-pay="qris">QRIS · Pilih</button></form><div class="box"><h3>Ringkasan Pesanan</h3>${lines(false)}<dl><dt>Subtotal</dt><dd>${rp(subtotal())}</dd><dt>Pengiriman</dt><dd>${rp(SHIP)}</dd><dt class="total">Total</dt><dd class="total">${rp(subtotal()+SHIP)}</dd></dl><p class="muted">Data pesanan dicatat penjual untuk memproses pesanan.</p></div></div></section>`:`<section class="cream page">${empty}</section>`;
const lastOrder=()=>{try{return JSON.parse(sessionStorage.getItem('dina-order'))||order}catch(e){return order}};
VIEWS.success=()=>{const o=lastOrder();return `<section class="cream page"><div class="box narrow center"><div class="tick">✓</div><h2>Pesanan Berhasil Dibuat!</h2><p class="muted">Terima kasih telah berbelanja di Dina Collection. Kirim detail pesananmu lewat WhatsApp supaya bisa diproses.</p>${o?`<p class="code">Kode pesanan: <strong>${esc(o.id)}</strong></p><a class="btn dark wide" target="_blank" rel="noopener" href="https://wa.me/6288226368757?text=${encodeURIComponent(o.text)}">${ic('chat')}Kirim Pesanan via WhatsApp</a>`:''}${btn('#/','Kembali ke Beranda','','dark')}${btn('#/product','Lihat Produk','','outline')}</div></section>`};

let order=null;
function pay(kind){
 /* pay.webp = sprite 700x700; potongan tiap logo dihitung pas ke jendela .logo 88x36 */
 const logos=[['BCA','background-size:525px;background-position:-30.2px -253.1px','4645925787278'],['GoPay','background-size:376.9px;background-position:-142.3px -119.8px','+62345925787278'],['DANA','background-size:442.1px;background-position:-331.5px -143.7px','+62785925787278']];
 const body=kind==='bank'?`<h3>Payment Method</h3>${logos.map((l,i)=>`<label class="bank"><span class="logo" style="${l[1]}" role="img" aria-label="${l[0]}"></span><span>${l[0]} · Dina Collection<small>${l[2]} (contoh, jangan transfer)</small></span><input type="radio" name="bank" ${i?'':'checked'}></label>`).join('')}`
  :`<h3>QRIS</h3>${img('qris','Kode QRIS ECADAY 2026','qr')}<p><small>Merchant: ECADAY 2026, Makanan &amp; Minuman. Cek nama dan nominal sebelum bayar.</small></p>`;
 modal(`<div class="dialog paybox"><button class="close" aria-label="Tutup">×</button>${body}<p>Total ${rp(subtotal()+SHIP)}</p><button class="btn light wide" id="paid">${kind==='qris'?'Saya sudah bayar':'PAY (simulasi)'}</button></div>`);
 $('#paid').onclick=()=>{
  const v=$$('#co input').map(i=>i.value);
  const id='DC-'+Date.now().toString(36).toUpperCase();
  const text=`Halo Dina Collection, saya ${v[0]} (${v[1]}).\nPesanan:\n${cart.map(c=>`- ${PRODUCTS[c.id].name} motif ${c.motif}, ukuran ${c.size}, ${c.qty} pasang`).join('\n')}\nTotal: ${rp(subtotal()+SHIP)} (${kind==='qris'?'QRIS':'Transfer'})\nAlamat: ${v[2]}, ${v[3]}\nKode: ${id}`;
  order={id,text};try{sessionStorage.setItem('dina-order',JSON.stringify(order))}catch(e){}
  if(window.ORDER_ENDPOINT){try{fetch(ORDER_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},keepalive:true,body:JSON.stringify({id,name:v[0],wa:v[1],address:v[2],city:v[3],items:cart.map(c=>`${PRODUCTS[c.id].name} motif ${c.motif} uk.${c.size} x${c.qty}`).join('; '),total:subtotal()+SHIP,method:kind==='qris'?'QRIS':'Transfer'})}).catch(()=>{})}catch(e){}}
  closeModal(true);cart=[];save();location.hash='#/success'};
}

function pick(id,motif){
 const p=PRODUCTS[id];
 modal(`<div class="dialog small"><button class="close" aria-label="Tutup">×</button>${img(p.motifs[motif],p.name)}<h3>${p.name}</h3><p>${rp(price(id,motif))}</p><p>Pilih ukuran</p><div class="sizes">${[37,38,39,40,41].map(s=>`<button class="pill" data-size="${s}">${s}</button>`).join('')}</div></div>`);
 $$('#modal [data-size]').forEach(b=>b.onclick=()=>add(id,motif,+b.dataset.size));
}
const select=(list,el)=>list.forEach(b=>b.classList.toggle('on',b===el));

$('#app').addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.shot){swapImg($('.stage .shoe'),`img/${d.shot}.webp`);select($$('.thumbs button'),t)}
 else if(d.tab){const s=t.closest('.pack'),x=TABS[d.tab];select($$('[data-tab]',s),t);$$('[data-tab]',s).forEach(b=>{b.setAttribute('aria-selected',b===t);b.tabIndex=b===t?0:-1});
  swapImg($('.boxview img',s),`img/${x[1]}.webp`);const panel=$('.panel',s);panel.setAttribute('aria-labelledby',t.id);panel.innerHTML=`<h3>${x[0]}</h3><p>${x[2]}</p>`;
  if(!still.matches)panel.animate({opacity:[0,1],translate:['18px 0','0 0']},{duration:300,easing:'ease-out'})}
 else if(d.pick)pick(d.pick,d.motif);
 else if(d.m){const c=t.closest('.picker'),id=c.dataset.id;c.dataset.motif=d.m;swapImg($('.main img',c),`img/${PRODUCTS[id].motifs[d.m]}.webp`);$('.pr',c).innerHTML=priceTag(id,d.m);select($$('[data-m]',c),t)}
 else if(d.s){const c=t.closest('.picker');c.dataset.size=d.s;select($$('[data-s]',c),t)}
 else if(t.classList.contains('order')){const c=t.closest('.picker').dataset;add(c.id,c.motif,+c.size)}
 else if(d.q){const c=cart[d.q];c.qty+=+d.d;if(c.qty<1)cart.splice(d.q,1);save();render(false)}
 else if(d.del){cart.splice(d.del,1);save();render(false)}
 else if(d.pay){if($('#co').reportValidity())pay(d.pay)}
 else if('demo' in d)modal(`<div class="dialog small"><button class="close" aria-label="Tutup">×</button><h3>Login Google belum aktif</h3><p>Pemilik situs perlu mengisi Google Client ID di config.js.</p></div>`);
 else if('out' in d){user=null;try{localStorage.removeItem('dina-user')}catch(e){}header();render(false)}
});
$('#app').addEventListener('keydown',e=>{
 const t=e.target.closest('[role=tab]');if(!t||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();const all=$$('[role=tab]',t.parentElement),i=all.indexOf(t);
 const next=all[e.key==='Home'?0:e.key==='End'?all.length-1:(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length];next.focus();next.click();
});
$('#app').addEventListener('input',e=>{const f=e.target.form;if(f?.elements.confirm)f.elements.confirm.setCustomValidity('')});
$('#app').addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;if(!f.dataset.go)return;
 const {password,confirm}=f.elements;
 if(confirm&&confirm.value!==password.value){confirm.setCustomValidity('Kata sandi tidak sama.');confirm.reportValidity();return}
 f.reset();welcome();
});
function welcome(){modal(`<div class="dialog small"><div class="tick">✓</div><h3>You have successfully logged in</h3><p>${user?esc(user.name):'(simulasi)'}</p>${btn('#/','Kembali ke Beranda','','dark')}</div>`)}

function route(){const p=location.hash.replace(/^#\/?/,'').split('/');return [p[0]||'home',p[1]]}
const TITLES={home:'Sepatu Ecoprint',product:'Produk',order:'Cara Pesan',discover:'Proses Ecoprint',howto:'Cara Menggunakan',packaging:'Kemasan',login:'Masuk',register:'Daftar',cart:'Keranjang',checkout:'Checkout',success:'Pesanan Berhasil'};
/* scroll reveal: elemen di atas layar ikut ditampilkan supaya tidak tertinggal saat lompat halaman */
const REVEAL='section h2, section > p, .split > div, .numcard, .card, .tile, .reviews article, .works figure, .mats figure, .stepcard, .picker, .inbox, .use, .cta > div, .result > div';
let waiting=[];
function show(el){
 waiting=waiting.filter(x=>x!==el);watcher?.unobserve(el);
 el.classList.add('in');setTimeout(()=>el.classList.remove('rv','in'),900);
}
const watcher=window.IntersectionObserver?new IntersectionObserver(list=>list.forEach(x=>x.isIntersecting&&show(x.target)),{rootMargin:'0px 0px -5% 0px'}):null;
const sweep=()=>waiting.forEach(el=>el.getBoundingClientRect().top<innerHeight*.95&&show(el));
function reveal(){
 watcher?.disconnect();waiting=[];
 if(still.matches)return;
 waiting=$$(REVEAL,$('#app'));
 waiting.forEach((el,i)=>{el.style.setProperty('--d',(i%4)*60+'ms');el.classList.add('rv');watcher?.observe(el)});
 requestAnimationFrame(sweep);
}
const onScroll=()=>{$('#header').classList.toggle('scrolled',scrollY>8);if(waiting.length)sweep()};
addEventListener('scroll',onScroll,{passive:true});
function render(scroll=true){
 const [r,anchor]=route(),v=VIEWS[r]?r:'home';
 header();closeModal(true);$('#app').innerHTML=VIEWS[v]();
 document.title=`${TITLES[v]} — Dina Collection`;
 document.body.dataset.view=v;if(v==='login')initGoogle();
 $('#footer').hidden=['login','register','cart','checkout','success'].includes(v);
 if(scroll){const el=anchor&&document.getElementById(anchor);el?el.scrollIntoView():scrollTo({top:0,behavior:'instant'});reveal()}
 onScroll();
}
const fit=()=>{const z=innerWidth>=900?document.documentElement.clientWidth/1280:1;['header','app','footer'].forEach(i=>document.getElementById(i).style.zoom=z)};
addEventListener('resize',fit);fit();
addEventListener('hashchange',()=>render());
footer();render();
