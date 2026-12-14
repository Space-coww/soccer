// state
const P={p:new V(0,0,10),home:new V(),v:new V(),h:Math.PI,ph:0,kick:0,kickDuration:.72,kickFoot:'right',kickType:0,kickPower:0},B={p:new V(0,.22,7),v:new V(),w:new V(),kn:0,t:0,cd:0,fq:[3,5,4,8],amp:1,jt:0,ph:[1,2,3],knRayOrigin:new V(),knRayDir:new V(0,0,1),knSide:new V(1,0,0),knBudget:0,knOffset:0,knTarget:0,knChange:0,volleyLift:0,volleyAge:0};
function clearVolleyMotion(){B.volleyLift=0;B.volleyAge=0}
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
let lastEventText='',lastEventTime=0;
function msg(t,ms=1200){
  if(!t)return;
  const now=performance.now();
  if(t===lastEventText&&now-lastEventTime<750)return;
  lastEventText=t;lastEventTime=now;
  const feed=$('msg'),item=document.createElement('div');
  item.className='eventFeedItem';item.textContent=t;
  feed.prepend(item);
  while(feed.children.length>4)feed.lastElementChild.remove();
  setTimeout(()=>{item.classList.add('is-leaving');setTimeout(()=>item.remove(),180)},Math.max(450,ms));
}
function clearEventFeed(){$('msg').replaceChildren();lastEventText='';lastEventTime=0}
