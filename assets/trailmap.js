/* Code section: the repositories drawn as terrain. Builds are trails, the research climbs one ridge in five stages.
   The map is a way in to the repo cards above it: selecting a trail scrolls to that repository. */
(function(){
  var svg=document.getElementById("trailmap"); if(!svg) return;
  var NS="http://www.w3.org/2000/svg";
  function mk(par,tag,a,txt){ var e=document.createElementNS(NS,tag); for(var k in a) e.setAttribute(k,a[k]); if(txt!==undefined) e.textContent=txt; par.appendChild(e); return e; }
  function Y(y){ return 0.893*y-21; }
  function conv(d){ var n=0; return d.replace(/-?\d+(\.\d+)?/g,function(v){ n++; return n%2 ? v : Y(+v).toFixed(1); }); }

  var RUNS=[
    {id:"rc", name:"RouteCraft",  path:"M566 88 C600 160 560 220 610 290 S642 402 650 476", lab:.36},
    {id:"ttt",name:"TicLab",      path:"M842 152 C800 220 880 280 830 350 S800 432 790 476", lab:.3},
    {id:"hm", name:"House Money", path:"M314 188 C352 250 300 300 362 352 S402 432 384 476", lab:.42},
    {id:"mesp",name:"MESPPRC",   path:"M296 186 C266 250 196 282 228 340 S150 422 170 476", lab:.5}
  ];
  var LIFT=["t1","t2","t3","t4","t5"];

  /* contour lines, following the ridgeline down the face */
  var ridge=[[0,350],[150,250],[300,140],[420,200],[560,54],[705,156],[840,112],[965,222],[1100,290]], CG=document.getElementById("tm-contours");
  [22,48,78,112,150,192,238,288].forEach(function(o,k){
    mk(CG,"polyline",{points:ridge.map(function(p){ return p[0]+","+(p[1]+o*(1+(Math.abs(p[0]-560)/1400))); }).join(" "),"class":"tm-ct"+(k%4===3?" idx":"")});
  });

  var RG=document.getElementById("tm-runs"), byId={};
  RUNS.forEach(function(r){
    var d=conv(r.path), g=mk(RG,"g",{"class":"tm-run",tabindex:0,role:"link","aria-label":r.name+": go to repository"});
    mk(g,"path",{"class":"tm-edge",d:d}); mk(g,"path",{"class":"tm-line",d:d}); var hit=mk(g,"path",{"class":"tm-hit",d:d});
    var len=hit.getTotalLength(), pt=hit.getPointAtLength(len*r.lab), w=r.name.length*8.6+26;
    var sg=mk(g,"g",{"class":"tm-signpost",transform:"translate("+(pt.x+12)+" "+pt.y+")"});
    mk(sg,"rect",{"class":"pill",x:0,y:-14,width:w,height:28,rx:4});
    mk(sg,"text",{x:13,y:1,"dominant-baseline":"central"},r.name);
    byId[r.id]=g; wire(g,r.id);
  });

  var LG=document.getElementById("tm-lift"), A=[470,Y(476)], B=[552,Y(92)];
  mk(LG,"line",{"class":"tm-cable",x1:A[0],y1:A[1],x2:B[0],y2:B[1]});
  mk(LG,"text",{"class":"tm-liftname",x:A[0]-30,y:A[1]-8,"text-anchor":"end"},"RESEARCH · 5 STAGES");
  LIFT.forEach(function(id,k){
    var f=(k+1)/6, x=A[0]+(B[0]-A[0])*f, y=A[1]+(B[1]-A[1])*f;
    var g=mk(LG,"g",{"class":"tm-tower",tabindex:0,role:"link","aria-label":"Research stage "+(k+1)+": go to repository"});
    mk(g,"line",{x1:x,y1:y,x2:x,y2:y+20}); mk(g,"circle",{cx:x-24,cy:y+4,r:12});
    mk(g,"text",{x:x-24,y:y+5,"text-anchor":"middle","dominant-baseline":"central"},String(k+1));
    byId[id]=g; wire(g,id);
  });

  function wire(g,id){
    function go(){ var el=document.getElementById("repo-"+id); if(!el) return;
      el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
      el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }
    g.addEventListener("click",go);
    g.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } });
  }
  // hovering a repo lights up its place on the map
  [].slice.call(document.querySelectorAll("[data-id]")).forEach(function(el){
    var g=byId[el.dataset.id]; if(!g) return;
    el.addEventListener("mouseenter",function(){ g.classList.add("on"); svg.classList.add("picked"); });
    el.addEventListener("mouseleave",function(){ g.classList.remove("on"); svg.classList.remove("picked"); });
  });
})();

/* MESPPRC benchmark, drawn like a figure from the paper: mean Phase 2 runtime by customer count, both solvers in C */
(function(){
  var svg=document.getElementById("mesp-svg"); if(!svg) return;
  var NS="http://www.w3.org/2000/svg";
  function mk(par,tag,a,txt){ var e=document.createElementNS(NS,tag); for(var k in a) e.setAttribute(k,a[k]); if(txt!==undefined) e.textContent=txt; par.appendChild(e); return e; }
  var N=[3,4,5,6,7,8,9,10,11,12];
  var DP=[0.060,0.179,0.798,9.475,181.3,3740,85040];
  var IP=[1.155,2.463,1.624,2.941,6.354,5.136,5.627,8.744,8.725,18.3];
  var L=58,R=496,T=44,B=252, lo=-2, hi=5;
  function x(n){ return L+(n-3)/9*(R-L); }
  function y(ms){ return B-(Math.log10(ms)-lo)/(hi-lo)*(B-T); }
  mk(svg,"text",{x:L-46,y:22,"class":"fg-sub"},"Route-selection runtime, log scale");
  mk(svg,"path",{d:"M"+L+" "+T+" L"+L+" "+B+" L"+R+" "+B,"class":"fg-axis"});
  [[0.01,"0.01 ms"],[1,"1 ms"],[100,"100 ms"],[10000,"10 s"]].forEach(function(g){
    var yy=y(g[0]); mk(svg,"line",{x1:L,x2:R,y1:yy,y2:yy,"class":"fg-grid"}); mk(svg,"line",{x1:L-4,x2:L,y1:yy,y2:yy,"class":"fg-axis"});
    mk(svg,"text",{x:L-8,y:yy+4,"text-anchor":"end","class":"fg-ax"},g[1]); });
  N.forEach(function(n){ mk(svg,"line",{x1:x(n),x2:x(n),y1:B,y2:B+4,"class":"fg-axis"}); if(n%3===0) mk(svg,"text",{x:x(n),y:B+18,"text-anchor":"middle","class":"fg-ax"},String(n)); });
  mk(svg,"text",{x:(L+R)/2,y:B+38,"text-anchor":"middle","class":"fg-ax fg-it"},"customers, n");
  var poly=[]; for(var i=3;i<=6;i++) poly.push(x(N[i])+","+y(DP[i])); for(i=6;i>=3;i--) poly.push(x(N[i])+","+y(IP[i]));
  mk(svg,"polygon",{points:poly.join(" "),"class":"fg-gap"});
  function line(data,cls){ var d=""; data.forEach(function(v,i){ d+=(i?" L":"M")+x(N[i]).toFixed(1)+" "+y(v).toFixed(1); }); mk(svg,"path",{d:d,"class":"fg-line "+cls}); }
  line(DP,"dp"); line(IP,"ip");
  DP.forEach(function(v,i){ mk(svg,"circle",{cx:x(N[i]),cy:y(v),r:3.6,"class":"fg-pt dp"}); });
  IP.forEach(function(v,i){ mk(svg,"rect",{x:x(N[i])-3.4,y:y(v)-3.4,width:6.8,height:6.8,"class":"fg-pt ip"}); });
  mk(svg,"text",{x:x(6.55),y:y(1500),"text-anchor":"end","class":"fg-lab dp"},"dynamic programming");
  mk(svg,"text",{x:x(12),y:y(1.1),"text-anchor":"end","class":"fg-lab ip"},"integer programming");
  mk(svg,"line",{x1:x(9)+10,x2:x(9)+10,y1:y(85040),y2:y(5.627),"class":"fg-brk"});
  mk(svg,"line",{x1:x(9)+6,x2:x(9)+14,y1:y(85040),y2:y(85040),"class":"fg-brk"});
  mk(svg,"line",{x1:x(9)+6,x2:x(9)+14,y1:y(5.627),y2:y(5.627),"class":"fg-brk"});
  mk(svg,"text",{x:x(9)+22,y:y(900),"class":"fg-big"},"15,114×");
  mk(svg,"text",{x:x(9)+22,y:y(900)+18,"class":"fg-ax fg-it"},"at n = 9");
})();

/* TicLab and House Money figures: each in its own visual language */
(function(){
  var NS="http://www.w3.org/2000/svg";
  function mk(par,tag,a,txt){ var e=document.createElementNS(NS,tag); for(var k in a) e.setAttribute(k,a[k]); if(txt!==undefined) e.textContent=txt; par.appendChild(e); return e; }

  /* TicLab, as the product: the game board in an app window, the bot's newest move in blue */
  var t=document.getElementById("ttt-svg");
  if(t){
    // faint marks scattered on the background
    [[40,52,"x",14],[92,168,"o",11],[470,46,"o",12],[430,176,"x",11],[28,132,"o",8],[492,120,"x",8]].forEach(function(m){
      if(m[2]==="x") mk(t,"path",{d:"M"+(m[0]-m[3])+" "+(m[1]-m[3])+" L"+(m[0]+m[3])+" "+(m[1]+m[3])+" M"+(m[0]+m[3])+" "+(m[1]-m[3])+" L"+(m[0]-m[3])+" "+(m[1]+m[3]),"class":"tl-bgm"});
      else mk(t,"circle",{cx:m[0],cy:m[1],r:m[3],"class":"tl-bgm"}); });
    mk(t,"rect",{x:150,y:12,width:220,height:198,rx:18,"class":"tl-win"});
    mk(t,"text",{x:168,y:36,"class":"tl-brand"},"TicLab");
    mk(t,"rect",{x:300,y:23,width:56,height:18,rx:9,"class":"tl-pill"}); mk(t,"text",{x:328,y:35.5,"text-anchor":"middle","class":"tl-pillt"},"BOT’S TURN");
    var bx=190, by=52, c=47;
    function cx(k){ return bx+(k%3)*c+c/2; } function cy(k){ return by+Math.floor(k/3)*c+c/2; }
    mk(t,"circle",{cx:cx(6),cy:cy(6),r:20,"class":"tl-glow"});
    for(var i=1;i<3;i++){ mk(t,"line",{x1:bx+i*c,x2:bx+i*c,y1:by+2,y2:by+3*c-2,"class":"tl-grid"}); mk(t,"line",{x1:bx+2,x2:bx+3*c-2,y1:by+i*c,y2:by+i*c,"class":"tl-grid"}); }
    function X(k,cls){ var r=11; mk(t,"path",{d:"M"+(cx(k)-r)+" "+(cy(k)-r)+" L"+(cx(k)+r)+" "+(cy(k)+r)+" M"+(cx(k)+r)+" "+(cy(k)-r)+" L"+(cx(k)-r)+" "+(cy(k)+r),"class":"tl-x"+(cls?" "+cls:"")}); }
    function O(k){ mk(t,"circle",{cx:cx(k),cy:cy(k),r:12,"class":"tl-o"}); }
    X(0); O(4); X(8); O(2); X(6,"go");
    // players
    function chip(x0,y0,mark,label,sub){ var g=mk(t,"g",{transform:"translate("+x0+" "+y0+")"});
      mk(g,"rect",{x:0,y:0,width:112,height:44,rx:12,"class":"tl-chip"});
      if(mark==="x") mk(g,"path",{d:"M14 14 L28 28 M28 14 L14 28","class":"tl-x go small"}); else mk(g,"circle",{cx:21,cy:21,r:7.5,"class":"tl-o small"});
      mk(g,"text",{x:38,y:19,"class":"tl-cl"},label); mk(g,"text",{x:38,y:33,"class":"tl-cs"},sub); }
    chip(22,72,"o","You","playing O");
    chip(386,72,"x","Bot","learning you");
  }

  /* House Money, as a printed receipt on the felt */
  var h=document.getElementById("hm-svg");
  if(h){
    var defs=mk(h,"defs",{}); var pat=mk(defs,"pattern",{id:"hm-felt",width:6,height:6,patternUnits:"userSpaceOnUse"});
    mk(pat,"rect",{width:6,height:6,fill:"#1d5c3a"}); mk(pat,"circle",{cx:1.5,cy:1.5,r:.7,fill:"rgba(255,255,255,.05)"}); mk(pat,"circle",{cx:4.5,cy:4.5,r:.7,fill:"rgba(0,0,0,.08)"});
    mk(h,"rect",{x:0,y:0,width:520,height:230,fill:"url(#hm-felt)"});
    mk(h,"ellipse",{cx:260,cy:250,rx:330,ry:120,"class":"hm-rail"});
    // receipt
    var R=mk(h,"g",{transform:"translate(40 14) rotate(-2.5)"});
    var w=232, top=0, bot=206, zz="M0 "+top+" L"+w+" "+top+" L"+w+" "+bot;
    for(var i=0;i<=w;i+=8){ zz+=" L"+(w-i)+" "+(bot+((i/8)%2?0:6)); } zz+=" Z";
    mk(R,"path",{d:zz,"class":"hm-paper"});
    function ln(y,txt,cls,anchor,x){ return mk(R,"text",{x:x!==undefined?x:(anchor==="end"?w-14:14),y:y,"text-anchor":anchor||"start","class":"hm-r"+(cls?" "+cls:"")},txt); }
    ln(22,"HOUSE MONEY","b","middle",w/2); ln(36,"home game · example night","s","middle",w/2);
    mk(R,"line",{x1:14,x2:w-14,y1:45,y2:45,"class":"hm-dash"});
    ln(60,"SEAT","s"); ln(60,"IN","s","end",92); ln(60,"OUT","s","end",146); ln(60,"NET","s","end");
    [["1","40","78","+38"],["2","60","40","-20"],["3","80","62","-18"],["4","60","60","  0"]].forEach(function(r,i){
      var y=76+i*16; ln(y,r[0],"",null,22); ln(y,"$"+r[1],"","end",92); ln(y,"$"+r[2],"","end",146); ln(y,r[3],r[3].indexOf("+")===0?"up":r[3].indexOf("-")===0?"dn":"","end",w-14); });
    mk(R,"line",{x1:14,x2:w-14,y1:144,y2:144,"class":"hm-dash"});
    ln(160,"BUY-INS"); ln(160,"$240","b","end");
    ln(176,"CASH-OUTS"); ln(176,"$240","b","end");
    ln(196,"** NIGHT BALANCED **","b","middle",w/2);
    // chips and the close button
    function stack(x,y,n,cls){ for(var j=0;j<n;j++){ var yy=y-j*6; mk(h,"ellipse",{cx:x,cy:yy+3,rx:20,ry:7,"class":"hm-chipside "+cls}); mk(h,"ellipse",{cx:x,cy:yy,rx:20,ry:7,"class":"hm-chip "+cls}); mk(h,"ellipse",{cx:x,cy:yy,rx:12,ry:4,"class":"hm-chipin"}); } }
    stack(330,168,6,"red"); stack(378,176,4,"blue"); stack(424,166,7,"cream"); stack(470,178,3,"red");
    var btn=mk(h,"g",{transform:"translate(318 46)"}); mk(btn,"rect",{x:0,y:0,width:178,height:38,rx:19,"class":"hm-btn"});
    mk(btn,"path",{d:"M18 19 l6 6 l11 -12","class":"hm-tick"}); mk(btn,"text",{x:44,y:24.5,"class":"hm-btnt"},"Close the night");
    mk(h,"text",{x:322,y:106,"class":"hm-note"},"locked until cash-outs");
    mk(h,"text",{x:322,y:121,"class":"hm-note"},"equal buy-ins");
  }
})();
