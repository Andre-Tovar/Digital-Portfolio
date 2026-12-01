/* 3D stadium view for "The drive so far".
   The 2D simulation in site.js stays the source of truth (formations, routes, defense AI);
   this file mirrors its state into a three.js scene every frame. 1 yard = 10 units. */
(function(){
  var FB=window.FBX, T=window.THREE, host=document.getElementById("field3d");
  if(!FB||!T||!host) return;
  var svg=document.getElementById("field"), wrap=host.parentNode;
  var MID=FB.MID, FH=FB.FH, X=FB.X;
  function W(x,y){ return [x-600, y-MID]; }                 // svg (x,y) -> world (x,z)

  var renderer;
  try{ renderer=new T.WebGLRenderer({antialias:true,alpha:false}); }catch(e){ return; }
  if(!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputEncoding=T.sRGBEncoding;
  host.insertBefore(renderer.domElement, host.firstChild);

  var scene=new T.Scene(); scene.background=new T.Color(0x0e0c0b); scene.fog=new T.Fog(0x0e0c0b,1500,3400);
  var cam=new T.PerspectiveCamera(36,16/9,1,8000);
  var ctl=new T.OrbitControls(cam,renderer.domElement);
  ctl.enableZoom=false; ctl.enablePan=false; ctl.enableDamping=true; ctl.dampingFactor=0.08;
  ctl.maxPolarAngle=Math.PI*0.47; ctl.minPolarAngle=0.15;

  /* --- light --- */
  scene.add(new T.HemisphereLight(0xfff4e0,0x1a2a1a,0.75));
  var sun=new T.DirectionalLight(0xfff1d6,0.95); sun.position.set(-500,900,450); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); var sc=sun.shadow.camera; sc.left=-700; sc.right=700; sc.top=360; sc.bottom=-360; sc.near=100; sc.far=2400; sun.shadow.bias=-0.0008;
  scene.add(sun);

  /* --- turf texture, painted with the same geometry as the 2D field --- */
  var cv=document.createElement("canvas"), S=2048/1260; cv.width=2048; cv.height=Math.round(593.33*S);
  function paint(){
    var c=cv.getContext("2d"); c.setTransform(S,0,0,S,30*S,30*S);
    c.fillStyle="#163a23"; c.fillRect(-30,-30,1260,593.33);
    for(var i=0;i<20;i++){ c.fillStyle=i%2?"#1f5130":"#22592f"; c.fillRect(100+i*50,0,50,FH); }
    c.fillStyle="#5a2e1a"; c.fillRect(0,0,100,FH); c.fillRect(1100,0,100,FH);
    c.fillStyle="rgba(244,241,232,.88)"; c.font='600 46px Literata, Georgia, serif'; c.textAlign="center"; c.textBaseline="middle";
    function rtext(t,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillText(t.split("").join(String.fromCharCode(8202)),0,0); c.restore(); }
    rtext("WILTON",50,MID,-Math.PI/2); rtext("GRAD SCHOOL",1168,MID,Math.PI/2); rtext("2027",1126,MID,Math.PI/2);
    c.strokeStyle="#f4f1e8"; c.lineWidth=6; c.strokeRect(0,0,1200,FH);
    for(var yd=0;yd<=100;yd+=5){ var x=100+yd*10; c.lineWidth=(yd===0||yd===100)?2.6:1.6; c.beginPath(); c.moveTo(x,0); c.lineTo(x,FH); c.stroke(); }
    var HASH=70.75/3*10, TK=20/3, IN=80/36; c.lineWidth=1.1;
    for(yd=1;yd<100;yd++){ if(yd%5===0) continue; x=100+yd*10;
      [[IN+3,IN+3+TK],[FH-IN-3-TK,FH-IN-3],[HASH-TK,HASH],[FH-HASH,FH-HASH+TK]].forEach(function(s2){ c.beginPath(); c.moveTo(x,s2[0]); c.lineTo(x,s2[1]); c.stroke(); }); }
    c.lineWidth=2; [120,1080].forEach(function(x2){ c.beginPath(); c.moveTo(x2,MID-5); c.lineTo(x2,MID+5); c.stroke(); });
    c.fillStyle="#f4f1e8"; c.font='600 27px "Libre Franklin", Arial, sans-serif'; c.textBaseline="alphabetic";
    var NB=FH-120, NT=120;
    for(var k=1;k<=9;k++){ x=100+k*100; var n=k<=5?k*10:(10-k)*10, s=String(n);
      [false,true].forEach(function(top){
        c.save(); if(top){ c.translate(x,NT+10); c.rotate(Math.PI); c.translate(-x,-(NT+10)); }
        var base=top?NT+20:NB; c.textAlign="right"; c.fillText(s[0],x-5,base); c.textAlign="left"; c.fillText(s[1],x+5,base);
        c.restore();
        if(n!==50){ var ay=top?NT+10:NB-10, dir=k<5?-1:1, ax=x+dir*30; c.beginPath(); c.moveTo(ax+dir*7,ay); c.lineTo(ax,ay-5); c.lineTo(ax,ay+5); c.closePath(); c.fill(); }
      });
    }
    c.beginPath(); c.arc(600,MID,34,0,Math.PI*2); c.fillStyle="rgba(14,12,11,.35)"; c.fill(); c.lineWidth=2; c.strokeStyle="#c2a06b"; c.stroke();
    c.fillStyle="#c2a06b"; c.font='600 26px Literata, Georgia, serif'; c.textAlign="center"; c.textBaseline="middle"; c.fillText("AT",600,MID+1);
    tex.needsUpdate=true;
  }
  var tex=new T.CanvasTexture(cv); tex.encoding=T.sRGBEncoding; tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  paint(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(paint);
  var turf=new T.Mesh(new T.PlaneGeometry(1260,593.33), new T.MeshLambertMaterial({map:tex}));
  turf.rotation.x=-Math.PI/2; turf.receiveShadow=true; scene.add(turf);

  /* --- stadium: wall, stands, light towers --- */
  var dark=new T.MeshLambertMaterial({color:0x14110f}), wallM=new T.MeshLambertMaterial({color:0x2b231c});
  [[0,-310,1300,6],[0,310,1300,6],[-660,0,6,626],[660,0,6,626]].forEach(function(w){ var m=new T.Mesh(new T.BoxGeometry(w[2],12,w[3]),wallM); m.position.set(w[0],6,w[1]); scene.add(m); });
  var seatDots=new T.PointsMaterial({color:0xc2a06b,size:2.2,transparent:true,opacity:.55});
  [-1,1].forEach(function(side){
    var z0=side<0?330:430;   // the near stand sits back, under the broadcast camera
    for(var r=0;r<7;r++){ var m=new T.Mesh(new T.BoxGeometry(1300-r*20,14,34),dark); m.position.set(0,14+r*14,side*(z0+r*34)); m.receiveShadow=true; scene.add(m); }
    var pts=[]; for(var q=0;q<900;q++){ var rr=Math.floor(Math.random()*7); pts.push((Math.random()-.5)*(1260-rr*20), 22+rr*14, side*(z0-8+rr*34+Math.random()*16)); }
    var gb=new T.BufferGeometry(); gb.setAttribute("position",new T.Float32BufferAttribute(pts,3)); scene.add(new T.Points(gb,seatDots));
  });
  var poleM=new T.MeshLambertMaterial({color:0x3a322b}), lampM=new T.MeshBasicMaterial({color:0xfff6dc});
  [[-560,-1],[560,-1],[-560,1],[560,1]].forEach(function(p){ var z=p[1]*560;
    var pole=new T.Mesh(new T.CylinderGeometry(3,4,420,8),poleM); pole.position.set(p[0],210,z); scene.add(pole);
    var head=new T.Mesh(new T.BoxGeometry(70,26,6),lampM); head.position.set(p[0],430,z); head.lookAt(0,0,0); scene.add(head); });

  /* --- goal posts: 10-ft crossbar, 18'6" between uprights, 35-ft uprights, offset gooseneck --- */
  var yel=new T.MeshLambertMaterial({color:0xf2d43d});
  function cyl(r,h,m){ return new T.Mesh(new T.CylinderGeometry(r,r,h,10),m); }
  [-1,1].forEach(function(s){
    var g=new T.Group(), bx=s*620, ex=s*600, cb=100/3, half=18.5/3*10/2;
    var post=cyl(2,cb,yel); post.position.set(bx,cb/2,0); g.add(post);
    var neck=cyl(1.6,Math.abs(bx-ex),yel); neck.rotation.z=Math.PI/2; neck.position.set((bx+ex)/2,cb,0); g.add(neck);
    var bar=cyl(1.4,half*2,yel); bar.rotation.x=Math.PI/2; bar.position.set(ex,cb,0); g.add(bar);
    [-1,1].forEach(function(t){ var u=cyl(1.1,350/3,yel); u.position.set(ex,cb+350/6,t*half); g.add(u); });
    g.traverse(function(o){ o.castShadow=true; }); scene.add(g);
  });
  // pylons at the eight end-zone corners
  var pyM=new T.MeshLambertMaterial({color:0xff6a1a});
  [0,100,1100,1200].forEach(function(x){ [0,FH].forEach(function(y){ var m=new T.Mesh(new T.BoxGeometry(4,15,4),pyM); var w=W(x,y); m.position.set(w[0],7.5,w[1]); m.castShadow=true; scene.add(m); }); });

  /* --- players: capsule body + helmet; offense in vellum, defense in oxblood --- */
  function player(body,helmet){
    var g=new T.Group();
    var b=new T.Mesh(new T.CapsuleGeometry(3.6,8.5,4,12),new T.MeshLambertMaterial({color:body})); b.position.y=7.9; g.add(b);
    var h=new T.Mesh(new T.SphereGeometry(3,16,12),new T.MeshLambertMaterial({color:helmet})); h.position.y=19.2; g.add(h);
    var mask=new T.Mesh(new T.BoxGeometry(1.2,1.6,3.6),new T.MeshLambertMaterial({color:0x111111})); mask.position.set(2.8,18.4,0); g.add(mask);
    g.traverse(function(o){ o.castShadow=true; }); scene.add(g); return {g:g,px:null,py:null};
  }
  var O=FB.offs.map(function(){ return player(0xece4d6,0x5a2e1a); });
  var Dd=FB.defs.map(function(){ return player(0x8c2f39,0x241a16); });

  var ball=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshLambertMaterial({color:0x7a3f1c}));
  ball.scale.set(4.4,2.7,2.7); ball.castShadow=true; ball.rotation.order="YZX"; scene.add(ball);

  /* --- line of scrimmage, line to gain, drive trail --- */
  function stripe(col){ var m=new T.Mesh(new T.PlaneGeometry(3,FH),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9})); m.rotation.x=-Math.PI/2; m.position.y=0.4; scene.add(m); return m; }
  var losM=stripe(0x3d8bff), fdM=stripe(0xf2d43d);
  var trailMat=new T.LineDashedMaterial({color:0xc2a06b,dashSize:8,gapSize:6,transparent:true,opacity:.8}), trail=null, trailFor=-2;
  function buildTrail(i){
    if(trail){ scene.remove(trail); trail.geometry.dispose(); trail=null; }
    if(i<1) return;
    var P=FB.PLAYS, pts=[];
    for(var j=1;j<=i;j++){ var a=j===1?X(3):X(P[j-1].yd), c=X(Math.min(P[j].yd,105)), hgt=26+Math.abs(c-a)*0.3;
      var ay=j===1?MID:(P[j-1].sy||MID), cy=P[j].sy||MID;
      for(var t=0;t<=20;t++){ var f=t/20, w=W(a+(c-a)*f,ay+(cy-ay)*f); pts.push(new T.Vector3(w[0],2+Math.sin(Math.PI*f)*hgt,w[1])); } }
    trail=new T.Line(new T.BufferGeometry().setFromPoints(pts),trailMat); trail.computeLineDistances(); scene.add(trail);
  }

  /* --- playbook overlay: the called routes painted on the turf before the snap --- */
  var diagG=new T.Group(); scene.add(diagG); var diagVer=-1, diagMats=[];
  function syncDiag(){
    if(!FB.diag) return; var d=FB.diag();
    if(d.ver!==diagVer){ diagVer=d.ver;
      while(diagG.children.length){ var ch=diagG.children.pop(); ch.geometry.dispose(); }
      diagMats.forEach(function(m){ m.dispose(); }); diagMats=[];
      d.routes.forEach(function(r){
        var mat=r.hl ? new T.LineBasicMaterial({color:0xf2d43d,transparent:true,opacity:0}) : new T.LineDashedMaterial({color:0xf4f1e8,dashSize:7,gapSize:6,transparent:true,opacity:0});
        mat.userData.max=r.hl?1:.8; diagMats.push(mat);
        var pts=r.pts.map(function(q){ var w=W(q[0],q[1]); return new T.Vector3(w[0],0.8,w[1]); });
        var ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),mat); if(!r.hl) ln.computeLineDistances(); diagG.add(ln);
      });
      d.zones.forEach(function(z){
        var mat=new T.MeshBasicMaterial({color:0x6f86e8,transparent:true,opacity:0,depthWrite:false}); mat.userData.max=.22; diagMats.push(mat);
        var m=new T.Mesh(new T.CircleGeometry(30,32),mat); m.rotation.x=-Math.PI/2; m.scale.set(1,0.78,1); var w=W(z[0],z[1]); m.position.set(w[0],0.6,w[1]); diagG.add(m);
      });
    }
    diagMats.forEach(function(m){ m.opacity=d.op*m.userData.max; });
    diagG.visible=d.op>0.01;
  }

  /* --- confetti for the touchdown --- */
  var confetti=[], confCols=[0xc2a06b,0xf4f1e8,0x6b3f1d,0xf2d43d];
  FB.onTD=function(){
    for(var k=0;k<160;k++){ var m=new T.Mesh(new T.PlaneGeometry(3,5),new T.MeshBasicMaterial({color:confCols[k%4],side:T.DoubleSide,transparent:true})); m.position.set(530+Math.random()*40,40,(Math.random()-.5)*80);
      scene.add(m); confetti.push({m:m,v:new T.Vector3((Math.random()-.6)*5,4+Math.random()*5,(Math.random()-.5)*6),life:1}); }
  };
  var burst={t:0,x:0,y:0};
  // milestone celebration: a gold ring spreading across the turf and sparks thrown up off the spot
  var rings=[];
  FB.onMilestone=function(x,y){
    var w=W(x,y);
    [0,0.18].forEach(function(delay){ var m=new T.Mesh(new T.RingGeometry(9,12,48),new T.MeshBasicMaterial({color:0xc2a06b,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
      m.rotation.x=-Math.PI/2; m.position.set(w[0],0.9,w[1]); scene.add(m); rings.push({m:m,t:-delay}); });
    for(var k=0;k<46;k++){ var a=Math.random()*Math.PI*2, sp=1.5+Math.random()*2.5;
      var m2=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:[0xc2a06b,0xf2d43d,0xf4f1e8][k%3],side:T.DoubleSide,transparent:true}));
      m2.position.set(w[0],12,w[1]); scene.add(m2); confetti.push({m:m2,v:new T.Vector3(Math.cos(a)*sp,3+Math.random()*3,Math.sin(a)*sp),life:0.8}); }
  };
  function stepRings(){ for(var i=rings.length-1;i>=0;i--){ var r=rings[i]; r.t+=1/60; if(r.t<0) continue; var e=Math.min(1,r.t/1.6), s=1+e*7;
    r.m.scale.set(s,s,s); r.m.material.opacity=(1-e)*0.85; if(e>=1){ scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); rings.splice(i,1); } } }
  FB.onTackle=function(x,y){ burst.t=1; burst.x=x; burst.y=y; };

  /* --- overlays: yardage pop, touchdown, formation caption --- */
  var popEl=document.createElement("div"); popEl.className="f3d-pop"; host.appendChild(popEl);
  var tkEl=document.createElement("div"); tkEl.className="f3d-pop f3d-tk"; tkEl.textContent="TACKLED"; host.appendChild(tkEl);
  var tdEl=document.createElement("div"); tdEl.className="f3d-td"; tdEl.textContent="TOUCHDOWN"; host.appendChild(tdEl);
  var formEl=host.querySelector(".f3d-form");
  var v3=new T.Vector3();
  function project(x,h,y){ var w=W(x,y); v3.set(w[0],h,w[1]).project(cam); return [(v3.x*0.5+0.5)*host.clientWidth,(-v3.y*0.5+0.5)*host.clientHeight,v3.z<1]; }

  /* --- cameras --- */
  var mode="broadcast", follow=true;
  var views={
    broadcast:{pos:[0,300,700],tgt:[0,0,0],follow:true},
    endzone:{pos:[-320,150,0],tgt:[180,0,0],follow:true},
    sky:{pos:[0,1150,260],tgt:[0,0,0],follow:false}
  };
  function setView(k){
    mode=k; var v=views[k], bx=follow&&v.follow?clampX(W(FB.ball.x,MID)[0]):0;
    cam.position.set(v.pos[0]+bx,v.pos[1],v.pos[2]); ctl.target.set(v.tgt[0]+bx,v.tgt[1],v.tgt[2]); ctl.update();
    camBtns.forEach(function(b){ b.setAttribute("aria-pressed",b.dataset.cam===k?"true":"false"); });
  }
  function clampX(x){ return Math.max(-430,Math.min(430,x)); }
  var camBtns=[].slice.call(host.querySelectorAll("[data-cam]"));
  camBtns.forEach(function(b){ b.addEventListener("click",function(){ setView(b.dataset.cam); }); });

  /* --- 2D / 3D switch; the timeline tab always uses the 2D chart --- */
  var want3d=true, timeline=false, visible=false, running=false;
  var vBtns=[].slice.call(document.querySelectorAll("[data-view]"));
  function apply(){
    var on=want3d&&!timeline;
    host.hidden=!on; svg.style.display=on?"none":""; wrap.classList.toggle("is3d",on);
    vBtns.forEach(function(b){ b.setAttribute("aria-pressed",(b.dataset.view==="3d")===want3d?"true":"false"); b.disabled=timeline; });
    if(on){ resize(); kick(); }
  }
  vBtns.forEach(function(b){ b.addEventListener("click",function(){ want3d=b.dataset.view==="3d"; apply(); }); });
  [].slice.call(document.querySelectorAll(".fbtabs button")).forEach(function(t){ t.addEventListener("click",function(){ timeline=t.dataset.mode==="timeline"; apply(); }); });

  function resize(){ var w=host.clientWidth, h=host.clientHeight; if(!w||!h) return; renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
  if(window.ResizeObserver) new ResizeObserver(resize).observe(host); else addEventListener("resize",resize);
  if(window.IntersectionObserver) new IntersectionObserver(function(es){ visible=es[0].isIntersecting; kick(); }).observe(host); else visible=true;

  function placeAll(list,src,face){
    var op=FB.playersOpacity();
    list.forEach(function(p,k){ var s=src[k]; if(s.x==null) return; var w=W(s.x,s.y);
      if(p.px==null){ p.g.rotation.y=face; }
      else { var dx=w[0]-p.px, dz=w[1]-p.py, d2=dx*dx+dz*dz;
        if(d2>900) p.g.rotation.y=face;                       // re-aligned for the next snap
        else if(d2>0.04) p.g.rotation.y=Math.atan2(-dz,dx); }
      p.g.position.set(w[0],0,w[1]); p.px=w[0]; p.py=w[1]; p.g.visible=op>0.05; });
  }
  function frame(){
    if(!running) return;
    if(host.hidden||!visible){ running=false; return; }
    requestAnimationFrame(frame);
    placeAll(O,FB.offs,0); placeAll(Dd,FB.defs,Math.PI);
    var b=FB.ball, bw=W(b.x,b.y);
    if(b.tee){ ball.position.set(bw[0],4.4,bw[1]); ball.rotation.set(0,0,Math.PI/2); }
    else { ball.position.set(bw[0],2.7+(b.h||0)+b.z,bw[1]); ball.rotation.set(0,-(b.spin?0:b.rot)*Math.PI/180,b.spin?b.spin:(b.pitch||0)); }
    syncDiag();
    var L=FB.los(); losM.visible=L.on&&L.x!=null; if(L.x!=null) losM.position.x=L.x-600; fdM.visible=L.fd!=null&&L.on; if(L.fd!=null) fdM.position.x=L.fd-600;
    var c=FB.cur(); if(c!==trailFor){ buildTrail(c); trailFor=c; }
    if(views[mode].follow){ var dx=(clampX(bw[0])-ctl.target.x)*0.06; ctl.target.x+=dx; cam.position.x+=dx; }
    ctl.update();
    // overlays
    var po=+FB.pop.getAttribute("opacity")||0;
    if(po>0.02&&FB.pop.textContent){ var q=project(+FB.pop.getAttribute("x"),34+(MID-40-(+FB.pop.getAttribute("y")))*0.6,MID); popEl.textContent=FB.pop.textContent; popEl.style.opacity=po; popEl.style.transform="translate("+q[0]+"px,"+q[1]+"px) translate(-50%,-100%)"; } else popEl.style.opacity=0;
    if(burst.t>0){ burst.t-=0.02; var q2=project(burst.x,0,burst.y); tkEl.style.opacity=Math.max(0,burst.t); tkEl.style.transform="translate("+q2[0]+"px,"+q2[1]+"px) translate(-50%,12px)"; } else tkEl.style.opacity=0;
    tdEl.style.opacity=FB.td.getAttribute("opacity")||0; tdEl.style.letterSpacing=FB.td.style.letterSpacing||".05em";
    if(formEl) formEl.textContent=FB.form.textContent;
    for(var i=confetti.length-1;i>=0;i--){ var f=confetti[i]; f.v.y-=0.12; f.m.position.add(f.v); f.m.rotation.x+=0.2; f.m.rotation.y+=0.13; f.life-=0.006; f.m.material.opacity=Math.max(0,f.life);
      if(f.life<=0||f.m.position.y<0){ scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); confetti.splice(i,1); } }
    stepRings();
    renderer.render(scene,cam);
  }
  function kick(){ if(!running&&!host.hidden&&visible){ running=true; requestAnimationFrame(frame); } }

  host.classList.add("ready");
  document.querySelector(".viewtog").hidden=false;
  setView("broadcast"); apply();
})();
