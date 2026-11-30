const defaultMods = [
 {id:1,name:"BMW M5 F90",category:"car",description:"Спортивный седан с детализированной моделью для GTA San Andreas.",image:"",download:"",rating:4.8,ratings:12,comments:[]},
 {id:2,name:"Mercedes-Benz AMG",category:"car",description:"Стильный автомобиль для городских поездок и коллекции.",image:"",download:"",rating:4.6,ratings:9,comments:[]},
 {id:3,name:"Nissan Skyline R34",category:"car",description:"Легендарный японский автомобиль в игровом мире.",image:"",download:"",rating:4.9,ratings:21,comments:[]},
 {id:4,name:"Военный скин",category:"skin",description:"Новый образ персонажа в тематике армии.",image:"",download:"",rating:4.5,ratings:7,comments:[]},
 {id:5,name:"Street Style",category:"skin",description:"Повседневный городской стиль для персонажа.",image:"",download:"",rating:4.7,ratings:11,comments:[]},
 {id:6,name:"Тактический образ",category:"skin",description:"Скин с современным тактическим дизайном.",image:"",download:"",rating:4.4,ratings:6,comments:[]}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let mods = JSON.parse(localStorage.getItem("sa_mods") || "null") || defaultMods;
let users = JSON.parse(localStorage.getItem("sa_users") || "{}");
let currentUser = localStorage.getItem("sa_current_user") || "";
let authMode = "login", activeMod = null;

function save(){localStorage.setItem("sa_mods",JSON.stringify(mods));}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 const q=$("#searchInput").value.toLowerCase(), f=$("#categoryFilter").value;
 const list=mods.filter(m=>(f==="all"||m.category===f)&&(`${m.name} ${m.description}`).toLowerCase().includes(q));
 $("#modGrid").innerHTML=list.map(m=>`<article class="mod-card">
  <div class="mod-image">${m.image?`<img src="${escapeHTML(m.image)}" alt="${escapeHTML(m.name)}" onerror="this.remove()">`:`<div class="placeholder">${m.category==="car"?"SA / CAR":"SA / SKIN"}</div>`}<span class="tag">${m.category==="car"?"Машины":"Скины"}</span></div>
  <div class="mod-info"><h3>${escapeHTML(m.name)}</h3><p>${escapeHTML(m.description)}</p>
  <div class="card-meta"><span class="rating">★ ${Number(m.rating||0).toFixed(1)} <span style="color:#777">(${m.ratings||0})</span></span><div class="card-actions"><button class="small-btn" onclick="openDetails(${m.id})">Подробнее</button>${isAdmin()?`<button class="small-btn" onclick="deleteMod(${m.id})">Удалить</button>`:""}</div></div></div></article>`).join("");
 $("#emptyState").classList.toggle("hidden",list.length>0);
 $("#modsCount").textContent=mods.length;
 updateAuthButtons();
}
function isAdmin(){return currentUser.toLowerCase()==="admin";}
function updateAuthButtons(){
 $("#loginOpen").textContent=currentUser?currentUser:"Войти";
 $("#registerOpen").textContent=currentUser?"Выйти":"Регистрация";
}
function openAuth(mode){authMode=mode;$("#authTitle").textContent=mode==="login"?"ВХОД":"РЕГИСТРАЦИЯ";$("#authSubmit").textContent=mode==="login"?"Войти":"Создать аккаунт";$("#authSwitch").innerHTML=mode==="login"?'Нет аккаунта? <button id="switchToRegister">Зарегистрироваться</button>':'Уже есть аккаунт? <button id="switchToLogin">Войти</button>';$("#authModal").classList.remove("hidden");}
function closeModal(id){$("#"+id).classList.add("hidden")}
function openDetails(id){
 activeMod=mods.find(m=>m.id===id);if(!activeMod)return;
 const m=activeMod;
 $("#detailContent").innerHTML=`<div class="detail-cover">${m.image?`<img src="${escapeHTML(m.image)}" alt="">`:`<div class="placeholder" style="height:100%;display:grid;place-items:center;font:60px Oswald;color:#63212b">SA MODS</div>`}</div><p class="eyebrow">${m.category==="car"?"МАШИНА":"СКИН"}</p><h2>${escapeHTML(m.name)}</h2><p>${escapeHTML(m.description)}</p>${m.download?`<a class="btn red" href="${escapeHTML(m.download)}" target="_blank" rel="noopener">Скачать мод ↗</a>`:`<p class="fineprint">Ссылка на скачивание пока не добавлена.</p>`}<div class="detail-rating"><span style="color:#aaa;font-size:11px;align-self:center">ТВОЯ ОЦЕНКА:</span>${[1,2,3,4,5].map(n=>`<span class="star" data-star="${n}">★</span>`).join("")}</div><div class="comment-list"><strong>Комментарии</strong><div id="comments">${(m.comments||[]).map(c=>`<div class="comment"><strong>${escapeHTML(c.user)}</strong> — ${escapeHTML(c.text)}</div>`).join("")||'<p class="fineprint">Пока нет комментариев.</p>'}</div><form class="comment-form" id="commentForm"><input id="commentText" placeholder="Написать комментарий..." required maxlength="250"><button class="btn red">Отправить</button></form></div>`;
 $$("#detailContent .star").forEach(s=>s.addEventListener("click",()=>rateMod(m.id,Number(s.dataset.star))));
 $("#commentForm").addEventListener("submit",e=>{e.preventDefault();if(!currentUser){toast("Сначала войди в аккаунт");return;}const text=$("#commentText").value.trim();if(!text)return;m.comments=m.comments||[];m.comments.push({user:currentUser,text});save();openDetails(m.id);toast("Комментарий добавлен");});
 $("#detailModal").classList.remove("hidden");
}
function rateMod(id,value){const m=mods.find(x=>x.id===id);if(!m)return;const old=m.userRatings?.[currentUser];if(!currentUser){toast("Войди, чтобы оценить мод");return;}m.userRatings=m.userRatings||{};if(old){m.rating=((m.rating*m.ratings-old+value)/m.ratings); }else{m.rating=((m.rating*m.ratings+value)/(m.ratings+1));m.ratings++;}m.userRatings[currentUser]=value;save();openDetails(id);render();toast("Оценка сохранена");}
function deleteMod(id){if(!isAdmin())return;mods=mods.filter(m=>m.id!==id);save();render();toast("Мод удалён");}
function openAdmin(){if(!isAdmin()){toast("Доступ только для администратора");return;}$("#adminModal").classList.remove("hidden");}
$("#authForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#authName").value.trim(),pass=$("#authPassword").value;if(authMode==="register"){if(users[name]){toast("Такой пользователь уже существует");return;}users[name]=pass;localStorage.setItem("sa_users",JSON.stringify(users));toast("Аккаунт создан. Теперь войди.");openAuth("login");$("#authName").value=name;}else{if(name.toLowerCase()==="admin"&&pass==="admin123"){currentUser="admin";}else if(users[name]===pass){currentUser=name;}else{toast("Неверное имя или пароль");return;}localStorage.setItem("sa_current_user",currentUser);closeModal("authModal");render();toast("Добро пожаловать, "+currentUser);}});
$("#authSwitch").addEventListener("click",e=>{if(e.target.id==="switchToRegister")openAuth("register");if(e.target.id==="switchToLogin")openAuth("login");});
$("#loginOpen").addEventListener("click",()=>currentUser?isAdmin()?openAdmin():toast("Вы вошли как "+currentUser):openAuth("login"));
$("#registerOpen").addEventListener("click",()=>{if(currentUser){currentUser="";localStorage.removeItem("sa_current_user");render();toast("Вы вышли из аккаунта");}else openAuth("register");});
$("#joinOpen").addEventListener("click",()=>currentUser?toast("Ты уже в сообществе!"):openAuth("register"));
$("#searchInput").addEventListener("input",render);$("#categoryFilter").addEventListener("change",()=>{$$(".chip").forEach(c=>c.classList.toggle("active",c.dataset.filter===$("#categoryFilter").value));render();});
$$(".chip").forEach(c=>c.addEventListener("click",()=>{$$(".chip").forEach(x=>x.classList.remove("active"));c.classList.add("active");$("#categoryFilter").value=c.dataset.filter;render();}));
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
$$(".modal-backdrop").forEach(b=>b.addEventListener("click",e=>{if(e.target===b)b.classList.add("hidden")}));
$("#addModForm").addEventListener("submit",e=>{e.preventDefault();if(!isAdmin())return;mods.unshift({id:Date.now(),name:$("#modName").value.trim(),category:$("#modCategory").value,image:$("#modImage").value.trim(),download:$("#modDownload").value.trim(),description:$("#modDescription").value.trim(),rating:0,ratings:0,comments:[]});save();e.target.reset();render();toast("Мод добавлен в каталог");});
$("#resetDemo").addEventListener("click",()=>{if(confirm("Вернуть исходные демо-моды?")){mods=JSON.parse(JSON.stringify(defaultMods));save();render();toast("Каталог восстановлен");}});
$("#menuBtn").addEventListener("click",()=>document.querySelector("nav").classList.toggle("open"));
$("#year").textContent=new Date().getFullYear();
render();
