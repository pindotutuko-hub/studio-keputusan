/* ===== i18n EN (v3.1) — terjemahan antarmuka ID ⇄ EN di tingkat DOM. Kamus: I18N_EN (kunci = teks Indonesia, angka diganti {n}). ===== */
(function(){
  "use strict";
  var EN=window.I18N_EN||{}, KEY="sk-lang", NUM=/\d+(?:[.,]\d+)*/g;
  var lang=(function(){try{return localStorage.getItem(KEY)||"id"}catch(e){return "id"}})();
  var SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE|PRE)$/;
  var ORIG=new WeakMap(), PIECE=new WeakMap(), ATTR=["placeholder","title","aria-label","data-tip"];
  var num=function(t){ if(t==null)return ""; if(/,/.test(t)){ if((t.match(/,/g)||[]).length>1) return t; return t.replace(/\.(?=\d{3}(?:\D|$))/g,"").replace(",","."); } if(/^\d{1,3}(?:\.\d{3})+$/.test(t)) return t.replace(/\./g,","); return t; };
  /* angka di dalam tanda kurung fungsi, mis. GARCH(1,1), adalah argumen, bukan desimal */
  var numIn=function(t,m,at){ return /^\d(?:,\d)+$/.test(m)&&t.charAt(at-1)==="("&&t.charAt(at+m.length)===")"&&/[A-Za-z]/.test(t.charAt(at-2))?m:num(m); };
  /* kunci dengan {s} = pola: {s} menerima teks apa pun (nama variabel, kolom, dsb.), {n} menerima angka; nilai boleh memakai {s2} untuk mengubah urutan */
  var FW=/(^|\s)(yang|dan|atau|untuk|dengan|tidak|pada|dari|ini|itu|agar|bila|karena|adalah|akan|dapat|harus|oleh|sebagai|dalam|ke|di|bisa|juga|lebih)(\s|$)/i;
  var PAT=null, HIT=new Map(), ISN=/^\d+(?:[.,]\d+)*$/;
  var pats=function(){ if(PAT) return PAT; PAT=[];
    Object.keys(EN).forEach(function(k){ if(k.indexOf("{s}")<0) return; var P=k.split(/\{([sn])\}/), L=[], K=[], big=""; for(var i=0;i<P.length;i++){ if(i%2) K.push(P[i]); else { L.push(P[i]); if(P[i].length>big.length) big=P[i]; } } PAT.push({L:L,K:K,big:big,len:L.join("").length,v:EN[k]}); });
    PAT.sort(function(x,y){return y.len-x.len}); return PAT; };
  /* isi sisipan: utuh bila dikenali; bila berupa daftar "a, b, c", tiap butir */
  var sub=function(c){ return find(c.replace(/\s+/g," ").trim())==null&&c.indexOf(", ")>0&&c.length<400?c.split(", ").map(tr).join(", "):tr(c); };
  var byPat=function(t){
    for(var q=0,A=pats();q<A.length;q++){ var p=A[q]; if(t.indexOf(p.big)<0||t.indexOf(p.L[0])!==0) continue;
      var at=p.L[0].length, C=[], ok=true, n=p.K.length;
      for(var i=0;i<n&&ok;i++){ var lt=p.L[i+1], e; if(p.K[i]==="n"&&!lt&&i<n-1){ var g=/^\d+(?:[.,]\d+)*/.exec(t.slice(at)); e=g?at+g[0].length:-1; } else e=i===n-1?(lt?(t.slice(-lt.length)===lt?t.length-lt.length:-1):t.length):t.indexOf(lt,at); if(e<at){ ok=false; break; } var c=t.slice(at,e); if(p.K[i]==="n"&&!ISN.test(c)) ok=false; C.push(c); at=e+lt.length; }
      if(!ok) continue;
      /* tolak kecocokan semu: sisipan yang memuat batas kalimat, teks panjang yang tidak dikenali, atau (untuk pola pendek) potongan kalimat biasa */
      if(C.some(function(c,i){ if(p.K[i]==="n"||!c) return false; if(/[.!?] (?=[A-ZÀ-Ý“(])/.test(c)) return true; var short=p.len<14; if(short&&!/: $/.test(p.L[0])&&(c.length>64||/[.;!?] /.test(c))) return true;
        return (c.length>90||(short&&FW.test(c)))&&find(c.replace(/\s+/g," ").trim())==null; })) continue;
      var S=C.filter(function(_,i){return p.K[i]==="s"}), N=C.filter(function(_,i){return p.K[i]==="n"}), si=0, ni=0;
      return p.v.replace(/\{s(\d?)\}|\{n\}/g,function(x,d){ if(x==="{n}") return num(N[ni++]); var c=S[d?d-1:si++]; return c==null?"":sub(c); }); }
    return null; };
  /* terjemahan utuh sebuah teks, atau null bila tidak dikenali */
  var find=function(t){
    var h=HIT.get(t); if(h!==undefined) return h;
    var nums=[], k=t.replace(NUM,function(m,at){ nums.push(numIn(t,m,at)); return "{n}"; }), v=EN[k], i=0, out=null;
    if(v==null){ var k2=k.replace(/^[·:\-–—\s]+|[·:\-–—\s]+$/g,""); if(k2!==k&&EN[k2]!=null) v=k.replace(k2,function(){return EN[k2]}); }
    if(v!=null) out=v.replace(/\{n\}/g,function(){return nums[i++]});
    else if(/[A-Za-zÀ-ÿ]{3}/.test(t)){ out=byPat(t);
      if(out==null){ var P=t.replace(/([.!?]) (?=[A-ZÀ-Ý“(])/g,"$1\u0001").split("\u0001"); if(P.length>1){ var R=P.map(find); if(R.every(function(x){return x!=null})) out=R.join(" "); } } }
    if(HIT.size>8000) HIT.clear(); HIT.set(t,out); return out; };
  var tr=function(s){
    var m=s.match(/^(\s*)([\s\S]*?)(\s*)$/), core=m[2]; if(!core) return s;
    var out=find(core.replace(/\s+/g," "));
    return m[1]+(out!=null?out:core.replace(NUM,function(x,at){return numIn(core,x,at)}))+m[3];
  };
  var skipEl=function(el){ for(var e=el;e&&e!==document.body;e=e.parentElement){ if(SKIP.test(e.tagName)||e.isContentEditable||(e.classList&&e.classList.contains("no-i18n"))) return true; } return false; };
  var doText=function(n){
    var v=n.nodeValue, r=ORIG.get(n), src=(r&&r.out===v)?r.src:v;
    if(lang==="en"){ if(PIECE.get(n)===v) return; if(!/[A-Za-z0-9]/.test(src)) return; if(n.parentElement&&skipEl(n.parentElement)) return; var o=tr(src); ORIG.set(n,{src:src,out:o}); if(o!==v) n.nodeValue=o; }
    else if(r&&r.out===v&&r.src!==v){ n.nodeValue=r.src; ORIG.delete(n); }
  };
  var doAttr=function(el){
    for(var j=0;j<ATTR.length;j++){ var a=ATTR[j]; if(!el.hasAttribute(a)) continue; var v=el.getAttribute(a), sk="data-i18n-"+a.replace(/[^a-z]/g,""), so=el.getAttribute(sk), oo=el.getAttribute(sk+"o");
      var src=(so!=null&&oo===v)?so:v;
      if(lang==="en"){ var o=tr(src); el.setAttribute(sk,src); el.setAttribute(sk+"o",o); if(o!==v) el.setAttribute(a,o); }
      else if(so!=null&&oo===v){ el.setAttribute(a,so); el.removeAttribute(sk); el.removeAttribute(sk+"o"); } }
  };
  var walk=function(root){
    if(!root) return;
    if(root.nodeType===3){ doText(root); return; }
    if(root.nodeType!==1) return; if(SKIP.test(root.tagName)){ if(/^(TEXTAREA|INPUT)$/.test(root.tagName)) doAttr(root); return; }
    doAttr(root);
    var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT), n;
    while((n=tw.nextNode())){ if(n.nodeType===3) doText(n); else if(n.hasAttribute&&(n.hasAttribute("title")||n.hasAttribute("placeholder")||n.hasAttribute("aria-label")||n.hasAttribute("data-tip"))) doAttr(n); }
  };
  var busy=false;
  var handle=function(list){
    if(busy) return; busy=true;
    try{ for(var i=0;i<list.length;i++){ var m=list[i];
      if(m.type==="characterData") doText(m.target);
      else if(m.type==="attributes"){ if(ATTR.indexOf(m.attributeName)>=0) doAttr(m.target); }
      else for(var j=0;j<m.addedNodes.length;j++) walk(m.addedNodes[j]); } } finally { busy=false; }
  };
  var mo=new MutationObserver(handle);
  /* mengubah DOM tanpa menerjemahkan ulang, mis. penanda glosarium yang memecah simpul teks. Potongan teks yang sudah berbahasa Inggris dicatat di PIECE:
     bila diterjemahkan dua kali, 0.169 terbaca sebagai pemisah ribuan dan berubah menjadi 0,169 */
  var quiet=function(fn){
    var L=mo.takeRecords(); if(L.length) handle(L); var b0=busy; busy=true;
    try{ return fn(); } finally {
      mo.takeRecords().forEach(function(m){ if(lang!=="en") return; if(m.type==="characterData") PIECE.set(m.target,m.target.nodeValue);
        else if(m.type==="childList") for(var j=0;j<m.addedNodes.length;j++){ var a=m.addedNodes[j]; if(a.nodeType===3){ if(!ORIG.has(a)) PIECE.set(a,a.nodeValue); } else if(a.nodeType===1){ var tw=document.createTreeWalker(a,NodeFilter.SHOW_TEXT), t; while((t=tw.nextNode())) if(!ORIG.has(t)) PIECE.set(t,t.nodeValue); } } });
      busy=b0; } };
  /* salinan elemen dengan teks sumber (Indonesia), supaya hanya diterjemahkan sekali di tempat barunya */
  var clone=function(el){ var L=mo.takeRecords(); if(L.length) handle(L); var c=el.cloneNode(true); if(lang!=="en") return c; var a=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), b=document.createTreeWalker(c,NodeFilter.SHOW_TEXT), x, y;
    while((x=a.nextNode())&&(y=b.nextNode())){ var r=ORIG.get(x); if(r&&r.out===x.nodeValue) y.nodeValue=r.src; } return c; };
  var titleId=document.title;
  var setBtn=function(){ var b=document.getElementById("bLang"); if(b){ b.textContent=lang==="en"?"ID":"EN"; b.title=lang==="en"?"Ganti ke Bahasa Indonesia":"Switch to English"; b.setAttribute("aria-label",b.title); } };
  var apply=function(){
    document.documentElement.lang=lang==="en"?"en":"id";
    if(lang==="en"){ titleId=titleId||document.title; document.title=tr(titleId); } else if(titleId) document.title=titleId;
    busy=true; try{ walk(document.body); } finally { busy=false; } setBtn();
  };
  window.skLang={ get:function(){return lang}, quiet:quiet, clone:clone, set:function(l){ try{window.dispatchEvent(new Event("sk-lang-before"))}catch(e){} lang=l==="en"?"en":"id"; try{localStorage.setItem(KEY,lang)}catch(e){} apply(); try{window.dispatchEvent(new Event("sk-lang"))}catch(e){} }, t:function(s){ return lang==="en"?tr(String(s)):String(s); }, dom:function(el){ if(lang==="en"&&el){ var b0=busy; busy=true; try{ walk(el); } finally { busy=b0; } } return el; }, tsv:function(x){ if(lang!=="en") return x; return String(x).split("\n").map(function(l){return l.split("\t").map(function(c){return tr(c)}).join("\t")}).join("\n"); } };
  var boot=function(){
    var b=document.getElementById("bLang"); if(b) b.addEventListener("click",function(){ window.skLang.set(lang==="en"?"id":"en"); });
    mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
    apply();
    /* halaman pertama digambar sebelum kamus ini ada: gambar ulang, supaya label diagram dibungkus setelah diterjemahkan dan halaman dua bahasa memakai bahasa yang benar */
    if(lang==="en") try{window.dispatchEvent(new Event("sk-lang"))}catch(e){}
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();
