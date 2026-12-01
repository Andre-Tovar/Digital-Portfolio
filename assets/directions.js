/* Research directions as a mountain range: five peaks, with trails up from the work that leads to each one. */
(function(){
  var svg=document.getElementById("range"); if(!svg) return;
  var NS="http://www.w3.org/2000/svg";
  function mk(par,tag,a,txt){ var e=document.createElementNS(NS,tag); for(var k in a) e.setAttribute(k,a[k]); if(txt!==undefined) e.textContent=txt; par.appendChild(e); return e; }
  function $(id){ return document.getElementById(id); }

  var PEAKS=[
    {k:"ai",name:"Artificial Intelligence",short:"AI",x:150,y:120,d:"Symbolic reasoning, intelligent agents and interpretable decision systems."},
    {k:"ml",name:"Machine Learning",short:"ML",x:350,y:150,d:"Data-driven modeling, evaluation and practical inference."},
    {k:"or",name:"Operations Research",short:"OR",x:560,y:70,d:"Optimization, constraints, uncertainty and system performance."},
    {k:"ba",name:"Business Analytics",short:"BA",x:770,y:135,d:"Turning operational data into actionable business insight."},
    {k:"tm",name:"Technical Management",short:"TM",x:960,y:160,d:"Leading cross-functional teams and making implementation work."}
  ];
  var SRC=[
    {id:"sym",short:"Symbolic AI",name:"Symbolic AI research",href:"work/research.html"},
    {id:"ttt",short:"TicLab",name:"TicLab",href:"#repo-ttt"},
    {id:"opx",short:"ASML analytics",name:"ASML anomaly detection",href:"cv.html"},
    {id:"mesp",short:"MESPPRC",name:"MESPPRC solver",href:"#repo-mesp"},
    {id:"rc",short:"RouteCraft",name:"RouteCraft",href:"#repo-rc"},
    {id:"asml",short:"ASML redesign",name:"ASML process redesign",href:"work/asml.html"},
    {id:"hm",short:"House Money",name:"House Money",href:"#repo-hm"},
    {id:"rjf",short:"RJF president",name:"Rossin Junior Fellows",href:"work/leadership.html"}
  ];
  var MAP={
    ai:{core:["sym","ttt"],sup:["opx"],v:"Grows out of his symbolic AI planning research and TicLab’s learning bot."},
    ml:{core:["opx","ttt"],sup:["sym"],v:"Comes from live anomaly detection at ASML and the learning policy behind TicLab."},
    or:{core:["mesp","rc"],sup:["asml"],v:"The MESPPRC solver work with Prof. Ted Ralphs, and RouteCraft, the game built from it."},
    ba:{core:["asml","opx"],sup:["hm"],v:"ASML: a vendor sales process made 75% faster, and $350K+ a year in avoided cost of non-quality."},
    tm:{core:["rjf","asml"],sup:[],v:"Leading 120 Rossin Junior Fellows, and piloting a new role at ASML before handing it off."}
  };
  var BASE=372;
  function sx(i){ return 90+i*(920/(SRC.length-1)); }

  // the range: one ridgeline through the five summits
  var ridge=[[0,330],[60,250]]; PEAKS.forEach(function(p,i){ ridge.push([p.x,p.y]); if(i<PEAKS.length-1){ var q=PEAKS[i+1]; ridge.push([(p.x+q.x)/2,Math.max(p.y,q.y)+70+((i%2)*24)]); } }); ridge.push([1040,250],[1100,320]);
  var poly=ridge.map(function(q){ return q.join(","); }).join(" ");
  mk(svg,"polygon",{points:"0,"+BASE+" "+poly+" 1100,"+BASE,"class":"rg-mtn"});
  var clip=mk(mk(svg,"defs",{}),"clipPath",{id:"rg-clip"}); mk(clip,"polygon",{points:"0,"+BASE+" "+poly+" 1100,"+BASE});
  var CG=mk(svg,"g",{"clip-path":"url(#rg-clip)"});
  [26,56,90,130,176,226].forEach(function(o,k){ mk(CG,"polyline",{points:ridge.map(function(q){ return q[0]+","+(q[1]+o); }).join(" "),"class":"rg-ct"+(k%3===2?" idx":"")}); });
  mk(svg,"line",{x1:30,x2:1070,y1:BASE,y2:BASE,"class":"rg-base"});

  // trails from each source to each peak it feeds
  var trails=[];
  PEAKS.forEach(function(p){ var m=MAP[p.k]; m.core.concat(m.sup).forEach(function(id){ var i=SRC.findIndex(function(s){ return s.id===id; }), x0=sx(i);
    var d="M"+x0+" "+(BASE-8)+" C"+x0+" "+(BASE-90)+" "+p.x+" "+(p.y+150)+" "+p.x+" "+(p.y+10);
    trails.push({el:mk(svg,"path",{d:d,"class":"rg-trail"}),k:p.k,id:id,core:m.core.indexOf(id)>-1}); }); });

  // base camps
  var camps={};
  SRC.forEach(function(s,i){ var g=mk(svg,"g",{"class":"rg-camp"}); var x=sx(i);
    mk(g,"circle",{cx:x,cy:BASE,r:6}); var t=mk(g,"text",{x:x,y:BASE+26,"text-anchor":"middle"},s.short); camps[s.id]=g; });
  mk(svg,"text",{x:30,y:BASE+52,"class":"rg-cap"},"BASE CAMP · THE WORK");

  // summits
  var peaks={};
  PEAKS.forEach(function(p,i){ var g=mk(svg,"g",{"class":"rg-peak",tabindex:0,role:"button","aria-label":p.name});
    mk(g,"circle",{cx:p.x,cy:p.y,r:7,"class":"rg-dot"});
    var w=p.name.length*7.6+30; mk(g,"rect",{x:p.x-w/2,y:p.y-44,width:w,height:28,rx:14,"class":"rg-pill"});
    mk(g,"text",{x:p.x,y:p.y-25,"text-anchor":"middle"},p.name);
    g.addEventListener("click",function(){ pick(p.k); });
    g.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(p.k); } });
    peaks[p.k]=g; });

  var tabs=[].slice.call(document.querySelectorAll(".rg-tabs button"));
  tabs.forEach(function(b){ b.addEventListener("click",function(){ pick(b.dataset.k); }); });

  function pick(k){
    var m=MAP[k], p=PEAKS.filter(function(q){ return q.k===k; })[0], idx=PEAKS.indexOf(p);
    for(var q in peaks) peaks[q].classList.toggle("on",q===k);
    tabs.forEach(function(b){ b.setAttribute("aria-selected",b.dataset.k===k?"true":"false"); });
    trails.forEach(function(t){ t.el.setAttribute("class","rg-trail"+(t.k===k?(t.core?" core":" sup"):"")); if(t.k===k) svg.appendChild(t.el); });
    for(var id in camps){ camps[id].setAttribute("class","rg-camp"+(m.core.indexOf(id)>-1?" core":m.sup.indexOf(id)>-1?" sup":" off")); svg.appendChild(camps[id]); }
    for(q in peaks) svg.appendChild(peaks[q]);
    $("rg-n").textContent="0"+(idx+1)+" / 05"; $("rg-h").textContent=p.name; $("rg-d").textContent=p.d; $("rg-v").textContent=m.v;
    var ul=$("rg-src"); ul.innerHTML="";
    m.core.concat(m.sup).forEach(function(id){ var s=SRC.filter(function(z){ return z.id===id; })[0], core=m.core.indexOf(id)>-1;
      var li=document.createElement("li"); li.className=core?"core":"sup";
      li.innerHTML='<a href="'+s.href+'"><span class="dot"></span><span>'+s.name+'</span><em>'+(core?"Core":"Supports")+'</em></a>'; ul.appendChild(li); });
  }
  pick("ai");
})();
