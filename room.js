// All room geometry is local. Coordinates in metres, Y up, Z towards the visitor.
import * as T from './assets/three.js';

const PI=Math.PI;
const views=[
  // [camera, subject, vertical field, horizontal framing]
  [[0,2.97,7.18],[0,1.91,-.34],42,0],
  [[.32,2.93,.9],[.62,2.99,-2.35],41,.19],
  [[1.45,2.45,2.46],[2.14,1.78,-.1],34,.18],
  [[-.23,2.86,1.63],[-.13,1.39,.29],35,.19],
  [[-1.16,2.08,1.38],[-.91,1.65,-.42],32,.19],
  [[-2.85,2.31,1.65],[-3.87,2.08,-1.74],47,.18],
  [[-1.68,2.32,1.94],[-1.94,1.66,.18],36,.18],
  [[2.68,2.59,.83],[3.6,2.55,-1.8],45,.14],
  [[1.21,2.06,1.32],[1.03,1.84,-.39],33,.13],
  [[-1.08,3.31,-.39],[-1.73,3.43,-2.25],38,.13],
  [[.06,2.09,4.08],[0,.65,2.32],42,.10]
];
// The room overview and the final chapter share one viewpoint.
export const shots=[0,1,7,2,8,3,4,5,6,9,10,0].map(n=>views[n]);
export const pins={
  cv:[.62,2.15,-2.21], projects:[2.22,1.98,-.01], research:[-.13,1.43,.57],
  experience:[-.88,1.92,-.41], skills:[-3.97,1.92,-1.45],contact:[-1.96,1.78,.24], education:[3.55,2.47,-1.53], resources:[-1.73,3.38,-2.15], meet:[0,.92,1.99]
};

export function buildRoom(){
  const room=new T.Group(), materials=new Map(), shapes=new Map();
  let randomSeed=7562;
  const rand=()=>((randomSeed=(randomSeed*16807)%2147483647)/2147483647);
  const ink=0x161727,walnut=0x713d24,oak=0xb87240,edge=0x42251c,brass=0xe69238,
    gold=0xffc55a,ivory=0xffedc5,red=0xd73b28,navy=0x142044,blue=0x2754c4,white=0xfffbf1;
  function group(p,x=0,y=0,z=0,angle=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g
  }
  function mat(c){
    if(materials.has(c))return materials.get(c);
    const flags=typeof c==='string', shiny=c===brass||c===gold||c===blue;
    let m=flags ? new T.MeshBasicMaterial({color:0xffffff}) :
      new T.MeshPhongMaterial({color:c,shininess:shiny?55:10,specular:shiny?0x807050:0x151215});
    if(flags)m.name=c;
    materials.set(c,m);return m;
  }
  function add(p,type,args,c,x,y,z,rx=0,ry=0,rz=0){
    const key=type.name+args.join(',');
    if(!shapes.has(key))shapes.set(key,new type(...args));
    const m=new T.Mesh(shapes.get(key),mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);
    m.castShadow=typeof c!=='string';m.receiveShadow=true;p.add(m);return m;
  }
  function box(p,c,x,y,z,w,h,d,...rot){let b=add(p,T.BoxGeometry,[1,1,1],c,x,y,z,...rot);b.scale.set(w,h,d);return b}
  function cyl(p,c,x,y,z,r,h,rt=r,rx=0,rz=0,n=28){return add(p,T.CylinderGeometry,[rt,r,h,n],c,x,y,z,rx,0,rz)}
  function ball(p,c,x,y,z,r,sy=1,sz=1){let s=add(p,T.SphereGeometry,[1,24,16],c,x,y,z);s.scale.set(r,r*sy,r*sz);return s}
  function tube(p,c,v1,v2,r){
    const a=new T.Vector3(...v1),b=new T.Vector3(...v2),mid=a.clone().lerp(b,.5);
    let o=cyl(p,c,mid.x,mid.y,mid.z,r,a.distanceTo(b),r,0,0,10);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return o
  }
  function ring(p,c,x,y,z,r,t,rx=0,ry=0){
    return add(p,T.TorusGeometry,[r,t,10,48],c,x,y,z,rx,ry,0)
  }
  function panel(p,c,x,y,z,w,h){return add(p,T.PlaneGeometry,[w,h],c,x,y,z)}
  const bookColors=[0xb13a25,0x0a3c54,0x2f5644,0x11295a,0xd69143,0xf0c89c,0x9d1f27,0x8c5031,0x35548f,0x62362e];
  function book(p,x,y,z,w,h,d,col){
    box(p,col,x,y+h/2,z,w,h,d);
    for(let f of [.16,.78,.83])box(p,brass,x,y+h*f,z+d/2+.002,w*.83,.009,.004);
  }
  // Architecture, skirting, panelled floor and kilim
  box(room,0x15295a,0,2.25,-2.58,14,8,.18);
  box(room,0x273762,-5.26,2.25,1.4,.18,8,8);
  box(room,0x15295a,5.26,2.25,1.4,.18,8,8);
  box(room,edge,0,.115,-2.41,11,.23,.11);box(room,oak,0,.225,-2.38,11,.027,.1);
  for(let j=0;j<24;j++)box(room,[0x784328,0x64311f,0x8a4929][j%3],0,-.061,-2.32+j*.39,11,.12,.388);
  box(room,0x9f261e,0,.009,2.21,5.96,.015,3.28);
  for(let i of [-1,1]){
    for(let j=0;j<5;j++){
      let c=[ivory,navy,brass,navy,ivory][j];
      box(room,c,i*(2.91-j*.056),.019,2.21,.048,.004,3.2);
      box(room,c,0,.019,2.21+i*(1.58-j*.056),5.79,.004,.043);
    }
  }
  for(let i=0;i<19;i++)box(room,i%3?0x762222:0xd35d3d,0,.019,.96+.135*i,5.29,.003,.055);
  // Shelves on the left, two banks of drawers and cloth-bound volumes
  let shelves=group(room,-3.98,0,-1.88,.21);
  box(shelves,edge,0,1.91,-.29,2,3.82,.09);
  for(let x of [-1,0,1])box(shelves,walnut,x,1.92,0,.072,3.84,.68);
  for(let j=0;j<=6;j++)box(shelves,j===6?oak:walnut,0,.1+j*.62,0,2.13,.067,.71);
  for(let j=0;j<6;j++)for(let side of [-1,1]){
    let bottom=.137+j*.62;
    if(j===2||(j===3&&side===1)){
      for(let k=0;k<3;k++)for(let dir of [-1,1]){
        const x=side*.5+dir*.233,y=bottom+.093+k*.18;
        box(shelves,oak,x,y,.045,.447,.171,.61);
        ball(shelves,brass,x,y,.374,.029)
      }
    }else if((j===4&&side===1)||j===0){
      for(let k=0;k<5;k++){
        let b=group(shelves,.5*side,bottom+.04+k*.088,.05,(rand()-.5)*.25);
        box(b,bookColors[(j+k*3)%10],0,0,0,.67,.08,.47);
        box(b,ivory,.007,0,.023,.63,.05,.44)
      }
    }else{
      for(let x=-.455;x<.355;){
        let w=.052+rand()*.066;
        book(shelves,side*.5+x+w/2,bottom,.081+rand()*.065,w-.006,.24+rand()*.256,.36,bookColors[Math.floor(rand()*10)]);
        x+=w
      }
    }
  }
  // Right-hand cabinet and hand-thrown ceramics
  const cabinet=group(room,3.68,0,-1.95,-.13);
  box(cabinet,0x92532b,0,1.99,-.32,1.72,3.98,.11);
  for(let x of [-.87,.87])box(cabinet,walnut,x,1.97,0,.1,3.94,.76);
  for(let j=0;j<5;j++)box(cabinet,oak,0,.19+.94*j,0,1.87,.076,.78);
  for(let x of [-.41,.41]){
    box(cabinet,walnut,x,.656,.04,.804,.862,.71);box(cabinet,oak,x,.656,.398,.662,.693,.026);
    ball(cabinet,brass,x*.42,.69,.45,.045)
  }
  function vase(p,x,y,z,r,c){
    ball(p,c,x,y+r,z,r,1.13);cyl(p,c,x,y+2*r,z,.69*r,r*.75,.41*r);cyl(p,brass,x,y+2.4*r,z,.48*r,.034);
  }
  vase(cabinet,.32,1.18,0,.236,0x5294cf);vase(cabinet,-.36,3.05,-.02,.22,0x167369);
  for(let j=0;j<4;j++){
    book(cabinet,-.7+j*.123,1.18,0,.111,.48+rand()*.17,.41,bookColors[j]);
    book(cabinet,.15+j*.14,3.05,0,.12,.36+rand()*.23,.38,bookColors[j+5]);
    box(cabinet,bookColors[4+j],-.35,2.18+.101*j,0,.64,.09,.49,0,rand()*.32)
  }
  // Portrait, brass trim, kite and clock
  const frame=group(room,.62,2.99,-2.4);
  box(frame,edge,0,0,-.012,1.25,1.61,.108);
  box(frame,brass,0,0,.041,1.23,1.59,.044);
  box(frame,ivory,0,0,.066,1.146,1.506,.018);
  panel(frame,'portrait',0,0,.077,1.029,1.37);
  const clock=group(room,-1.73,3.43,-2.39);
  cyl(clock,edge,0,0,0,.329,.114,.329,PI/2);
  cyl(clock,ivory,0,0,.062,.289,.02,.289,PI/2);ring(clock,brass,0,0,.083,.292,.012);
  for(let j=0;j<12;j++)box(clock,ink,.249*Math.sin(j*PI/6),.249*Math.cos(j*PI/6),.078,.015,.04,.008,0,0,-j*PI/6);
  tube(clock,ink,[0,0,.1],[.18,.1,.1],.012);tube(clock,ink,[0,0,.1],[-.102,.116,.1],.016);
  tube(clock,red,[0,0,.12],[.04,-.211,.12],.006);
  let kite=group(room,1.94,3.41,-2.37);kite.rotation.z=-.21;
  for(let i=0;i<4;i++){
    let tri=new T.BufferGeometry(),p=[0,.37,0,.3,0,0,0,-.5,0,-.3,0,0,0,.37,0];
    tri.setAttribute('position',new T.Float32BufferAttribute([0,0,0,...p.slice(i*3+3,i*3+6),...p.slice(i*3,i*3+3)],3));tri.computeVertexNormals();
    kite.add(new T.Mesh(tri,mat([red,0xffab26,0x1cbaa8,0xe66421][i])));
  }
  tube(kite,ivory,[0,-.49,0],[.13,-.68,0],.006);tube(kite,ivory,[.13,-.68,0],[-.04,-.86,0],.006);
  // Walnut desk and chair
  const desk=group(room,0,1.34,0);
  box(desk,edge,0,-.098,0,6.55,.16,1.84);box(desk,oak,0,-.025,0,6.6,.05,1.86);
  box(desk,brass,0,-.088,.928,6.54,.014,.017);
  for(let x of [-2.89,2.89])for(let z of [-.68,.68]){
    cyl(desk,walnut,x,-.667,z,.066,1.33,.118);cyl(desk,brass,x,-1.24,z,.078,.12)
  }
  for(let i=0;i<3;i++){
    box(desk,walnut,-2.63,-.365-i*.316,.017,1.15,.311,1.51);
    box(desk,oak,-2.63,-.365-i*.316,.793,1.086,.278,.06);
    box(desk,brass,-2.63,-.366-i*.316,.857,.34,.033,.071)
  }
  box(desk,walnut,.6,-.25,0,4.99,.24,1.54);
  let chair=group(room,.32,0,-1.46,-.06);
  box(chair,0x954029,0,1.41,-.27,1.03,1.48,.22,-.09);
  for(let x of [-.5,.5])box(chair,oak,x,1.17,-.281,.062,1.99,.233,-.08);
  box(chair,0x70341d,0,.68,0,1.06,.17,.87);
  // Articulated lamp
  const lamp=group(desk,-2.908,0,-.36);
  cyl(lamp,brass,0,.036,0,.216,.072,.199);cyl(lamp,ink,0,.084,0,.083,.084);
  for(let z of [-.047,.047]){
    tube(lamp,brass,[0,.097,z],[-.197,.788,z],.018);tube(lamp,brass,[-.197,.788,z],[.208,1.19,z],.018)
  }
  for(let a of [[0,.12,0],[-.197,.788,0],[.208,1.19,0]])ball(lamp,ink,...a,.065);
  let lampHead=group(lamp,.264,1.127,0);lampHead.rotation.z=.63;
  cyl(lampHead,brass,0,-.088,0,.222,.29,.104);
  cyl(lampHead,'light',0,-.236,0,.21,.009);ball(lampHead,'light',0,-.24,0,.076);
  // Typewriter with individually modelled keys, platen, carriage and paper
  const type=group(desk,-1.95,0,.175,.046);
  box(type,0x4d1314,0,.059,0,1.08,.114,.82);
  box(type,red,0,.116,.014,1.062,.113,.825);
  box(type,red,0,.24,-.185,1.034,.21,.39);
  for(let s of [-1,1])box(type,red,s*.499,.163,.156,.07,.12,.48,.199);
  box(type,0x342428,0,.181,.18,.928,.039,.445,.181);
  const keys=[];
  for(let j=0;j<4;j++)for(let i=0;i<(j===3?8:10);i++){
    let x=(i-(j===3?3.5:4.5))*.083+j*.008,z=.029+j*.084,y=.265-j*.015;
    cyl(type,ink,x,y-.021,z,.031,.046,.031,.18);
    let key=cyl(type,ivory,x,y,z,.033,.014,.033,.18,0,16);keys.push(key);
    cyl(type,ink,x,y+.008,z,.0063,.002,.0063,.18,0,6)
  }
  box(type,ivory,0,.202,.367,.48,.016,.047,.18);
  box(type,brass,0,.263,.015,.212,.039,.014);
  cyl(type,ink,0,.401,-.245,.077,1.19,.077,0,PI/2);
  for(let s of [-1,1])cyl(type,brass,s*.62,.401,-.245,.049,.068,.049,0,PI/2);
  const paper=panel(type,'paper',0,.62,-.236,.724,.459);paper.rotation.x=-.16;
  // Distinctions and a brass service bell
  for(let i=0;i<3;i++){
    let award=group(desk,-1.237+i*.353,0,-.48);
    box(award,ink,0,.049,0,.291,.093,.21);box(award,brass,0,.056,.11,.218,.042,.012);
    cyl(award,brass,0,.216,0,.045,.25,.027);
    if(i===1){
      cyl(award,gold,0,.407,0,.135,.042,.135,PI/2);
      ring(award,brass,0,.407,.025,.122,.017);
      box(award,navy,0,.407,.026,.104,.104,.015,0,0,PI/4)
    }else{
      cyl(award,i===0?0x82bbcb:brass,0,.321,0,.056,.416,.153,0,0,i===0?4:8);
      ring(award,brass,0,.516,0,.128,.01,PI/2)
    }
  }
  const notebook=group(desk,-.131,0,.29,-.14);
  box(notebook,ivory,0,.079,0,.723,.116,.87);
  for(let y of [.016,.144])box(notebook,0xa52624,0,y,0,.765,.025,.91);
  box(notebook,0x8b201b,-.37,.08,0,.046,.154,.92);
  for(let s of [-1,1]){
    box(notebook,brass,s*.331,.157,0,.006,.004,.821);
    box(notebook,brass,0,.157,s*.411,.67,.004,.006);
  }
  ring(notebook,brass,0,.158,0,.15,.007,PI/2);
  box(notebook,brass,0,.16,0,.109,.003,.109,0,.79);
  tube(notebook,ink,[.441,.023,-.32],[.494,.023,.33],.021);tube(notebook,brass,[.44,.023,-.34],[.444,.023,-.228],.025);
  const bell=group(desk,.82,0,.518);
  cyl(bell,ink,0,.026,0,.167,.051,.159);ball(bell,gold,0,.06,0,.143,.775);cyl(bell,brass,0,.174,0,.017,.078);
  cyl(bell,brass,0,.211,0,.04,.017);
  const globe=group(desk,1.027,0,-.39);
  cyl(globe,brass,0,.041,0,.206,.082,.139);cyl(globe,gold,0,.164,0,.048,.211,.021);
  ring(globe,brass,0,.517,0,.322,.013,0,.54);
  const orb=ball(globe,'planet',0,.517,0,.279);orb.rotation.z=-.31;
  // Laptop running the mobile app gallery
  const laptop=group(desk,2.27,0,-.076,-.169);
  box(laptop,0xa9afbd,0,.028,0,1.324,.051,.868);
  box(laptop,0x747986,0,.056,.238,.409,.006,.256);
  for(let j=0;j<5;j++)for(let i=0;i<13;i++)box(laptop,ink,(i-6)*.09,.062,-.352+j*.087,.079,.012,.071);
  const screen=group(laptop,0,.053,-.408);screen.rotation.x=-.26;
  box(screen,0x232532,0,.414,0,1.342,.849,.053);panel(screen,'screen',0,.423,.028,1.26,.746);
  // Reading chairs, chess table, tiny carved chess pieces and cups
  for(let s of [-1,1]){
    const seat=group(room,s*2.376,0,2.21,-s*1.16);
    for(let x of [-.57,.57])for(let z of [-.543,.543]){
      tube(seat,walnut,[x*1.16,.018,z*1.12],[x,.983,z],.045)
    }
    box(seat,walnut,0,.46,0,1.29,.15,1.26);
    box(seat,0x9b5026,0,.579,0,1.18,.16,1.159);
    box(seat,walnut,0,1.075,-.566,1.27,1.159,.114,-.161);
    box(seat,0x9d392d,0,1.082,-.479,1.088,.976,.17,-.16);
    for(let x of [-.626,.626])box(seat,oak,x,.99,0,.133,.077,1.409);
    const pillow=box(seat,s>0?0x183e57:0xd05821,.05,.955,-.158,.694,.704,.239,-.333,.132,.21);
  }
  const table=group(room,0,.54,2.35);
  box(table,walnut,0,-.059,0,2.05,.11,1.26);
  for(let x of [-.866,.866])for(let z of [-.466,.466])box(table,edge,x,-.3,z,.092,.533,.092);
  const board=group(table,0,0,0,-.095);box(board,edge,0,.023,0,1.079,.046,1.079);
  for(let x=0;x<8;x++)for(let z=0;z<8;z++){
    let u=(x-3.5)*.123,v=(z-3.5)*.123;
    box(board,(x+z)%2?0x47251e:ivory,u,.051,v,.123,.012,.123);
    if(x<2||x>5){
      let c=x<2?ivory:ink,h=x===1||x===6?.095:[.13,.144,.158,.197,.18,.158,.144,.13][z];
      cyl(board,c,u,.064,v,.044,.02,.04,0,0,12);
      cyl(board,c,u,.061+h*.49,v,.041,h*.77,.016,0,0,10);ball(board,c,u,.061+h*.861,v,.029)
    }
  }
  for(let s of [-1,1]){
    let cup=group(table,.804*s,0,s*.254);
    cyl(cup,ivory,0,.013,0,.128,.025);cyl(cup,ivory,0,.085,0,.056,.14,.082);
    ring(cup,ivory,s*.072,.081,0,.04,.011);cyl(cup,edge,0,.153,0,.072,.008)
  }
  // Plant
  const plant=group(room,4.28,0,-.35);
  cyl(plant,0x9c492c,0,.408,0,.278,.79,.399);cyl(plant,oak,0,.787,0,.42,.12);cyl(plant,edge,0,.85,0,.383,.016);
  for(let i=0;i<17;i++){
    const a=i*2.32,h=.84+rand()*1.46,d=.16+.45*rand(),x=Math.cos(a)*d,z=Math.sin(a)*d;
    tube(plant,0x31662d,[0,.65,0],[x,h,z],.015);
    let leaf=ball(plant,[0x32703d,0x458c44,0x699e3e][i%3],x,h,z,.135,2.66,.224);
    leaf.rotation.order='YXZ';leaf.rotation.y=-a;leaf.rotation.z=-1.13
  }
  return {room,materials,orb,keys,paper}
}
