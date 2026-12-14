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
let practiceObjects=[],practiceItemType=null,practiceSelectedObject=null,practicePlacementRotation=0,practiceEditing=false,practiceToolbarHideTimer=0;
const practicePointer=new V(),practiceRaycaster=new THREE.Raycaster();
const practiceItemNames={cone:'Cone',mannequin:'Mannequin','rebound':'Rebound board',goal:'Practice goal'};
// humans
function human(col,skin,legcol=0x1a1a2e){const g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7});
const add=(geo,mt,x,y,z,p)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);return o};
g.torso=new THREE.Group();g.torso.position.set(0,1.2,0);g.add(g.torso);g.kitMesh=add(new THREE.BoxGeometry(.5,.65,.28),m(col),0,0,0,g.torso);add(new THREE.SphereGeometry(.17,12,10),m(skin),0,.52,0,g.torso);
const mk=(x,y,h,w,c,isLeg=false)=>{
  const pv=new THREE.Group();pv.position.set(x,y,0);g.add(pv);
  const upper=h*.56,lower=h*.44,joint=new THREE.Group();
  add(new THREE.CylinderGeometry(w*.48,w*.56,upper,10),m(c),0,-upper/2,0,pv);
  joint.position.y=-upper;pv.add(joint);
  add(new THREE.SphereGeometry(w*.55,8,6),m(c),0,0,0,joint);
  add(new THREE.CylinderGeometry(w*.42,w*.5,lower,10),m(c),0,-lower/2,0,joint);
  pv.joint=joint;
  if(isLeg){
    const foot=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.34),m(0x111827));
    foot.position.set(0,-lower+.04,.1);foot.castShadow=true;joint.add(foot);pv.foot=foot;
  }
  return pv;
};
g.lL=mk(-.12,.88,.88,.17,legcol,true);g.lR=mk(.12,.88,.88,.17,legcol,true);g.aL=mk(-.34,1.5,.6,.13,skin);g.aR=mk(.34,1.5,.6,.13,skin);S.add(g);return g}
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
