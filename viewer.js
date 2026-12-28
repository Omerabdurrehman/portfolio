import * as THREE from './assets/three.js';
import {buildRoom,pins,shots} from './room.js?v=6';

// Bake the many stationary objects sharing a finish into the same draw call.
function batch(root,animated){
  const map=new Map();
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isMesh||animated.includes(m))return;
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    if(!map.has(m.material))map.set(m.material,[]);
    map.get(m.material).push(g);
  });
  const baked=new THREE.Group();
  for(const [mat,geo] of map){
    const batch=new THREE.BufferGeometry();
    for(const attr of ['position','normal','uv']){
      const n=attr==='uv'?2:3,all=new Float32Array(geo.reduce((s,g)=>s+g.attributes.position.count*n,0));
      let ptr=0;
      for(const g of geo){
        if(g.attributes[attr])all.set(g.attributes[attr].array,ptr);
        ptr+=g.attributes.position.count*n;
      }
      batch.setAttribute(attr,new THREE.BufferAttribute(all,n));
    }
    const mesh=new THREE.Mesh(batch,mat);
    mesh.receiveShadow=true;mesh.castShadow=!mat.name;
    baked.add(mesh);
  }
  for(const a of animated)baked.attach(a);
  return baked;
}

export async function mount(canvas,showFallback){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(!gl)throw Error('WebGL unavailable');
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x0e1835);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  canvas.addEventListener('webglcontextlost',showFallback,{once:true});
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.025,54);
  const {room,materials,orb,keys,paper}=buildRoom();
  // The renderer runs entirely in a module worker. Flip at decode time since
  // WebGL ignores UNPACK_FLIP_Y_WEBGL for ImageBitmap sources.
  const loader=new THREE.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none'});
  await Promise.all(Object.entries({portrait:'profile.jpeg',planet:'globe-day.jpg',screen:'lab.webp'}).map(async ([key,file])=>{
    const tx=new THREE.Texture(await loader.loadAsync('assets/'+file));
    tx.flipY=false;tx.needsUpdate=true;
    tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    if(key==='portrait'){tx.repeat.set(.65,.84);tx.offset.set(.185,.068)}
    if(key==='planet'){tx.repeat.set(1,1);tx.offset.set(0,0);tx.wrapS=THREE.RepeatWrapping}
    materials.get(key).map=tx;
  }));
  const sheet=new OffscreenCanvas(600,380);
  const pen=sheet.getContext('2d'),paperMap=new THREE.CanvasTexture(sheet);
  paperMap.colorSpace=THREE.SRGBColorSpace;materials.get('paper').map=paperMap;
  function typeText(text=''){
    pen.fillStyle='#fff7df';pen.fillRect(0,0,600,380);pen.font='26px monospace';pen.fillStyle='#202436';
    const lines=text.split('\n').flatMap(l=>l.match(/.{1,32}/gu)||['']).slice(-9);
    lines.forEach((l,i)=>pen.fillText(l,32,54+i*34));paperMap.needsUpdate=true;
  }
  typeText();
  // World-space woodgrain keeps the grain continuous across the desktop.
  for(const color of [0xb87240,0x713d24,0x42251c]){
    const m=materials.get(color);
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 wood;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwood=position;');
      shader.fragmentShader='varying vec3 wood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float k = (wood.y + wood.z*.98 + sin(wood.x*2.54 + wood.z*3.)*.007) * 137.;
      diffuseColor.rgb *= .97+.067*sin(k)+.029*sin(3.2*k+wood.x)+.035*sin(.533*k+sin(wood.x*6.));`);
    };
  }
  scene.add(batch(room,[orb,...keys,paper]));
  const ambient=new THREE.HemisphereLight(0xa4beff,0x916665,1.17);scene.add(ambient);
  const sun=new THREE.DirectionalLight(0xffdfac,1.6);
  sun.position.set(3.9,5.9,3.5);sun.target.position.set(0,1,-.7);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-5.2,right:5.2,top:4.4,bottom:-4.4,near:.2,far:19});
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.014;scene.add(sun,sun.target);
  const bulb=(x,y,z,c,p,r)=>{
    const light=new THREE.PointLight(c,p,r,2);
    light.position.set(x,y,z);scene.add(light);return light
  };
  const deskLight=bulb(-2.46,2.13,-.33,0xffb665,6.8,4.05);
  const shelfLight=bulb(3.52,3.63,-1.7,0xff9241,2.7,2.5);
  const underLight=bulb(-.14,.64,-1.14,0xff5d13,4.5,3.15);
  const skyLight=bulb(.33,2.8,-.89,0x809aff,3.9,3.92);
  const pts=Object.entries({...pins,lamp:[-2.56,2.425,-.36],kite:[1.94,3.41,-2.37]}).map(([k,p])=>[k,new THREE.Vector3(...p)]);
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),aux=new THREE.Vector3(),vec=new THREE.Vector3();
  const mix=(a,b,t)=>a+(b-a)*t;
  let center;
  const markers={};
  const globeCenter=orb.getWorldPosition(new THREE.Vector3());
  let lastPixels=0,lastW=0,lastH=0,lastS=-1,lastX=0,lastY=0,lastLight=null,pressed,typingTime=0;
  return {
    markers,
    type(text){
      typeText(text);
      if(pressed)pressed.position.y+=.018;
      pressed=keys[text.length%keys.length];pressed.position.y-=.018;
      typingTime=performance.now()+145;
      lastS=-1;
    },
    paint(progress,x,y,light,time,w,h,dpr,pixels=1200000){
      if(pressed&&time>=typingTime){pressed.position.y+=.018;pressed=null;lastS=-1}
      if(w===lastW&&h===lastH&&pixels===lastPixels&&lastS===progress&&Math.abs(x-lastX)<.002&&Math.abs(y-lastY)<.002&&lastLight===light)return center;
      if(w!==lastW||h!==lastH||pixels!==lastPixels){
        lastPixels=pixels;
        const ratio=Math.min(dpr,1.25,Math.sqrt(pixels/(w*h)));
        renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);lastW=w;lastH=h;
      }
      lastS=progress;lastX=x;lastY=y;
      if(lastLight!==light){
        lastLight=light;
        materials.get(0x15295a).color.set(light?0xb7d2e4:0x15295a);
        materials.get(0x273762).color.set(light?0xa6bfd5:0x273762);
        ambient.color.set(light?0xf3faff:0xadc8ff);
        ambient.groundColor.set(light?0xd5c4b5:0x886273);
        ambient.intensity=light?1.84:.97;
        sun.color.set(light?0xfff4db:0x86baff);
        sun.intensity=light?2.15:1.34;
        deskLight.intensity=light?.85:6.8;shelfLight.intensity=light?.62:2.7;
        underLight.intensity=light?.22:4.5;skyLight.intensity=light?1.5:3.8;
      }
      const idx=Math.floor(progress),t=progress-idx,a=shots[idx],b=shots[Math.min(idx+1,shots.length-1)];
      eye.fromArray(a[0]).lerp(aux.fromArray(b[0]),t);aim.fromArray(a[1]).lerp(aux.fromArray(b[1]),t);
      const ratio=w/h,portrait=ratio<=1||w<=720,depth=Math.min(progress,1);
      const focus=mix(a[3],b[3],t);
      const zoom=portrait?mix(1.54,1.8,depth):Math.min(1.4,Math.max(.95,1.55/ratio))+.12*Math.max(0,1-Math.abs(progress-3));
      eye.sub(aim).multiplyScalar(zoom).add(aim);
      eye.x+=x*mix(.32,.11,depth);eye.y+=y*mix(.16,.066,depth);
      camera.position.copy(eye);camera.lookAt(aim);
      camera.aspect=ratio;
      camera.fov=mix(a[2],b[2],t);
      camera.setViewOffset(w,h,portrait?0:-w*focus,portrait?h*depth*.145:0,w,h);
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      vec.copy(globeCenter).project(camera);
      const cx=(vec.x+1)*w*.5,cy=(1-vec.y)*h*.5;
      const depthZ=-vec.copy(globeCenter).applyMatrix4(camera.matrixWorldInverse).z;
      center=[cx,cy,h*.284/(depthZ*Math.tan(camera.fov*Math.PI/360))];
      if(progress<.2)for(const [key,p] of pts){
        vec.copy(p).project(camera);
        markers[key]=[(1+vec.x)*w*.5,(1-vec.y)*h*.5];
      }
      renderer.render(scene,camera);
      return center;
    }
  };
}

// Acknowledge each completed submission. The page keeps just the newest
// camera target while this worker is busy building geometry or drawing.
let engine,gl,fence;
// Non-blocking fence feedback. Only scale down on sustained GPU backlog,
// preserving the geometry, lighting, camera path and pointer movement.
const budgets=[1200000,830000,560000];
let budget=0,misses=0,submitted=0;
function sampleLoad(late){
  if(budget===budgets.length-1)return;
  if(late)misses++;
  if(++submitted<28)return;
  if(misses>=8)budget++;
  submitted=misses=0;
}
const failed=()=>self.postMessage({kind:'fallback'});
self.onmessage=async({data:m})=>{
  try{
    if(m.kind==='init'){
      engine=await mount(m.canvas,failed);
      gl=m.canvas.getContext('webgl2');
    }else if(m.kind==='type'){
      engine.type(m.text);
      return;
    }
    if(fence){
      const status=gl.clientWaitSync(fence,0,0);
      if(status===gl.WAIT_FAILED){failed();return}
      sampleLoad(status===gl.TIMEOUT_EXPIRED);
      if(status===gl.TIMEOUT_EXPIRED){self.postMessage({kind:'busy'});return}
      gl.deleteSync(fence);fence=null;
    }
    const {p,x,y,light,w,h,dpr}=m;
    const center=engine.paint(p,x,y,light,performance.now(),w,h,dpr,budgets[budget]);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
    self.postMessage({kind:'frame',p,center,markers:p<.2?engine.markers:null});
  }catch{failed()}
};
