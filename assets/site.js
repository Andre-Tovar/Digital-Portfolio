(function(){
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function press(group, btn){group.forEach(function(b){b.setAttribute("aria-pressed", b===btn?"true":"false");});}

  /* ---------- Work filters ---------- */
  var fbtns = $$(".filters button");
  if(fbtns.length){
    fbtns.forEach(function(b){
      b.addEventListener("click",function(){
        press(fbtns,b);
        var f=b.dataset.f;
        $$(".work").forEach(function(w){ w.hidden = !(f==="all" || w.dataset.cat===f); });
      });
    });
  }

  /* ---------- Research directions → evidence ---------- */
  var dbtns = $$(".dirlist button");
  if(dbtns.length){
    var M = {
      ai:{core:["research"],sup:["approach"],t:"Artificial Intelligence draws most directly on the symbolic AI research."},
      ml:{core:["research"],sup:["asml","approach"],t:"Machine Learning builds on the research and on working with real operational data."},
      or:{core:["asml","approach"],sup:["research"],t:"Operations Research is where the ASML process redesign and the systems approach meet."},
      ba:{core:["asml"],sup:["approach","lead"],t:"Business Analytics is grounded in a workflow redesign with $300K+ in reported annual savings."},
      tm:{core:["lead","asml"],sup:[],t:"Technical Management comes from leading the Rossin Junior Fellows and cross-functional work at ASML."}
    };
    var items = $$(".evidence li"), v = $("#dir-verdict");
    function show(key){
      var m=M[key];
      items.forEach(function(li){
        var id=li.dataset.id, lv=li.querySelector(".lvl");
        li.className = m.core.indexOf(id)>-1 ? "core" : m.sup.indexOf(id)>-1 ? "sup" : "off";
        lv.textContent = li.className==="core" ? "CORE" : li.className==="sup" ? "SUPPORTS" : "";
      });
      v.textContent=m.t;
    }
    dbtns.forEach(function(b){ b.addEventListener("click",function(){ press(dbtns,b); show(b.dataset.k); }); });
    press(dbtns,dbtns[0]); show(dbtns[0].dataset.k);
  }

  /* ---------- Strategy cards ---------- */
  $$(".pcard").forEach(function(c){
    c.addEventListener("click",function(){ c.setAttribute("aria-pressed", c.getAttribute("aria-pressed")==="true"?"false":"true"); });
  });

  /* ---------- Research: planner toggle ---------- */
  var seg = $(".fig-library .seg");
  if(seg){
    var V = {
      sym:{cap:"knowledge → reasoning",note:"Symbolic AI encodes knowledge explicitly, reasons over it, and produces actions that can be inspected step by step.",ok:false},
      neuro:{cap:"learned proposals, symbolically verified",note:"A growing direction pairs learned models with symbolic checks, keeping the reasoning inspectable.",ok:true}
    };
    var sb=$$("button",seg);
    sb.forEach(function(b){
      b.addEventListener("click",function(){
        press(sb,b);
        var x=V[b.dataset.view];
        $("#tree-cap").textContent=x.cap; $("#tree-note").textContent=x.note;
        $$(".tree .n.m").forEach(function(n){n.classList.toggle("ok",x.ok);});
        $$(".tree .chk").forEach(function(c){c.style.opacity=x.ok?1:0;});
      });
    });
  }

  /* ---------- ASML: process before / after ---------- */
  var proc = $("#proc");
  if(proc){
    var nodes = $$(".nd",proc), pb=$$(".fig-process .seg button"), note=$("#proc-note");
    var notes = {
      before:"Before: work passed between functions without a single path, so status lived in inboxes and spreadsheets.",
      after:"After: one standardized workflow in Microsoft business applications, automated with Power Automate, with every step trackable."
    };
    function layout(state){
      nodes.forEach(function(n){
        var x=+n.dataset[state==="before"?"bx":"ax"], y=+n.dataset[state==="before"?"by":"ay"];
        n.style.transform="translate("+x+"px,"+y+"px)";
      });
      $("#links-before").style.opacity = state==="before"?1:0;
      $("#links-after").style.opacity = state==="after"?1:0;
      $$(".stage",proc).forEach(function(s){s.style.opacity = state==="after"?1:0;});
      note.textContent = notes[state];
    }
    pb.forEach(function(b){ b.addEventListener("click",function(){ press(pb,b); layout(b.dataset.state); }); });
    layout("after");
  }

  /* ---------- Approach stepper ---------- */
  var steps = $$(".step");
  if(steps.length){
    var bar=$(".track i");
    function go(i){ press(steps,steps[i]); bar.style.width=((i+1)/steps.length*100)+"%"; }
    steps.forEach(function(s,i){ s.addEventListener("click",function(){go(i);}); s.addEventListener("mouseenter",function(){go(i);}); });
    go(0);
  }

  /* ---------- Leadership: network ---------- */
  var net = $("#net");
  if(net){
    var ns="http://www.w3.org/2000/svg", hub={x:300,y:180}, pts=[], N=20;
    var groups=["Students","Community","Engineering"];
    for(var i=0;i<N;i++){
      var a=i/N*Math.PI*2, r=(i%3===0?150:i%2?118:96);
      pts.push({x:hub.x+Math.cos(a)*r*1.55,y:hub.y+Math.sin(a)*r*0.92,g:i%3});
    }
    function el(t,attrs){var e=document.createElementNS(ns,t);for(var k in attrs)e.setAttribute(k,attrs[k]);net.appendChild(e);return e;}
    pts.forEach(function(p,i){var q=pts[(i+3)%N];el("line",{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:"rgba(236,228,214,.06)"});});
    var spokes=pts.map(function(p){return el("line",{x1:hub.x,y1:hub.y,x2:p.x,y2:p.y,stroke:"rgba(236,228,214,.14)"});});
    var dots=pts.map(function(p,i){
      var c=el("circle",{cx:p.x,cy:p.y,r:4.5,fill:"#968b7a",tabindex:0,"aria-label":groups[p.g]});
      c.style.cursor="pointer";
      return c;
    });
    var lbl=el("text",{x:hub.x,y:30,"text-anchor":"middle",fill:"#d6878f","font-family":"IBM Plex Mono, monospace","font-size":"11","letter-spacing":"2"});
    net.__sel=null;
    function hi(g){
      pts.forEach(function(p,i){
        var on = g===null || p.g===g;
        dots[i].setAttribute("fill", g!==null && on ? "#d6878f" : "#968b7a");
        dots[i].setAttribute("opacity", on?1:.3);
        spokes[i].setAttribute("stroke", g!==null && on ? "rgba(214,135,143,.6)" : "rgba(236,228,214,.14)");
      });
      lbl.textContent = g===null ? "" : groups[g].toUpperCase();
    }
    dots.forEach(function(d,i){
      d.addEventListener("mouseenter",function(){hi(pts[i].g);}); d.addEventListener("focus",function(){hi(pts[i].g);});
      d.addEventListener("mouseleave",function(){hi(net.__sel);}); d.addEventListener("blur",function(){hi(net.__sel);});
    });
    net.__hi=hi;
    el("circle",{cx:hub.x,cy:hub.y,r:14,fill:"#8c2f39",stroke:"#d6878f"});
    var t=el("text",{x:hub.x,y:hub.y+36,"text-anchor":"middle",fill:"#ece4d6","font-family":"Literata, Georgia, serif","font-style":"italic","font-size":"15"});
    t.textContent="President";
  }

  /* ================= v3 interactions ================= */

  /* Home: cycle flow chips on hover */
  $$(".work").forEach(function(w){
    var chips=$$(".chip",w), timer=null, i=0;
    function step(){ chips.forEach(function(c,j){c.classList.toggle("lit", j===i);}); i=(i+1)%chips.length; }
    w.addEventListener("mouseenter",function(){ if(reduce){chips.forEach(function(c){c.classList.add("lit");});return;} i=0; step(); timer=setInterval(step,550); });
    w.addEventListener("mouseleave",function(){ clearInterval(timer); chips.forEach(function(c){c.classList.remove("lit");}); });
  });

  /* ASML: send a request through */
  var run=$("#simrun");
  if(run){
    var tok=$("#token"), nds=$$("#proc .nd"), hand=$("#c-hand"), rev=$("#c-revisit"), sn=$("#sim-note");
    var routes={before:[0,2,1,0,3,1,2,3,4], after:[0,1,2,3,4]};
    var running=false, cancel=false;
    function state(){ var b=$(".fig-process .seg button[aria-pressed='true']"); return b?b.dataset.state:"after"; }
    function center(i,st){ var n=nds[i]; var x=+n.dataset[st==="before"?"bx":"ax"], y=+n.dataset[st==="before"?"by":"ay"]; return {x:x+55,y:y+17}; }
    $$(".fig-process .seg button").forEach(function(b){ b.addEventListener("click",function(){ cancel=true; tok.setAttribute("cx",-20); hand.textContent=0; rev.textContent=0; nds.forEach(function(n){n.classList.remove("hit");}); sn.textContent="Now send a request through."; }); });
    run.addEventListener("click",function(){
      if(running) return;
      var st=state(), r=routes[st], seen={}, h=0, rv=0, k=0; running=true; cancel=false; run.disabled=true;
      nds.forEach(function(n){n.classList.remove("hit");}); hand.textContent=0; rev.textContent=0;
      sn.textContent = st==="before" ? "Watch it bounce between functions." : "One path, start to finish.";
      var dur = st==="before"?520:380;
      function place(p){ tok.setAttribute("cx",p.x); tok.setAttribute("cy",p.y); }
      function visit(i){ if(seen[i]){rv++;rev.textContent=rv;} seen[i]=1; nds[i].classList.add("hit"); }
      place(center(r[0],st)); visit(r[0]);
      function hop(){
        if(cancel){running=false;run.disabled=false;return;}
        if(k>=r.length-1){ running=false; run.disabled=false; sn.textContent = st==="before" ? h+" handoffs and "+rv+" revisits for one request. Try After." : "Done in "+h+" handoffs, no revisits."; return; }
        var a=center(r[k],st), b=center(r[k+1],st), t0=null;
        if(reduce){ place(b); k++; h++; hand.textContent=h; visit(r[k]); return setTimeout(hop,250); }
        function f(ts){ if(cancel){running=false;run.disabled=false;return;} if(!t0)t0=ts; var t=Math.min(1,(ts-t0)/dur), e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
          place({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e});
          if(t<1) requestAnimationFrame(f); else { k++; h++; hand.textContent=h; visit(r[k]); setTimeout(hop,120); } }
        requestAnimationFrame(f);
      }
      setTimeout(hop,200);
    });
  }

  /* Research: collapse + run plan */
  var rp=$("#runplan");
  if(rp){
    $$(".tree .n.m").forEach(function(m){
      function tog(){ var k=document.getElementById(m.dataset.kids); k.classList.toggle("closed"); }
      m.addEventListener("click",tog);
      m.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){e.preventDefault();tog();} });
    });
    var log=$("#plog");
    rp.addEventListener("click",function(){
      rp.disabled=true; log.innerHTML="";
      $$(".tree .kids").forEach(function(k){k.classList.remove("closed");});
      $$(".tree .run").forEach(function(n){n.classList.remove("run");});
      var seq=["m1","a1","a2","m2","a3","a4"], i=0;
      (function next(){
        if(i>0){ var prev=document.getElementById(seq[i-1]); if(prev.classList.contains("p")) prev.classList.remove("run"); }
        if(i>=seq.length){ $$(".tree .run").forEach(function(n){n.classList.remove("run");}); var d=document.createElement("span"); d.textContent="✓ goal reached"; log.appendChild(d); rp.disabled=false; return; }
        var n=document.getElementById(seq[i]); n.classList.add("run");
        if(n.classList.contains("p")){ var c=document.createElement("span"); c.textContent=(log.children.length+1)+". "+n.textContent.trim(); log.appendChild(c); }
        else { $$(".tree .n.m.run").forEach(function(x){ if(x!==n) x.classList.remove("run"); }); }
        i++; setTimeout(next, reduce?150:650);
      })();
    });
  }

  /* Leadership: chips + flip card */
  var gch=$$(".gchips button");
  if(gch.length){
    var net2=$("#net"), gd=$("#gdesc");
    var desc=["The president sits at the center, connecting three groups.",
      "Students: representation, so engineering students have a voice.",
      "Community: connection, linking students with each other and the college.",
      "Engineering: the experiences that shape future engineers."];
    gch.forEach(function(b){ b.addEventListener("click",function(){
      press(gch,b); var g=+b.dataset.g; net2.__sel = g<0?null:g; net2.__hi(net2.__sel); gd.textContent=desc[g+1];
    }); });
  }
  var inv=$(".invite");
  if(inv) inv.addEventListener("click",function(){ inv.setAttribute("aria-pressed", inv.getAttribute("aria-pressed")==="true"?"false":"true"); });

  /* Approach: bottleneck lab */
  var st=$("#stations");
  if(st){
    var S=[["Intake",12],["Review",7],["Approve",15],["Execute",10]], MAX=20;
    S.forEach(function(x,i){
      var row=document.createElement("div"); row.className="station";
      row.innerHTML='<label for="cap'+i+'">'+x[0]+'</label><div class="meter"><i></i></div><output id="o'+i+'"></output><input type="range" id="cap'+i+'" min="1" max="'+MAX+'" value="'+x[1]+'" aria-label="'+x[0]+' capacity per hour">';
      st.appendChild(row);
    });
    var rows=$$(".station",st);
    function calc(){
      var v=rows.map(function(r){return +r.querySelector("input").value;}), m=Math.min.apply(null,v);
      var necks=[];
      rows.forEach(function(r,i){ r.querySelector("i").style.width=(v[i]/MAX*100)+"%"; r.querySelector("output").textContent=v[i]+"/hr";
        var isN=v[i]===m; r.classList.toggle("neck",isN); if(isN) necks.push(S[i][0]); });
      $("#thru").textContent=m;
      $("#labmsg").textContent = (necks.length===1 ? necks[0]+" is the bottleneck." : necks.join(" and ")+" are tied as bottlenecks.") + " Raising any other step won't move throughput.";
    }
    rows.forEach(function(r){ r.querySelector("input").addEventListener("input",calc); });
    calc();
  }

  /* Hero: full chess game; each piece type opens a part of the portfolio */
  var board=$("#chess");
  if(board){
    var MAP={
      w:{k:{name:"King",sec:"About",title:"About Andre",d:"Industrial & Systems Engineering at Lehigh, class of 2027.",href:"#about"},
         q:{name:"Queen",sec:"Industry",title:"ASML process redesign",d:"The highest-impact piece: a vendor sales process made 75% faster.",href:"work/asml.html"},
         b:{name:"Bishop",sec:"Research",title:"Symbolic AI research",d:"Reasoning along its own lines, with Prof. Muñoz-Avila.",href:"work/research.html"},
         n:{name:"Knight",sec:"Method",title:"The systems approach",d:"Never a straight line: problem, model, decision.",href:"work/approach.html"},
         r:{name:"Rook",sec:"Leadership",title:"President, Rossin Junior Fellows",d:"The structure that holds a community together.",href:"work/leadership.html"},
         p:{name:"Pawn",sec:"Next",title:"Graduate directions",d:"Reach the last rank and get promoted. That's grad school.",href:"#directions"}},
      b:{k:{name:"King",sec:"Beyond the classroom",title:"A strategist at heart",d:"Board games, poker, a cappella and the rest of his life outside class.",href:"#interests"},
         q:{name:"Queen",sec:"The drive",title:"The drive so far",d:"His story, Wilton to graduation, played out on a regulation field.",href:"#drive"},
         b:{name:"Bishop",sec:"A cappella",title:"On stage",d:"Voices moving in parallel lines.",href:"#acappella"},
         n:{name:"Knight",sec:"Code",title:"On GitHub",d:"Nine public repositories, from games to research solvers.",href:"#github"},
         r:{name:"Rook",sec:"Featured build",title:"RouteCraft",d:"The operations research game you can play right on the page.",href:"#routecraft"},
         p:{name:"Pawn",sec:"Contact",title:"Get in touch",d:"Every game starts with one move.",href:"#contact"}}
    };
    function M(p){ return MAP[p.w?"w":"b"][p.t]; }
    var GLYPH={k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"};
    var FILES="abcdefgh", B, turn, sel, last, over;
    var cells=[], pk=$("#pp-k"), pt=$("#pp-t"), pd=$("#pp-d"), go=$("#pp-go"), status=$("#pp-status");
    for(var r=0;r<8;r++) for(var c=0;c<8;c++){
      var s=document.createElement("button"); s.type="button";
      s.className="sq"+((r+c)%2===0?" l":" d"); s.dataset.r=r; s.dataset.c=c;
      if(c===0){var rk=document.createElement("span"); rk.className="coord rk"; rk.textContent=8-r; s.appendChild(rk);}
      if(r===7){var fl=document.createElement("span"); fl.className="coord fl"; fl.textContent=FILES[c]; s.appendChild(fl);}
      var pc=document.createElement("span"); pc.className="pc"; s.appendChild(pc);
      var dt=document.createElement("span"); dt.className="dot"; s.appendChild(dt);
      board.appendChild(s); cells.push(s);
    }
    function reset(){
      var back="rnbqkbnr";
      B=[];
      for(var r=0;r<8;r++){B.push([]);for(var c=0;c<8;c++){
        var p=null;
        if(r===0) p={t:back[c],w:false}; else if(r===1) p={t:"p",w:false};
        else if(r===6) p={t:"p",w:true}; else if(r===7) p={t:back[c],w:true};
        B[r].push(p);
      }}
      turn=true; sel=null; last=null; over=false; render(); panel(null);
    }
    function inb(r,c){return r>=0&&r<8&&c>=0&&c<8;}
    function pseudo(b,r,c){
      var p=b[r][c], out=[], dirs, i;
      function add(rr,cc){ var q=b[rr][cc]; if(!q||q.w!==p.w) out.push([rr,cc]); }
      function slide(ds){ ds.forEach(function(d){ var rr=r+d[0], cc=c+d[1]; while(inb(rr,cc)){ var q=b[rr][cc]; if(q){ if(q.w!==p.w) out.push([rr,cc]); break; } out.push([rr,cc]); rr+=d[0]; cc+=d[1]; } }); }
      var O=[[1,0],[-1,0],[0,1],[0,-1]], D=[[1,1],[1,-1],[-1,1],[-1,-1]];
      if(p.t==="p"){
        var f=p.w?-1:1, st=p.w?6:1;
        if(inb(r+f,c)&&!b[r+f][c]){ out.push([r+f,c]); if(r===st&&!b[r+2*f][c]) out.push([r+2*f,c]); }
        [-1,1].forEach(function(dc){ var rr=r+f, cc=c+dc; if(inb(rr,cc)&&b[rr][cc]&&b[rr][cc].w!==p.w) out.push([rr,cc]); });
      } else if(p.t==="n"){ [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]].forEach(function(d){ if(inb(r+d[0],c+d[1])) add(r+d[0],c+d[1]); }); }
      else if(p.t==="k"){ O.concat(D).forEach(function(d){ if(inb(r+d[0],c+d[1])) add(r+d[0],c+d[1]); }); }
      else if(p.t==="r") slide(O); else if(p.t==="b") slide(D); else if(p.t==="q") slide(O.concat(D));
      return out;
    }
    function attacked(b,r,c,byWhite){
      for(var i=0;i<8;i++)for(var j=0;j<8;j++){ var p=b[i][j]; if(!p||p.w!==byWhite) continue;
        if(p.t==="p"){ var f=p.w?-1:1; if(i+f===r&&Math.abs(j-c)===1) return true; continue; }
        var m=pseudo(b,i,j); for(var k=0;k<m.length;k++) if(m[k][0]===r&&m[k][1]===c) return true; }
      return false;
    }
    function apply(b,fr,fc,tr,tc){ var nb=b.map(function(row){return row.slice();}); var p=nb[fr][fc]; nb[tr][tc]=p; nb[fr][fc]=null;
      if(p.t==="p"&&(tr===0||tr===7)) nb[tr][tc]={t:"q",w:p.w}; return nb; }
    function kingPos(b,w){ for(var i=0;i<8;i++)for(var j=0;j<8;j++){var p=b[i][j]; if(p&&p.t==="k"&&p.w===w) return [i,j];} return null; }
    function legal(b,r,c){ var p=b[r][c]; return pseudo(b,r,c).filter(function(m){ var nb=apply(b,r,c,m[0],m[1]); var k=kingPos(nb,p.w); return k&&!attacked(nb,k[0],k[1],!p.w); }); }
    function anyLegal(b,w){ for(var i=0;i<8;i++)for(var j=0;j<8;j++){var p=b[i][j]; if(p&&p.w===w&&legal(b,i,j).length) return true;} return false; }
    function render(){
      var moves = sel ? legal(B,sel[0],sel[1]) : [];
      cells.forEach(function(s){
        var r=+s.dataset.r, c=+s.dataset.c, p=B[r][c], pc=s.querySelector(".pc");
        pc.textContent = p ? GLYPH[p.t]+"︎" : "";
        pc.className = "pc"+(p?(p.w?" w":" b"):"");
        var mv = moves.some(function(m){return m[0]===r&&m[1]===c;});
        s.classList.toggle("legal",mv); s.classList.toggle("cap", mv&&!!p);
        s.classList.toggle("sel", !!sel&&sel[0]===r&&sel[1]===c);
        s.classList.toggle("last", !!last&&((last[0]===r&&last[1]===c)||(last[2]===r&&last[3]===c)));
        s.setAttribute("aria-label", FILES[c]+(8-r)+(p?(" "+(p.w?"white ":"black ")+M(p).name):""));
      });
      var k=kingPos(B,turn), chk=k&&attacked(B,k[0],k[1],!turn);
      cells.forEach(function(s){ s.classList.toggle("check", !!chk && +s.dataset.r===k[0] && +s.dataset.c===k[1]); });
      if(!anyLegal(B,turn)){ over=true; status.textContent = chk ? "Checkmate. "+(turn?"Black":"White")+" wins." : "Stalemate."; }
      else status.textContent = (turn?"White":"Black")+" to move"+(chk?" · check":"");
    }
    function panel(t){
      if(!t){ pk.textContent="Choose any piece"; pt.textContent="White is the work. Black is the life around it."; pd.textContent=""; go.hidden=true; return; }
      var m=M(t); pk.textContent=(t.w?"White ":"Black ")+m.name.toLowerCase()+" · "+m.sec; pt.textContent=m.title; pd.textContent=m.d;
      go.href=m.href; go.hidden=false; go.textContent = m.href.charAt(0)==="#" ? "Jump to section ↓" : "Open case study →";
    }
    board.addEventListener("click",function(e){
      var s=e.target.closest(".sq"); if(!s) return;
      var r=+s.dataset.r, c=+s.dataset.c, p=B[r][c];
      if(sel && s.classList.contains("legal") && !over){
        B=apply(B,sel[0],sel[1],r,c); last=[sel[0],sel[1],r,c]; sel=null; turn=!turn; render(); return;
      }
      if(p){ panel(p); sel = (p.w===turn && !over && !(sel&&sel[0]===r&&sel[1]===c)) ? [r,c] : null; }
      else { sel=null; }
      render();
    });
    $("#pp-reset").addEventListener("click",reset);
    reset();
  }

  /* ---------- A cappella videos ---------- */
  // Paste Andre's YouTube video IDs here (the part after "v=" in the URL).
  var VIDEOS=[
    {id:"", title:"Performance 1"},
    {id:"", title:"Performance 2"},
    {id:"", title:"Performance 3"}
  ];
  var vbox=$("#videos");
  if(vbox){
    var sandboxed = /claude/.test(location.hostname);
    VIDEOS.forEach(function(v){
      var url = v.id ? "https://www.youtube.com/watch?v="+v.id : "https://www.youtube.com/";
      var card=document.createElement("div"); card.className="vid";
      var bars=""; for(var i=0;i<28;i++) bars+='<i style="animation-delay:-'+((i*0.13)%1.4).toFixed(2)+'s"></i>';
      card.innerHTML='<div class="screen" role="button" tabindex="0" aria-label="Play '+v.title+'"><div class="wave">'+bars+'</div><span class="play">▶</span></div>'+
        '<div class="meta"><b>'+v.title+'</b><a href="'+url+'">'+(v.id?"YouTube ↗":"Add link")+'</a></div>';
      var scr=card.querySelector(".screen");
      function play(){
        if(!v.id) return;
        if(sandboxed){ window.open(url,"_blank"); return; }
        scr.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1" title="'+v.title+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      }
      scr.addEventListener("click",play); scr.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();play();}});
      vbox.appendChild(card);
    });
  }

  /* ---------- Ski photos (load if present) ---------- */
  $$(".photo[data-src]").forEach(function(f){
    var img=new Image(); img.alt="Skiing photo"; img.onload=function(){ f.appendChild(img); f.style.borderStyle="solid"; }; img.src=f.dataset.src;
  });

  /* ---------- Football: regulation field as a chart ---------- */
  var fsvg=$("#field");
  if(fsvg){
    var NS="http://www.w3.org/2000/svg", Y=10, FW=1200, FH=533.33, MID=FH/2;
    function mk(par,tag,a,txt){ var e=document.createElementNS(NS,tag); for(var k in a) e.setAttribute(k,a[k]); if(txt!==undefined) e.textContent=txt; par.appendChild(e); return e; }
    var tipEl=$("#fbtip");
    function showTip(e,html){ tipEl.innerHTML=html; tipEl.style.opacity=1; var x=e.clientX+14; if(x+250>innerWidth) x=e.clientX-250; tipEl.style.left=x+"px"; tipEl.style.top=(e.clientY+14)+"px"; }
    function hideTip(){ tipEl.style.opacity=0; }

    /* --- turf --- */
    var g=mk(fsvg,"g",{});
    mk(g,"rect",{x:-30,y:-30,width:1260,height:593.33,fill:"#163a23"});            // team area / apron
    for(var i=0;i<20;i++) mk(g,"rect",{x:100+i*50,y:0,width:50,height:FH,fill:i%2?"#1f5130":"#22592f"}); // 5-yard mow stripes
    mk(g,"rect",{x:0,y:0,width:100,height:FH,fill:"#5a2e1a"});                       // end zones in Lehigh brown
    mk(g,"rect",{x:1100,y:0,width:100,height:FH,fill:"#5a2e1a"});
    // end zone lettering
    mk(g,"text",{"class":"ez",x:50,y:MID,"text-anchor":"middle","dominant-baseline":"central",transform:"rotate(-90 50 "+MID+")"},"TOVAR");
    mk(g,"text",{"class":"ez",x:1150,y:MID,"text-anchor":"middle","dominant-baseline":"central",transform:"rotate(90 1150 "+MID+")"},"$25B");
    /* --- lines --- */
    var L=mk(fsvg,"g",{});
    mk(L,"rect",{x:0,y:0,width:FW,height:FH,fill:"none",stroke:"#f4f1e8","stroke-width":6});   // sidelines + end lines (6-ft border)
    for(var yd=0;yd<=100;yd+=5){ var x=100+yd*Y; mk(L,"line",{"class":"ln",x1:x,x2:x,y1:0,y2:FH,"stroke-width":(yd===0||yd===100)?2.6:1.6}); }
    var HASH=70.75/3*Y, TK=2/3*Y, IN=8/36*Y;                                           // 70'9" hash, 2-ft ticks, 8" from border
    for(var yd=1;yd<100;yd++){ if(yd%5===0) continue; var x=100+yd*Y;
      mk(L,"line",{"class":"tk",x1:x,x2:x,y1:IN+3,y2:IN+3+TK});
      mk(L,"line",{"class":"tk",x1:x,x2:x,y1:FH-IN-3-TK,y2:FH-IN-3});
      mk(L,"line",{"class":"tk",x1:x,x2:x,y1:HASH-TK,y2:HASH});
      mk(L,"line",{"class":"tk",x1:x,x2:x,y1:FH-HASH,y2:FH-HASH+TK}); }
    // 2-point try lines at the 2
    [120,1080].forEach(function(x){ mk(L,"line",{"class":"ln",x1:x,x2:x,y1:MID-5,y2:MID+5,"stroke-width":2}); });
    // numbers: bottom edge 12 yd from each sideline, 2 yd tall, arrows toward nearer goal
    var NB=FH-12*Y, NT=12*Y;
    for(var k=1;k<=9;k++){ var x=100+k*100, n=k<=5?k*10:(10-k)*10, s=String(n);
      [[NB,false],[NT,true]].forEach(function(o){
        var grp=mk(L,"g",o[1]?{transform:"rotate(180 "+x+" "+(NT+10)+")"}:{});
        var base=o[1]?NT+20:NB;
        mk(grp,"text",{"class":"num",x:x-5,y:base,"text-anchor":"end"},s[0]);
        mk(grp,"text",{"class":"num",x:x+5,y:base,"text-anchor":"start"},s[1]);
        if(n!==50){ var ay=o[1]?NT+10:NB-10, dir=k<5?-1:1, ax=x+dir*30;
          mk(L,"path",{"class":"arw",d:"M"+(ax+dir*7)+" "+ay+" L"+ax+" "+(ay-5)+" L"+ax+" "+(ay+5)+"Z"}); }
      });
    }
    // goal posts (top view): 18'6" crossbar centered on each end line
    var GP=18.5/3*Y/2;
    [[-8,0],[1208,1200]].forEach(function(p){ mk(L,"line",{x1:p[0],x2:p[0],y1:MID-GP,y2:MID+GP,stroke:"#f2d43d","stroke-width":4,"stroke-linecap":"round"}); mk(L,"line",{x1:p[0],x2:p[1],y1:MID,y2:MID,stroke:"#f2d43d","stroke-width":3}); });
    // midfield monogram
    mk(L,"circle",{cx:600,cy:MID,r:34,fill:"rgba(14,12,11,.35)",stroke:"#c2a06b","stroke-width":2});
    mk(L,"text",{x:600,y:MID+1,"text-anchor":"middle","dominant-baseline":"central","font-family":"Literata, Georgia, serif","font-size":26,"font-weight":600,fill:"#c2a06b"},"AT");

    /* --- the story drive --- */
    function ydAt(month){ return 15 + month*85/45; }      // months since Aug 2023 -> yards (Aug 2023 = own 15, May 2027 = goal line)
    var PLAYS=[
      {when:"Before 2023",yd:0,q:"PRE",season:"Hometown",kind:"kick",type:"Kickoff",title:"Wilton, Connecticut",body:"Home base. Every drive starts somewhere, and this one starts in Wilton."},
      {when:"Fall 2023",yd:ydAt(0),q:"Q1",season:"Freshman",kind:"run",type:"Kickoff return",title:"Lands at Lehigh",body:"Starts a B.S. in Industrial & Systems Engineering with a minor in Computer Science, and makes the Dean's List his first semester."},
      {when:"Summer 2024",yd:ydAt(9),q:"Q1",season:"Summer",kind:"pass",tgt:10,type:"Swing screen",title:"IT intern at Tauck",body:"Designs and deploys TauckGeo, an internal mapping site that helps reservations and operations agents find geospatial information, and builds SQL data models and Tableau reports."},
      {when:"March 2025",yd:ydAt(19),q:"Q2",season:"Sophomore",kind:"run",tgt:9,type:"Zone read · QB keeps",title:"Takes over the Rossin Junior Fellows",body:"Selected by the deans to lead a 120-member honors fellowship. Founds a college-wide mentorship program pairing 100+ first-year engineers with 50 fellow mentors.",link:"work/leadership.html"},
      {when:"May – Dec 2025",yd:ydAt(21),q:"Q2",season:"Summer + fall co-op",kind:"pass",tgt:5,type:"Play-action boot",title:"ASML, Strategic Sourcing & Procurement",body:"Maps the legacy vendor sales process with swimlane diagrams, rebuilds it with Microsoft Business Applications and Power Automate to cut processing time by 75%, then pilots the new Vendor Sales Coordinator role before handing it to permanent staff.",link:"work/asml.html"},
      {when:"August 2025",yd:ydAt(24),q:"Q3",season:"Junior",kind:"run",tgt:10,type:"Speed option · pitch",title:"Operations research with Prof. Ted Ralphs",body:"Builds a column-generation framework for the Location, Routing & Scheduling Problem, benchmarks dynamic vs. integer programming on 234 instances, and trains a decision tree to predict the faster engine. Creates RouteCraft, a bus-routing game that teaches OR."},
      {when:"December 2025",yd:ydAt(28),q:"Q3",season:"Junior",kind:"run",tgt:10,type:"Draw",title:"STEM-themed resident assistant",body:"Mentors a Gryphon community of 40 STEM scholars, runs peer study sessions for intro courses, and connects residents with research labs and design teams."},
      {when:"May 2026",yd:ydAt(33),q:"Q3",season:"Summer",kind:"pass",tgt:7,type:"Dig",title:"Back at ASML, Operational Excellence",body:"Business engineering intern and data analyst: builds a vibration-based anomaly prevention system on a live Python, SQL and Databricks pipeline, estimated to cut $350K+ a year in cost of non-quality."},
      {when:"August 2026",yd:ydAt(36),q:"Q4",season:"Senior",kind:"pass",tgt:6,type:"Quick slant",title:"Two research fronts in AI",body:"Agentic and symbolic AI planning with Prof. Héctor Muñoz-Avila, and the ethics of AI systems with Prof. Nathan Schmidt in the Philosophy Department.",link:"work/research.html"},
      {when:"Fall 2026",yd:ydAt(39),q:"Q4",season:"Senior",kind:"run",tgt:10,type:"Inside zone · cutback",title:"Inducted into Tau Beta Pi",body:"Joins the engineering honor society, with a 3.91 GPA and five Dean's List semesters."},
      {when:"May 2027",yd:105,q:"Q4",season:"Senior",kind:"pass",tgt:6,type:"Fade · Touchdown",title:"Graduation",body:"B.S. in Industrial & Systems Engineering. Next possession: graduate school.",td:true}
    ];
    // real down & distance, starting after the kickoff return
    (function(){ var down=0,fd=0;
      PLAYS.forEach(function(p,i){
        if(i===0){ p.dd="Kickoff"; return; }
        if(i===1){ down=1; fd=p.yd+10; p.dd="1st & 10"; p.gain=p.yd; return; }
        p.gain=p.yd-PLAYS[i-1].yd;
        if(p.td){ p.dd="Touchdown"; return; }
        if(p.yd>=fd){ down=1; var g=Math.min(10,100-p.yd); fd=p.yd+g; p.dd="1st & "+(100-p.yd<=10?"Goal":"10"); p.first=true; }
        else { down++; var t=fd-p.yd; p.dd=["1st","2nd","3rd","4th"][down-1]+" & "+(t<1?"inches":Math.round(t)); }
        p.fd=fd;
      });
      PLAYS[1].fd=PLAYS[1].yd+10;
    })();
    function spot(y){ if(y<=0) return "OWN GOAL LINE"; if(y>=100) return "END ZONE"; var r=Math.round(y); return r===50?"MIDFIELD":(r<50?"OWN "+r:"OPP "+(100-r)); }
    function X(y){ return 100+y*Y; }
    $$(".ez",fsvg).forEach(function(t){
      if(t.textContent==="TOVAR"){ t.textContent="WILTON"; return; }
      t.remove();   // right end zone: two lines, reading top to bottom
      mk(fsvg.querySelector("g"),"text",{"class":"ez ez2",x:1168,y:MID,"text-anchor":"middle","dominant-baseline":"central",transform:"rotate(90 1168 "+MID+")"},"GRAD SCHOOL");
      mk(fsvg.querySelector("g"),"text",{"class":"ez ez2",x:1126,y:MID,"text-anchor":"middle","dominant-baseline":"central",transform:"rotate(90 1126 "+MID+")"},"2027");
    });

    var D=mk(fsvg,"g",{"class":"drive"});
    var trail=mk(D,"path",{"class":"trail",d:""});
    var fdL=mk(D,"line",{"class":"fd",x1:0,x2:0,y1:0,y2:FH,opacity:0});
    var losL=mk(D,"line",{"class":"los",x1:0,x2:0,y1:0,y2:FH});
    // pylons
    var pyl=[];
    PLAYS.forEach(function(p,i){
      var x=Math.min(X(p.yd),1150), g2=mk(D,"g",{"class":"pyl",tabindex:0,role:"button","aria-label":p.when+": "+p.title});
      var yy = FH+16;
      mk(g2,"circle",{cx:x,cy:yy,r:12,"class":"pc"});
      mk(g2,"text",{x:x,y:yy+1,"text-anchor":"middle","dominant-baseline":"central","class":"pn"},String(i+1));
      g2.addEventListener("click",function(){ stopDrive(); go(i); });
      g2.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); stopDrive(); go(i);} });
      pyl.push(g2);
    });
    /* --- players ---------------------------------------------------------------------------
       offense: 0 C, 1 LG, 2 RG, 3 LT, 4 RT, 5 TE, 6 X (wide, top), 7 Z (wide, bottom), 8 slot / FB / H, 9 QB, 10 RB
       defense: 0-3 DL (top to bottom), 4-5 LB, 6 nickel or 3rd LB, 7 CB top, 8 CB bottom, 9 S top, 10 S bottom
       1 yard = 10 units; offense attacks toward +x. Speeds are in units per second at real time. */
    var HASH_T=70.75/3*Y, HASH_B=FH-HASH_T;                                    // NFL hashes: 70'9" in from each sideline
    function hashY(y){ return Math.max(HASH_T,Math.min(HASH_B,y)); }
    var OL5=[[-8,0],[-11,-13],[-11,13],[-12,-26],[-12,26]], DL4=[[12,-36],[11,-10],[11,12],[12,38]];
    var O_GUN_R=OL5.concat([[-12,40],[-12,-195],[-22,190],[-22,-110],[-50,0],[-50,18]]);   // shotgun 2x2, back to the right
    var O_GUN_L=OL5.concat([[-12,40],[-12,-195],[-22,190],[-22,-110],[-50,0],[-50,-18]]);  // shotgun 2x2, back to the left
    var O_I=OL5.concat([[-12,40],[-12,-195],[-22,170],[-40,0],[-14,0],[-70,0]]);            // I-formation, QB under center
    var O_PIS=OL5.concat([[-12,40],[-12,-195],[-22,190],[-22,-48],[-40,0],[-70,0]]);        // pistol with a wing
    var D_NICK=DL4.concat([[50,-25],[50,25],[55,-110],[70,-195],[70,190],[125,-95],[125,95]]);
    var D_PRESS=DL4.concat([[48,-25],[48,25],[18,-110],[12,-195],[12,190],[95,-60],[165,10]]);
    var D_43=DL4.concat([[45,-32],[45,0],[45,32],[60,-195],[60,170],[100,-60],[130,40]]);
    var D_RZ=DL4.concat([[45,-25],[45,25],[14,-110],[10,-195],[10,190],[75,-85],[75,85]]);
    var SPD={ol:60,dl:64,lb:80,nb:88,db:90,wr:92,te:82,rb:90,qb:80};
    var OROLE=["ol","ol","ol","ol","ol","te","wr","wr","wr","qb","rb"], DROLE=["dl","dl","dl","dl","lb","lb","nb","db","db","db","db"];

    // a timed polyline: pts are [dx,dy,speed,hold,mark] relative to the spot; marks record when a player leaves a point
    function Path(start,pts,t0,ctx){
      var seg=[{x:start[0],y:start[1],t:t0||0}], t=t0||0, px=start[0], py=start[1], marks={}, off=0;
      pts.forEach(function(q){ var x=ctx.los+q[0], y=Math.max(8,Math.min(FH-8,ctx.sy+(ctx.m||1)*q[1])), d=Math.hypot(x-px,y-py);
        t+=d/(q[2]||85); seg.push({x:x,y:y,t:t}); if(q[3]){ t+=q[3]; seg.push({x:x,y:y,t:t}); } if(q[4]) marks[q[4]]=t; px=x; py=y; });
      var P={isPath:true, seg:seg, marks:marks,
        get end(){ return seg[seg.length-1].t+off; },
        mark:function(m){ return marks[m]+off; },
        shift:function(dt){ off+=dt; },
        at:function(s){ s-=off; if(s<=seg[0].t) return [seg[0].x,seg[0].y];
          for(var j=1;j<seg.length;j++){ var a=seg[j-1],b=seg[j]; if(s<=b.t){ var f=b.t>a.t?(s-a.t)/(b.t-a.t):1; return [a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f]; } }
          var l=seg[seg.length-1]; return [l.x,l.y]; },
        pts:function(){ return seg.map(function(q){ return [q.x,q.y]; }); } };
      return P;
    }
    function dist(a,b){ return Math.hypot(a[0]-b[0],a[1]-b[1]); }

    /* --- the playbook: one real concept per milestone --- */
    var SC={};
    SC[1]={ name:"Opening kickoff", call:"Middle return", dname:"Kickoff coverage", cover:"lanes", ey:-60,
      build:function(c){ var A=c.A, o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        var kick=0.9, land=[-617,-22];
        d[5]=Path(c.D[5],[[2,0,85]],0.05,c);                                               // kicker's approach
        for(var k=0;k<11;k++) if(k!==5) d[k]=[[0,{hold:1}],[0.72,{cover:k}]];             // coverage stays onside, then sprints its lane
        var ret=P(9,[[land[0],land[1],22,2.6,"c"],[-590,-60,60],[-558,-100,86],[-520,-92,92],[-500,-60,88]],0);
        o[9]=ret;
        o[10]=P(10,[[-585,-40,60]],0.6); o[10+100]=[[3.6,{block:"auto",ref:A(-560,-60),run:1}]];
        [0,1,2,3,4].forEach(function(k){ var y=c.S[k][1]-c.sy; o[k]=P(k,[[-330+(k%2)*20,y*0.55,70]],0.95); o[k+100]=[[3.2,{block:"auto",ref:A(-420,y*0.4),run:1}]]; });
        [5,6,7,8].forEach(function(k,j){ o[k]=P(k,[[-470,[-60,-20,20,60][j],70]],1.2); o[k+100]=[[3.7,{block:"auto",ref:A(-520,-60),run:1}]]; });
        return {o:o,d:d,ball:[{t:kick,kind:"kick",to:9,dur:ret.mark("c")-kick,from:[c.los,c.sy]}],car:9,path:ret}; } };

    SC[2]={ o:O_GUN_L, d:D_NICK, name:"Shotgun 2x2", call:"RB swing screen left", dname:"Nickel", cover:"Cover 3", ey:-95,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-70,0,45]],0.25);
        o[10]=P(10,[[-48,-62,70],[-32,-114,82,0,"c"],[15,-142,88],[85,-132,92],[170,-95,88]],0.3);
        [3,1,0].forEach(function(k){ o[k]=[[0,{block:"pass"}],[0.95,{block:"auto",ref:c.A(40,-130),run:1}]]; });
        [2,4].forEach(function(k){ o[k]=[[0,{block:"pass"}]]; });
        o[6]=[[0,{block:7,stalk:1}]]; o[8]=[[0,{block:6,stalk:1}]];
        o[5]=P(5,[[30,45,70],[90,60,85],[180,60,85]],0); o[7]=P(7,[[120,190,92],[260,190,92]],0);
        d[4]=[[0,{zone:[60,-50]}]]; d[5]=[[0,{zone:[60,50]}]]; d[6]=[[0,{zone:[40,-140]}]];
        d[7]=[[0,{zone:[150,-170]}]]; d[8]=[[0,{zone:[150,170]}]]; d[9]=[[0,{zone:[75,-80]}]]; d[10]=[[0,{zone:[175,0]}]];
        return {o:o,d:d,ball:[snapEv(0.25),throwEv(c,o[9],o[10],"lob")],car:10,path:o[10],zones:[4,5,6,7,8,9,10]}; } };

    SC[3]={ o:O_GUN_R, d:D_NICK, name:"Shotgun 2x2", call:"Zone read, QB keeps", dname:"Nickel", cover:"Cover 1", ey:100,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-46,6,30,0.42],[-24,70,78],[30,118,86],[105,128,90],[190,100,86]],0.25);
        o[10]=P(10,[[-42,2,60],[-30,-32,72],[5,-48,82],[25,-62,70]],0.15);
        var asg={3:0,1:1,0:2,2:4,4:5}; for(var k in asg) o[k]=[[0,{block:asg[k],run:1}]];
        o[5]=[[0,{block:10,run:1}]]; o[6]=[[0,{block:7,stalk:1}]]; o[7]=[[0,{block:8,stalk:1}]]; o[8]=[[0,{block:6,stalk:1}]];
        d[3]=[[0,{chase:10}],[0.75,{pursue:1}]];                                               // the read key crashes on the back
        d[4]=[[0,{chase:10,f:.7}],[0.8,{pursue:1}]]; d[5]=[[0,{chase:10,f:.7}],[0.8,{pursue:1}]];
        d[7]=[[0,{man:6}]]; d[8]=[[0,{man:7}]]; d[6]=[[0,{man:8}]]; d[9]=[[0,{zone:[70,-30]}]]; d[10]=[[0,{zone:[170,20]}]];
        return {o:o,d:d,ball:[snapEv(0.25)],car:9,path:o[9],tP:0.95,mesh:[10,0.25,0.95]}; } };

    SC[4]={ o:O_I, d:D_43, name:"I-formation", call:"Play-action boot, TE to the flat", dname:"4-3 base", cover:"Cover 3", ey:176,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-28,-12,55],[-34,-14,30,0.15],[-58,42,78],[-56,86,70]],0.05);
        o[10]=P(10,[[-40,-20,80],[-5,-45,86],[15,-55,70]],0.1);
        o[8]=P(8,[[-20,-28,70],[2,-36,60]],0.05); o[8+100]=[[0.9,{block:4,run:1}]];
        o[5]=P(5,[[2,30,45,0.32],[12,92,75],[22,150,86,0,"c"],[38,176,80]],0);
        o[7]=P(7,[[100,170,92],[200,110,92]],0); o[6]=P(6,[[120,-195,90],[100,-205,70]],0);
        var asg={3:0,1:1,0:5,2:2,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k],run:1}],[0.7,{block:asg[k]}]];
        [4,5,6].forEach(function(k){ d[k]=[[0,{bite:1}],[0.7,{zone:[[55,-60],[60,10],[40,150]][k-4]}]]; });
        d[7]=[[0,{zone:[160,-170]}]]; d[8]=[[0,{zone:[160,170]}]]; d[9]=[[0,{zone:[80,-110]}]]; d[10]=[[0,{zone:[180,30]}]];
        return {o:o,d:d,ball:[snapEv(0.05),fakeEv(10,0.45),throwEv(c,o[9],o[5],"pass")],car:5,path:o[5],zones:[4,5,6,7,8,9,10]}; } };

    SC[5]={ o:O_PIS, d:D_43, name:"Pistol, wing left", call:"Speed option right, pitch", dname:"4-3 base", cover:"Cover 3", ey:196,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[10]=P(10,[[-56,40,80],[-48,142,88,0,"c"],[-10,192,90],[57,196,88]],0.15);
        o[9]=P(9,[[-30,40,75],[-10,108,80],[0,116,40]],0.2);
        var asg={3:1,1:2,0:5,2:4,4:6}; for(var k in asg) o[k]=[[0,{block:asg[k],run:1}]];
        o[5]=[[0,{block:10,run:1}]]; o[7]=[[0,{block:8,stalk:1}]]; o[6]=[[0,{block:7,stalk:1}]]; o[8]=[[0,{block:0,run:1}]];
        d[3]=[[0,{chase:9}]];                                                                   // the pitch key takes the quarterback
        return {o:o,d:d,ball:[snapEv(0.2),pitchEv(c,o[9],o[10])],car:10,path:o[10]}; } };

    SC[6]={ o:O_GUN_R, d:D_NICK, name:"Shotgun 2x2", call:"Draw", dname:"Nickel", cover:"Cover 2", ey:-22,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-72,4,55],[-70,6,20,0.2],[-86,-20,40]],0.25);
        o[10]=P(10,[[-48,14,20,0.55],[-62,8,40,0,"h"],[-30,12,80],[10,14,86],[48,-12,90],[76,-22,85]],0);
        var asg={3:0,1:1,0:4,2:2,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k]}],[0.95,{block:asg[k],run:1}]];
        o[5]=[[0,{block:5,run:1}]];
        o[6]=P(6,[[160,-195,92],[280,-195,92]],0); o[7]=P(7,[[160,190,92],[280,190,92]],0); o[8]=P(8,[[150,-105,90],[260,-100,90]],0);
        d[4]=[[0,{zone:[75,-55]}]]; d[5]=[[0,{zone:[75,55]}]]; d[6]=[[0,{zone:[70,-125]}]];
        d[7]=[[0,{zone:[35,-175]}]]; d[8]=[[0,{zone:[35,175]}]]; d[9]=[[0,{zone:[165,-110]}]]; d[10]=[[0,{zone:[165,110]}]];
        return {o:o,d:d,ball:[snapEv(0.25),handEv(o[10],"h")],car:10,path:o[10],zones:[4,5,6,7,8,9,10]}; } };

    SC[7]={ o:O_GUN_R, d:D_NICK, name:"Shotgun 2x2", call:"Dig over the middle", dname:"Nickel", cover:"Cover 2", ey:100,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-74,0,45]],0.25);
        o[7]=P(7,[[88,188,92],[92,122,82,0,"c"],[94,100,70]],0);
        o[6]=P(6,[[160,-195,92],[280,-195,92]],0); o[8]=P(8,[[160,-100,90],[250,-95,90]],0);
        o[5]=P(5,[[32,40,70],[42,20,55]],0.2); o[10]=P(10,[[-40,40,40,0.5],[0,112,85]],0);
        var asg={3:0,1:1,0:4,2:2,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k]}]];
        d[4]=[[0,{zone:[65,-45]}]]; d[5]=[[0,{zone:[65,55]}]]; d[6]=[[0,{zone:[60,-120]}]];
        d[7]=[[0,{zone:[35,-175]}]]; d[8]=[[0,{zone:[35,175]}]]; d[9]=[[0,{zone:[165,-110]}]]; d[10]=[[0,{zone:[165,110]}]];
        return {o:o,d:d,ball:[snapEv(0.25),throwEv(c,o[9],o[7],"pass")],car:7,path:o[7],zones:[4,5,6,7,8,9,10]}; } };

    SC[8]={ o:O_GUN_L, d:D_PRESS, name:"Shotgun 2x2", call:"Quick slant to X", dname:"Nickel press", cover:"Cover 1", ey:-128,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-58,0,40]],0.25);
        o[6]=P(6,[[15,-190,55],[50,-140,92,0,"c"],[57,-128,70]],0);
        o[7]=P(7,[[50,190,92],[44,190,60]],0); o[8]=P(8,[[40,-110,90],[46,-162,80]],0); o[5]=P(5,[[50,40,85],[50,24,50]],0);
        o[10]=[[0,{block:4}]]; var asg={3:0,1:1,0:5,2:2,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k]}]];
        d[7]=[[0,{man:6,lag:.14}]]; d[8]=[[0,{man:7}]]; d[6]=[[0,{man:8}]]; d[9]=[[0,{zone:[90,-40]}]]; d[10]=[[0,{zone:[170,0]}]];
        d[4]=[[0,{man:10}]]; d[5]=[[0,{man:5}]];
        return {o:o,d:d,ball:[snapEv(0.25),throwEv(c,o[9],o[6],"bullet")],car:6,path:o[6],zones:[9,10]}; } };

    SC[9]={ o:O_I, d:D_43, name:"I-formation, Z jet motion", call:"Inside zone, cutback", dname:"4-3 base", cover:"Cover 3", ey:-25,
      motion:{k:7,to:[-24,60],dur:0.9},
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[7]=P(7,[[-26,-60,92],[-12,-160,90]],0);                                              // jet fake carries out across the formation
        o[9]=P(9,[[-26,10,50,0.1],[-48,-40,70]],0.05);
        o[10]=P(10,[[-42,12,75,0,"h"],[-6,22,82],[18,2,84],[40,-18,86],[57,-25,80]],0.05);
        o[8]=[[0,{block:5,run:1}]]; o[5]=[[0,{block:6,run:1}]]; o[6]=[[0,{block:7,stalk:1}]];
        var asg={3:0,1:1,0:2,2:4,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k],run:1}]];
        return {o:o,d:d,ball:[snapEv(0.05),handEv(o[10],"h")],car:10,path:o[10]}; } };

    SC[10]={ o:O_GUN_R, d:D_RZ, name:"Shotgun 2x2, red zone", call:"Fade to X, back corner", dname:"Nickel press", cover:"Cover 1", ey:0, td:true,
      build:function(c){ var o={}, d={}, P=function(k,pts,t0){ return Path(c.S[k],pts,t0,c); };
        o[9]=P(9,[[-74,0,45]],0.25);
        o[6]=P(6,[[15,-206,50],[70,-214,82],[150,-218,90,0,"c"],[156,-216,25]],0);
        o[7]=P(7,[[30,180,80],[60,140,90]],0); o[8]=P(8,[[45,-110,88],[52,-160,80]],0); o[5]=P(5,[[120,40,82]],0); o[10]=P(10,[[-30,60,60],[10,130,85]],0.3);
        var asg={3:0,1:1,0:4,2:2,4:3}; for(var k in asg) o[k]=[[0,{block:asg[k]}]];
        d[7]=[[0,{man:6,lag:.24,f:.97,out:1}]]; d[8]=[[0,{man:7}]]; d[6]=[[0,{man:8}]]; d[5]=[[0,{man:5}]]; d[4]=[[0,{man:10}]];
        d[9]=[[0,{zone:[110,-60]}]]; d[10]=[[0,{zone:[120,60]}]];
        return {o:o,d:d,ball:[snapEv(0.25),throwEv(c,o[9],o[6],"fade")],car:6,path:o[6],zones:[9,10]}; } };

    function snapEv(dur){ return {t:0,kind:"snap",to:9,dur:dur}; }
    function fakeEv(k,t){ return {t:t,kind:"fake",to:-1,dur:0}; }
    function handEv(path,m){ var t=path.mark(m); return {t:t-0.08,kind:"hand",to:10,dur:0.08}; }
    function pitchEv(c,qp,rp){ var tc=rp.mark("c"); return {t:tc-0.38,kind:"pitch",to:10,dur:0.38,arc:14}; }
    // a throw is timed so the ball and the receiver arrive together; if the QB is not set yet, the route is delayed at the line
    function throwEv(c,qp,rp,kind){
      var cp=rp.at(rp.mark("c")), q=qp.at(qp.end), d=dist(q,cp);
      var v={lob:170,pass:230,bullet:260,fade:205}[kind], fl=d/v+0.1, t=rp.mark("c")-fl, ready=qp.end+0.05;
      if(t<ready){ rp.shift(ready-t); t=ready; }
      return {t:t,kind:"throw",to:-2,rcv:rp,dur:fl,arc:{lob:22,pass:30,bullet:14,fade:95}[kind]+d*({lob:.08,pass:.1,bullet:.05,fade:.12}[kind])};
    }

    // kickoff alignment: kicking team (X) one yard behind the ball at their 35; return team (O) deep
    var KO={x:X(65), o:[[-140,-200],[-150,-110],[-150,0],[-150,110],[-140,200],[-260,-150],[-260,-50],[-260,50],[-260,150],[-612,-30],[-560,40]],
            d:[[12,-235],[12,-185],[12,-135],[12,-85],[12,-40],[75,0],[12,40],[12,85],[12,135],[12,185],[12,235]]};
    var DIAG=mk(D,"g",{"class":"diag",opacity:0});
    var PL=mk(D,"g",{"class":"players"}), offs=[], defs=[];
    for(var k=0;k<11;k++){ offs.push({el:mk(PL,"circle",{r:6.5,"class":"o"})}); }
    for(var k=0;k<11;k++){ defs.push({el:mk(PL,"path",{d:"M-5 -5 L5 5 M5 -5 L-5 5","class":"x"})}); }
    var fLab=mk(D,"text",{"class":"formlab",x:0,y:-12,"text-anchor":"middle"},"");
    function clampX(x){ return Math.max(-24,Math.min(1224,x)); }
    function placeP(p,x,y){ x=clampX(x); y=Math.max(4,Math.min(FH-4,y)); if(p.el.tagName==="circle"){ p.el.setAttribute("cx",x); p.el.setAttribute("cy",y); } else p.el.setAttribute("transform","translate("+x+" "+y+")"); p.x=x; p.y=y; }
    function labelFor(sc){ return sc.name+" · "+sc.call+"   vs   "+sc.dname+", "+sc.cover; }
    function setForm(los,sy,sc,m){ m=m||1;
      offs.forEach(function(p,k){ placeP(p,los+sc.o[k][0],sy+m*sc.o[k][1]); }); defs.forEach(function(p,k){ placeP(p,los+sc.d[k][0],sy+m*sc.d[k][1]); });
      PL.style.opacity=1; fLab.textContent=labelFor(sc); fLab.setAttribute("x",Math.min(Math.max(los,330),870));
    }
    function setKick(){ offs.forEach(function(p,k){ placeP(p,KO.x+KO.o[k][0],MID+KO.o[k][1]); }); defs.forEach(function(p,k){ placeP(p,KO.x+KO.d[k][0],MID+KO.d[k][1]); }); PL.style.opacity=1; fLab.textContent="Kickoff · return team (O) vs kicking team (X)"; fLab.setAttribute("x",600); }
    var ball=mk(D,"g",{"class":"ball2"}), bInner=mk(ball,"g",{});
    mk(bInner,"ellipse",{cx:0,cy:0,rx:9,ry:5.5,fill:"#7a3f1c",stroke:"#2b160a","stroke-width":1.3});
    mk(bInner,"line",{x1:-3,x2:3,y1:0,y2:0,stroke:"#f4f1e8","stroke-width":1.1});
    var pop=mk(D,"text",{"class":"pop",x:0,y:0,"text-anchor":"middle",opacity:0},"");
    var tdText=mk(D,"text",{"class":"tdtext",x:600,y:MID,"text-anchor":"middle","dominant-baseline":"central",opacity:0},"TOUCHDOWN");
    var conf=mk(D,"g",{});
    // ball state, shared with the 3D view: h = carried height, z = height of a flight arc, rot = heading (deg), pitch & spin for 3D
    var BALL={x:0,y:MID,z:0,h:0,rot:0,pitch:0,spin:0,tee:false};
    function setBall(x,y,rot,z,h,pitch,spin){ z=z||0; BALL.x=x; BALL.y=y; BALL.z=z; BALL.h=h||0; BALL.rot=rot||0; BALL.pitch=pitch||0; BALL.spin=spin||0;
      ball.setAttribute("transform","translate("+x+" "+(y-z)+")"); bInner.setAttribute("transform","rotate("+(rot||0)+")"); }

    function tween(ms,fn,done){ if(reduce){ fn(1); done&&done(); return; } var t0=performance.now(); (function f(n){ var t=Math.min(1,(n-t0)/ms); fn(t); if(t<1) requestAnimationFrame(f); else done&&done(); })(t0); }
    function ease(t){ return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2; }
    function cl(v){ return Math.max(0,Math.min(1,v)); }

    var sbQ=$("#sb-q"), sbS=$("#sb-s"), sbB=$("#sb-b"), sbD=$("#sb-d"), sbP=$("#sb-p");
    var pcW=$("#pc-when"), pcT=$("#pc-type"), pcH=$("#pc-title"), pcB=$("#pc-body"), card=$("#playcard");
    var cur=-1, busy=false;
    // where each snap is spotted: the tackle spot, moved in to the nearest hash
    PLAYS[0].sy=MID; PLAYS[0].m=1;
    for(var j=1;j<PLAYS.length;j++){ var py=j===1?MID:PLAYS[j-1].sy, ey=SC[j].ey||0;
      PLAYS[j].m = j>1 && ((py>MID+1&&ey>0)||(py<MID-1&&ey<0)) ? -1 : 1;              // run the play to the wide side of the field
      PLAYS[j].sy=hashY(py+PLAYS[j].m*ey); }
    function drawTrail(i){ var d=""; for(var j=1;j<=i;j++){ var a=j===1?X(3):X(PLAYS[j-1].yd), ay=j===1?MID:PLAYS[j-1].sy, c=X(Math.min(PLAYS[j].yd,105)), cy=PLAYS[j].sy; if(j===1) d="M"+a+" "+ay; d+=" Q"+((a+c)/2)+" "+(Math.min(ay,cy)-(26+Math.abs(c-a)*0.3))+" "+c+" "+cy; } trail.setAttribute("d",i>0?d:""); }
    /* --- the story layer: what each milestone was, and how the field celebrates it --- */
    var ICON={
      home:"M4 11l8-6.5 8 6.5M6 10v10h12V10M10 20v-5h4v5",
      uni:"M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18",
      pin:"M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 100-5a2.5 2.5 0 000 5z",
      group:"M9 11a3 3 0 100-6a3 3 0 000 6zM3.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M16 11a2.5 2.5 0 100-5M17 14.5c2.2.4 3.5 2.4 3.5 5.5",
      flow:"M4 5h6v4H4zM14 15h6v4h-6zM7 9v3h10v3M14 7h6",
      route:"M6 7a2 2 0 100-4a2 2 0 000 4zM18 21a2 2 0 100-4a2 2 0 000 4zM18 9a2 2 0 100-4a2 2 0 000 4zM6 7v6a3 3 0 003 3h7M8 5h8",
      key:"M15 10.5a3.5 3.5 0 10-.01 0M12.5 13l-8 8M7 18.5l2.5 2.5M5 20.5l1.5 1.5",
      pulse:"M2 12h4l2.5-6 4.5 13 3-7h6",
      tree:"M12 6a2 2 0 100-4a2 2 0 000 4zM5 20a2 2 0 100-4a2 2 0 000 4zM19 20a2 2 0 100-4a2 2 0 000 4zM12 6v5M12 11l-6 5M12 11l6 5",
      medal:"M8 2.5l4 6 4-6M12 21.5a6 6 0 100-12a6 6 0 000 12zM12 12.8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z",
      cap:"M2 9l10-5 10 5-10 5zM6 11.2v4.8c3.3 2.6 8.7 2.6 12 0v-4.8M21 9.5v5"
    };
    var MS=[
      {short:"Wilton",icon:"home",stat:"Where the drive starts"},
      {short:"Lehigh",icon:"uni",stat:"ISE + CS minor · Dean's List his first semester"},
      {short:"Tauck",icon:"pin",stat:"TauckGeo mapping site, shipped to agents"},
      {short:"RJF",icon:"group",stat:"120 fellows led · 100+ first-years mentored"},
      {short:"ASML ’25",icon:"flow",stat:"Vendor sales process 75% faster"},
      {short:"Research",icon:"route",stat:"234 benchmark instances · RouteCraft built"},
      {short:"RA",icon:"key",stat:"A community of 40 STEM scholars"},
      {short:"ASML ’26",icon:"pulse",stat:"$350K+ a year in cost of non-quality"},
      {short:"AI labs",icon:"tree",stat:"Two labs: AI planning and AI ethics"},
      {short:"Tau Beta Pi",icon:"medal",stat:"3.91 GPA · five Dean's List semesters"},
      {short:"Grad",icon:"cap",stat:"B.S. Industrial & Systems Engineering · next: grad school"}
    ];
    function iconSvg(k,cls){ return '<svg class="'+(cls||"")+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICON[k]+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
    var stList=$("#st-list"), stSum=$("#st-sum"), stFill=$("#st-fill");
    if(stList) PLAYS.forEach(function(p,j){
      var li=document.createElement("li"); li.className="st-item"; li.tabIndex=0; li.setAttribute("role","button");
      li.setAttribute("aria-label","Milestone "+(j+1)+": "+p.title+", "+p.when);
      li.title=p.when+" · "+p.title; li.innerHTML='<span class="st-ic">'+iconSvg(MS[j].icon)+'</span><b>'+MS[j].short+'</b>';
      function jump(){ if(window.FBX && !FBX.busy()){ stopDrive(); FBX.snapTo(j); } }
      li.addEventListener("click",jump); li.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); jump(); } });
      stList.appendChild(li);
    });
    function storyStrip(i){
      if(!stList) return;
      [].forEach.call(stList.children,function(li,j){ li.classList.toggle("done",j<i); li.classList.toggle("now",j===i); });
      var left=Math.max(0,Math.round(100-Math.min(PLAYS[i].yd,100)));
      stSum.textContent = i===0 ? "Kickoff · the whole field to go" : PLAYS[i].td ? "Touchdown · 11 of 11 milestones" : (i+1)+" of 11 milestones · "+left+" yards to grad school";
      stFill.style.width=(i/(PLAYS.length-1)*100)+"%";
    }
    // broadcast-style lower third naming the milestone
    var LT=$("#lt");
    function showLT(i){
      if(!LT||i<1) { if(LT) LT.classList.remove("show"); return; }
      $("#lt-ic").innerHTML=iconSvg(MS[i].icon);
      $("#lt-k").textContent="Milestone "+(i+1)+" of 11 · "+PLAYS[i].when;
      $("#lt-t").textContent=PLAYS[i].title;
      $("#lt-s").textContent=MS[i].stat;
      LT.classList.remove("show"); void LT.offsetWidth; LT.classList.add("show");
    }
    function hideLT(){ if(LT) LT.classList.remove("show"); }
    // on the turf: two rings, a burst of sparks and the milestone's medallion rising off the spot
    function fieldCelebrate(i,P){
      var g=mk(D,"g",{"class":"ms-cel"}), x=Math.min(Math.max(P[0],60),1140), y=Math.min(Math.max(P[1],70),FH-30);
      var r1=mk(g,"circle",{cx:x,cy:y,r:10,"class":"ms-ring"}), r2=mk(g,"circle",{cx:x,cy:y,r:10,"class":"ms-ring"});
      var sparks=[]; for(var k=0;k<18;k++){ var a=k/18*Math.PI*2+Math.random()*.2, sp=60+Math.random()*50; sparks.push({el:mk(g,"line",{"class":"ms-spark"}),a:a,v:sp}); }
      var med=mk(g,"g",{"class":"ms-med"}); mk(med,"circle",{cx:0,cy:0,r:22});
      var ic=mk(med,"path",{d:ICON[MS[i].icon],transform:"translate(-14.4 -14.4) scale(1.2)"});
      if(window.FBX && FBX.onMilestone) FBX.onMilestone(x,y);
      tween(1900,function(t){
        var e=1-Math.pow(1-t,3);
        r1.setAttribute("r",10+e*70); r1.setAttribute("opacity",1-t);
        var t2=cl((t-0.15)/0.85); r2.setAttribute("r",10+t2*110); r2.setAttribute("opacity",(1-t2)*0.7);
        sparks.forEach(function(s){ var d0=12+e*s.v*0.9, d1=d0+10*(1-t); s.el.setAttribute("x1",x+Math.cos(s.a)*d0); s.el.setAttribute("y1",y+Math.sin(s.a)*d0); s.el.setAttribute("x2",x+Math.cos(s.a)*d1); s.el.setAttribute("y2",y+Math.sin(s.a)*d1); s.el.setAttribute("opacity",1-t); });
        var my=y-30-40*cl(t*1.4), sc=t<0.15?t/0.15:1; med.setAttribute("transform","translate("+x+" "+my+") scale("+sc+")"); med.setAttribute("opacity",t<0.75?1:(1-t)/0.25);
      },function(){ g.remove(); });
    }

    function info(i){
      var p=PLAYS[i];
      pyl.forEach(function(g2,j){ g2.classList.toggle("now",j===i); g2.classList.toggle("done",j<i); });
      sbQ.textContent=p.q; sbS.textContent=p.season; sbB.textContent=i===0?"KICKOFF":spot(p.yd); sbD.textContent=p.dd; sbP.textContent=(i+1)+" / "+PLAYS.length;
      pcW.textContent=p.when; if(pcT) pcT.textContent=p.type+(p.gain>0&&!p.td&&i>1?" · +"+p.gain.toFixed(0)+" yd":""); pcH.textContent=p.title;
      pcB.innerHTML=""; pcB.appendChild(document.createTextNode(p.body+" "));
      if(p.link){ var a2=document.createElement("a"); a2.href=p.link; a2.textContent="Read the case study →"; pcB.appendChild(a2); }
      card.classList.toggle("td", !!p.td);
      $("#pc-prev").disabled = i<=0; $("#pc-next").disabled = i>=PLAYS.length-1;
      drawTrail(i); stats(i); storyStrip(i);
      if(i===0){ losL.setAttribute("opacity",0); fdL.setAttribute("opacity",0); return; }
      losL.setAttribute("opacity",p.td?0:1);
      losL.setAttribute("transform","translate("+Math.min(X(p.yd),1100)+" 0)");
      if(p.fd && !p.td){ fdL.setAttribute("transform","translate("+X(Math.min(100,p.fd))+" 0)"); fdL.setAttribute("opacity",1); } else fdL.setAttribute("opacity",0);
    }

    /* --- drive stats --- */
    var DS={plays:$("#ds-plays"),yds:$("#ds-yds"),pass:$("#ds-pass"),rush:$("#ds-rush"),fd:$("#ds-fd"),third:$("#ds-3rd"),ypp:$("#ds-ypp"),lng:$("#ds-long")}, dsB=$("#ds-bars");
    function gainOf(p){ return Math.min(p.yd,100)-Math.min(PLAYS[PLAYS.indexOf(p)-1].yd,100); }
    function stats(i){
      if(!dsB) return;
      var n=0,y=0,ps=0,ru=0,fd=0,tA=0,tC=0,lg=0;
      for(var j=2;j<=i;j++){ var p=PLAYS[j], gg=gainOf(p); n++; y+=gg; if(p.kind==="pass") ps+=gg; else ru+=gg; if(p.first||p.td) fd++; if(PLAYS[j-1].dd && PLAYS[j-1].dd.indexOf("3rd")===0){ tA++; if(p.first||p.td) tC++; } lg=Math.max(lg,gg); }
      DS.plays.textContent=n; DS.yds.textContent=Math.round(y); DS.pass.textContent=Math.round(ps); DS.rush.textContent=Math.round(ru); DS.fd.textContent=fd;
      DS.third.textContent=tC+"/"+tA; DS.ypp.textContent=n?(y/n).toFixed(1):"0.0"; DS.lng.textContent=Math.round(lg);
      dsB.innerHTML=""; var W=640,H=150,l=30,b=22,top=10,ih=H-b-top, all=PLAYS.slice(2), bw=(W-l-6)/all.length, max=20;
      [0,5,10,15,20].forEach(function(v){ var yy=top+ih-v/max*ih; mk(dsB,"line",{x1:l,x2:W-6,y1:yy,y2:yy,stroke:"rgba(236,228,214,.08)"}); mk(dsB,"text",{x:l-6,y:yy+3,"text-anchor":"end","class":"ax"},String(v)); });
      all.forEach(function(p,k){ var j=k+2, gg=gainOf(p), x=l+k*bw+bw*0.2, w=bw*0.6, hh=gg/max*ih, yy=top+ih-hh, on=j<=i;
        var r=mk(dsB,"rect",{x:x,y:yy,width:w,height:Math.max(hh,1),rx:3,fill:p.kind==="pass"?"#1f9e91":"#a88d1c","class":"bar",opacity:on?1:.15});
        var tt=document.createElementNS("http://www.w3.org/2000/svg","title"); tt.textContent=p.when+" · "+p.type+": "+(gg).toFixed(1)+" yd"; r.appendChild(tt);
        if((p.first||p.td) && on) mk(dsB,"circle",{cx:x+w/2,cy:yy-8,r:4,fill:"none",stroke:"#f4f1e8","stroke-width":1.6});
        mk(dsB,"text",{x:x+w/2,y:H-6,"text-anchor":"middle","class":"ax"},"'"+String(p.when.match(/\d{4}/)?p.when.match(/\d{4}/)[0].slice(2):"")); });
      mk(dsB,"line",{x1:l,x2:W-6,y1:top+ih,y2:top+ih,stroke:"rgba(236,228,214,.25)"});
    }
    function lineUp(i){ var nx=PLAYS[i+1]; DIAG.setAttribute("opacity",0); diagState.op=0;
      if(i===0){ setKick(); setBall(KO.x,MID,-90,0,0,0,0); BALL.tee=true; return; }
      BALL.tee=false; if(!nx){ PL.style.opacity=0; fLab.textContent=""; return; }
      var los=X(PLAYS[i].yd), sy=PLAYS[i].sy; setForm(los,sy,SC[i+1],nx.m); setBall(los+1,sy,0); }
    function snap(i){ cur=i; tdText.setAttribute("opacity",0); conf.innerHTML=""; info(i); lineUp(i); showLT(i); if(PLAYS[i].td){ setBall(X(PLAYS[i].yd),PLAYS[i].sy,0); } }

    /* --- playbook overlay: routes, runs and zone drops, drawn before the snap --- */
    var diagState={ver:0,routes:[],zones:[],op:0};
    function drawDiag(plan,sc){
      DIAG.innerHTML=""; var routes=[], zones=[];
      for(var k=5;k<=10;k++){ var b=plan.o[k]; if(!b||!b.isPath) continue; var pts=b.pts(); if(k===9 && plan.car!==9 && pts.length<4) continue;
        var hl=k===plan.car; routes.push({pts:pts,hl:hl}); }
      routes.forEach(function(r){
        var d="M"+r.pts.map(function(q){ return q[0].toFixed(1)+" "+q[1].toFixed(1); }).join(" L");
        mk(DIAG,"path",{d:d,"class":"rt"+(r.hl?" hl":"")});
        var n=r.pts.length, a=r.pts[n-1], b2=r.pts[n-2]||a, ang=Math.atan2(a[1]-b2[1],a[0]-b2[0]);
        mk(DIAG,"path",{d:"M"+(a[0]-Math.cos(ang-0.5)*9)+" "+(a[1]-Math.sin(ang-0.5)*9)+" L"+a[0]+" "+a[1]+" L"+(a[0]-Math.cos(ang+0.5)*9)+" "+(a[1]-Math.sin(ang+0.5)*9),"class":"rt"+(r.hl?" hl":"")+" head"});
      });
      (plan.zones||[]).forEach(function(k){ var seq=plan.d[k], z=null; if(!seq||seq.isPath) return; seq.forEach(function(e){ if(e[1].zone) z=e[1].zone; }); if(!z) return; var x=plan.los+z[0], y=plan.sy+plan.m*z[1]; zones.push([x,y]); mk(DIAG,"ellipse",{cx:x,cy:y,rx:34,ry:26,"class":"zn"}); });
      diagState={ver:diagState.ver+1,routes:routes,zones:zones,op:0};
    }

    /* --- the play engine: scripted paths for the ball's route, steering for everyone else --- */
    function animate(i,done){
      busy=true; hideLT();
      var p=PLAYS[i], sc=SC[i], ko=i===1;
      var los=ko?KO.x:X(PLAYS[i-1].yd), sy=ko?MID:PLAYS[i-1].sy, m=p.m||1;
      var S=offs.map(function(o){ return [o.x,o.y]; }), D0=defs.map(function(d){ return [d.x,d.y]; });
      var mot=sc.motion, M0=mot?S[mot.k].slice():null; if(mot) S[mot.k]=[los+mot.to[0],sy+m*mot.to[1]];
      var c={los:los,sy:sy,m:m,S:S,D:D0,A:function(dx,dy){ return [los+dx,sy+m*dy]; }};
      var plan=sc.build(c); plan.los=los; plan.sy=sy; plan.m=m;
      // offense/defense behaviors: either a Path or a timed sequence [[t,beh],...]; k+100 holds what a path-runner does next
      var last=plan.ball[plan.ball.length-1], tP=plan.tP||(last.t+last.dur), car=offs[plan.car], cpath=plan.path;
      var END=plan.td||sc.td ? cpath.mark("c")+0.55 : cpath.end, E=cpath.at(cpath.end);
      var hist=offs.map(function(){ return []; }), tackler=-1, helper=-1, assigned={};
      drawDiag(plan,sc);
      var PRE=ko?0:1.15+(mot?mot.dur:0), s=-PRE, t0=performance.now(), prev=t0;
      fLab.textContent=ko?"Kickoff · return team (O) vs kicking team (X)":labelFor(sc);

      function holderPos(s2){ return ballInfo(s2).p; }
      function ballInfo(s2){
        var ev=null; for(var j=0;j<plan.ball.length;j++){ if(s2>=plan.ball[j].t) ev=plan.ball[j]; }
        if(!ev) return {p:[los+(ko?0:1),sy],held:-1,air:false};
        if(ev.kind==="fake"){ ev=plan.ball[plan.ball.indexOf(ev)-1]; }
        if(s2<ev.t+ev.dur){
          if(!ev.fp) ev.fp = ev.from ? ev.from.slice() : (ev.prevHolder!=null ? [offs[ev.prevHolder].x,offs[ev.prevHolder].y] : [los,sy]);
          var tgt = ev.rcv ? ev.rcv.at(ev.t+ev.dur) : (ev.to>=0 && plan.o[ev.to] && plan.o[ev.to].isPath ? plan.o[ev.to].at(ev.t+ev.dur) : [offs[ev.to].x,offs[ev.to].y]);
          var f=(s2-ev.t)/ev.dur; return {p:[ev.fp[0]+(tgt[0]-ev.fp[0])*f, ev.fp[1]+(tgt[1]-ev.fp[1])*f], air:true, ev:ev, f:f, tgt:tgt};
        }
        var h=ev.rcv ? plan.car : ev.to; return {p:[offs[h].x,offs[h].y],held:h,air:false};
      }
      plan.ball.forEach(function(ev,j){ if(j>0 && ev.kind!=="fake"){ var pr=plan.ball[j-1]; if(pr.kind==="fake") pr=plan.ball[j-2]; ev.prevHolder = pr.rcv?plan.car:pr.to; } if(j===0&&!ev.from) ev.prevHolder=0; });

      function behOf(seq,s2){ if(!seq) return null; var b=null; for(var j=0;j<seq.length;j++) if(s2>=seq[j][0]) b=seq[j][1]; return b; }
      function lag(k,s2){ var h=hist[k]; for(var j=h.length-1;j>=0;j--) if(h[j][0]<=s2) return [h[j][1],h[j][2]]; return [offs[k].x,offs[k].y]; }
      function move(pl,tg,sp,dt){ var dx=tg[0]-pl.x, dy=tg[1]-pl.y, dd=Math.hypot(dx,dy), st=Math.min(dd,sp*dt); if(dd>0.01) placeP(pl,pl.x+dx/dd*st,pl.y+dy/dd*st); }
      function carAt(s2){ return s2>=tP ? cpath.at(Math.min(s2,END)) : holderPos(s2); }
      function nearestDef(pt,taken){ var b=-1,bd=1e9; defs.forEach(function(d,k){ if(taken[k]) return; var q=dist([d.x,d.y],pt); if(q<bd){bd=q;b=k;} }); return b; }

      function stepAll(s2,dt){
        var bi=ballInfo(s2), blkr=[];
        var protect = s2<tP ? [offs[9].x,offs[9].y] : [car.x,car.y];
        // ---- offense
        offs.forEach(function(o,k){
          var b=plan.o[k], b2=plan.o[k+100];
          if(s2<0){ if(mot&&k===mot.k){ var f=cl((s2+mot.dur)/mot.dur); placeP(o,M0[0]+(S[k][0]-M0[0])*ease(f),M0[1]+(S[k][1]-M0[1])*ease(f)); } return; }
          if(b && b.isPath && !(b2 && s2>=b2[0][0]) && !(s2>tP && s2>b.end+0.2 && k!==plan.car && k!==9)){ var q=b.at(s2); placeP(o,q[0],q[1]); return; }
          var beh = b2 && s2>=b2[0][0] ? behOf(b2,s2) : (b && !b.isPath ? behOf(b,s2) : null);
          if(!beh && s2>tP && k!==plan.car && k!==9) beh={block:"auto",ref:[car.x,car.y],run:1};
          if(!beh || beh.block===undefined) return;
          var who=beh.block;
          if(who==="auto"){ if(assigned["o"+k]===undefined){ var taken={}; for(var a in assigned) taken[assigned[a]]=1; assigned["o"+k]=nearestDef(beh.ref||[o.x,o.y],taken); } who=assigned["o"+k]; }
          var d=defs[who]; if(!d) return; blkr[k]=1;
          var pr = beh.stalk ? [car.x,car.y] : protect, v=[pr[0]-d.x,pr[1]-d.y], vl=Math.hypot(v[0],v[1])||1;
          var tg=[d.x+v[0]/vl*11, d.y+v[1]/vl*11];
          move(o,tg,SPD[OROLE[k]]*(beh.stalk?0.8:1),dt);
          if(beh.run && dist([o.x,o.y],[d.x,d.y])<15){ placeP(d,d.x-v[0]/vl*22*dt,d.y-v[1]/vl*22*dt); }      // drive block: push him off the spot
        });
        // ---- defense
        if(s2>=tP && tackler<0 && !sc.td){
          var best=[]; defs.forEach(function(d,k){ best.push([dist([d.x,d.y],E)/SPD[DROLE[k]],k]); }); best.sort(function(a,b){return a[0]-b[0];});
          tackler=best[0][1]; helper=best[1][1];
        }
        var air = bi.air && bi.ev.kind==="throw";
        defs.forEach(function(d,k){
          var seq=plan.d[k], beh=behOf(seq,Math.max(0,s2)), sp=SPD[DROLE[k]], tg=null, carP=[car.x,car.y];
          if(s2<0) return;
          if(seq && seq.isPath){ var q=seq.at(s2); placeP(d,q[0],q[1]); return; }
          if(k===tackler){ var rem=Math.max(0.05,END-s2), dd=dist([d.x,d.y],E); if(rem<1.6 || dd/sp>rem*0.9){ move(d,[E[0]+7,E[1]-3],Math.max(sp*0.85,dd/rem),dt); return; } }
          if(!beh) beh = ko ? {cover:k} : (DROLE[k]==="dl" ? {rush:1} : {pursue:1});
          if(s2>=tP && !beh.cover) beh={pursue:1};
          if(air && s2>bi.ev.t+0.22 && (beh.zone||beh.man) && dist([d.x,d.y],bi.tgt)<260){ tg=bi.tgt; sp*=1.05; }
          else if(beh.rush){ tg = s2<tP ? [offs[9].x,offs[9].y] : carP; sp=SPD.dl; }
          else if(beh.hold){ tg=[d.x,d.y]; }
          else if(beh.cover!==undefined){
            if(s2<1.0) { tg=[d.x-30,d.y]; sp=40; }
            else { var r=s2<tP?[offs[9].x,offs[9].y]:carP, lane=D0[k][1]; tg = Math.abs(d.x-r[0])>230 ? [r[0]+120, lane*0.65+r[1]*0.35] : (s2<tP?r:carAt(s2+0.5)); sp=88; }
          }
          else if(beh.man!==undefined){ var r2=lag(beh.man,s2-(beh.lag||.12)), side=(beh.out?-1:1)*(r2[1]<sy?1:-1); tg=[r2[0]+Math.max(8,40-s2*30), r2[1]+side*7]; sp=SPD.db*(beh.f||1.03); }
          else if(beh.zone){ tg=[los+beh.zone[0], sy+m*beh.zone[1]]; sp=s2<0.3?40:72; }
          else if(beh.bite){ tg=[d.x-40,d.y+(offs[10].y-d.y)*0.4]; sp=45; }
          else if(beh.chase!==undefined){ tg=[offs[beh.chase].x+6,offs[beh.chase].y]; sp*=beh.f||1; }
          if(!tg){ var cp=s2>=tP?carAt(s2+Math.min(0.9,dist([d.x,d.y],carP)/(sp*1.3))):holderPos(s2); tg=cp; }       // pursuit angle
          // a defender closing on the carrier who is not the tackler stays a stride off him
          if(s2>=tP && k!==tackler && dist([d.x,d.y],carP)<26){ var w=[d.x-carP[0],d.y-carP[1]], wl=Math.hypot(w[0],w[1])||1; tg=[carP[0]+w[0]/wl*16,carP[1]+w[1]/wl*16]; sp*=0.6; }
          // blocked? any blocker between him and his target slows him to a crawl
          var blk=false; offs.forEach(function(o,j){ if(j===plan.car||j===9||!blkr[j]) return; var ox=o.x-d.x, oy=o.y-d.y; if(ox*ox+oy*oy<15*15 && (ox*(tg[0]-d.x)+oy*(tg[1]-d.y))>0) blk=true; });
          if(blk && !(k===tackler && END-s2<1.6)) sp*= DROLE[k]==="dl"?0.22:0.15;
          move(d,tg,sp,dt);
        });
        // ---- separation: nobody stands inside anybody else
        var all=offs.concat(defs);
        for(var a2=0;a2<all.length;a2++) for(var b3=a2+1;b3<all.length;b3++){
          var A1=all[a2], B1=all[b3], dx=B1.x-A1.x, dy=B1.y-A1.y, dd=Math.hypot(dx,dy);
          if(dd>=10||dd<0.001) continue;
          var ia=a2<11?a2:-1, ib=b3<11?b3:-1;
          var fixA = s2>=0 && ia>=0 && plan.o[ia] && plan.o[ia].isPath && !(plan.o[ia+100] && s2>=plan.o[ia+100][0][0]);
          var fixB = s2>=0 && ib>=0 && plan.o[ib] && plan.o[ib].isPath && !(plan.o[ib+100] && s2>=plan.o[ib+100][0][0]);
          if(s2>END-0.45 && ((ia===plan.car && b3-11===tackler) || (ib===plan.car && a2-11===tackler))) continue;
          var push=(10-dd)/2, ux=dx/dd, uy=dy/dd;
          if(!fixA && !fixB){ placeP(A1,A1.x-ux*push,A1.y-uy*push); placeP(B1,B1.x+ux*push,B1.y+uy*push); }
          else if(!fixA){ placeP(A1,A1.x-ux*push*2,A1.y-uy*push*2); } else if(!fixB){ placeP(B1,B1.x+ux*push*2,B1.y+uy*push*2); }
        }
        offs.forEach(function(o,k){ var h=hist[k]; h.push([s2,o.x,o.y]); if(h.length>90) h.shift(); });
        // ---- the ball
        var b4=ballInfo(s2);
        if(ko && s2<plan.ball[0].t){ setBall(KO.x,MID,-90,0,0,0,0); BALL.tee=true; }
        else if(b4.air){
          var ev=b4.ev, f=b4.f, hd=Math.atan2(b4.tgt[1]-ev.fp[1],b4.tgt[0]-ev.fp[0])*180/Math.PI;
          var z=(ev.kind==="kick"?230:(ev.arc||8))*Math.sin(Math.PI*f), hgt=ev.kind==="kick"?0:12;
          BALL.tee=false;
          setBall(b4.p[0],b4.p[1],ev.kind==="kick"?s2*600:hd,z,hgt,ev.kind==="throw"?(0.45-0.9*f):0,ev.kind==="kick"?f*25:0);
        } else if(b4.held>=0){ var hp=offs[b4.held]; BALL.tee=false; setBall(hp.x+5,hp.y+2,0,0,12,0,0); }
        else { setBall(los+1,sy,0,0,0,0,0); }
        // mesh on the zone read: the ball rides in the back's belly before the pull
        if(plan.mesh && s2>plan.mesh[1] && s2<plan.mesh[2]){ var rb=offs[plan.mesh[0]], qb=offs[9]; setBall((rb.x+qb.x)/2+3,(rb.y+qb.y)/2,0,0,12,0,0); }
        // overlay fades in before the snap, out after
        var op = s2<0 ? cl((s2+PRE)/0.35) : 1-cl(s2/0.6); DIAG.setAttribute("opacity",op); diagState.op=op;
      }

      var running=true;
      (function frame(now){
        if(!running) return;
        var dt=Math.min(0.05,(now-prev)/1000); prev=now;
        var n=Math.max(1,Math.ceil(dt/0.0167)), h=dt/n; for(var q=0;q<n;q++){ s+=h; stepAll(s,h); if(s>=END) break; }
        if(s<END) requestAnimationFrame(frame); else { running=false; finish(); }
      })(prev);

      function finish(){
        DIAG.setAttribute("opacity",0); diagState.op=0;
        var spotP=[car.x,car.y];
        if(!p.td) tackle(spotP);
        cur=i; info(i);
        pop.textContent = p.td ? "" : (i===1?"RETURN TO OWN 15":(p.gain>=0?"+":"")+p.gain.toFixed(0)+" YD"+(p.first&&i>1?" · FIRST DOWN":""));
        pop.setAttribute("x",Math.min(spotP[0],1080));
        tween(900,function(t){ pop.setAttribute("y",Math.max(24,spotP[1]-100)-20*t); pop.setAttribute("opacity",t<.7?1:(1-t)/.3); });
        if(p.td){ celebrate(); } else fieldCelebrate(i,spotP);
        showLT(i);
        setTimeout(function(){
          if(!p.td) tween(350,function(t){ PL.style.opacity=1-t; },function(){ lineUp(i); PL.style.opacity=0; tween(350,function(t){ PL.style.opacity=t; }); });
          else { PL.style.opacity=0.25; }
          busy=false; done&&done();
        }, 900);
      }
      function tackle(Ep){
        var best=defs[tackler]||null; if(!best){ var bd=1e9; defs.forEach(function(d){ var q=dist([d.x,d.y],Ep); if(q<bd){bd=q;best=d;} }); }
        if(best) tween(180,function(t){ placeP(best,best.x+(Ep[0]+8-best.x)*t,best.y+(Ep[1]-3-best.y)*t); });
        var bg=mk(D,"g",{});
        for(var r2=0;r2<8;r2++){ var a=r2/8*Math.PI*2; mk(bg,"line",{x1:Ep[0]+Math.cos(a)*12,y1:Ep[1]+Math.sin(a)*12,x2:Ep[0]+Math.cos(a)*22,y2:Ep[1]+Math.sin(a)*22,"class":"burst"}); }
        mk(bg,"text",{x:Math.min(Ep[0],1080),y:Ep[1]+42,"text-anchor":"middle","class":"tacklelab"},"TACKLED");
        if(window.FBX && FBX.onTackle) FBX.onTackle(Ep[0],Ep[1]);
        tween(700,function(t){ bg.setAttribute("opacity",1-t); },function(){ bg.remove(); });
      }
    }
    function celebrate(){
      tdText.setAttribute("opacity",1);
      if(window.FBX && FBX.onTD) FBX.onTD();
      tween(1200,function(t){ tdText.style.letterSpacing=(0.05+0.25*t)+"em"; },function(){ setTimeout(function(){ tween(600,function(t){ tdText.setAttribute("opacity",1-t); }); },1800); });
      conf.innerHTML=""; var cols=["#c2a06b","#f4f1e8","#6b3f1d","#f2d43d"];
      var bits=[]; for(var k=0;k<70;k++){ var r=mk(conf,"rect",{x:0,y:0,width:6,height:10,fill:cols[k%4]}); bits.push({el:r,x:1150,y:MID,vx:(Math.random()-.75)*9,vy:-Math.random()*9-3,rot:Math.random()*360}); }
      tween(2200,function(t){ bits.forEach(function(b){ b.x+=b.vx; b.y+=b.vy; b.vy+=0.35; b.rot+=8; b.el.setAttribute("transform","translate("+b.x+" "+b.y+") rotate("+b.rot+")"); b.el.setAttribute("opacity",1-t); }); });
    }
    function go(i){ if(busy) return; if(i===cur+1 && i>0 && !reduce) animate(i); else snap(i); }
    var timer=null, runBtn=$("#driverun");
    function stopDrive(){ clearTimeout(timer); timer=null; runBtn.textContent="▶ Play the story"; }
    function step(){ if(cur>=PLAYS.length-1){ stopDrive(); return; } animate(cur+1,function(){ timer=setTimeout(function(){ if(timer) step(); }, 1500); }); }
    runBtn.addEventListener("click",function(){
      if(timer){ stopDrive(); return; }
      if(busy) return;
      if(cur>=PLAYS.length-1) snap(0);
      runBtn.textContent="❚❚ Pause"; timer=setTimeout(step,500);
    });
    $("#pc-prev").addEventListener("click",function(){ stopDrive(); if(cur>0 && !busy) snap(cur-1); });
    $("#pc-next").addEventListener("click",function(){ stopDrive(); if(cur<PLAYS.length-1) go(cur+1); });
    snap(0);
    window.FBX={offs:offs,defs:defs,ball:BALL,PLAYS:PLAYS,X:X,MID:MID,FH:FH,
      cur:function(){return cur;}, busy:function(){return busy;},
      los:function(){ return {x:cur>0?Math.min(X(PLAYS[cur].yd),1100):null, on:+losL.getAttribute("opacity")>0, fd:(PLAYS[cur].fd&&!PLAYS[cur].td&&cur>0)?X(Math.min(100,PLAYS[cur].fd)):null}; },
      snapTo:function(i){ if(!busy) snap(i); }, pop:pop, td:tdText, form:fLab, diag:function(){ return diagState; }, playersOpacity:function(){ return PL.style.opacity===""?1:+PL.style.opacity; }};

    /* --- the timeline: every journey laid on the field by how long it took --- */
    var TL=mk(fsvg,"g",{"class":"timeline",style:"display:none"});
    mk(TL,"rect",{x:0,y:0,width:FW,height:FH,fill:"rgba(10,14,11,.6)"});
    var NOW=40; // end of Nov 2026, months after Aug 2023
    var CAT={acad:["Academics","#d6d0c4"],work:["Industry","#1f9e91"],res:["Research","#6f80e0"],lead:["Leadership & service","#a88d1c"]};
    // [name, category, start month, end month (exclusive), dates, ongoing]
    var J=[
      ["Lehigh · B.S. ISE, CS minor","acad",0,45,"Aug 2023 – May 2027",false],
      ["Tauck · IT intern","work",9,13,"May – Aug 2024",false],
      ["Rossin Junior Fellows · President","lead",19,NOW,"Mar 2025 – present",true],
      ["ASML · Process eng. intern + co-op","work",21,29,"May – Dec 2025",false],
      ["OR research · Prof. Ralphs","res",24,34,"Aug 2025 – May 2026",false],
      ["STEM resident assistant","lead",28,NOW,"Dec 2025 – present",true],
      ["ASML · Business eng. + data analyst","work",33,NOW,"May 2026 – present",true],
      ["Agentic & symbolic AI · Prof. Muñoz-Avila","res",36,NOW,"Aug 2026 – present",true],
      ["Ethics of AI · Prof. Schmidt","res",36,NOW,"Aug 2026 – present",true]
    ];
    function mx(m){ return X(ydAt(m)); }
    // pre-college strip and today line
    mk(TL,"rect",{x:100,y:0,width:150,height:FH,fill:"rgba(244,241,232,.05)"});
    mk(TL,"text",{x:175,y:FH-14,"text-anchor":"middle","class":"tlax"},"BEFORE LEHIGH");
    var nx=mx(NOW); mk(TL,"line",{x1:nx,x2:nx,y1:0,y2:FH,stroke:"#f2d43d","stroke-width":2,"stroke-dasharray":"6 5"});
    mk(TL,"text",{x:nx+6,y:16,"class":"tlnow"},"TODAY · NOV 2026");
    // semester ticks along the top
    [["F23",0],["S24",5],["F24",12],["S25",17],["F25",24],["S26",29],["F26",36],["S27",41]].forEach(function(s2){ mk(TL,"text",{x:mx(s2[1])+3,y:FH-14,"class":"tlax"},s2[0]); });
    var laneH=(FH-50)/J.length, totals={};
    J.forEach(function(j2,k){
      var x1=mx(j2[2]), x2=mx(j2[3]), y=22+k*laneH, h=Math.min(28,laneH-12), months=j2[3]-j2[2], yds=months*85/45, col=CAT[j2[1]][1];
      totals[j2[1]]=(totals[j2[1]]||0)+yds;
      var g2=mk(TL,"g",{"class":"tlrow"});
      mk(g2,"rect",{x:x1,y:y,width:x2-x1,height:h,rx:4,fill:col,opacity:.9});
      if(j2[5]) mk(g2,"line",{x1:x2,x2:X(100),y1:y+h/2,y2:y+h/2,stroke:col,"stroke-width":2,"stroke-dasharray":"3 5",opacity:.6});
      var lbl=j2[0]+"  ·  "+yds.toFixed(1)+" yd", inside=(x2-x1)>lbl.length*7.2+16;
      mk(g2,"text",{x:inside?x1+10:(x1>620?x1-10:x2+10),y:y+h/2+1,"dominant-baseline":"central","text-anchor":inside?"start":(x1>620?"end":"start"),"class":inside?"tllab in":"tllab"},lbl);
      var tt=document.createElementNS("http://www.w3.org/2000/svg","title"); tt.textContent=j2[0]+" — "+j2[4]+": "+months+" months, "+yds.toFixed(1)+" yards"+(j2[5]?" so far":""); g2.appendChild(tt);
    });
    var tsum=$("#tlsum");
    ["acad","work","res","lead"].forEach(function(c){ var d=document.createElement("div"); d.innerHTML='<i style="background:'+CAT[c][1]+'"></i><span>'+CAT[c][0]+'</span><b>'+totals[c].toFixed(1)+' yd</b>'; tsum.appendChild(d); });

    var tabs=$$(".fbtabs button"), tbar=$("#tlbar"), sbug=$(".scorebug");
    tabs.forEach(function(t){ t.addEventListener("click",function(){
      tabs.forEach(function(x){x.setAttribute("aria-selected",x===t?"true":"false");});
      var drive=t.dataset.mode==="drive";
      D.style.display=drive?"":"none"; TL.style.display=drive?"none":"";
      tbar.hidden=drive; card.hidden=!drive; sbug.style.display=drive?"":"none"; ["#dstats","#dlboard"].forEach(function(q){ var e=$(q); if(e) e.hidden=!drive; });
      if(!drive) stopDrive();
    }); });
  }

  /* ---------- ASML process clock ---------- */
  var rr=$("#racerun");
  if(rr){
    var ro=$("#r-old"), rn=$("#r-new"), rot=$("#r-old-t"), rnt=$("#r-new-t"), rnote2=$("#r-note"), racing=false;
    rr.addEventListener("click",function(){
      if(racing) return; racing=true; rr.disabled=true; var T=reduce?0:8000, t0=performance.now();
      (function f(now){
        var t=T?Math.min(1,(now-t0)/T):1, o=t, n=Math.min(1,t/0.25);
        ro.style.width=(o*100)+"%"; rn.style.width=(n*100)+"%"; rot.textContent=Math.round(o*100)+"%"; rnt.textContent=n>=1?"Done":Math.round(n*100)+"%";
        if(n>=1 && o<1) rnote2.textContent="Redesigned request done. The legacy one is only "+Math.round(o*100)+"% of the way.";
        if(t<1) requestAnimationFrame(f); else { rnote2.textContent="The legacy request took four times as long: the redesign cut processing time by 75%."; racing=false; rr.disabled=false; rr.textContent="↺ Run again"; }
      })(t0);
    });
  }

  /* ---------- Dean's List scoreboard ---------- */
  var sems=$("#sems");
  if(sems){
    var SEM=[["Fall 2023","dl"],["Spring 2024",""],["Fall 2024","dl"],["Spring 2025","dl"],["Fall 2025","dl"],["Spring 2026","dl"],["Fall 2026","live"],["Spring 2027","live"]];
    SEM.forEach(function(s2,i){ var d=document.createElement("div"); d.className="sem "+s2[1]; d.setAttribute("tabindex","0");
      d.innerHTML='<b>'+(s2[1]==="dl"?"★":s2[1]==="live"?"·":"")+'</b><span>'+s2[0].replace(" 20","<br>’")+'</span>';
      d.title = s2[1]==="dl" ? s2[0]+": Dean's List" : s2[1]==="live" ? s2[0]+": in progress" : s2[0];
      sems.appendChild(d); });
  }

  /* ---------- RouteCraft showcase ---------- */
  var rcb=$("#rc-play");
  if(rcb){ rcb.addEventListener("click",function(){ var v=$("#rc-view"); v.innerHTML='<iframe src="routecraft/index.html" title="RouteCraft, playable" loading="lazy"></iframe>'; v.classList.add("live"); }); }
})();
