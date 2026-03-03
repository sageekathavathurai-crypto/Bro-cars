'use strict';

/* ── State ── */
let cars   = JSON.parse(localStorage.getItem('brocars') || '[]');
let editId = null;
let curImg = null;

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  bindScrollEvents();
  if (document.getElementById('carModal')) {
    document.getElementById('carModal').addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal();
    });
  }
});

function toggleMob() {
  document.getElementById('mobNav')?.classList.toggle('open');
  document.getElementById('ham')?.classList.toggle('open');
}
function closeMob() {
  document.getElementById('mobNav')?.classList.remove('open');
  document.getElementById('ham')?.classList.remove('open');
}
function bindScrollEvents() {
  window.addEventListener('scroll', () => {
    const nb = document.getElementById('navbar');
    const st = document.getElementById('scrollTop');
    if (window.scrollY > 60) { nb?.classList.add('scrolled'); st?.classList.add('show'); }
    else                      { nb?.classList.remove('scrolled'); st?.classList.remove('show'); }
  });
}

function fmtPrice(p) {
  if (!p) return '—';
  const n = Number(p);
  if (n >= 10000000) return '₹' + (n/10000000).toFixed(2) + ' Cr';
  if (n >= 100000)   return '₹' + (n/100000).toFixed(2) + ' L';
  return '₹' + n.toLocaleString('en-IN');
}

function cardHTML(car, i, admin) {
  const cond  = car.status === 'sold' ? 'sold' : car.cond === 'new' ? 'new' : 'used';
  const label = car.status === 'sold' ? 'SOLD' : car.cond === 'new' ? 'NEW' : 'USED';
  const img   = car.img
    ? '<img src="' + esc(car.img) + '" alt="' + esc(car.brand) + ' ' + esc(car.name) + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">'
    : '';
  const noImg = '<div class="car-no-img"' + (car.img ? ' style="display:none"' : '') + '>🚘</div>';
  const adminBtns = admin
    ? '<div class="card-btns"><button class="cbtn-edit" onclick="editCar(' + car.id + ')" title="Edit">✏️</button><button class="cbtn-del" onclick="delCar(' + car.id + ')" title="Delete">🗑️</button></div>'
    : '';
  const specs = [
    car.km    ? '<span class="spec"><i class="fa-solid fa-gauge-high"></i>' + esc(car.km)    + '</span>' : '',
    car.trans ? '<span class="spec"><i class="fa-solid fa-gear"></i>'       + esc(car.trans) + '</span>' : '',
    car.fuel  ? '<span class="spec"><i class="fa-solid fa-gas-pump"></i>'   + esc(car.fuel)  + '</span>' : '',
  ].filter(Boolean).join('');

  return '<div class="car-card" style="animation-delay:' + ((i%12)*.05) + 's">'
    + '<div class="car-img-wrap">' + img + noImg
    + '<div class="year-badge">' + esc(String(car.year||'')) + '</div>'
    + '<div class="cond-badge b-' + cond + '">' + label + '</div>'
    + adminBtns + '</div>'
    + '<div class="car-body">'
    + '<div class="car-heading"><span class="car-make">' + esc(car.brand||'') + '</span><span class="car-model">' + esc(car.name||'') + '</span></div>'
    + '<div class="car-specs">' + specs + '</div>'
    + (car.desc ? '<p style="font-size:.8rem;color:var(--silver-dk);line-height:1.6;margin-bottom:.8rem;">' + esc(car.desc.slice(0,90)) + (car.desc.length>90?'…':'') + '</p>' : '')
    + '<div class="car-footer"><div><div class="car-price">' + fmtPrice(car.price) + '</div><div class="price-note">Negotiable</div></div>'
    + '<button class="btn btn-outline-red btn-sm" onclick="enquire(\'' + esc(car.brand) + ' ' + esc(car.name) + '\')">Enquire</button>'
    + '</div></div></div>';
}

function renderInv() {
  const search = (document.getElementById('f-search')?.value || '').toLowerCase();
  const cond   = document.getElementById('f-cond')?.value  || '';
  const fuel   = document.getElementById('f-fuel')?.value  || '';
  const trans  = document.getElementById('f-trans')?.value || '';
  const sort   = document.getElementById('f-sort')?.value  || 'newest';
  let list = cars.filter(c =>
    (!search || (c.brand + ' ' + c.name).toLowerCase().includes(search)) &&
    (!cond   || c.cond  === cond) && (!fuel || c.fuel === fuel) && (!trans || c.trans === trans)
  );
  if      (sort==='price-low')  list.sort((a,b)=>+a.price-+b.price);
  else if (sort==='price-high') list.sort((a,b)=>+b.price-+a.price);
  else if (sort==='year')       list.sort((a,b)=>+b.year-+a.year);
  else                          list.sort((a,b)=>b.id-a.id);
  const c = document.getElementById('inv-count');
  if (c) c.textContent = list.length + ' car' + (list.length!==1?'s':'');
  const g = document.getElementById('invGrid');
  if (!g) return;
  g.innerHTML = list.length
    ? list.map((c,i)=>cardHTML(c,i,true)).join('')
    : '<div class="empty-state"><div class="ei">' + (cars.length?'🔍':'🚗') + '</div><p>' + (cars.length?'No cars match.':'No cars added yet.') + '</p>' + (!cars.length?'<small>Use the form below to list your first car</small>':'') + '</div>';
}

function openModal() {
  editId=null; curImg=null; clearModal();
  document.getElementById('modalTitle').textContent = 'ADD NEW CAR';
  document.getElementById('carModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('carModal').classList.remove('open');
  document.body.style.overflow = '';
  editId=null; curImg=null;
}
function clearModal() {
  ['m-name','m-brand','m-year','m-price','m-km','m-color','m-desc','m-img-url'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  ['m-fuel','m-trans','m-cond','m-status'].forEach(id=>{const el=document.getElementById(id);if(el)el.selectedIndex=0;});
  const prev=document.getElementById('modal-img-prev'); const fi=document.getElementById('m-img-file');
  if(prev){prev.style.display='none';prev.src='';} if(fi)fi.value='';
}
function editCar(id) {
  const car=cars.find(c=>c.id===id); if(!car)return;
  editId=id; curImg=car.img||null;
  document.getElementById('modalTitle').textContent='EDIT CAR';
  document.getElementById('m-name').value=car.name||''; document.getElementById('m-brand').value=car.brand||'';
  document.getElementById('m-year').value=car.year||''; document.getElementById('m-price').value=car.price||'';
  document.getElementById('m-fuel').value=car.fuel||'Petrol'; document.getElementById('m-trans').value=car.trans||'Manual';
  document.getElementById('m-km').value=car.km||''; document.getElementById('m-cond').value=car.cond||'new';
  document.getElementById('m-color').value=car.color||''; document.getElementById('m-status').value=car.status||'available';
  document.getElementById('m-desc').value=car.desc||'';
  const prev=document.getElementById('modal-img-prev');
  if(car.img&&!car.img.startsWith('data:')){document.getElementById('m-img-url').value=car.img;}
  else if(car.img){prev.src=car.img;prev.style.display='block';}
  document.getElementById('carModal').classList.add('open'); document.body.style.overflow='hidden';
}
function saveCar() {
  const name=document.getElementById('m-name').value.trim();
  if(!name){toast('⚠️ Car name is required!','t-err');return;}
  const urlVal=document.getElementById('m-img-url').value.trim();
  const data={name,brand:document.getElementById('m-brand').value.trim(),year:document.getElementById('m-year').value,
    price:document.getElementById('m-price').value,fuel:document.getElementById('m-fuel').value,
    trans:document.getElementById('m-trans').value,km:document.getElementById('m-km').value.trim(),
    cond:document.getElementById('m-cond').value,color:document.getElementById('m-color').value.trim(),
    status:document.getElementById('m-status').value,desc:document.getElementById('m-desc').value.trim(),
    img:curImg||urlVal||null};
  if(editId!==null){const idx=cars.findIndex(c=>c.id===editId);if(idx!==-1)cars[idx]={...cars[idx],...data};toast('✅ Car updated!','t-ok');}
  else{data.id=Date.now();cars.unshift(data);toast('🚗 Car added!','t-ok');}
  save();renderInv();closeModal();
}
function delCar(id) {
  if(!confirm('Delete this car?'))return;
  cars=cars.filter(c=>c.id!==id);save();renderInv();toast('🗑️ Car removed','t-ok');
}

let formImg=null;
function formFileUpload(e) {
  const file=e.target.files[0];if(!file)return;
  const r=new FileReader();
  r.onload=ev=>{formImg=ev.target.result;const p=document.getElementById('form-img-preview');p.src=formImg;p.style.display='block';document.getElementById('fc-img-url').value='';};
  r.readAsDataURL(file);
}
function submitFormCar() {
  const name=document.getElementById('fc-model')?.value.trim();
  if(!name){toast('⚠️ Model name is required!','t-err');return;}
  const urlVal=document.getElementById('fc-img-url')?.value.trim()||'';
  const data={id:Date.now(),name,brand:document.getElementById('fc-brand')?.value.trim()||'',
    year:document.getElementById('fc-year')?.value||'',price:document.getElementById('fc-price')?.value||'',
    fuel:document.getElementById('fc-fuel')?.value||'Petrol',trans:document.getElementById('fc-trans')?.value||'Manual',
    km:document.getElementById('fc-km')?.value.trim()||'',cond:document.getElementById('fc-cond')?.value||'new',
    color:document.getElementById('fc-color')?.value.trim()||'',status:document.getElementById('fc-status')?.value||'available',
    desc:document.getElementById('fc-desc')?.value.trim()||'',img:formImg||urlVal||null};
  cars.unshift(data);save();renderInv();
  ['fc-brand','fc-model','fc-year','fc-price','fc-km','fc-color','fc-desc','fc-img-url'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  formImg=null;const p=document.getElementById('form-img-preview');if(p){p.style.display='none';p.src='';}
  toast('🚗 Car published!','t-ok');
  document.getElementById('invGrid')?.scrollIntoView({behavior:'smooth'});
}
function modalFileUpload(e) {
  const file=e.target.files[0];if(!file)return;
  const r=new FileReader();
  r.onload=ev=>{curImg=ev.target.result;const p=document.getElementById('modal-img-prev');p.src=curImg;p.style.display='block';document.getElementById('m-img-url').value='';};
  r.readAsDataURL(file);
}

function enquire(name) {
  const msg='Hi Bro Cars! I am interested in the '+name+'. Please share more details.';
  window.open('https://wa.me/076 123 43210?text='+encodeURIComponent(msg),'_blank');
}
function sendEnquiry() {
  const name=document.getElementById('cf-name')?.value.trim();
  const phone=document.getElementById('cf-phone')?.value.trim();
  if(!name||!phone){toast('⚠️ Name and phone required!','t-err');return;}
  const lines=[
    'Hi Bro Cars! My name is '+name+' ('+phone+').',
    'Interest: '+(document.getElementById('cf-interest')?.value||''),
    document.getElementById('cf-car')?.value?'Car: '+document.getElementById('cf-car').value:'',
    document.getElementById('cf-msg')?.value||''
  ].filter(Boolean).join('\n');
  window.open('https://wa.me/076 123 43210?text='+encodeURIComponent(lines),'_blank');
  toast('✅ Opening WhatsApp…','t-ok');
}

function toast(msg,cls) {
  const w=document.getElementById('toastWrap');if(!w)return;
  const t=document.createElement('div');t.className='toast '+(cls||'');t.textContent=msg;w.appendChild(t);
  setTimeout(()=>{t.classList.add('t-out');setTimeout(()=>t.remove(),320);},3200);
}
function save() { try{localStorage.setItem('brocars',JSON.stringify(cars));}catch(e){toast('⚠️ Storage full','t-err');} }
function esc(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }