const V=THREE.Vector3,$=id=>document.getElementById(id),UP=new V(0,1,0);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x87ceeb);S.fog=new THREE.Fog(0x87ceeb,40,150);
const C=new THREE.PerspectiveCamera(62,1,.1,300);
const CURL_SPIN_MULTIPLIER=3.1;
function rs(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const hemisphere=new THREE.HemisphereLight(0xffffff,0x3a6b2a,.85);S.add(hemisphere);
const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(20,40,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:65,bottom:-65,far:160});S.add(sun);
const HX=35,HZ=55,GW=3.66,GH=2.44,GOAL_AREA_DEPTH=5.5;
const MATCH_HALF_SECONDS=45*60,MATCH_DURATION_SECONDS=90*60,MATCH_CLOCK_RATE=30,MERCY_GOAL_DIFFERENCE=5;
const MATCH_GOAL_TOKEN_REWARD=25,MATCH_CLEAN_SHEET_TOKEN_REWARD=100,MATCH_TOP_BINS_TOKEN_REWARD=250,PERFECT_TOP_BINS_POST_MARGIN=.55,PERFECT_TOP_BINS_BAR_MARGIN=.4;
// pitch
const cv=document.createElement('canvas');cv.width=700;cv.height=1100;const g=cv.getContext('2d');
for(let i=0;i<10;i++){g.fillStyle=i%2?'#2f8f3a':'#38a145';g.fillRect(0,i*110,700,110)}
g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(10,10,680,1080);g.beginPath();g.moveTo(10,550);g.lineTo(690,550);g.stroke();g.beginPath();g.arc(350,550,105,0,7);g.stroke();
g.strokeRect(140,10,420,220);g.strokeRect(240,10,220,75);g.strokeRect(140,870,420,220);g.strokeRect(240,1025,220,65);
const tex=new THREE.CanvasTexture(cv);tex.anisotropy=8;
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(70,110),new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide}));pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;S.add(pitch);
const out=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0x2a6f32,side:THREE.DoubleSide}));out.rotation.x=-Math.PI/2;out.position.y=-.12;S.add(out);
// goal
const wm=new THREE.MeshStandardMaterial({color:0xffffff});
function bar(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wm);m.position.set(x,y,z);m.castShadow=true;S.add(m)}
function goal(z,depth){bar(.12,GH,.12,-GW,GH/2,z);bar(.12,GH,.12,GW,GH/2,z);bar(GW*2+.12,.12,.12,0,GH,z);
const net=new THREE.Mesh(new THREE.BoxGeometry(GW*2,GH,3),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.35}));net.position.set(0,GH/2,z+depth*1.5);S.add(net)}
goal(-HZ,-1);goal(HZ,1);
const practiceEnvironment=new THREE.Group(),stadiumEnvironment=new THREE.Group();
S.add(practiceEnvironment,stadiumEnvironment);
practiceEnvironment.visible=false;stadiumEnvironment.visible=false;
function environmentBox(parent,geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
const fenceMaterial=new THREE.MeshStandardMaterial({color:0x314f45,roughness:.85});
const fenceRailGeometry=new THREE.BoxGeometry(.14,.12,108),fencePostGeometry=new THREE.BoxGeometry(.22,1.35,.22);
for(const side of [-1,1]){
  environmentBox(practiceEnvironment,fenceRailGeometry,fenceMaterial,side*38.2,.65,0);
  environmentBox(practiceEnvironment,fenceRailGeometry,fenceMaterial,side*38.2,1.12,0);
  for(let z=-52;z<=52;z+=13)environmentBox(practiceEnvironment,fencePostGeometry,fenceMaterial,side*38.2,.68,z);
  for(const z of [-55,55]){
    environmentBox(practiceEnvironment,new THREE.CylinderGeometry(.13,.2,12,8),new THREE.MeshStandardMaterial({color:0x394d59}),side*39,6,z);
    environmentBox(practiceEnvironment,new THREE.BoxGeometry(1.7,.25,.8),new THREE.MeshStandardMaterial({color:0xd9e4dd}),side*39,12.1,z);
  }
}
const treeTrunk=new THREE.MeshStandardMaterial({color:0x68472e}),treeCanopy=new THREE.MeshStandardMaterial({color:0x28633e});
for(const x of [-47,-42,42,47])for(const z of [-36,0,36]){
  environmentBox(practiceEnvironment,new THREE.CylinderGeometry(.25,.38,2.4,7),treeTrunk,x,1.2,z);
  environmentBox(practiceEnvironment,new THREE.IcosahedronGeometry(1.6,1),treeCanopy,x,3,z);
}
const standMaterial=new THREE.MeshStandardMaterial({color:0x172b3b,roughness:.9});
const seatMaterial=new THREE.MeshStandardMaterial({color:0x29495b,roughness:.82});
const roofMaterial=new THREE.MeshStandardMaterial({color:0x263d4d,roughness:.7});
for(const side of [-1,1]){
  environmentBox(stadiumEnvironment,new THREE.BoxGeometry(.7,7.5,110),standMaterial,side*46,3.8,0);
  environmentBox(stadiumEnvironment,new THREE.BoxGeometry(8,.45,110),roofMaterial,side*42,8,0);
  for(let row=0;row<6;row++)environmentBox(stadiumEnvironment,new THREE.BoxGeometry(.85,.32,108),seatMaterial,side*(37.8+row*.84),1+row*.76,0);
  environmentBox(stadiumEnvironment,new THREE.BoxGeometry(74,7.5,.7),standMaterial,0,3.8,side*65);
  environmentBox(stadiumEnvironment,new THREE.BoxGeometry(74,.45,8),roofMaterial,0,8,side*61);
  for(let row=0;row<6;row++)environmentBox(stadiumEnvironment,new THREE.BoxGeometry(72,.32,.85),seatMaterial,0,1+row*.76,side*(57.8+row*.84));
}
const crowdSeats=[];
for(const side of [-1,1])for(let row=0;row<6;row++){
  for(let seat=0;seat<76;seat++){
    crowdSeats.push({x:side*(37.8+row*.84),y:1.28+row*.76,z:-50+seat*1.34,yaw:side<0?Math.PI/2:-Math.PI/2});
  }
  for(let seat=0;seat<49;seat++){
    crowdSeats.push({x:-32+seat*1.34,y:1.28+row*.76,z:side*(57.8+row*.84),yaw:side<0?0:Math.PI});
  }
}
const CROWD_CAPACITY=crowdSeats.length;
const crowdBody=new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.58,.24),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),CROWD_CAPACITY);
const crowdHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),CROWD_CAPACITY);
crowdBody.instanceMatrix.setUsage(THREE.DynamicDrawUsage);crowdHead.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
crowdBody.frustumCulled=false;crowdHead.frustumCulled=false;stadiumEnvironment.add(crowdBody,crowdHead);
function fillMatchCrowd(){
  const shuffled=crowdSeats.slice();
  for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
  const attendance=.34+Math.random()*.66,count=Math.round(CROWD_CAPACITY*attendance),dummy=new THREE.Object3D();
  const jerseyColors=[0xf1f5f9,0x2563eb,0xe63946,0x16a34a,0xfacc15,0x7c3aed,0x0f172a,0xf97316];
  const skinColors=[0xf1c27d,0xd9a77b,0xc68642,0x8d5524,0xffdbac];
  for(let i=0;i<count;i++){
    const seat=shuffled[i];
    dummy.position.set(seat.x,seat.y+.32,seat.z);dummy.rotation.set(0,seat.yaw,0);dummy.scale.setScalar(.85+Math.random()*.3);dummy.updateMatrix();
    crowdBody.setMatrixAt(i,dummy.matrix);crowdBody.setColorAt(i,new THREE.Color(jerseyColors[Math.floor(Math.random()*jerseyColors.length)]));
    dummy.position.y=seat.y+.78;dummy.scale.setScalar(.85+Math.random()*.25);dummy.updateMatrix();
    crowdHead.setMatrixAt(i,dummy.matrix);crowdHead.setColorAt(i,new THREE.Color(skinColors[Math.floor(Math.random()*skinColors.length)]));
  }
  crowdBody.count=count;crowdHead.count=count;crowdBody.instanceMatrix.needsUpdate=true;crowdHead.instanceMatrix.needsUpdate=true;
  if(crowdBody.instanceColor)crowdBody.instanceColor.needsUpdate=true;
  if(crowdHead.instanceColor)crowdHead.instanceColor.needsUpdate=true;
  return count;
}
function evaluateCrowdWalkout(minute, homeScore, awayScore){
  if(mode!=='match'||homeScore===awayScore)return;
  const homeLosing=homeScore<awayScore;
  const losingRating=homeLosing?homeTeamRating:awayTeamRating;
  const winningRating=homeLosing?awayTeamRating:homeTeamRating;
  const goalDiff=Math.abs(homeScore-awayScore);
  const strengthRatio=losingRating/winningRating;
  const xGR=0.015*strengthRatio*Math.max(1,90-minute);
  const perceivedMountain=Math.pow(goalDiff,1.5);
  const feasibility=xGR/perceivedMountain;
  const threshold=homeLosing?0.16:0.14;
  if(feasibility>=threshold)return;
  const leave=Math.min(.95,Math.max(0,(1-feasibility/threshold)*.95));
  if(homeLosing){ if(leave>crowdPeakLeaveHome){crowdPeakLeaveHome=leave; if(crowdPeakLeaveHome<=leave+.001) msg('Home fans are heading for the exits early!',2600)} }
  else { if(leave>crowdPeakLeaveAway){crowdPeakLeaveAway=leave; msg('Away fans are heading for the exits early!',2600)} }
  const peak=Math.max(crowdPeakLeaveHome,crowdPeakLeaveAway);
  const remaining=Math.max(0,1-peak);
  crowdBody.count=Math.round(crowdBaseCount*remaining);
  crowdHead.count=crowdBody.count;
  crowdBody.instanceMatrix.needsUpdate=true;
  crowdHead.instanceMatrix.needsUpdate=true;
}
let practiceObjects=[],practiceItemType=null,practiceSelectedObject=null,practicePlacementRotation=0,practiceEditing=false,practiceToolbarHideTimer=0;
let crowdBaseCount=0,crowdPeakLeaveHome=0,crowdPeakLeaveAway=0,homeTeamRating=85,awayTeamRating=82;
const practicePointer=new V(),practiceRaycaster=new THREE.Raycaster();
const practiceItemNames={cone:'Cone',mannequin:'Mannequin','rebound':'Rebound board',goal:'Practice goal'};
// humans
function human(col,skin,legcol=0x1a1a2e){const g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7});
const add=(geo,mt,x,y,z,p)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o)};
g.torso=new THREE.Group();g.torso.position.set(0,1.2,0);g.add(g.torso);add(new THREE.BoxGeometry(.5,.65,.28),m(col),0,0,0,g.torso);add(new THREE.SphereGeometry(.17,12,10),m(skin),0,.52,0,g.torso);
const mk=(x,y,h,w,c)=>{const pv=new THREE.Group();pv.position.set(x,y,0);g.add(pv);add(new THREE.BoxGeometry(w,h,w),m(c),0,-h/2,0,pv);return pv};
g.lL=mk(-.12,.88,.88,.17,legcol);g.lR=mk(.12,.88,.88,.17,legcol);g.aL=mk(-.34,1.5,.6,.13,skin);g.aR=mk(.34,1.5,.6,.13,skin);for(const leg of [g.lL,g.lR]){const foot=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.34),m(0x111827));foot.position.set(0,-.78,.1);foot.castShadow=true;leg.add(foot)}S.add(g);return g}
function practiceMesh(group,geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
function createPracticeObject(itemType,x,z,rotation=practicePlacementRotation){
  const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=rotation;
  if(itemType==='cone'){
    practiceMesh(group,new THREE.CylinderGeometry(.38,.38,.07,12),new THREE.MeshStandardMaterial({color:0xe85d04,roughness:.8}),0,.04,0);
    practiceMesh(group,new THREE.CylinderGeometry(.04,.31,.62,12),new THREE.MeshStandardMaterial({color:0xff7b00,roughness:.75}),0,.37,0);
  }else if(itemType==='mannequin'){
    const model=human(0xff9f1c,0xf1c27d,0x263238);S.remove(model);group.add(model);
  }else if(itemType==='rebound'){
    const boardMaterial=new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.7});
    const supportMaterial=new THREE.MeshStandardMaterial({color:0x334155,roughness:.8});
    practiceMesh(group,new THREE.BoxGeometry(3.6,.95,.18),boardMaterial,0,.78,0);
    for(const xSide of [-1.55,1.55])practiceMesh(group,new THREE.BoxGeometry(.18,.72,.24),supportMaterial,xSide,.36,0);
  }else if(itemType==='goal'){
    const frameMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5});
    for(const xSide of [-1.45,1.45])practiceMesh(group,new THREE.BoxGeometry(.12,1.9,.12),frameMaterial,xSide,.95,0);
    practiceMesh(group,new THREE.BoxGeometry(3,.12,.12),frameMaterial,0,1.9,0);
    practiceMesh(group,new THREE.BoxGeometry(2.9,1.8,.85),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.22}),0,.95,-.4);
  }else return null;
  const object={type:itemType,group,x,z,rotation,radius:itemType==='cone'?.38:itemType==='mannequin'?.34:0,height:itemType==='cone'?.72:itemType==='mannequin'?2:0};
  group.userData.practiceObject=object;S.add(group);practiceObjects.push(object);
  $('practiceItemCount').textContent=practiceObjects.length+' placed';
  return object;
}
function clearPracticeObjects(){
  for(const object of practiceObjects){
    S.remove(object.group);
    object.group.traverse(child=>{
      if(child.geometry)child.geometry.dispose();
      if(child.material){
        if(Array.isArray(child.material))child.material.forEach(material=>material.dispose());
        else child.material.dispose();
      }
    });
  }
  practiceObjects=[];
  practiceSelectedObject=null;
  $('practiceItemCount').textContent='0 placed';
}
function updatePracticeToolbar(){
  document.querySelectorAll('[data-practice-item]').forEach(button=>button.classList.toggle('selected',practiceItemType===button.dataset.practiceItem));
  const status=$('practiceInstructions');
  if(practiceSelectedObject)status.textContent='Moving '+practiceItemNames[practiceSelectedObject.type]+': click a new spot. Press I or Done to play.';
  else if(practiceItemType)status.textContent='Click the pitch to place a '+practiceItemNames[practiceItemType]+'; click a placed item to move it.';
  else status.textContent='Select an item above, then click the pitch to place it.';
}
function setPracticeToolbarVisible(visible){
  const toolbar=$('practiceToolbar');
  clearTimeout(practiceToolbarHideTimer);
  if(visible){
    toolbar.hidden=false;
    requestAnimationFrame(()=>{if(practiceEditing)toolbar.classList.add('is-open')});
  }else{
    toolbar.classList.remove('is-open');
    practiceToolbarHideTimer=setTimeout(()=>{if(!practiceEditing)toolbar.hidden=true},340);
  }
}
function setPracticeEditing(enabled){
  practiceEditing=enabled;
  if(enabled&&document.pointerLockElement===R.domElement)document.exitPointerLock();
  if(!enabled){practiceItemType=null;practiceSelectedObject=null}
  setPracticeToolbarVisible(enabled);
  updatePracticeToolbar();
}
function selectPracticeItem(type){
  practiceEditing=true;practiceItemType=type;practiceSelectedObject=null;practicePlacementRotation=0;
  if(document.pointerLockElement===R.domElement)document.exitPointerLock();
  updatePracticeToolbar();
}
function rotatePracticeItem(){
  practicePlacementRotation=(practicePlacementRotation+Math.PI/4)%(Math.PI*2);
  if(practiceSelectedObject){practiceSelectedObject.rotation=practicePlacementRotation;practiceSelectedObject.group.rotation.y=practicePlacementRotation}
}
function placeOrMovePracticeItem(event){
  const bounds=R.domElement.getBoundingClientRect();
  practicePointer.set((event.clientX-bounds.left)/bounds.width*2-1,-((event.clientY-bounds.top)/bounds.height)*2+1);
  practiceRaycaster.setFromCamera(practicePointer,C);
  const hits=practiceRaycaster.intersectObjects(practiceObjects.map(object=>object.group),true);
  if(hits.length){
    let node=hits[0].object;
    while(node&&!node.userData.practiceObject)node=node.parent;
    if(node){
      practiceSelectedObject=node.userData.practiceObject;
      practiceItemType=practiceSelectedObject.type;
      practicePlacementRotation=practiceSelectedObject.rotation;
      updatePracticeToolbar();
      return;
    }
  }
  const groundHit=practiceRaycaster.intersectObject(pitch,false)[0];
  if(!groundHit)return;
  const x=Math.max(-HX+1,Math.min(HX-1,groundHit.point.x));
  const z=Math.max(-HZ+1,Math.min(HZ-1,groundHit.point.z));
  if(practiceSelectedObject){
    practiceSelectedObject.group.position.set(x,0,z);
    practiceSelectedObject.x=x;practiceSelectedObject.z=z;
    practiceSelectedObject=null;
  }else if(practiceItemType){
    createPracticeObject(practiceItemType,x,z);
  }
  updatePracticeToolbar();
}
document.querySelectorAll('[data-practice-item]').forEach(button=>button.addEventListener('click',()=>selectPracticeItem(button.dataset.practiceItem)));
$('rotatePracticeItem').addEventListener('click',rotatePracticeItem);
$('clearPracticeItems').addEventListener('click',()=>{clearPracticeObjects();updatePracticeToolbar()});
$('finishPracticeEditing').addEventListener('click',()=>setPracticeEditing(false));
function collidePracticeBallAt(x,z,radius,height){
  if(B.p.y<.03||B.p.y>height+.22)return false;
  const dx=B.p.x-x,dz=B.p.z-z,distance=Math.hypot(dx,dz),minimum=radius+.22;
  if(distance>=minimum)return false;
  const nx=dx/(distance||1),nz=dz/(distance||1);
  B.p.x=x+nx*minimum;B.p.z=z+nz*minimum;
  const incoming=B.v.x*nx+B.v.z*nz;
  if(incoming<0){B.v.x-=1.82*incoming*nx;B.v.z-=1.82*incoming*nz}
  B.kn=0;B.knBudget=0;return true;
}
function resolvePracticeItemCollisions(){
  if(mode!=='freeplay'||scored)return;
  for(const object of practiceObjects){
    const {group,type}=object,cos=Math.cos(group.rotation.y),sin=Math.sin(group.rotation.y);
    if(type==='cone'||type==='mannequin'){
      collidePracticeBallAt(group.position.x,group.position.z,object.radius,object.height);
    }else if(type==='rebound'){
      const dx=B.p.x-group.position.x,dz=B.p.z-group.position.z;
      const localX=cos*dx-sin*dz,localZ=sin*dx+cos*dz;
      const halfThickness=.09+.22;
      if(B.p.y<1.73&&B.p.y>.05&&Math.abs(localX)<1.8+.22&&Math.abs(localZ)<halfThickness){
        const side=Math.sign(localZ||1),normalX=sin*side,normalZ=cos*side;
        const correctedZ=side*halfThickness;
        B.p.x=group.position.x+cos*localX+sin*correctedZ;
        B.p.z=group.position.z-sin*localX+cos*correctedZ;
        const incoming=B.v.x*normalX+B.v.z*normalZ;
        if(incoming<0){B.v.x-=1.82*incoming*normalX;B.v.z-=1.82*incoming*normalZ}
        B.kn=0;B.knBudget=0;
      }
    }else if(type==='goal'){
      for(const postX of [-1.45,1.45]){
        const postWorldX=group.position.x+cos*postX,postWorldZ=group.position.z-sin*postX;
        collidePracticeBallAt(postWorldX,postWorldZ,.12,2);
      }
      const dx=B.p.x-group.position.x,dz=B.p.z-group.position.z;
      const localX=cos*dx-sin*dz,localZ=sin*dx+cos*dz;
      if(Math.abs(localX)<1.62&&Math.abs(localZ)<.28&&Math.abs(B.p.y-1.9)<.4){
        const side=Math.sign(B.p.y-1.9||1);
        B.p.y=1.9+side*.4;
        if(B.v.y*side<0)B.v.y=-B.v.y*.78;
      }
    }
  }
}
const pm=human(0xe63946,0xf1c27d,0x20202a),opp=human(0x2563eb,0xd9a77b,0x20202a),km=human(0xffd60a,0xc68642),ownKm=human(0x16a34a,0xf1c27d,0x20202a);opp.visible=false;km.visible=false;ownKm.visible=false;
// Opposing outfield player: tracks the ball and can challenge when close.
const O={p:new V(3.8,0,3.2),home:new V(0,0,-8),target:new V(0,0,-8),role:'striker',challenging:false,pressTimer:0,v:new V(),h:0,ph:0,tackleCd:0,passCd:0};
// ball
const bg=new THREE.IcosahedronGeometry(.22,1),bcol=[];for(let i=0;i<bg.attributes.position.count/3;i++){const c=i%4==0?.1:1;for(let k=0;k<3;k++)bcol.push(c,c,c)}
bg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(bcol),3));
const bm=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true}));bm.castShadow=true;S.add(bm);
const goalLineMarker=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),new THREE.MeshBasicMaterial({color:0xffe34d,toneMapped:false}));
goalLineMarker.visible=false;goalLineMarker.renderOrder=10;S.add(goalLineMarker);
const TN=90,tr=new Float32Array(TN*3),tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tr,3));
const trail=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0xfff176}));trail.frustumCulled=false;S.add(trail);
// Knuckleball flight corridor: thickness represents the maximum lateral deviation budget.
const knRay=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,16,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12,wireframe:true}));knRay.visible=false;S.add(knRay);
// state
const P={p:new V(0,0,10),home:new V(),v:new V(),h:Math.PI,ph:0,kick:0,kickDuration:.42,kickFoot:'right'},B={p:new V(0,.22,7),v:new V(),w:new V(),kn:0,t:0,cd:0,fq:[3,5,4,8],amp:1,jt:0,ph:[1,2,3],knRayOrigin:new V(),knRayDir:new V(0,0,1),knSide:new V(1,0,0),knBudget:0,knOffset:0,knTarget:0,knChange:0};
let dAcc=0,lastT=0,cy=Math.PI,type=0,charge=0,charging=false,score=0,opponentScore=0,scored=false,rt=0,matchComplete=false,kickoffTeam='player',freeplayMaxUpgrades=false,freeplayKeepPositionAfterGoal=false,pendingGoalCrossing=null,matchPlayerGoals=0,matchPerfectTopBins=0,matchRewardSummary=null,SK=null,keys={},mode="freeplay",keeperEnabled=true,gameStarted=false,teammates=[],opponents=[],opponentCarrier=null,tackledPossession=false,tacklePossessionGrace=0,botCooldown=0,bringBallLock=0,botMsgCooldown=0;
let ownAttackDirection=-1,matchClock=0,matchHalf=1,halftimeTimer=0,restartTimer=0,restartTeam='player',restartSpot=null,lastTouchTeam='player',lastTouchByPlayer=false,offsidePlayer=null,offsideTeam=null,offsideExemptTeam=null,playerSetPiecePending=false,opponentSetPiecePending=false,askForBallTimer=0,askForBallCooldown=0;
function createKeeperState(mesh,team){return {mesh,team,x:0,targetX:0,z:0,targetZ:0,dive:0,diveDir:0,diveTimer:0,diveCooldown:0,reactTimer:0,reactTargetX:0,reactPending:false,tick:0,cooldown:0,holdTimer:0}}
const opponentKeeperState=createKeeperState(km,'opponent'),playerKeeperState=createKeeperState(ownKm,'player');
let keeperHolding=null,opponentShotCooldown=0;
let mainFoot=localStorage.getItem('ss3d_main_foot')==='left'?'left':'right';
const TYPES=['Normal shot','Power drive','Curve left','Curve right','Knuckleball','Dipping shot','Chip lob','???'];
const SHOT_BADGES={
  0:{name:'NORMAL',color:'#e2e8f0',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16"/><path d="m18 18 6-4 6 4v7l-6 4-6-4zm0 7-5 5m17-5 5 5m-11 2v8"/></svg>'},
  1:{name:'POWER',color:'#facc15',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 24h25m-8-9 9 9-9 9m9-9h12"/></svg>'},
  2:{name:'CURL L',color:'#4ade80',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 10c22-4 33 6 30 20-2 9-13 12-22 7m0 0 9-1m-9 1 1-9"/></svg>'},
  3:{name:'CURL R',color:'#38bdf8',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M39 10C17 6 6 16 9 30c2 9 13 12 22 7m0 0-9-1m9 1-1-9"/></svg>'},
  4:{name:'KNUCKLE',color:'#c084fc',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 26c5-19 10 17 16-2s11-18 17-2m0 0-8-1m8 1-1-8"/></svg>'},
  5:{name:'DIP',color:'#fb7185',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 10c11 0 23 0 27 9v18m-8-8 8 8 8-8"/></svg>'},
  6:{name:'CHIP',color:'#f97316',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 34C12 9 36 9 42 34m-8-6 8 6 7-7"/></svg>'},
  7:{name:'???',color:'#e879f9',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 17a9 9 0 1 1 15 7c-4 3-6 4-6 9m0 7v.1"/></svg>'}
};
const MAX_SKILL_STARS=5;
const SKD={step:{k:'Z',n:'Step-over',dur:.42,pin:.6,boost:0,unlock:1},roul:{k:'X',n:'Roulette',dur:.95,pin:.7,boost:0,unlock:1},rain:{k:'C',n:'Rainbow flick',dur:.95,pin:.18,boost:1.2,unlock:2},drag:{k:'V',n:'Drag-back',dur:.68,pin:.5,boost:0,unlock:2},elas:{k:'B',n:'Elastico',dur:.72,pin:.4,boost:1.3,unlock:3},pop:{k:'G',n:'Pop-up',dur:.6,pin:0,boost:0,unlock:3},som:{k:'H',n:'Sombrero flick',dur:1.05,pin:.1,boost:0,unlock:4},croq:{k:'M',n:'La Croqueta',dur:.62,pin:.45,boost:0,unlock:4},fake:{k:'N',n:'Fake Shot',dur:.58,pin:.4,boost:0,unlock:5},heel:{k:'U',n:'Heel Flick',dur:.55,pin:.15,boost:0,unlock:5}};
const CAREER_KEY='ss3d_career_v1',BASE_UPGRADE_CAP=5,REBIRTH_CAP_BONUS=2,STARTING_TOKENS=300;
const CORE_UPGRADES=[
  {id:'shotSpeed',name:'Shot Speed',description:'All shots gain speed',baseCost:30,kind:'core'},
  {id:'runSpeed',name:'Run Speed',description:'Run and sprint faster',baseCost:30,kind:'core'},
  {id:'stamina',name:'Sprint Stamina',description:'More stamina and slower drain',baseCost:25,kind:'core'},
  {id:'passing',name:'Passing',description:'Passes travel faster',baseCost:30,kind:'core'},
  {id:'accuracy',name:'Accuracy',description:'Tighter shot and pass aim',baseCost:35,kind:'core'}
];
const SHOT_EFFECTS=['More power and pace','More left bend','More right bend','Stronger flight movement','More dip','More lift and distance'];
const NORMAL_SHOT_UPGRADE={id:'shot_0',name:'Normal shot',description:'Improves your standard shot',baseCost:45,kind:'shot',shotType:0};
const SHOT_UPGRADES=[NORMAL_SHOT_UPGRADE,...TYPES.slice(1,7).map((name,index)=>({id:'shot_'+(index+1),name,description:SHOT_EFFECTS[index],baseCost:45,kind:'shot',shotType:index+1}))];
const SECRET_SHOT_UPGRADE={id:'shot_7',name:'???',description:'Improves this shot type',baseCost:55,kind:'shot',shotType:7};
const SKILL_UPGRADES=Object.entries(SKD).map(([id,skill])=>({id:'skill_'+id,name:skill.n,description:'Stronger exit boost',baseCost:100,kind:'skill'}));
function currentUpgradeCap(){return BASE_UPGRADE_CAP+Math.max(0,Number(career.rebirths)||0)*REBIRTH_CAP_BONUS}
function makeDefaultCareer(){return {tokens:STARTING_TOKENS,rebirths:0,stars:0,weakFootStars:0,upgrades:{shot_0:1},secretShotUnlocked:false,starterTokensGranted:true,normalShotGranted:true}}
let careerNeedsMigration=false;
function loadCareer(){
  const raw=localStorage.getItem(CAREER_KEY);
  if(!raw)return makeDefaultCareer();
  let saved;
  try{saved=JSON.parse(raw)}catch(error){console.error('Saved career data is invalid:',error);return makeDefaultCareer()}
  if(!saved||typeof saved!=='object')return makeDefaultCareer();
  const rebirths=Math.max(0,Math.floor(Number(saved.rebirths)||0));
  const cap=BASE_UPGRADE_CAP+rebirths*REBIRTH_CAP_BONUS;
  const starterGrant=saved.starterTokensGranted===true?0:STARTING_TOKENS;
  const normalShotMigration=saved.normalShotGranted!==true;
  careerNeedsMigration=saved.starterTokensGranted!==true||normalShotMigration;
  const savedUpgrades={...(saved.upgrades||{})};
  if(normalShotMigration)savedUpgrades.shot_1=Math.max(0,Math.floor(Number(savedUpgrades.shot_1)||0)-1);
  const upgrades={};
  for(const item of [...CORE_UPGRADES,...SHOT_UPGRADES,SECRET_SHOT_UPGRADE,...SKILL_UPGRADES]){
    const itemCap=item.maxLevel?Math.min(cap,item.maxLevel):cap;
    upgrades[item.id]=Math.max(0,Math.min(itemCap,Math.floor(Number(savedUpgrades[item.id])||0)));
  }
  upgrades.shot_0=Math.max(1,upgrades.shot_0);
  return {
    tokens:Math.max(0,Math.floor(Number(saved.tokens)||0))+starterGrant,
    rebirths,
    stars:Math.max(0,Math.min(MAX_SKILL_STARS,Math.floor(Number(saved.stars)||0))),
    weakFootStars:Math.max(0,Math.min(MAX_SKILL_STARS,Math.floor(Number(saved.weakFootStars)||0))),
    upgrades,
    secretShotUnlocked:saved.secretShotUnlocked===true,
    starterTokensGranted:true,
    normalShotGranted:true
  };
}
let career=loadCareer();
function saveCareer(){localStorage.setItem(CAREER_KEY,JSON.stringify(career))}
if(careerNeedsMigration)saveCareer();
function isMaxedFreeplay(){return mode==='freeplay'&&gameStarted&&freeplayMaxUpgrades}
function hasSecretShot(){return career.secretShotUnlocked||isMaxedFreeplay()}
function upgradeLevel(id){return isMaxedFreeplay()?currentUpgradeCap():career.upgrades[id]||0}
function weakFootLevel(){return isMaxedFreeplay()?MAX_SKILL_STARS:career.weakFootStars}
function maxSprintStamina(){return 100+upgradeLevel('stamina')*20}
function upgradeCost(upgrade,level=upgradeLevel(upgrade.id)){
  const multiplier=upgrade.kind==='skill'?1.35:upgrade.kind==='shot'?1.35:1.3;
  return Math.ceil(upgrade.baseCost*Math.pow(multiplier,level));
}
function upgradeMaxLevel(upgrade){return Math.min(currentUpgradeCap(),upgrade.maxLevel||currentUpgradeCap())}
function requiredUpgrades(){return [...CORE_UPGRADES,...SHOT_UPGRADES,...SKILL_UPGRADES]}
function allUpgradesMaxed(){return requiredUpgrades().every(item=>upgradeLevel(item.id)>=upgradeMaxLevel(item))}
function rebirthReady(){return allUpgradesMaxed()&&(!career.secretShotUnlocked||upgradeLevel(SECRET_SHOT_UPGRADE.id)>=upgradeMaxLevel(SECRET_SHOT_UPGRADE))}
function refreshShotButtons(){
  const shots=$('shots');
  shots.textContent='';
  TYPES.forEach((name,index)=>{
    if(index===7&&!hasSecretShot())return;
    const button=document.createElement('button');
    button.textContent=index===7?'8 ???':(index+1)+' '+name;
    button.dataset.t=index;
    button.onclick=()=>setType(index);
    shots.appendChild(button);
  });
}
function checkSecretShotUnlock(){
  if(!isMaxedFreeplay()&&!career.secretShotUnlocked&&allUpgradesMaxed()){
    career.secretShotUnlocked=true;
    saveCareer();
    refreshShotButtons();
    msg('All upgrades complete — a hidden shot type is now available!',2600);
  }
}
function buyUpgrade(id){
  const upgrade=[...CORE_UPGRADES,...SHOT_UPGRADES,SECRET_SHOT_UPGRADE,...SKILL_UPGRADES].find(item=>item.id===id);
  if(!upgrade||upgrade.id==='shot_7'&&!hasSecretShot())return;
  const skill=upgrade.kind==='skill'?SKD[upgrade.id.slice(6)]:null;
  if(skill&&!isSkillUnlocked(skill)){msg('Unlock this move with Star '+skill.unlock,900);return}
  const level=upgradeLevel(id),cap=upgradeMaxLevel(upgrade),cost=upgradeCost(upgrade,level);
  if(level>=cap){msg('Upgrade is at its current cap',850);return}
  if(career.tokens<cost){msg('Not enough tokens',850);return}
  career.tokens-=cost;
  career.upgrades[id]=level+1;
  saveCareer();
  checkSecretShotUnlock();
  renderUpgradeMenu();
  updateCareerSummary();
  msg(upgrade.name+' upgraded to Lv. '+(level+1),900);
}
function getSkillProgress(){
  const wins=Math.max(0,Number(localStorage.getItem('ss3d_wins')||0)||0);
  return {wins,stars:isMaxedFreeplay()?MAX_SKILL_STARS:career.stars};
}
function isSkillUnlocked(skill,stars=getSkillProgress().stars){return !skill.unlock||stars>=skill.unlock}
function skillStarCost(){return 45+career.stars*25}
function weakFootStarCost(){return 45+career.weakFootStars*25}
function buySkillStar(){
  if(career.stars>=MAX_SKILL_STARS){msg('All skill stars unlocked',900);return}
  const cost=skillStarCost();
  if(career.tokens<cost){msg('Not enough tokens',850);return}
  career.tokens-=cost;
  career.stars++;
  saveCareer();
  refreshSkillButtons();
  renderSkillsMenu();
  updateCareerSummary();
  msg('Skill Star '+career.stars+' unlocked',900);
}
function buyWeakFootStar(){
  if(career.weakFootStars>=MAX_SKILL_STARS){msg('Weak foot is fully upgraded',900);return}
  const cost=weakFootStarCost();
  if(career.tokens<cost){msg('Not enough tokens',850);return}
  career.tokens-=cost;
  career.weakFootStars++;
  saveCareer();
  renderSkillsMenu();
  updateCareerSummary();
  msg('Weak foot improved to '+career.weakFootStars+' stars',900);
}
function refreshSkillButtons(){
  const {stars}=getSkillProgress();
  document.querySelectorAll('#skills button').forEach(button=>{
    const skill=SKD[button.dataset.skill];
    if(!skill)return;
    const unlocked=isSkillUnlocked(skill,stars);
    button.textContent=skill.k+' '+skill.n+(unlocked?'':' 🔒 ★'+skill.unlock);
    button.disabled=!unlocked;
  });
}
function renderSkillsMenu(){
  const {wins,stars}=getSkillProgress();
  const rating=$('skillStarRating');
  rating.textContent='';
  rating.setAttribute('aria-label',stars+' out of '+MAX_SKILL_STARS+' stars');
  for(let i=0;i<MAX_SKILL_STARS;i++){
    const star=document.createElement('span');
    star.className='skillStar'+(i<stars?' earned':'');
    star.textContent='★';
    rating.appendChild(star);
  }
  $('skillProgressText').textContent='Wins: '+wins+' · Skill stars: '+stars+'/'+MAX_SKILL_STARS+'. Spend tokens on stars to unlock skill moves.';
  $('skillsTokenBalance').textContent=career.tokens.toLocaleString()+' tokens';
  $('buySkillStarButton').textContent=stars>=MAX_SKILL_STARS?'ALL SKILL STARS UNLOCKED':'BUY STAR · '+skillStarCost()+' TOKENS';
  $('buySkillStarButton').disabled=stars>=MAX_SKILL_STARS||career.tokens<skillStarCost();
  const weakFootText='Weak foot · '+'★'.repeat(career.weakFootStars)+'☆'.repeat(MAX_SKILL_STARS-career.weakFootStars);
  $('weakFootRating').textContent=weakFootText;
  $('buyWeakFootStarButton').textContent=career.weakFootStars>=MAX_SKILL_STARS?'MAXED':'UPGRADE · '+weakFootStarCost()+' TOKENS';
  $('buyWeakFootStarButton').disabled=career.weakFootStars>=MAX_SKILL_STARS||career.tokens<weakFootStarCost();
  const list=$('skillList');
  list.textContent='';
  Object.entries(SKD).forEach(([,skill])=>{
    const item=document.createElement('div');
    const name=document.createElement('span');
    const status=document.createElement('span');
    const unlocked=isSkillUnlocked(skill,stars);
    item.className='skillCard'+(unlocked?' unlocked':'');
    name.textContent=skill.k+' · '+skill.n;
    status.textContent=unlocked?'UNLOCKED':'STAR '+skill.unlock;
    item.append(name,status);
    list.appendChild(item);
  });
}
function updateCareerSummary(){
  $('careerTokensSummary').textContent=career.tokens.toLocaleString()+' tokens';
  $('careerRebirthSummary').textContent='Rebirths: '+career.rebirths+' · Upgrade cap: '+currentUpgradeCap();
  $('mainCareerTokens').textContent=career.tokens.toLocaleString()+' tokens';
  $('mainCareerRebirth').textContent='Rebirths: '+career.rebirths+' · Upgrade cap: '+currentUpgradeCap();
}
function renderUpgradeRows(items,targetId){
  const list=$(targetId);
  list.textContent='';
  items.forEach(item=>{
    const level=upgradeLevel(item.id),cap=upgradeMaxLevel(item),cost=upgradeCost(item,level);
    const skill=item.kind==='skill'?SKD[item.id.slice(6)]:null;
    const skillLocked=skill&&!isSkillUnlocked(skill);
    const card=document.createElement('div');
    const copy=document.createElement('div');
    const name=document.createElement('strong');
    const levelText=document.createElement('small');
    const button=document.createElement('button');
    card.className='upgradeCard';
    copy.className='upgradeCopy';
    name.textContent=item.name;
    levelText.textContent='LEVEL '+level+' / '+cap+' · '+item.description;
    copy.append(name,levelText);
    button.textContent=skillLocked?'LOCKED · STAR '+skill.unlock:level>=cap?'MAXED':'UPGRADE · '+cost.toLocaleString();
    button.disabled=skillLocked||level>=cap||career.tokens<cost;
    button.onclick=()=>buyUpgrade(item.id);
    card.append(copy,button);
    list.appendChild(card);
  });
}
function renderUpgradeMenu(){
  checkSecretShotUnlock();
  const cap=currentUpgradeCap();
  updateCareerSummary();
  renderUpgradeRows(CORE_UPGRADES,'coreUpgradeList');
  renderUpgradeRows([...SHOT_UPGRADES,...(career.secretShotUnlocked?[SECRET_SHOT_UPGRADE]:[])],'shotUpgradeList');
  renderUpgradeRows(SKILL_UPGRADES,'skillUpgradeList');
  $('upgradeCompletionText').textContent=career.secretShotUnlocked
    ?'The hidden shot is yours. Max every upgrade, including its upgrade, to rebirth and raise the cap.'
    :'Max every core, skill, and standard shot upgrade to unlock a hidden shot and rebirth.';
  $('rebirthButton').hidden=!career.secretShotUnlocked||!rebirthReady();
  $('rebirthButton').textContent='REBIRTH · RESET UPGRADES · CAP '+(cap+REBIRTH_CAP_BONUS);
}
function showUpgradeMenu(){
  renderUpgradeMenu();
  $('modeMenu').hidden=true;$('formationSetup').hidden=true;$('skillsMenu').hidden=true;$('upgradeMenu').hidden=false;
}
function hideUpgradeMenu(){$('upgradeMenu').hidden=true;$('modeMenu').hidden=false}
function rebirth(){
  if(!rebirthReady()){msg('Max all upgrades before rebirthing',1000);return}
  if(!career.secretShotUnlocked){career.secretShotUnlocked=true;saveCareer();refreshShotButtons()}
  if(!window.confirm('Rebirth now? Your tokens and upgrade levels reset. The hidden shot stays unlocked and the level cap increases.'))return;
  career.rebirths++;
  career.tokens=0;
  career.upgrades={shot_0:1};
  saveCareer();
  renderUpgradeMenu();
  updateCareerSummary();
  msg('REBIRTH COMPLETE · UPGRADE CAP RAISED',2200);
}
const TOKEN_REWARDS=[25,40,60,90,125,200];
let wheelRotation=0,rewardWheelOpen=false,wheelResultTimer=0;
function buildTokenWheel(){
  const wheel=$('tokenWheel');
  TOKEN_REWARDS.forEach((amount,index)=>{
    const label=document.createElement('span');
    label.className='wheelToken wheelToken'+index;
    const angle=index*60;
    label.style.transform='translate(-50%,-50%) rotate('+angle+'deg) translateY(-82px) rotate('+(-angle)+'deg)';
    label.textContent=amount.toLocaleString();
    wheel.appendChild(label);
  });
}
function spinRewardWheel(){
  if(rewardWheelOpen)return;
  rewardWheelOpen=true;
  const overlay=$('rewardWheelOverlay'),wheel=$('tokenWheel');
  const rewardIndex=Math.floor(Math.random()*TOKEN_REWARDS.length);
  const reward=TOKEN_REWARDS[rewardIndex];
  const extraRotation=(360-(rewardIndex*60+wheelRotation%360)%360)%360;
  const rotation=wheelRotation+360*6+extraRotation;
  wheelRotation=rotation;
  $('wheelResult').textContent='Spinning…';
  $('continueAfterWin').hidden=true;
  overlay.hidden=false;
  wheel.style.transition='none';
  wheel.style.transform='rotate('+(rotation-360*6-extraRotation)+'deg)';
  void wheel.offsetWidth;
  requestAnimationFrame(()=>{wheel.style.transition='transform 4.6s cubic-bezier(.12,.72,.12,1)';wheel.style.transform='rotate('+rotation+'deg)'});
  career.tokens+=reward;
  if(matchRewardSummary){
    matchRewardSummary.wheelBonus=reward;
    matchRewardSummary.total+=reward;
  }
  saveCareer();
  updateCareerSummary();
  renderUpgradeMenu();
  wheelResultTimer=setTimeout(()=>{
    $('wheelResult').textContent='YOU WON '+reward.toLocaleString()+' TOKENS!';
    $('continueAfterWin').hidden=false;
  },4700);
}
function continueAfterReward(){
  rewardWheelOpen=false;
  $('rewardWheelOverlay').hidden=true;
  clearTimeout(wheelResultTimer);
  showPostMatchSummary();
}
buildTokenWheel();
function showPostMatchSummary(){
  const summary=matchRewardSummary;
  if(!summary)return;
  $('postMatchHeadline').textContent=score>opponentScore?'FULL TIME · WIN':score===opponentScore?'FULL TIME · DRAW':'FULL TIME · LOSS';
  $('postMatchScore').textContent=score+' – '+opponentScore;
  const rewards=$('postMatchRewardLines');
  rewards.textContent='';
  const rows=[
    ['Your goals · '+matchPlayerGoals+' × '+MATCH_GOAL_TOKEN_REWARD,summary.goalTokens],
    ['Clean sheet',summary.cleanSheetTokens],
    ['Perfect top bins · '+matchPerfectTopBins+' × '+MATCH_TOP_BINS_TOKEN_REWARD,summary.topBinsTokens]
  ];
  if(summary.wheelBonus)rows.push(['Winner bonus wheel',summary.wheelBonus]);
  rows.forEach(([label,amount])=>{
    const row=document.createElement('div');
    const name=document.createElement('span');
    const value=document.createElement('strong');
    row.className='postMatchRewardRow';
    name.textContent=label;
    value.textContent='+'+amount.toLocaleString();
    row.append(name,value);
    rewards.appendChild(row);
  });
  $('postMatchTotal').textContent=summary.total.toLocaleString()+' tokens';
  $('postMatchBalance').textContent='Career balance: '+career.tokens.toLocaleString()+' tokens';
  $('postMatchSummaryOverlay').hidden=false;
}
function closePostMatchSummary(){
  $('postMatchSummaryOverlay').hidden=true;
  showTitleScreen();
}
function awardMatchRewards(){
  if(matchRewardSummary)return;
  const goalTokens=matchPlayerGoals*MATCH_GOAL_TOKEN_REWARD,cleanSheetTokens=opponentScore===0?MATCH_CLEAN_SHEET_TOKEN_REWARD:0,topBinsTokens=matchPerfectTopBins*MATCH_TOP_BINS_TOKEN_REWARD;
  const total=goalTokens+cleanSheetTokens+topBinsTokens;
  matchRewardSummary={goalTokens,cleanSheetTokens,topBinsTokens,wheelBonus:0,total};
  career.tokens+=total;
  saveCareer();
  updateCareerSummary();
  renderUpgradeMenu();
}
const FORMATIONS={
  '4-3-3':[[-18,26],[-6,28],[6,28],[18,26],[-13,6],[0,10],[13,6],[-15,-16],[0,-19],[15,-16]],
  '4-4-2':[[-18,26],[-6,28],[6,28],[18,26],[-18,5],[-6,5],[6,5],[18,5],[-8,-16],[8,-16]],
  '3-5-2':[[-15,26],[0,29],[15,26],[-20,5],[-10,7],[0,8],[10,7],[20,5],[-8,-16],[8,-16]],
  '4-2-3-1':[[-18,26],[-6,28],[6,28],[18,26],[-8,8],[8,8],[-15,-8],[0,-10],[15,-8],[0,-19]]
};
let selectedOwnFormation='4-3-3',selectedOpponentFormation='4-4-2';
let tackleCd=0,tackleAnim=0,slideTackleCd=0,slideTackleAnim=0,slideTackleRecovery=0,jumpY=0,jumpV=0,jumpCooldown=0,sprintStamina=100,slipTimer=0;
const SLIP_DURATION=1.1;
let mt;function msg(t,ms=1200){const e=$('msg');e.textContent=t;e.style.opacity=1;clearTimeout(mt);mt=setTimeout(()=>e.style.opacity=0,ms)}
// UI
Object.entries(SKD).forEach(([id,s])=>{const b=document.createElement('button');b.dataset.skill=id;b.onclick=()=>skill(id);$('skills').appendChild(b)});
refreshShotButtons();refreshSkillButtons();renderSkillsMenu();updateCareerSummary();
const freeplayKeepPositionOption=$('freeplayKeepPosition');
freeplayKeepPositionOption.checked=localStorage.getItem('ss3d_keep_position_after_goal')==='true';
freeplayKeepPositionOption.addEventListener('change',()=>localStorage.setItem('ss3d_keep_position_after_goal',String(freeplayKeepPositionOption.checked)));
function setType(i){if(i===7&&!hasSecretShot())return;type=i;$('st').textContent=TYPES[i];const badge=SHOT_BADGES[i];$('shotBadge').dataset.type=i;$('shotBadge').style.setProperty('--shot-accent',badge.color);$('shotBadgeIcon').innerHTML=badge.icon;$('shotBadgeName').textContent=badge.name;$('shotBadge').setAttribute('aria-label','Current shot: '+TYPES[i]);document.querySelectorAll('#shots button').forEach(b=>b.classList.toggle('on',b.dataset.t==i))}setType(0);
const fwd=a=>new V(Math.sin(a),0,Math.cos(a));
function shotFoot(){return type===2?'right':type===3?'left':mainFoot}
function keeperGoalZ(state){return (state.team==='opponent'?ownAttackDirection:-ownAttackDirection)*HZ}
function keeperPositionTarget(goalZ){
  const ballZ=goalZ<0?Math.max(goalZ+.25,B.p.z):Math.min(goalZ-.25,B.p.z),vertical=goalZ-ballZ;
  const leftX=-GW+.15-B.p.x,rightX=GW-.15-B.p.x;
  const leftLength=Math.hypot(leftX,vertical)||1,rightLength=Math.hypot(rightX,vertical)||1;
  const bisectorX=leftX/leftLength+rightX/rightLength,bisectorZ=vertical/leftLength+vertical/rightLength;
  const x=bisectorZ?B.p.x+vertical*bisectorX/bisectorZ:0;
  const distance=Math.hypot(B.p.x,ballZ-goalZ);
  const stepOut=Math.max(0,Math.min(2.1,(18-distance)*.12));
  return {x:Math.max(-GW*.88,Math.min(GW*.88,x)),z:goalZ-Math.sign(goalZ)*(.5+stepOut)};
}
function resetKeeperState(state){
  state.x=0;state.targetX=0;state.z=keeperGoalZ(state)-Math.sign(keeperGoalZ(state))*.5;state.targetZ=state.z;
  state.dive=0;state.diveDir=0;state.diveTimer=0;state.diveCooldown=0;state.reactTimer=0;state.reactTargetX=0;state.reactPending=false;state.tick=0;state.cooldown=0;state.holdTimer=0;
  state.mesh.position.set(0,0,state.z);state.mesh.rotation.set(0,0,0);
  state.mesh.aL.rotation.set(0,0,0);state.mesh.aR.rotation.set(0,0,0);state.mesh.lL.rotation.set(0,0,0);state.mesh.lR.rotation.set(0,0,0);
}
function updateKeeperState(state,dt){
  const goalZ=keeperGoalZ(state);
  state.cooldown-=dt;state.tick-=dt;
  if(state.holdTimer>0){
    state.holdTimer-=dt;
    state.mesh.aL.rotation.x=-.8;state.mesh.aR.rotation.x=-.8;
    if(keeperHolding===state){
      B.p.set(state.x,.72,state.z-Math.sign(goalZ)*.65);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;
    }
    if(state.holdTimer<=0&&keeperHolding===state){
      const playerTeam=state.team==='player',attackDirection=playerTeam?ownAttackDirection:-ownAttackDirection;
      const receivers=playerTeam?[P,...teammates]:[O,...opponents];
      const requestedReceiver=playerTeam&&askForBallTimer>0&&P.p.distanceTo(B.p)<38&&!isOffsidePosition(P,'player',B.p,attackDirection)?P:null;
      const receiver=requestedReceiver||receivers
          .filter(player=>player.p.distanceTo(B.p)<38&&!isOffsidePosition(player,state.team,B.p,attackDirection))
          .sort((a,b)=>{
            const progressA=(a.p.z-B.p.z)*attackDirection,progressB=(b.p.z-B.p.z)*attackDirection;
            const spaceA=(playerTeam?[O,...opponents]:[P,...teammates]).reduce((distance,enemy)=>Math.min(distance,enemy.p.distanceTo(a.p)),Infinity);
            const spaceB=(playerTeam?[O,...opponents]:[P,...teammates]).reduce((distance,enemy)=>Math.min(distance,enemy.p.distanceTo(b.p)),Infinity);
            return a.p.distanceTo(B.p)-Math.min(14,progressA)*.35-Math.min(8,spaceA)*.25-(b.p.distanceTo(B.p)-Math.min(14,progressB)*.35-Math.min(8,spaceB)*.25);
          })[0];
      if(receiver){
        const target=receiver.p.clone().addScaledVector(receiver.v,.35).sub(B.p);target.y=0;
        if(target.lengthSq()>.01){
          markOffside(receiver,state.team,B.p,attackDirection);
          if(receiver===P)askForBallTimer=0;
          const distance=target.length(),flightTime=Math.max(.65,Math.min(1.8,distance/18));
          B.v.copy(target.normalize()).multiplyScalar(Math.min(22.5,distance/flightTime*1.08));
          B.v.y=4.9*flightTime+.2;
        }else{B.v.set(0,0,attackDirection*13.5);B.v.y=3.4}
      }else{B.v.set(0,0,attackDirection*13.5);B.v.y=3.4}
      B.cd=.5;lastTouchTeam=state.team;lastTouchByPlayer=false;keeperHolding=null;
      state.mesh.aL.rotation.x=0;state.mesh.aR.rotation.x=0;
    }
  }
  state.diveCooldown=Math.max(0,state.diveCooldown-dt);
  state.diveTimer=Math.max(0,state.diveTimer-dt);
  state.dive=state.diveTimer/.36;
  if(state.reactPending){
    state.reactTimer=Math.max(0,state.reactTimer-dt);
    if(state.reactTimer===0){
      state.targetX=Math.max(-3.2,Math.min(3.2,state.reactTargetX));
      if(Math.abs(state.reactTargetX-state.x)>.65&&state.diveCooldown<=0){
        state.diveDir=Math.sign(state.reactTargetX-state.x)||Math.sign(B.v.x)||1;
        state.diveTimer=.36;state.dive=1;state.diveCooldown=1.35;
      }
      state.reactPending=false;
    }
  }
  if(state.tick<=0){
    state.tick=.12;
    const target=keeperPositionTarget(goalZ);
    state.targetZ=target.z;
    if(state.diveTimer<=0&&state.diveCooldown<=0)state.targetX=Math.max(-3.2,Math.min(3.2,target.x));
    if(B.v.z*goalZ>0&&Math.abs(B.v.z)>6){
      const timeToKeeper=(state.z-B.p.z)/B.v.z;
      const predictedX=B.p.x+B.v.x*timeToKeeper;
      if(timeToKeeper>0&&timeToKeeper<.95&&Math.abs(predictedX-state.x)>.65&&state.diveCooldown<=0&&!state.reactPending){
        state.reactPending=true;state.reactTimer=.26;state.reactTargetX=predictedX;
      }
    }
  }
  state.z+=Math.max(-1.8*dt,Math.min(1.8*dt,state.targetZ-state.z));
  const dx=state.targetX-state.x,speed=(state.dive?4.8:2.5)*dt;
  state.x+=Math.max(-speed,Math.min(speed,dx));
  state.mesh.position.set(state.x+state.diveDir*state.dive*.35,.45*state.dive,state.z);
  state.mesh.rotation.set(0,0,-state.diveDir*state.dive*1.3);
  state.mesh.aL.rotation.z=-state.diveDir*state.dive*1.4;state.mesh.aR.rotation.z=-state.diveDir*state.dive*1.4;
  state.mesh.aL.rotation.x=-.7*state.dive;state.mesh.aR.rotation.x=-.7*state.dive;
  state.mesh.lL.rotation.x=.8*state.dive;state.mesh.lR.rotation.x=-.65*state.dive;
  if(state.holdTimer>0){state.mesh.aL.rotation.x=-.8;state.mesh.aR.rotation.x=-.8}
}
$('mainFoot').value=mainFoot;
$('mainFoot').addEventListener('change',()=>{mainFoot=$('mainFoot').value;localStorage.setItem('ss3d_main_foot',mainFoot)});
function showFormationSetup(){$('modeMenu').hidden=true;$('skillsMenu').hidden=true;$('upgradeMenu').hidden=true;$('formationSetup').hidden=false}
function hideFormationSetup(){$('formationSetup').hidden=true;$('modeMenu').hidden=false}
function showSkillsMenu(){renderSkillsMenu();$('modeMenu').hidden=true;$('formationSetup').hidden=true;$('upgradeMenu').hidden=true;$('skillsMenu').hidden=false}
function hideSkillsMenu(){$('skillsMenu').hidden=true;$('modeMenu').hidden=false}
function startFreeplay(keeper=true){startMode('freeplay',keeper,$('freeplayMaxUpgrades').checked,$('freeplayKeepPosition').checked)}
function startConfiguredMatch(){selectedOwnFormation=$('teamFormation').value;selectedOpponentFormation=$('opponentFormation').value;startMode('match',true)}
function startMode(m,keeper=true,maxUpgrades=false,keepPositionAfterGoal=false){
  clearPracticeObjects();practiceEditing=false;practiceItemType=null;practiceSelectedObject=null;
  mode=m;keeperEnabled=keeper;freeplayMaxUpgrades=m==='freeplay'&&maxUpgrades;freeplayKeepPositionAfterGoal=m==='freeplay'&&keepPositionAfterGoal;matchComplete=false;matchPlayerGoals=0;matchPerfectTopBins=0;matchRewardSummary=null;$('postMatchSummaryOverlay').hidden=true;kickoffTeam='player';opponentCarrier=null;tackledPossession=false;tacklePossessionGrace=0;ownAttackDirection=-1;matchClock=0;matchHalf=1;halftimeTimer=0;restartTimer=0;restartSpot=null;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=m==='match'?'player':null;playerSetPiecePending=m==='match';opponentSetPiecePending=false;askForBallTimer=0;askForBallCooldown=0;pendingGoalCrossing=null;goalLineMarker.visible=false;lastTouchTeam='player';lastTouchByPlayer=false;keeperHolding=null;opponentShotCooldown=0;resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);tackleCd=0;tackleAnim=0;slideTackleCd=0;slideTackleAnim=0;slideTackleRecovery=0;slipTimer=0;bringBallLock=0;SK=null;charging=false;P.kick=0;gameStarted=true;
  practiceEnvironment.visible=m==='freeplay';stadiumEnvironment.visible=m==='match';
  S.background.set(m==='match'?0x7189a1:0xa8d7e5);S.fog.color.copy(S.background);S.fog.near=m==='match'?65:45;S.fog.far=m==='match'?190:145;
  sun.intensity=m==='match' ? .68 : .9;hemisphere.intensity=m==='match' ? .7 : .95;
  $('freeplayMaxUpgrades').checked=false;
  if(type===7&&!hasSecretShot())setType(0);
  refreshShotButtons();refreshSkillButtons();
  $('slideTackleBtn').hidden=m!=='match';
  updatePassButton();
  $('matchClockLine').hidden=m!=='match';
  $('practiceToolbar').classList.remove('is-open');$('practiceToolbar').hidden=true;
  clearTimeout(practiceToolbarHideTimer);
  sprintStamina=maxSprintStamina();
  $('titleBtn').classList.add('visible');pm.visible=true;bm.visible=true;
  if(m==='match'){
    score=0;opponentScore=0;$('sc').textContent=score;$('oppSc').textContent=opponentScore;$('opponentScoreLine').hidden=false;$('matchClock').textContent='0′';
    crowdPeakLeaveHome=0;crowdPeakLeaveAway=0;
    const attendance=fillMatchCrowd();crowdBaseCount=attendance;$('matchAttendance').textContent='Attendance: '+attendance.toLocaleString()+' / '+CROWD_CAPACITY.toLocaleString();$('matchAttendance').hidden=false;
  }else{$('opponentScoreLine').hidden=true;$('matchClockLine').hidden=true;$('matchAttendance').hidden=true}
  $('menu').classList.add('hidden');O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;O.passCd=0;opp.visible=(m==='match');km.visible=keeper;ownKm.visible=m==='match';
  if(m==='match'){
    buildTeams();P.p.set(0,0,-ownAttackDirection*.58);P.h=ownAttackDirection<0?Math.PI:0;P.v.set(0,0,0);B.p.set(0,.22,0);B.v.set(0,0,0);B.w.set(0,0,0);B.cd=.5;O.v.set(0,0,0);cy=P.h;pit=.68;C.position.set(0,5.2,18);C.lookAt(P.p.x,1.1,P.p.z-5.5);C.userData.aim=new V(P.p.x,1.1,P.p.z-5.5);botMsgCooldown=1.5;
  }else{
    clearTeams();P.p.set(0,0,10);P.v.set(0,0,0);P.h=Math.PI;B.p.set(0,.22,7);B.v.set(0,0,0);B.w.set(0,0,0);B.cd=.5;O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;ownKm.visible=false;
  }
  msg(m==='match'?'11v11 MATCH':'FREEPLAY',1200)
  updatePracticeToolbar();
}
function showTitleScreen(){
  gameStarted=false;
  lastTouchByPlayer=false;
  $('postMatchSummaryOverlay').hidden=true;
  askForBallTimer=0;askForBallCooldown=0;
  updatePassButton();
  freeplayMaxUpgrades=false;
  $('freeplayMaxUpgrades').checked=false;
  matchComplete=false;
  kickoffTeam='player';
  $('opponentScoreLine').hidden=true;
  $('matchClockLine').hidden=true;
  $('matchAttendance').hidden=true;
  $('practiceToolbar').classList.remove('is-open');$('practiceToolbar').hidden=true;
  clearTimeout(practiceToolbarHideTimer);
  clearPracticeObjects();practiceEditing=false;practiceItemType=null;practiceSelectedObject=null;updatePracticeToolbar();
  practiceEnvironment.visible=false;stadiumEnvironment.visible=false;
  S.background.set(0x87ceeb);S.fog.color.copy(S.background);S.fog.near=40;S.fog.far=150;sun.intensity=.8;hemisphere.intensity=.85;
  opponentCarrier=null;
  keeperHolding=null;
  halftimeTimer=0;restartTimer=0;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null;
  pendingGoalCrossing=null;goalLineMarker.visible=false;
  playerSetPiecePending=false;opponentSetPiecePending=false;
  tackledPossession=false;
  tacklePossessionGrace=0;
  bringBallLock=0;
  resetKeeperState(opponentKeeperState);
  resetKeeperState(playerKeeperState);
  slideTackleAnim=0;
  slideTackleRecovery=0;
  slipTimer=0;
  $('slideTackleBtn').hidden=true;
  rewardWheelOpen=false;
  $('rewardWheelOverlay').hidden=true;
  clearTimeout(wheelResultTimer);
  charging=false;
  SK=null;
  rt=0;
  scored=false;
  keys={};
  P.v.set(0,0,0);
  B.v.set(0,0,0);
  B.w.set(0,0,0);
  clearTeams();
  pm.visible=false;
  opp.visible=false;
  km.visible=false;
  ownKm.visible=false;
  bm.visible=false;
  knRay.visible=false;
  $('pwi').style.width='0';
  $('pwi').style.filter='none';
  $('titleBtn').classList.remove('visible');
  $('menu').classList.remove('hidden');
  $('formationSetup').hidden=true;
  $('skillsMenu').hidden=true;
  $('upgradeMenu').hidden=true;
  $('modeMenu').hidden=false;
  if(type===7&&!hasSecretShot())setType(0);
  refreshShotButtons();
  refreshSkillButtons();
  renderSkillsMenu();
  if(document.pointerLockElement===R.domElement)document.exitPointerLock?.();
  clearTimeout(mt);
  $('msg').style.opacity=0;
}
function clearTeams(){for(const x of [...teammates,...opponents])S.remove(x.mesh);teammates=[];opponents=[];opponentCarrier=null}
function buildTeams(){
  clearTeams();
  const ownPlayerSlot=selectedOwnFormation==='4-2-3-1'?9:8;
  const opponentStrikerSlot=selectedOpponentFormation==='4-2-3-1'?9:8;
  const ownFormation=FORMATIONS[selectedOwnFormation],opponentFormation=FORMATIONS[selectedOpponentFormation];
  const [playerX,playerZ]=ownFormation[ownPlayerSlot];
  P.home.set(playerX,0,playerZ);
  for(let i=0;i<ownFormation.length;i++){
    if(i===ownPlayerSlot)continue;
    const [x,z]=ownFormation[i],ownHome=new V(x,0,z),ownRole=z>=20?'defender':z<=-12?'striker':'midfielder';
    teammates.push({mesh:human(0xc92b38,0xf1c27d,0x20202a),p:ownHome.clone(),home:ownHome,target:ownHome.clone(),role:ownRole,v:new V(),h:Math.PI,ph:Math.random()*6,cd:0});
  }
  for(let i=0;i<opponentFormation.length;i++){
    if(i===opponentStrikerSlot)continue;
    const [x,z]=opponentFormation[i],opponentHome=new V(x,0,-z),opponentRole=z>=20?'defender':z<=-12?'striker':'midfielder';
    opponents.push({mesh:human(0x2157ce,0xd9a77b,0x20202a),p:opponentHome.clone(),home:opponentHome,target:opponentHome.clone(),role:opponentRole,pressTimer:0,v:new V(),h:0,ph:Math.random()*6,cd:0});
  }
  const [opponentX,opponentZ]=opponentFormation[opponentStrikerSlot];
  O.home.set(opponentX,0,-opponentZ);
  O.p.copy(O.home);
  O.target.copy(O.home);
  O.pressTimer=0;
  O.challenging=false;
}
function cameraGroundDirection(){
  C.updateMatrixWorld(true);
  const direction=C.getWorldDirection(new V());
  direction.y=0;
  return direction.lengthSq()>.001?direction.normalize():fwd(cy);
}
function playerHasBall(){
  if(mode==='match'&&(keeperHolding||opponentCarrier&&B.p.distanceTo(opponentCarrier.p)<1))return false;
  const teammateHasBall=mode==='match'&&teammates.some(player=>B.p.y<.45&&B.p.distanceTo(player.p)<.65);
  return !teammateHasBall&&B.p.y<1.6&&B.p.distanceTo(P.p)<1.25;
}
function updatePassButton(){
  const button=$('passButton');
  if(!button)return;
  button.hidden=!gameStarted||rewardWheelOpen||mode==='freeplay'&&practiceEditing;
  button.textContent=mode==='match'&&!playerHasBall()?'Ask for Ball':'P · Pass';
  button.disabled=slipTimer>0||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete);
}
function askForBall(){
  if(mode!=='match'||askForBallCooldown>0||halftimeTimer>0||restartTimer>0||scored||matchComplete)return;
  askForBallTimer=6;askForBallCooldown=1.25;
  msg('ASKED FOR THE BALL!',750);
}
function passAction(){
  if(mode==='match'&&!playerHasBall()){askForBall();return}
  askForBallTimer=0;
  passBall();
}
$('passButton').addEventListener('click',passAction);
function passBall(){
  if(slipTimer>0||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete))return;
  if(B.p.distanceTo(P.p)>2.3||B.p.y>1.6){msg('Get closer to the ball',650);return}
  const direction=cameraGroundDirection(),facing=Math.atan2(direction.x,direction.z);
  let receiver=null,bestLane=2.4;
  if(mode==='match'){
    for(const teammate of teammates){
      const offset=teammate.p.clone().sub(B.p),distanceAhead=offset.dot(direction);
      const lateral=Math.abs(direction.x*offset.z-direction.z*offset.x);
      if(distanceAhead>.5&&distanceAhead<34&&lateral<bestLane){receiver=teammate;bestLane=lateral}
    }
    if(receiver)markOffside(receiver,'player',B.p,ownAttackDirection);
    else{offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null}
  }
  lastTouchTeam='player';lastTouchByPlayer=false;bringBallLock=0;playerSetPiecePending=false;
  tackledPossession=false;tacklePossessionGrace=0;P.h=facing;
  B.v.copy(direction).multiplyScalar(Math.min(18,13.5*(1+upgradeLevel('passing')*.04)));
  B.v.y=.12;B.cd=.35;B.kn=0;B.knBudget=0;
  msg('PASS!',550);
}

// shooting
function shoot(pow){
  if(slipTimer>0||SK||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete))return;
  const over=pow>1.02;
  pow=Math.min(1,pow);
  const d=B.p.clone().sub(P.p);
  d.y=0;
  if(d.length()>2.3||B.p.y>1.6){msg('Too far from the ball',700);return}
  const foot=shotFoot(),typeLevel=upgradeLevel('shot_'+type);
  if(type!==0&&typeLevel===0){
    charging=false;
    P.kick=0;
    P.v.multiplyScalar(.25);
    slipTimer=SLIP_DURATION;
    B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.cd=.25;
    msg('Untrained shot — you lose your footing!',850);
    return;
  }
  pendingGoalCrossing=null;bringBallLock=0;tackledPossession=false;tacklePossessionGrace=0;playerSetPiecePending=false;P.kickFoot=foot;
  offsidePlayer=null;offsideTeam=null;lastTouchTeam='player';lastTouchByPlayer=true;
  const f=fwd(cy),l=UP.clone().cross(f),curlFootScale=foot===mainFoot?1:.4+weakFootLevel()*.12,curlLevelScale=(1+typeLevel*.08)*curlFootScale;
  let sp=8+pow*14,el=.12,off=0,w=new V(),kn=0,S2=16+pow*14;
  switch(type){
    case 1:{
      const distToGoal=Math.max(0,Math.min(1,(HZ-B.p.z*ownAttackDirection)/(HZ*2)));
      sp*=1.14*(1+distToGoal*.12);el=.12;w.copy(l).multiplyScalar(5*(1+typeLevel*.08));break;
    }
    case 2:off=-.34;el=.2;w.copy(UP).multiplyScalar(S2*CURL_SPIN_MULTIPLIER*curlLevelScale);sp*=1.04;break;
    case 3:off=.34;el=.2;w.copy(UP).multiplyScalar(-S2*CURL_SPIN_MULTIPLIER*curlLevelScale);sp*=1.04;break;
    case 4:sp*=.96;el=.13;kn=1;w.set(0,0,0);break;
    case 5:sp*=.85;el=.42;w.copy(l).multiplyScalar(28*(1+typeLevel*.08));sp*=1.02;break;
    case 6:sp*=.65;el=.62+typeLevel*.02;w.copy(l).multiplyScalar(-18);break;
    case 7:sp*=1.05;el=.18;kn=1;w.copy(l).multiplyScalar(S2*1.1);break;
  }
  const lf=1-(pit-.05)/1.05;
  el=Math.min(1.2,Math.max(.02,el*(.3+lf*1.7)));
  if(over){el=Math.min(1.35,el+.3);sp*=1.04}
  sp*=1+upgradeLevel('shotSpeed')*.04+typeLevel*.05;
  const accuracy=Math.min(5,upgradeLevel('accuracy')),aimError=(Math.random()-.5)*.18*(1-accuracy/5);
  const dir=f.clone().addScaledVector(l,off).applyAxisAngle(UP,aimError).normalize();
  B.v.copy(dir).multiplyScalar(sp*Math.cos(el));B.v.y=sp*Math.sin(el);B.w.copy(w);B.kn=kn;B.t=0;B.ph=[Math.random()*6,Math.random()*6,Math.random()*6];B.fq=[2.5+Math.random()*4,5+Math.random()*5,3+Math.random()*5,7+Math.random()*5];B.amp=.8+Math.random()*.8;B.jt=.1;
  if(kn){B.knRayOrigin.copy(B.p);B.knRayDir.copy(dir);B.knRayDir.y=0;B.knRayDir.normalize();B.knSide.set(-B.knRayDir.z,0,B.knRayDir.x);B.knBudget=.16+pow*.3;B.knInitialBudget=B.knBudget;B.knGrowth=.025;B.knOffset=0;B.knTarget=(Math.random()-.5)*B.knBudget;B.knChange=.16+Math.random()*.24;B.knImpulse=(Math.random()-.5)*1.2;B.knSideSpeed=(Math.random()<.5?-1:1)*(.7+Math.random()*1.5);B.knSideStrength=(.8+pow*.8)*(1+typeLevel*.08);B.knVertical=(Math.random()-.5)*.6}else{B.knBudget=0;B.knOffset=0;B.knTarget=0}
  B.p.y=Math.max(B.p.y,.25);B.cd=.6;P.kick=.42;P.kickDuration=.42;
  $('spd').textContent=TYPES[type]+' · '+Math.round(sp*3.6)+' km/h · '+foot+' foot · loft '+Math.round(el*57.3)+'°';
}
// skills
function skill(id){if(slipTimer>0)return;if(playerSetPiecePending){msg('Play the set piece first',650);return}if(SK&&SK.id==='step'&&id==='step'){SK.double=true;msg('Double step-over queued',500);return}if(SK||scored)return;if(B.p.distanceTo(P.p)>2.6){msg('Get closer to the ball',700);return}
const s=SKD[id];if(!isSkillUnlocked(s)){msg('Unlock at Star '+s.unlock+' in the Skills Menu',900);return}bringBallLock=0;tackledPossession=false;tacklePossessionGrace=0;SK={id,s,t:0,spin:0,phase:0,double:false,foot:mainFoot==='right'?1:0,upgradeLevel:upgradeLevel('skill_'+id)};msg(s.n+'!',700)}
function tackle(){
  if(slipTimer>0)return;
  if(playerSetPiecePending){msg('Play the set piece first',650);return}
  if(mode!=='match'){msg('No opponent in Freeplay',650);return}
  if(tackleCd>0||SK||scored)return;
  const target=[O,...opponents]
    .filter(player=>player.p.distanceTo(P.p)<2.1)
    .sort((a,b)=>{
      if(a===opponentCarrier)return -1;
      if(b===opponentCarrier)return 1;
      const aHasBall=B.p.distanceTo(a.p)<1.35;
      const bHasBall=B.p.distanceTo(b.p)<1.35;
      return (a.p.distanceTo(P.p)-(aHasBall?1.5:0))-(b.p.distanceTo(P.p)-(bHasBall?1.5:0));
    })[0];
  if(!target){tackleCd=.65;msg('No opponent in tackle range',650);return}

  tackleAnim=.42;
  const toTarget=target.p.clone().sub(P.p);
  toTarget.y=0;
  const distance=toTarget.length();
  toTarget.normalize();
  const facing=fwd(P.h).dot(toTarget);
  const closingSpeed=P.v.dot(toTarget);
  const ballDistance=B.p.distanceTo(target.p);
  const hasBall=target===opponentCarrier||ballDistance<1.25&&B.p.y<.8;
  const targetToPlayer=P.p.clone().sub(target.p).normalize();
  const fromBehind=fwd(target.h).dot(targetToPlayer)<-.35;
  const inWindow=distance>.45&&distance<1.5&&hasBall&&!fromBehind&&facing>.6&&P.v.length()>2&&closingSpeed>1.5;

  if(!inWindow){
    tackleCd=1.3;
    P.v.addScaledVector(fwd(P.h),1.1);
    target.v.addScaledVector(toTarget,1.8);
    const reason=!hasBall?'Wait for the ball to be exposed':fromBehind?'Too risky from behind':facing<=.6?'Approach from the front or side':distance>=1.5?'Too early — close the distance':'Mistimed tackle — approach with speed';
    msg(reason,850);
    return;
  }

  tackleCd=.72;
  if(target===opponentCarrier)opponentCarrier=null;
  target.v.addScaledVector(toTarget,4.5);
  target.p.addScaledVector(toTarget,.35);
  const dir=fwd(P.h);
  B.p.set(P.p.x+dir.x*.62,.22,P.p.z+dir.z*.62);
  B.v.copy(P.v).multiplyScalar(.35).addScaledVector(dir,3.2);
  B.v.y=.12;B.cd=.25;B.kn=0;B.knBudget=0;target.cd=.85;bringBallLock=0;tackledPossession=true;tacklePossessionGrace=1.8;
  msg('CLEAN TIMED TACKLE!',800);
}
$('tackleBtn').onclick=tackle;
function slideTackle(){
  if(slipTimer>0)return;
  if(playerSetPiecePending){msg('Play the set piece first',650);return}
  if(mode!=='match'){msg('Slide tackle is available in 11v11',650);return}
  if(slideTackleCd>0||slideTackleAnim>0||SK||scored)return;

  const forward=fwd(P.h);
  const target=[O,...opponents]
    .filter(player=>player.p.distanceTo(P.p)<2.7)
    .sort((a,b)=>{
      if(a===opponentCarrier)return -1;
      if(b===opponentCarrier)return 1;
      return a.p.distanceTo(P.p)-b.p.distanceTo(P.p);
    })[0];
  const toTarget=target?target.p.clone().sub(P.p):new V();
  toTarget.y=0;
  const distance=toTarget.length();
  if(distance>.001)toTarget.normalize();
  const hasBall=target&&(target===opponentCarrier||B.p.distanceTo(target.p)<1.25&&B.p.y<.85);
  const facing=target?forward.dot(toTarget):0;
  const targetToPlayer=target?P.p.clone().sub(target.p).normalize():new V();
  const fromBehind=target&&fwd(target.h).dot(targetToPlayer)<-.35;
  const clean=target&&distance>.55&&distance<2.05&&hasBall&&!fromBehind&&facing>.35&&P.v.length()>2.2;

  slideTackleAnim=.62;
  slideTackleCd=clean?3.2:fromBehind?4.1:3.1;
  slideTackleRecovery=clean?.38:fromBehind?1.15:.85;
  P.v.multiplyScalar(.45).addScaledVector(forward,5.2);

  if(!clean){
    msg(fromBehind?'Slide from behind — no clean tackle':target?'Slide missed — recover!':'No opponent in slide range',850);
    return;
  }

  if(target===opponentCarrier)opponentCarrier=null;
  target.v.addScaledVector(toTarget,3.8);
  target.p.addScaledVector(toTarget,.45);
  B.p.set(P.p.x+forward.x*.62,.22,P.p.z+forward.z*.62);
  B.v.copy(P.v).multiplyScalar(.25).addScaledVector(forward,2.4);
  B.v.y=.12;B.cd=.25;B.kn=0;B.knBudget=0;
  bringBallLock=0;tackledPossession=true;tacklePossessionGrace=1.8;
  msg('CLEAN SLIDE TACKLE!',850);
}
$('slideTackleBtn').onclick=slideTackle;
function bringBall(){if(slipTimer>0)return;if(mode!=='freeplay'){msg('Ball reset is Freeplay only',650);return}const front=fwd(P.h);B.p.set(P.p.x+front.x*.48,.22,P.p.z+front.z*.48);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.cd=.25;scored=false;rt=0;SK=null;tackledPossession=false;tacklePossessionGrace=0;P.v.set(0,0,0);charging=false;bringBallLock=1.1;knRay.visible=false;bm.position.copy(B.p);msg('BALL AT FEET',650)}
$('bringBallBtn').onclick=bringBall;
function formationTarget(player,own){
  const attackDirection=own?ownAttackDirection:-ownAttackDirection;
  const ballProgress=Math.max(-8,Math.min(8,B.p.z*attackDirection*.18));
  return new V(
    player.home.x+(B.p.x-player.home.x)*.18,
    0,
    player.home.z+attackDirection*ballProgress+(B.p.z-player.home.z)*.06
  );
}
function smoothTarget(player,desired,dt,speed,deadZone){
  const offset=desired.clone().sub(player.target);
  offset.y=0;
  const distance=offset.length();
  if(distance<=deadZone)return;
  const step=Math.min(distance-deadZone,speed*dt);
  player.target.addScaledVector(offset,step/distance);
}
function updateTeams(dt){
  O.passCd=Math.max(0,O.passCd-dt);
  opponentShotCooldown=Math.max(0,opponentShotCooldown-dt);
  const playerHasBall=B.p.distanceTo(P.p)<1.8&&B.p.y<1.6;
  const threat=playerHasBall?P.p:opponentCarrier?opponentCarrier.p:B.p;
  const opponentAttackDirection=-ownAttackDirection;
  const lastDefender=opponents
    .filter(player=>player.role==='defender')
    .reduce((last,player)=>!last||player.home.z*opponentAttackDirection<last.home.z*opponentAttackDirection?player:last,null);
  const candidates=[O,...opponents].filter(player=>player!==lastDefender);
  for(const player of candidates)player.pressTimer=Math.max(0,player.pressTimer-dt);
  const urgency=playerSetPiecePending||opponentCarrier?0:2;
  const scorePress=player=>{
    const roleWeight=player.role==='striker'?-7:player.role==='midfielder'?0:6;
    return player.p.distanceTo(threat)+roleWeight;
  };
  const pressers=candidates
    .filter(player=>player.pressTimer>0)
    .sort((a,b)=>scorePress(a)-scorePress(b))
    .slice(0,urgency);
  while(pressers.length<urgency){
    const next=candidates
      .filter(player=>!pressers.includes(player))
      .sort((a,b)=>scorePress(a)-scorePress(b))[0];
    if(!next)break;
    next.pressTimer=2.4;
    pressers.push(next);
  }
  const activePressers=new Set(pressers);
  const ownChasers=playerSetPiecePending||opponentSetPiecePending?[]:opponentCarrier
    ?teammates.slice().sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p)).slice(0,2)
    :playerHasBall?[]:teammates.slice().sort((a,b)=>a.p.distanceTo(B.p)-b.p.distanceTo(B.p)).slice(0,2);
  const pressTarget=player=>{
    const rank=pressers.indexOf(player);
    if(rank<=0)return new V(threat.x,0,threat.z);
    const side=player.p.x<threat.x?-1:1;
    return new V(Math.max(-25,Math.min(25,threat.x+side*4.5)),0,threat.z+3.5);
  };
  for(const player of [O,...opponents])player.challenging=activePressers.has(player);
  const opponentTarget=opponentCarrier===O
    ?new V(Math.max(-18,Math.min(18,O.p.x*.65)),0,Math.max(-HZ+7,Math.min(HZ-7,O.p.z+opponentAttackDirection*12)))
    :opponentCarrier?new V(opponentCarrier.p.x+(O.p.x<0?-5:5),0,Math.max(-HZ+8,Math.min(HZ-8,opponentCarrier.p.z+opponentAttackDirection*9)))
    :O.challenging?pressTarget(O):formationTarget(O,false);
  smoothTarget(O,opponentTarget,dt,opponentCarrier===O?10:O.challenging?8:2.8,opponentCarrier===O?.25:O.challenging?.45:1.6);

  const all=[...teammates,...opponents];
  for(const t of all){
    t.cd=Math.max(0,t.cd-dt);
    const own=teammates.includes(t);
    const goalZ=own?ownAttackDirection*HZ:-ownAttackDirection*HZ;
    const isCarrier=own&&B.p.distanceTo(t.p)<.65&&B.p.y<.45;

    if(isCarrier&&t.cd<=0&&!playerSetPiecePending){
      lastTouchTeam='player';lastTouchByPlayer=false;
      const goal=new V(0,0,goalZ);
      const toGoal=goal.sub(t.p);
      const dist=toGoal.length();
      const nearestOpponent=opponents.reduce((n,o)=>Math.min(n,o.p.distanceTo(t.p)),99);
      const requestedPass=askForBallTimer>0&&P.p.distanceTo(t.p)<28&&!isOffsidePosition(P,'player',B.p,ownAttackDirection);
      if(requestedPass){
        markOffside(P,'player',B.p,ownAttackDirection);
        const pass=P.p.clone().addScaledVector(P.v,.25).sub(B.p);pass.y=0;
        if(pass.lengthSq()>.01){
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+pass.length()*.18));
          B.v.y=.12;B.cd=.4;askForBallTimer=0;msg('TEAMMATE PASSES TO YOU!',750);
        }
      }else if(dist<20&&nearestOpponent>2.8){
        B.v.copy(toGoal.normalize()).multiplyScalar(10+Math.min(6,dist*.18));
        B.v.y=.22;
        B.cd=.4;
      }else{
        const mate=teammates.filter(x=>x!==t).sort((a,b)=>a.p.distanceTo(t.p)-b.p.distanceTo(t.p))[0];
        if(mate){
          markOffside(mate,'player',B.p,ownAttackDirection);
          lastTouchTeam='player';lastTouchByPlayer=false;
          B.v.copy(mate.p.clone().sub(B.p).normalize()).multiplyScalar(11);
          B.cd=.4;
        }
      }
      t.cd=1.2;
    }else{
      const challenging=!own&&activePressers.has(t);
      const chasing=own&&ownChasers.includes(t);
      let desired=formationTarget(t,own);
      if(own&&ownChasers.includes(t)){
        const chaseRank=ownChasers.indexOf(t);
        const chaseTarget=opponentCarrier?opponentCarrier.p:B.p;
        const side=t.p.x<chaseTarget.x?-1:1;
        const chaseOffset=chaseRank===0?new V():opponentCarrier?new V(side*2.5,0,1.8):new V(side*.55,0,-.25);
        desired=chaseTarget.clone().addScaledVector(B.v,.12).add(chaseOffset);
      }else if(!own&&opponentCarrier&&t!==opponentCarrier){
        const lane=t.p.x<opponentCarrier.p.x?-1:1;
        desired=new V(
          Math.max(-20,Math.min(20,opponentCarrier.p.x+lane*5)),
          0,
          Math.max(-HZ+8,Math.min(HZ-8,opponentCarrier.p.z+opponentAttackDirection*(t.role==='striker'?11:6)))
        );
      }else if(!own&&activePressers.has(t)){
        desired=pressTarget(t);
      }else if(!own&&t===lastDefender&&playerHasBall){
        const goalSide=P.p.clone().lerp(new V(0,0,-ownAttackDirection*HZ),.22);
        desired.lerp(goalSide,.55);
      }
      const carrying=!own&&t===opponentCarrier;
      if(chasing||challenging)t.target.copy(desired);
      else smoothTarget(t,desired,dt,carrying?10:2.8,carrying?.25:1.6);
      const d=t.target.clone().sub(t.p);
      const pressureChasing=chasing||challenging;
      const chaseDistance=t.p.distanceTo(opponentCarrier?opponentCarrier.p:B.p);
      const speedCap=carrying?9.2:chasing?8.2:challenging?8.1:own?5.4:5.8;
      const speed=pressureChasing&&chaseDistance>1.3?speedCap:Math.min(speedCap,Math.max(3.2,d.length()*1.8));
      const velocity=d.length()>.08?d.normalize().multiplyScalar(speed):new V();
      t.v.lerp(velocity,Math.min(1,(carrying?5.2:pressureChasing?5.5:3.2)*dt));
      t.p.addScaledVector(t.v,dt);
      if(t.v.length()>.2)t.h=Math.atan2(t.v.x,t.v.z);

      const tackleRange=!own&&activePressers.has(t)?1.3:own&&opponentCarrier?0:ownChasers.includes(t)?1.2:.82;
      if(t.p.distanceTo(B.p)<tackleRange&&B.p.y<.55&&t.cd<=0&&t!==opponentCarrier&&!(playerSetPiecePending||opponentSetPiecePending)&&!(!own&&tackledPossession&&tacklePossessionGrace>0)){
        if(!own){
          tackledPossession=false;
          tacklePossessionGrace=0;
          opponentCarrier=t;
          lastTouchTeam='opponent';lastTouchByPlayer=false;
          t.cd=.35;
          B.cd=.2;
        }else{
          if(opponentCarrier&&t.p.distanceTo(opponentCarrier.p)<1.35){
            opponentCarrier=null;
            lastTouchTeam='player';lastTouchByPlayer=false;
            B.p.set(t.p.x,.22,t.p.z+ownAttackDirection*.5);
            B.v.set(P.v.x,0,ownAttackDirection*6);
            B.cd=.35;
          }
          const nearby=opponents.reduce((n,o)=>Math.min(n,o.p.distanceTo(t.p)),99);
          if(nearby>3){
            lastTouchTeam='player';lastTouchByPlayer=false;
            B.v.copy(new V(0,0,ownAttackDirection*HZ).sub(B.p).normalize()).multiplyScalar(10);
            B.v.y=.15;
            B.cd=.4;
          }else{
            const mate=teammates.filter(x=>x!==t).sort((a,b)=>a.p.distanceTo(t.p)-b.p.distanceTo(t.p))[0];
            if(mate){
              markOffside(mate,'player',B.p,ownAttackDirection);
              lastTouchTeam='player';lastTouchByPlayer=false;
              B.v.copy(mate.p.clone().sub(B.p).normalize()).multiplyScalar(9);
              B.cd=.4;
            }
          }
        }
        t.cd=1.15;
      }

      // AI skill-move animations when dribbling into pressure: brief move, then retain ball control.
      if(own&&t.p.distanceTo(B.p)<.85&&opponents.some(o=>o.p.distanceTo(t.p)<2.1)&&t.cd<=0){
        t.cd=2.2;
        const skill=Math.random();
        t.mesh.torso.rotation.z=skill<.5?.35:-.35;
        t.mesh.lL.rotation.x=skill<.5?-.8:.7;
        t.mesh.lR.rotation.x=skill<.5?.65:-.8;
        B.p.set(t.p.x,skill<.18?.5:.22,t.p.z+.42);
        B.v.copy(t.v);
        B.cd=.2;
      }
    }
  }
  for(const t of all){
    t.ph+=t.v.length()*dt*2;
    const sw=Math.sin(t.ph*2),a=Math.min(1,t.v.length()/5);
    t.mesh.position.set(t.p.x,0,t.p.z);
    t.mesh.rotation.y=t.h;
    t.mesh.lL.rotation.x=sw*.7*a;
    t.mesh.lR.rotation.x=-sw*.7*a;
    t.mesh.aL.rotation.x=-sw*.4*a;
    t.mesh.aR.rotation.x=sw*.4*a;
    t.mesh.torso.position.y=1.2+Math.max(0,Math.cos(t.ph*2))*.04*a;
  }
}

function chooseOpponentPassReceiver(carrier,attackDirection,forwardOnly=false){
  const attackers=[O,...opponents];
  const defenders=[P,...teammates];
  const candidates=attackers.filter(player=>player!==carrier&&player.p.distanceTo(carrier.p)<34&&!isOffsidePosition(player,'opponent',B.p,attackDirection));
  const forward=candidates.filter(player=>(player.p.z-carrier.p.z)*attackDirection>1.5);
  const pool=forwardOnly?forward:(forward.length?forward:candidates);
  return pool.sort((a,b)=>{
    const score=player=>{
      const progress=(player.p.z-carrier.p.z)*attackDirection;
      const space=defenders.reduce((nearest,defender)=>Math.min(nearest,defender.p.distanceTo(player.p)),Infinity);
      return player.p.distanceTo(carrier.p)-Math.min(12,progress)*.3-Math.min(7,space)*.35;
    };
    return score(a)-score(b);
  })[0]||null;
}
function updateOpponentAttack(){
  if(bringBallLock>0||tackledPossession||keeperHolding||playerSetPiecePending)return;
  const attackers=[O,...opponents];
  if(opponentCarrier&&!attackers.includes(opponentCarrier))opponentCarrier=null;
  if(opponentCarrier){
    if(opponentSetPiecePending){
      opponentSetPiecePending=false;
      const direction=-ownAttackDirection,receiver=chooseOpponentPassReceiver(opponentCarrier,direction)||attackers.filter(player=>player!==opponentCarrier).sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p))[0];
      if(receiver){
        markOffside(receiver,'opponent',B.p,direction);
        const pass=receiver.p.clone().addScaledVector(receiver.v,.3).sub(B.p);pass.y=0;
        if(pass.lengthSq()>.01){
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+pass.length()*.18));
          B.v.y=.16;B.cd=.35;B.kn=0;lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;msg('OPPOSITION PLAYS THE RESTART!',650);return;
        }
      }
      const kickDirection=new V(0,0,direction);
      B.v.copy(kickDirection).multiplyScalar(15);B.v.y=.2;B.cd=.35;lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;return;
    }
    const defender=[P,...teammates].sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p))[0];
    if(defender&&defender.p.distanceTo(opponentCarrier.p)<.5){
      const carrier=opponentCarrier;
      opponentCarrier=null;
      lastTouchTeam='player';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
      B.p.set(carrier.p.x,.22,carrier.p.z+ownAttackDirection*.5);
      B.v.set(P.v.x,0,ownAttackDirection*6);
      B.cd=.35;
      msg('BALL WON!',550);
      return;
    }
    const opponentDirection=-ownAttackDirection;
    const attackProgress=opponentCarrier.p.z*opponentDirection;
    if(attackProgress>=30&&attackProgress<50&&opponentShotCooldown<=0){
      const keeper=playerKeeperState;
      const targetX=keeper.x>=0?-GW*.78:GW*.78;
      const target=new V(targetX,1.05,opponentDirection*HZ);
      const shot=target.sub(B.p).normalize();
      lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
      B.v.copy(shot).multiplyScalar(20);
      B.w.set(0,0,0);
      B.cd=.65;
      B.kn=0;
      opponentShotCooldown=3.2;
      opponentCarrier=null;
      msg('OPPOSITION SHOT!',650);
      return;
    }
    const defenders=[P,...teammates];
    const nearestDefender=defenders.reduce((distance,player)=>Math.min(distance,player.p.distanceTo(opponentCarrier.p)),Infinity);
    const passCooldown=opponentCarrier===O?O.passCd:opponentCarrier.cd;
    if(nearestDefender<4.2&&passCooldown<=0){
      const receiver=chooseOpponentPassReceiver(opponentCarrier,opponentDirection,true);
      if(receiver&&receiver.p.distanceTo(opponentCarrier.p)<26){
        const pass=receiver.p.clone().sub(B.p);pass.y=0;
        const distance=pass.length();
        if(distance>.1){
          markOffside(receiver,'opponent',B.p,opponentDirection);
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+distance*.16));B.v.y=.12;B.cd=.35;B.kn=0;
          if(opponentCarrier===O)O.passCd=1.5;else opponentCarrier.cd=1.5;
          lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;msg('OPPOSITION PASS!',500);return;
        }
      }
    }
    const front=fwd(opponentCarrier.h);
    lastTouchTeam='opponent';lastTouchByPlayer=false;
    B.p.set(opponentCarrier.p.x+front.x*.58,.22,opponentCarrier.p.z+front.z*.58);
    B.v.copy(opponentCarrier.v);
    B.cd=.2;
    B.kn=0;
    return;
  }
  if(B.p.y>.9||B.v.length()>9)return;
  const nearest=attackers
    .map(player=>({player,distance:player.p.distanceTo(B.p)}))
    .sort((a,b)=>a.distance-b.distance)[0];
  if(nearest&&nearest.distance<1.3){
    opponentCarrier=nearest.player;
    opponentCarrier.target.copy(opponentCarrier.p);
    lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
  }
}

function skillUpdate(dt){if(!SK)return;const s=SK.s,hf=fwd(P.h),hr=new V(-hf.z,0,hf.x);SK.t+=dt;const t=SK.t,u=Math.min(1,t/s.dur),ease=x=>x*x*(3-2*x);let ox=0,oz=.52,by=.22,bodyYaw=0,lean=0,legL=0,legR=0,armL=0,armR=0;
// Each move uses a staged ball path and a matching body animation.
if(SK.id==='step'){const q=ease(u),side=SK.foot===0?1:-1;ox=side*(.34*Math.sin(Math.PI*q));oz=.46+.10*Math.sin(Math.PI*q);bodyYaw=-side*.38*Math.sin(Math.PI*q);legL=side===1?-.9:.32;legR=side===1?.32:-.9;armL=-.48;armR=.48;lean=.08+.04*Math.sin(Math.PI*q)}
else if(SK.id==='roul'){const a=2*Math.PI*ease(u);SK.spin=a;ox=Math.sin(a)*.45;oz=.48+Math.cos(a)*.18;bodyYaw=a;legL=Math.sin(a)*.85;legR=-Math.sin(a)*.85;armL=Math.cos(a)*.8;armR=-Math.cos(a)*.8;lean=.12}
else if(SK.id==='rain'){// realistic rainbow: heel drag, scoop with the back foot, flick over the head
if(u<.32){const q=ease(u/.32);oz=.38-.24*q;by=.22;ox=-.10;legL=-.25;legR=.75*q;lean=.12;bodyYaw=-.12;armL=.35;armR=-.45;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}
else if(u<.62){const q=ease((u-.32)/.30);oz=.20+.18*q;by=.22+1.15*q;ox=.10;legL=-.4-.8*q;legR=1.1;lean=-.12;bodyYaw=.18;armL=.85;armR=-.95;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}
else{const q=(u-.62)/.38,arc=Math.sin(Math.PI*q);oz=.38+.48*q;by=1.37+.42*arc;ox=.08*Math.sin(Math.PI*q);legL=-.8;legR=.45;lean=-.16;bodyYaw=.22;armL=1.05;armR=-1.15;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}}
else if(SK.id==='drag'){const pull=u<.42?ease(u/.42):1-ease((u-.42)/.58);oz=.55-.38*pull;ox=-.08;bodyYaw=-.35*pull;legL=-.8*pull;legR=.5*pull;armL=.65;armR=-.65;lean=.18}
else if(SK.id==='elas'){const side=SK.foot===0?1:-1;const out=u<.28?u/.28:1;const snap=u<.28?0:u<.58?(u-.28)/.30:1;const exit=u<.58?0:(u-.58)/.42;ox=side*(u<.28?.42*out:u<.58?.42-.78*ease(snap):-.36+.58*ease(exit));oz=.48+(u>.58?.18*ease(exit):0);bodyYaw=u<.28?-side*.35:u<.58?side*.55:-side*.25;legL=side*(u<.28?-.85:u<.58?.65:-.25);legR=-legL*.8;armL=-side*.75;armR=side*.75;lean=.12}
else if(SK.id==='pop'){by=.22+Math.sin(Math.PI*u)*.48;oz=.48+u*.35;legL=-.8;legR=.65;armL=1;armR=-1;lean=-.12}
else if(SK.id==='croq'){const q=u<.5?ease(u/.5):ease((u-.5)/.5);ox=(u<.5?-.38:.38)*(1-q*.65);oz=.48+.14*Math.sin(Math.PI*u);legL=u<.5?-.9:.25;legR=u<.5?.25:-.9;bodyYaw=(u<.5?-.45:.45);armL=.6;armR=-.6;lean=.1}
else if(SK.id==='fake'){const q=u<.35?ease(u/.35):ease((u-.35)/.65);ox=u<.35?.28*q:-.28*(1-q);oz=.5;legL=u<.35?-1.1:.2;legR=u<.35?.2:-.8;lean=.16;armL=.5;armR=-.5}
else if(SK.id==='heel'){const flick=1.1*Math.sin(Math.PI*u);oz=.45-.25*Math.sin(Math.PI*u);by=.22+Math.sin(Math.PI*u)*.55;legL=SK.foot===0?flick:-.65;legR=SK.foot===1?flick:-.65;lean=-.1;armL=.8;armR=-.8}
else if(SK.id==='som'){// forward step, foot scoop, flick over head, then smooth 180-degree turn
if(!SK.startP){SK.startP=P.p.clone();SK.startH=P.h;SK.forward=fwd(SK.startH);SK.side=new V(-SK.forward.z,0,SK.forward.x);SK.stepDist=1.05;}
const base=SK.startP,fh=SK.forward,sd=SK.side;
if(u<.28){const q=ease(u/.28);P.p.copy(base).addScaledVector(fh,SK.stepDist*q);oz=.30+.24*q;by=.22+.20*q;legL=-.35-1.05*q;legR=.28;lean=.14*q;bodyYaw=-.1;armL=.4;armR=-.3;B.p.copy(base).addScaledVector(fh,.32+.25*q).setY(by);}
else if(u<.55){const q=ease((u-.28)/.27);P.p.copy(base).addScaledVector(fh,SK.stepDist);oz=.55+.36*q;by=.42;legL=-1.35;legR=.35;lean=.12;bodyYaw=-.05;armL=.75;armR=-.5;B.p.copy(base).addScaledVector(fh,.58+.45*q).setY(by);}
else{const q=(u-.55)/.45,arc=Math.sin(Math.PI*q);P.p.copy(base).addScaledVector(fh,SK.stepDist);const turn=ease(Math.min(1,q));P.h=SK.startH+Math.PI*turn;oz=1.03-.95*q;by=.42+1.65*arc;ox=.08*Math.sin(Math.PI*q);legL=-1.1+.3*q;legR=.65;lean=-.18+.18*q;bodyYaw=.12;armL=1.05;armR=-1.1;B.p.copy(base).addScaledVector(fh,1.03-.95*q).addScaledVector(sd,ox).setY(by);}
}
if(SK.id!=='som'&&SK.id!=='rain')B.p.set(P.p.x+hr.x*ox+hf.x*oz,by,P.p.z+hr.z*ox+hf.z*oz);B.v.copy(P.v);B.w.set(0,0,0);B.cd=.15;pm.lL.rotation.x=legL;pm.lR.rotation.x=legR;pm.aL.rotation.x=armL;pm.aR.rotation.x=armR;pm.torso.rotation.x=lean;pm.torso.rotation.z=bodyYaw;pm.rotation.y=P.h+SK.spin;pm.rotation.z=bodyYaw*.35;
if(t>=s.dur){if(SK.id==='step'&&SK.double){SK.double=false;SK.t=0;SK.phase=0;SK.foot=1-SK.foot;return}if(SK.id==='som'){P.p.copy(SK.startP).addScaledVector(SK.forward,SK.stepDist);P.h=SK.startH+Math.PI;P.v.copy(SK.forward).multiplyScalar(-1.1);const catchF=fwd(P.h);B.p.set(P.p.x+catchF.x*.48,.22,P.p.z+catchF.z*.48);B.v.copy(P.v);B.cd=.25}else if(SK.id==='rain'){const catchF=fwd(P.h);B.p.set(P.p.x+catchF.x*.48,.22,P.p.z+catchF.z*.48);B.v.copy(P.v);B.cd=.25}else{B.p.set(P.p.x+hf.x*.48,.22,P.p.z+hf.z*.48);B.v.copy(P.v);B.cd=.25}if(SK.upgradeLevel>0){P.v.addScaledVector(fwd(P.h),SK.upgradeLevel*.24);B.v.copy(P.v)}B.w.set(0,0,0);B.kn=0;SK=null}}
function oppositeTeam(team){return team==='player'?'opponent':'player'}
function formatMatchClock(seconds){
  const minute=Math.min(90,Math.floor(seconds/60));
  return minute+'′';
}
function isOffsidePosition(receiver,team,ballPosition,attackDirection){
  const defenders=team==='player'?[...opponents,O]:[...teammates,P];
  const keeper=team==='player'?opponentKeeperState:playerKeeperState;
  const line=defenders.map(player=>player.p.z*attackDirection).concat(keeperGoalZ(keeper)*attackDirection).sort((a,b)=>b-a)[1];
  const progress=receiver.p.z*attackDirection;
  return progress>0&&progress>ballPosition.z*attackDirection&&progress>line;
}
function markOffside(receiver,team,ballPosition,attackDirection){
  if(offsideExemptTeam===team){offsideExemptTeam=null;offsidePlayer=null;offsideTeam=null;return}
  offsidePlayer=isOffsidePosition(receiver,team,ballPosition,attackDirection)?receiver:null;
  offsideTeam=offsidePlayer?team:null;
}
function awardRestart(team,type,x=B.p.x,z=B.p.z){
  restartTeam=team;restartSpot=new V(Math.max(-HX+.7,Math.min(HX-.7,x)),0,Math.max(-HZ+.7,Math.min(HZ-.7,z)));
  offsideExemptTeam=type==='THROW-IN'||type==='GOAL KICK'||type==='CORNER'?team:null;
  playerSetPiecePending=false;opponentSetPiecePending=false;SK=null;charging=false;P.kick=0;P.v.set(0,0,0);
  restartTimer=1.5;opponentCarrier=null;keeperHolding=null;offsidePlayer=null;offsideTeam=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;scored=false;
  lastTouchByPlayer=false;
  B.p.set(restartSpot.x,.22,restartSpot.z);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.cd=.5;
  msg(type+' · '+(team==='player'?'YOUR BALL':'OPPOSITION BALL'),1200);
}
function startRestart(){
  if(!restartSpot)return;
  const {x,z}=restartSpot;
  if(restartTeam==='player'){
    P.p.set(x,0,z-ownAttackDirection*.58);P.v.set(0,0,0);P.h=ownAttackDirection<0?Math.PI:0;bringBallLock=0;playerSetPiecePending=true;
    B.p.set(x,.22,z);
  }else{
    const opponentDirection=-ownAttackDirection;
    O.p.set(x,0,z-opponentDirection*.58);O.v.set(0,0,0);O.h=opponentDirection<0?Math.PI:0;O.target.copy(O.p);
    B.p.set(x,.22,z);opponentCarrier=O;opponentSetPiecePending=true;
  }
  lastTouchTeam=restartTeam;lastTouchByPlayer=false;restartSpot=null;restartTimer=0;
}
function handleEndLineOut(side){
  const attackingTeam=side===ownAttackDirection?'player':'opponent';
  if(lastTouchTeam===attackingTeam){
    awardRestart(oppositeTeam(attackingTeam),'GOAL KICK',0,side*(HZ-GOAL_AREA_DEPTH));
  }else{
    const cornerX=(B.p.x<0?-1:1)*(HX-.8);
    awardRestart(attackingTeam,'CORNER',cornerX,side*(HZ-.8));
  }
}
function checkOffsideInvolvement(){
  if(!offsidePlayer||offsidePlayer.p.distanceTo(B.p)>1.05||B.p.y>2)return;
  const team=offsideTeam;
  awardRestart(oppositeTeam(team),'OFFSIDE — FREE KICK',B.p.x,B.p.z);
}
function swapEnds(){
  SK=null;charging=false;P.kick=0;
  ownAttackDirection*=-1;
  for(const player of [...teammates,...opponents]){
    player.p.z*=-1;player.home.z*=-1;player.target.z*=-1;player.v.z*=-1;player.h+=Math.PI;
  }
  O.p.z*=-1;O.home.z*=-1;O.target.z*=-1;O.v.z*=-1;O.h+=Math.PI;
  P.p.z*=-1;P.home.z*=-1;P.v.z*=-1;P.h+=Math.PI;P.h=(P.h%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
  O.v.set(0,0,0);P.v.set(0,0,0);for(const player of [...teammates,...opponents])player.v.set(0,0,0);
  B.p.set(0,.22,0);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;
  keeperHolding=null;resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);
  matchHalf=2;matchClock=MATCH_HALF_SECONDS;kickoffTeam='opponent';offsideExemptTeam='opponent';opponentCarrier=null;
  O.p.set(0,0,ownAttackDirection*.58);O.h=-ownAttackDirection<0?Math.PI:0;O.target.copy(O.p);opponentCarrier=O;opponentSetPiecePending=true;playerSetPiecePending=false;
  restartSpot=null;restartTimer=0;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null;
  halftimeTimer=3;msg('HALF-TIME · SWITCHING SIDES',2200);
}
function finishMatch(mercyRule=false){
  if(matchComplete)return;
  matchComplete=true;
  awardMatchRewards();
  if(score>opponentScore){
    const wins=Number(localStorage.getItem('ss3d_wins')||0)+1;
    localStorage.setItem('ss3d_wins',wins);
    refreshSkillButtons();renderSkillsMenu();
    msg(mercyRule?'MERCY RULE — YOU WIN!':'FULL TIME — YOU WIN!',1800);
    spinRewardWheel();
  }else{
    msg(score===opponentScore?'FULL TIME — DRAW':mercyRule?'MERCY RULE — MATCH LOST':'FULL TIME — MATCH LOST',2600);
    showPostMatchSummary();
  }
}
function updateMatchClock(dt){
  if(mode!=='match'||matchComplete||scored||halftimeTimer>0||restartTimer>0)return;
  matchClock=Math.min(MATCH_DURATION_SECONDS,matchClock+dt*MATCH_CLOCK_RATE);
  $('matchClock').textContent=formatMatchClock(matchClock);
  if(matchHalf===1&&matchClock>=MATCH_HALF_SECONDS)swapEnds();
  else if(matchClock>=MATCH_DURATION_SECONDS)finishMatch();
}
function registerGoal(playerScored){
  const playerScoredByUser=mode==='match'&&playerScored&&lastTouchByPlayer;
  if(playerScoredByUser)matchPlayerGoals++;
  if(playerScoredByUser&&pendingGoalCrossing&&
    GW-Math.abs(pendingGoalCrossing.x)<=PERFECT_TOP_BINS_POST_MARGIN&&GH-pendingGoalCrossing.y<=PERFECT_TOP_BINS_BAR_MARGIN){
    matchPerfectTopBins++;
  }
  lastTouchByPlayer=false;
  if(pendingGoalCrossing){
    goalLineMarker.position.set(
      pendingGoalCrossing.x,
      pendingGoalCrossing.y,
      pendingGoalCrossing.z+Math.sign(pendingGoalCrossing.z)*.18
    );
    goalLineMarker.visible=true;
  }
  pendingGoalCrossing=null;
  scored=true;
  playerSetPiecePending=false;opponentSetPiecePending=false;
  tackledPossession=false;
  tacklePossessionGrace=0;
  kickoffTeam=playerScored?'opponent':'player';
  if(playerScored){
    score++;$('sc').textContent=score;msg('GOAL!',2200);
  }else{
    opponentScore++;$('oppSc').textContent=opponentScore;msg('OPPOSITION GOAL!',2200);
  }
  if(mode==='match'&&Math.abs(score-opponentScore)>=MERCY_GOAL_DIFFERENCE){finishMatch(true);return}
  rt=2.6;
}
// physics
function step(dt){
const b=B;
if(keeperHolding)return;
const previous=b.p.clone(),sp=b.v.length();
b.cd-=dt;const fl=b.kn&&b.p.y>.3;b.v.y-=9.8*dt*(fl?.5:1);const drag=fl ? .0025 : b.p.y>.3 ? .0065 : .011;b.v.addScaledVector(b.v,-drag*sp*dt);
if(b.p.y>.3){b.v.add(new V().crossVectors(b.w,b.v).multiplyScalar(.005*dt));b.w.multiplyScalar(1-.12*dt);
if(b.kn&&sp>6){
// Low-spin knuckle physics: intermittent, alternating lateral forces rather than a sustained curve.
b.t+=dt;b.knChange-=dt;if(b.knChange<=0){b.knSideSpeed=(Math.random()<.5?-1:1)*(2+Math.random()*4.5);b.knImpulse=(Math.random()-.5)*(2.5+Math.random()*4);b.knVertical=(Math.random()-.5)*(2+Math.random()*4);b.knChange=.12+Math.random()*.24;}
const rel=b.p.clone().sub(b.knRayOrigin),sidePos=rel.dot(b.knSide),lateralVel=b.v.dot(b.knSide),travel=Math.max(0,rel.dot(b.knRayDir));b.knBudget=b.knInitialBudget+travel*b.knGrowth;
// Small, alternating lateral impulses keep the flight generally straight but unpredictable.
const envelope=Math.max(0,1-Math.abs(sidePos)/b.knBudget);
const sideAccel=(b.knSideSpeed*.32+b.knImpulse*Math.sin(b.t*7.1+b.ph[0])*envelope);
b.v.addScaledVector(b.knSide,sideAccel*dt*b.knSideStrength);
b.v.y+=b.knVertical*Math.sin(b.t*11.3+b.ph[1])*dt*.35;
// Boundary gradually widens with distance; it still constrains the ball to its intended corridor.
const predictedSide=sidePos+lateralVel*dt;if(Math.abs(predictedSide)>b.knBudget){b.v.addScaledVector(b.knSide,-Math.sign(predictedSide)*Math.min(12,(Math.abs(predictedSide)-b.knBudget)*12)*dt);}

}}
b.p.addScaledVector(b.v,dt);
if(!scored&&Math.abs(previous.z)<=HZ&&Math.abs(b.p.z)>HZ){
  const goalZ=Math.sign(b.p.z)*HZ;
  const crossingT=(goalZ-previous.z)/(b.p.z-previous.z);
  const crossingX=previous.x+(b.p.x-previous.x)*crossingT;
  const crossingY=Math.max(.22,previous.y+(b.p.y-previous.y)*crossingT);
  if(Math.abs(crossingX)<GW-.1&&crossingY>=0&&crossingY<GH-.1){
    pendingGoalCrossing={x:crossingX,y:crossingY,z:goalZ};
  }
}
if(b.kn&&b.p.y>.3){const relNow=b.p.clone().sub(b.knRayOrigin),sideNow=relNow.dot(b.knSide),travelNow=Math.max(0,relNow.dot(b.knRayDir));b.knBudget=b.knInitialBudget+travelNow*b.knGrowth;if(Math.abs(sideNow)>b.knBudget){b.p.addScaledVector(b.knSide,Math.sign(sideNow)*(b.knBudget-Math.abs(sideNow)));const lateral=b.v.dot(b.knSide);if(Math.sign(lateral)===Math.sign(sideNow))b.v.addScaledVector(b.knSide,-lateral*.65);}}
if(b.p.y<=.22){b.p.y=.22;if(b.v.y<0){b.kn=0;if(b.v.y<-1.5){b.v.x*=.88;b.v.z*=.88;b.w.multiplyScalar(.6)}b.v.y*=-.62;if(b.v.y<1)b.v.y=0}
if(b.v.y===0){const k=Math.exp(-.45*dt);b.v.x*=k;b.v.z*=k;b.w.lerp(b.v.clone().cross(UP).divideScalar(.22),Math.min(1,6*dt))}}
if(mode==='match'&&!scored&&Math.abs(b.p.x)>HX&&Math.abs(b.p.z)<HZ){
  const awarded=oppositeTeam(lastTouchTeam);
  awardRestart(awarded,'THROW-IN',Math.sign(b.p.x)*(HX-.7),b.p.z);
  return;
}
if(mode!=='match'&&Math.abs(b.p.x)>HX){b.p.x=Math.sign(b.p.x)*HX;b.v.x*=-.5;b.kn=0}
if(!scored&&Math.abs(b.p.z)>HZ){
const side=Math.sign(b.p.z),goalZ=side*HZ,mouth=Math.abs(b.p.x)<GW-.1&&b.p.y<GH-.1;
if(mouth){if(Math.abs(b.p.z)>HZ+.3)registerGoal(mode!=='match'||side===ownAttackDirection)}
else{
const px=Math.sign(b.p.x||1)*GW;
if(Math.abs(b.p.y-GH)<.3&&Math.abs(b.p.x)<GW){b.v.y=(b.p.y>GH?1:-1)*Math.abs(b.v.y)*.6;b.v.z*=-.7;b.kn=0;b.p.y=GH+(b.p.y>GH?.3:-.3);msg('Crossbar!',800)}
else if(Math.hypot(b.p.x-px,b.p.z-goalZ)<.3&&b.p.y<GH){const nx=b.p.x-px,nz=b.p.z-goalZ,l=Math.hypot(nx,nz)||1;b.p.x=px+nx/l*.3;b.p.z=goalZ+nz/l*.3;const dn=b.v.x*nx/l+b.v.z*nz/l;if(dn<0){b.kn=0;b.v.x-=1.6*dn*nx/l;b.v.z-=1.6*dn*nz/l}msg('Off the post!',800)}
else if(mode==='match'){handleEndLineOut(side);return}
else{b.p.z=goalZ;b.v.z=-side*Math.abs(b.v.z)*.5;b.kn=0}
}}
if(scored){if(Math.abs(b.p.x)>GW-.2){b.p.x=Math.sign(b.p.x)*(GW-.2);b.v.x*=-.2}if(b.p.z<-HZ-2.8){b.p.z=-HZ-2.8;b.v.z*=-.15;b.v.x*=.5}if(b.p.z>HZ+2.8){b.p.z=HZ+2.8;b.v.z*=-.15;b.v.x*=.5}if(b.p.y>GH-.2){b.p.y=GH-.2;b.v.y*=-.2}}
// Both sides defend their own goal with the same keeper logic.
if(keeperEnabled&&!scored){
  const keepers=mode==='match'?[opponentKeeperState,playerKeeperState]:[opponentKeeperState];
  for(const keeper of keepers){
    const goalZ=keeperGoalZ(keeper);
    const travel=b.p.clone().sub(previous),travelSq=travel.lengthSq();
    const keeperCenter=new V(keeper.x,1.05,keeper.z);
    const contactTime=travelSq?Math.max(0,Math.min(1,keeperCenter.clone().sub(previous).dot(travel)/travelSq)):0;
    const contact=previous.clone().addScaledVector(travel,contactTime);
    const speed=b.v.length(),groundPickup=contact.y<.48&&speed<12;
    if(keeper.cooldown<=0&&b.v.z*goalZ>0&&Math.abs(contact.x-keeper.x)<.88+keeper.dive*.25&&contact.y>-.35&&contact.y<2.25&&Math.abs(contact.z-keeper.z)<.72){
      const catchChance=groundPickup?0.58:speed<22?0.38:0.2;
      if(Math.random()<catchChance){
        keeperHolding=keeper;keeper.holdTimer=1;
        b.p.set(keeper.x,.72,keeper.z-Math.sign(goalZ)*.65);b.v.set(0,0,0);b.w.set(0,0,0);b.kn=0;
        keeper.cooldown=.8;lastTouchTeam=keeper.team;lastTouchByPlayer=false;
        msg(groundPickup?'KEEPER GATHERS!':'CLEAN CATCH!',900);
      }else if(keeper.dive>.15&&Math.random()<.72){
        const side=Math.sign(contact.x||((Math.random()<.5)?-1:1));
        const timeToLine=Math.max(.16,Math.abs((goalZ-contact.z)/(b.v.z||1)));
        const outsidePost=side*(GW+.75);
        b.p.copy(contact);
        b.v.x=Math.max(-50,Math.min(50,(outsidePost-contact.x)/timeToLine));
        b.v.z=Math.sign(goalZ)*Math.max(4,Math.abs(b.v.z)*.3);
        b.v.y=Math.max(2.2,Math.abs(b.v.y)*.55);b.kn=0;keeper.cooldown=.55;
        lastTouchTeam=keeper.team;if(keeper.team==='player')lastTouchByPlayer=false;
        msg('DIVING SAVE — PUSHED WIDE!',950);
      }else{
        b.p.copy(contact);
        b.v.x+=(contact.x-keeper.x)*3+(Math.random()-.5)*2;
        b.v.z=-Math.sign(goalZ)*(Math.abs(b.v.z)*.45+3);
        b.v.y=Math.abs(b.v.y)*.5+1.2;b.kn=0;keeper.cooldown=.45;lastTouchTeam=keeper.team;if(keeper.team==='player')lastTouchByPlayer=false;
        msg('KEEPER PARRY!',850);
      }
    }
  }
}
resolvePracticeItemCollisions();
// player contact
if(!SK&&bringBallLock<=0&&!tackledPossession){const dx=b.p.x-P.p.x,dz=b.p.z-P.p.z,dl=Math.hypot(dx,dz);if(dl<.5&&b.p.y<.7){const nx=dx/(dl||1),nz=dz/(dl||1);b.p.x=P.p.x+nx*.5;b.p.z=P.p.z+nz*.5;
const vn=(b.v.x-P.v.x)*nx+(b.v.z-P.v.z)*nz;if(vn<0){b.v.x-=nx*vn*1.45;b.v.z-=nz*vn*1.45;b.kn=0;b.knBudget=0}}
const hs=P.v.length();if(b.cd<=0&&hs>.25&&b.p.y<.42&&dl<1.85&&Math.hypot(b.v.x-P.v.x,b.v.z-P.v.z)<11){const hf=fwd(P.h),s2=Math.min(1,hs/9.5),td=.38+s2*.2+.42*Math.max(0,1-(dAcc%1)*2.2),tx=P.p.x+hf.x*td,tz=P.p.z+hf.z*td,kk=Math.min(1,(16-s2*5)*dt*Math.min(1,.35+(dAcc%1)*3));b.v.x+=((P.v.x+(tx-b.p.x)*9)-b.v.x)*kk;b.v.z+=((P.v.z+(tz-b.p.z)*9)-b.v.z)*kk;
// Firmer FIFA-style touch: pull the ball toward a near-foot target without hard teleporting it.
const targetX=P.p.x+hf.x*(.42+s2*.12),targetZ=P.p.z+hf.z*(.42+s2*.12),pull=Math.min(1,13*dt);b.v.x+=(targetX-b.p.x)*pull*5;b.v.z+=(targetZ-b.p.z)*pull*5;}}}
// input
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(!lk()&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){try{R.domElement.requestPointerLock?.()}catch(_){}}if(e.code==='KeyI'&&mode==='freeplay'){setPracticeEditing(!practiceEditing);e.preventDefault()}if(e.code=='Space'&&slipTimer<=0){charging=true;charge=performance.now();e.preventDefault()}if(e.code==='KeyK'&&jumpCooldown<=0&&!SK&&slipTimer<=0&&!playerSetPiecePending){jumpV=5.2;jumpCooldown=.65}
if(e.code==='Escape'&&gameStarted){showTitleScreen();e.preventDefault()}
const m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6,Digit8:7}[e.code];if(m!==undefined)setType(m);
for(const[id,s]of Object.entries(SKD))if(e.code=='Key'+s.k)skill(id);if(e.code=='KeyR')reset();if(e.code=='KeyT')bringBall();if(e.code=='KeyF')tackle();if(e.code=='KeyJ')slideTackle();if(e.code=='KeyP')passAction();if(e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='Space'&&charging){charging=false;if(slipTimer<=0)shoot(Math.min(1.38,Math.max(.15,1+(performance.now()-charge-650)/400)));$('pwi').style.width='0';$('pwi').style.filter='none'}});
let pit=.68,mouseSensitivity=.0019;const lk=()=>document.pointerLockElement===R.domElement;R.domElement.addEventListener('click',event=>{if(!gameStarted)return;if(mode==='freeplay'&&practiceEditing){placeOrMovePracticeItem(event);return}if(!lk())R.domElement.requestPointerLock?.()});addEventListener('mousemove',e=>{if(lk()){cy-=e.movementX*mouseSensitivity;pit=Math.max(.08,Math.min(1.12,pit+e.movementY*mouseSensitivity));}else if(e.buttons===1){cy-=e.movementX*.003;pit=Math.max(.08,Math.min(1.12,pit+e.movementY*.003));}});
function reset(){
  const kickoffZ=mode==='match'?-ownAttackDirection*.58:10,ballZ=mode==='match'?0:7;
  keeperHolding=null;
  P.p.set(0,0,kickoffZ);P.v.set(0,0,0);P.h=ownAttackDirection<0?Math.PI:0;
  O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;opponentCarrier=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;
  B.p.set(0,.22,ballZ);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.knOffset=0;knRay.visible=false;goalLineMarker.visible=false;pendingGoalCrossing=null;scored=false;lastTouchByPlayer=false;SK=null;tackleCd=0;tackleAnim=0;slideTackleCd=0;slideTackleAnim=0;slideTackleRecovery=0;slipTimer=0;restartTimer=0;restartSpot=null;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null;playerSetPiecePending=false;opponentSetPiecePending=false;
  resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);cy=P.h;
}
function restartAfterGoal(){
  const concededTo=kickoffTeam;
  if(mode==='freeplay'&&freeplayKeepPositionAfterGoal){
    const front=fwd(P.h);
    B.p.set(P.p.x+front.x*.48,.22,P.p.z+front.z*.48);
    B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.knOffset=0;B.cd=.25;
    P.v.set(0,0,0);P.kick=0;SK=null;charging=false;keeperHolding=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;scored=false;pendingGoalCrossing=null;knRay.visible=false;
    msg('BALL AT FEET — KEEP SHOOTING',1100);
    return;
  }
  reset();
  if(mode!=='match')return;
  buildTeams();
  if(concededTo==='opponent'){
    const opponentDirection=-ownAttackDirection;
    O.p.set(0,0,-opponentDirection*.58);O.h=opponentDirection<0?Math.PI:0;O.v.set(0,0,0);O.target.copy(O.p);
    B.p.set(0,.22,0);opponentCarrier=O;opponentSetPiecePending=true;offsideExemptTeam='opponent';
  }else{
    P.p.set(0,0,-ownAttackDirection*.58);P.h=ownAttackDirection<0?Math.PI:0;P.v.set(0,0,0);
    B.p.set(0,.22,0);bringBallLock=0;playerSetPiecePending=true;offsideExemptTeam='player';
  }
}
// loop
let last=performance.now(),ph=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000);last=now;tackleCd=Math.max(0,tackleCd-dt);tackleAnim=Math.max(0,tackleAnim-dt);slideTackleCd=Math.max(0,slideTackleCd-dt);slideTackleAnim=Math.max(0,slideTackleAnim-dt);slideTackleRecovery=Math.max(0,slideTackleRecovery-dt);askForBallTimer=Math.max(0,askForBallTimer-dt);askForBallCooldown=Math.max(0,askForBallCooldown-dt);const slideButton=$('slideTackleBtn');slideButton.disabled=mode!=='match'||slideTackleCd>0;const slideLabel=slideTackleCd>0?'J · Slide ('+slideTackleCd.toFixed(1)+'s)':'J · Slide Tackle';if(slideButton.textContent!==slideLabel)slideButton.textContent=slideLabel;jumpCooldown=Math.max(0,jumpCooldown-dt);jumpV-=9.8*dt;jumpY=Math.max(0,jumpY+jumpV*dt);if(jumpY===0)jumpV=0;bringBallLock=Math.max(0,bringBallLock-dt);tacklePossessionGrace=Math.max(0,tacklePossessionGrace-dt);if(tacklePossessionGrace===0)tackledPossession=false;if((bringBallLock>0||tackledPossession)&&!SK){const bf=fwd(P.h);B.p.set(P.p.x+bf.x*.48,.22,P.p.z+bf.z*.48);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.cd=.15;}
slipTimer=Math.max(0,slipTimer-dt);
if(!gameStarted||rewardWheelOpen){R.render(S,C);return}
if(mode==='match'){
  if(halftimeTimer>0){
    halftimeTimer=Math.max(0,halftimeTimer-dt);
    if(halftimeTimer===0){B.p.set(0,.22,0);B.v.set(0,0,0);opponentCarrier=O;lastTouchTeam='opponent';lastTouchByPlayer=false}
  }
  if(restartTimer>0){restartTimer=Math.max(0,restartTimer-dt);if(restartTimer===0)startRestart()}
  updateMatchClock(dt);
}
const playStopped=mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete);
if(keys.KeyQ||keys.ArrowLeft)cy+=2*dt;if(keys.KeyE||keys.ArrowRight)cy-=2*dt;
const f=fwd(cy),r=new V(-f.z,0,f.x),iz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),ix=(keys.KeyD?1:0)-(keys.KeyA?1:0);
const dir=f.clone().multiplyScalar(iz).addScaledVector(r,ix);if(slipTimer>0||playStopped||playerSetPiecePending)dir.set(0,0,0);const isMoving=dir.lengthSq()>0;if(isMoving)dir.normalize();
const staminaCap=maxSprintStamina(),staminaLevel=Math.min(5,upgradeLevel('stamina')),sprinting=(keys.ShiftLeft||keys.ShiftRight)&&isMoving&&sprintStamina>0&&slipTimer<=0;
if(sprinting)sprintStamina=Math.max(0,sprintStamina-dt*28*(1-staminaLevel*.08));else sprintStamina=Math.min(staminaCap,sprintStamina+dt*(18+staminaLevel*2));
$('staminaFill').style.width=(sprintStamina/staminaCap*100)+'%';
if(slipTimer>0)P.v.multiplyScalar(Math.exp(-8*dt));else if(slideTackleAnim>0)P.v.multiplyScalar(Math.exp(-.6*dt));else{const runSpeed=6.2*(1+upgradeLevel('runSpeed')*.04),sprintSpeed=9.5*(1+upgradeLevel('runSpeed')*.045),spd=(sprinting?sprintSpeed:runSpeed)*(charging?.6:1)*(slideTackleRecovery>0?.62:1);P.v.lerp(dir.multiplyScalar(spd),Math.min(1,(SK?2.5:8)*dt))}
if(playStopped){P.v.set(0,0,0);O.v.set(0,0,0);for(const player of [...teammates,...opponents])player.v.set(0,0,0)}else{P.p.addScaledVector(P.v,dt);P.p.x=Math.max(-HX,Math.min(HX,P.p.x));P.p.z=Math.max(-HZ+.5,Math.min(HZ,P.p.z))}
if(mode==='freeplay'){O.v.set(0,0,0);O.tackleCd=0;O.p.set(999,0,999);opp.visible=false;}
// Match bots: position, press, tackle, occasionally perform a move, and choose pass/shot by geometry.
if(mode==='match'&&!playStopped){updateTeams(dt);O.tackleCd=Math.max(0,O.tackleCd-dt);if(opponentSetPiecePending){O.v.set(0,0,0);O.target.copy(O.p)}const od=O.target.clone().sub(O.p);od.y=0;const odist=od.length(),oSpeed=Math.min(opponentCarrier===O?9.4:O.challenging?8.2:6.3,odist*1.8);O.v.lerp(odist>.08?od.normalize().multiplyScalar(oSpeed):new V(),Math.min(1,(opponentCarrier===O?5.2:4)*dt));O.p.addScaledVector(O.v,dt);if(O.v.length()>.2)O.h=Math.atan2(O.v.x,O.v.z);if(O.challenging&&B.p.distanceTo(O.p)<1.3&&B.p.y<.65&&O.tackleCd<=0&&!(tackledPossession&&tacklePossessionGrace>0)){tackledPossession=false;tacklePossessionGrace=0;opponentCarrier=O;lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;O.tackleCd=.45;B.cd=.2;}updateOpponentAttack()}
const hs=P.v.length();let ta=hs>.5?Math.atan2(P.v.x,P.v.z):P.h;if(charging)ta=cy;
if(!SK||SK.id!='drag'){const dd=Math.atan2(Math.sin(ta-P.h),Math.cos(ta-P.h));if(!SK||SK.id=='step'||SK.id=='elas'||SK.id=='pop'||SK.id=='rain')P.h+=dd*Math.min(1,12*dt)}
if(charging){const elapsed=now-charge,normal=650,overWindow=400,p=Math.min(1.38,elapsed/normal);const width=elapsed<=normal?(elapsed/normal)*72:72+Math.min(28,(elapsed-normal)/overWindow*28);$('pwi').style.width=Math.min(100,width)+'%';$('pwi').style.background=elapsed<=normal?'linear-gradient(90deg,#4ade80,#facc15)':'linear-gradient(90deg,#ef4444,#ff1717,#fff000)';$('pwi').style.filter=elapsed>normal?'brightness(1.5) saturate(2) drop-shadow(0 0 4px #ff2222)':'none';if(elapsed>normal&&elapsed-dt*1000<=normal)msg('OVERCHARGE — DANGER!',900)}
if(!playStopped)skillUpdate(dt);if(!playStopped&&!playerSetPiecePending&&jumpY>.55&&B.p.y>1.45&&B.p.y<2.65&&Math.hypot(B.p.x-P.p.x,B.p.z-P.p.z)<1.05){tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;const hf=fwd(P.h);B.v.set(hf.x*6.8,2.2,hf.z*6.8);B.cd=.35;B.kn=0;lastTouchTeam='player';lastTouchByPlayer=true;msg('HEADER!',500);jumpY=0;jumpV=0;}if(!playStopped&&!playerSetPiecePending&&!SK&&slipTimer<=0&&hs>.4){dAcc+=hs*dt/1.7;if(Math.floor(dAcc)!=lastT){lastT=Math.floor(dAcc);if(B.p.distanceTo(P.p)<1.4&&B.p.y<.4&&B.cd<=0){B.v.addScaledVector(fwd(P.h),1+hs*.28);P.kick=.25;P.kickDuration=.25;P.kickFoot=mainFoot;lastTouchTeam='player';lastTouchByPlayer=true}}}
if(!playStopped){for(let i=0;i<3;i++){step(dt/3);if(restartTimer>0||scored)break}if(mode==='match')checkOffsideInvolvement()}
if(rt>0){rt-=dt;if(rt<=0){if(matchComplete)showTitleScreen();else restartAfterGoal()}}
// Both goalkeepers read shots and commit after a short reaction delay.
if(keeperEnabled){
  updateKeeperState(opponentKeeperState,dt);
  if(mode==='match')updateKeeperState(playerKeeperState,dt);
}
// visuals
ph+=hs*dt*(hs>7?2.8:1.9);const a=Math.min(1,hs/6),cad=ph*2.15,sw=Math.sin(cad),stride=Math.sin(cad),lift=Math.max(0,Math.cos(cad));pm.lL.rotation.x=sw*(hs>7?1.05:.72)*a;pm.lR.rotation.x=-sw*(hs>7?1.05:.72)*a;pm.lL.rotation.z=-.035*a;pm.lR.rotation.z=.035*a;pm.aL.rotation.x=-sw*.58*a;pm.aR.rotation.x=sw*.58*a;pm.torso.rotation.x=-.08*a+(charging?.18:0);pm.torso.position.y=1.2+lift*.045*a;pm.torso.rotation.z=Math.sin(ph)*.035*a;
if(P.kick>0){P.kick=Math.max(0,P.kick-dt);const phase=1-P.kick/P.kickDuration,swing=Math.sin(Math.PI*Math.min(1,phase)),left=P.kickFoot==='right';(left?pm.lL:pm.lR).rotation.x=-1.85*swing;(left?pm.lR:pm.lL).rotation.x=.24*swing;pm.aL.rotation.x-=.3*swing;pm.aR.rotation.x+=.3*swing;pm.torso.rotation.x+=.1*swing}if(tackleAnim>0&&!SK){const q=tackleAnim/.42;pm.lL.rotation.x=-1.3*q;pm.lR.rotation.x=1.05*q;pm.torso.rotation.x=.45*q;pm.aL.rotation.x=-1.2*q;pm.aR.rotation.x=-1.2*q;pm.position.y=-.12*q}
pm.position.set(P.p.x,jumpY,P.p.z);let sy=0,yy=jumpY;if(SK){sy=SK.spin;pm.lL.rotation.x=Math.sin(SK.t*28);pm.lR.rotation.x=Math.cos(SK.t*28);if(SK.id=='rain')yy=Math.sin(Math.PI*SK.t/SK.s.dur)*.45}
pm.position.y=yy;pm.rotation.y=P.h+sy;pm.rotation.z=SK&&SK.id=='step'?Math.sin(SK.t*22)*.15:0;
if(slideTackleAnim>0&&!SK){const progress=1-slideTackleAnim/.62;pm.position.y=jumpY-.38*(1-progress);pm.torso.rotation.x=.92;pm.rotation.z=.36*Math.sin(Math.PI*progress);pm.lL.rotation.x=-1.35;pm.lR.rotation.x=.45;pm.aL.rotation.x=-.95;pm.aR.rotation.x=.9}
if(slipTimer>0&&!SK){
  const progress=1-slipTimer/SLIP_DURATION;
  const fall=progress<.22?Math.sin(progress/.22*Math.PI/2):progress<.78?1:Math.cos((progress-.78)/.22*Math.PI/2);
  pm.position.y=jumpY-.5*fall;
  pm.torso.rotation.x=.9*fall;
  pm.rotation.z=.55*fall;
  pm.lL.rotation.x=-1.15*fall;pm.lR.rotation.x=.7*fall;
  pm.aL.rotation.x=-1.1*fall;pm.aR.rotation.x=-1.1*fall;
}
// Opponent running cycle and facing.
O.ph+=O.v.length()*dt*1.9;const oa=Math.min(1,O.v.length()/4.3),osw=Math.sin(O.ph*2);opp.position.set(O.p.x,0,O.p.z);opp.rotation.y=O.h;opp.lL.rotation.x=osw*.7*oa;opp.lR.rotation.x=-osw*.7*oa;opp.aL.rotation.x=-osw*.45*oa;opp.aR.rotation.x=osw*.45*oa;opp.torso.rotation.x=-.06*oa;opp.torso.position.y=1.2+Math.max(0,Math.cos(O.ph*2))*.04*oa;
bm.position.copy(B.p);const wl=B.w.length();if(wl>1e-3)bm.rotateOnWorldAxis(B.w.clone().normalize(),wl*dt);
tr.copyWithin(0,3);const bs=B.v.length(),n=TN-1;if(bs>4&&B.p.y>.3||bs>12){tr[n*3]=B.p.x;tr[n*3+1]=B.p.y;tr[n*3+2]=B.p.z}else for(let i=0;i<TN;i++){tr[i*3]=B.p.x;tr[i*3+1]=B.p.y;tr[i*3+2]=B.p.z}tg.attributes.position.needsUpdate=true;
// Power-scaled knuckle corridor ray: its thickness is the allowed sideways travel.
if(charging&&type===4){const power=Math.min(1.35,(now-charge)/1200),rayDir=fwd(cy),rayLen=22,rad=.035+Math.min(1,power)*.22;knRay.visible=true;knRay.scale.set(rad,rayLen,rad);knRay.position.set(B.p.x+rayDir.x*rayLen*.5,B.p.y+rayLen*.5,B.p.z+rayDir.z*rayLen*.5);knRay.quaternion.setFromUnitVectors(new V(0,1,0),new V(rayDir.x,0,rayDir.z).normalize());}else knRay.visible=false;
const camDist=8.0,camHeight=5.2,aimDist=5.5,aimHeight=1.1+Math.sin(pit)*.35;const cp=new V(P.p.x-f.x*Math.cos(pit)*camDist,1+Math.sin(pit)*camHeight,P.p.z-f.z*Math.cos(pit)*camDist);C.position.lerp(cp,1-Math.exp(-5.5*dt));const aim=new V(P.p.x+f.x*aimDist,aimHeight,P.p.z+f.z*aimDist);if(!C.userData.aim)C.userData.aim=aim.clone();C.userData.aim.lerp(aim,1-Math.exp(-7*dt));C.lookAt(C.userData.aim);
updatePassButton();R.render(S,C)}
requestAnimationFrame(frame);msg('Choose a mode to start',3000);
