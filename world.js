import * as THREE from 'three';

function islandRadius(x, z) {
  const angle = Math.atan2(z, x);
  const irregular = 1 + 0.10*Math.sin(angle*3+0.7) + 0.055*Math.sin(angle*7-1.2) + 0.025*Math.cos(angle*11);
  const ellipse = Math.sqrt((x/150)**2 + (z/210)**2);
  return ellipse / irregular;
}
function heightAt(x,z) {
  const r = islandRadius(x,z);
  if (r > 1) return -2;
  const inland = 1-r;
  const northWestMountain = 27*Math.exp(-(((x+55)/43)**2 + ((z+95)/52)**2));
  const centralHill = 8*Math.exp(-(((x-45)/45)**2 + ((z-5)/65)**2));
  const southRise = 5*Math.exp(-(((x+5)/60)**2 + ((z-135)/40)**2));
  const rolling = 1.5*Math.sin(x*.055)*Math.cos(z*.045) + 0.8*Math.sin(z*.11+x*.04);
  return Math.max(0, inland*7 + northWestMountain + centralHill + southRise + rolling);
  // Export terrain height for player grounding
export function getTerrainHeight(x, z) {
    return heightAt(x, z);
}
function makeRoad(scene, points, width=7) {
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],heightAt(p[0],p[1])+0.18,p[1])));
  const vertices=[], indices=[];
  const segments=160;
  for(let i=0;i<=segments;i++){
    const t=i/segments, p=curve.getPoint(t), tangent=curve.getTangent(t);
    const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
    vertices.push(p.x+side.x*width/2,p.y+0.04,p.z+side.z*width/2,p.x-side.x*width/2,p.y+0.04,p.z-side.z*width/2);
    if(i<segments){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x45494a,roughness:0.96,side:THREE.DoubleSide}));
  mesh.receiveShadow=true;scene.add(mesh);
}
function addBuilding(scene,x,z,w,d,h,color) {
  const y=heightAt(x,z);
  const mat=new THREE.MeshStandardMaterial({color,roughness:.82});
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  b.position.set(x,y+h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w*1.03,.35,d*1.03),new THREE.MeshStandardMaterial({color:0x555b5b,roughness:.9}));
  roof.position.set(x,y+h+.16,z);roof.castShadow=true;scene.add(roof);
  // Repeated window strips give the skyline a readable city silhouette.
  if(h>8){
    const winMat=new THREE.MeshStandardMaterial({color:0x8bb7c2,metalness:.15,roughness:.28,emissive:0x142a32});
    for(let yy=2;yy<h-1;yy+=2.8){
      const strip=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.55,.035),winMat);
      strip.position.set(x,y+yy,z-d/2-.025);scene.add(strip);
    }
  }
}
function addPalm(scene,x,z,scale=1) {
  const y=heightAt(x,z);
  const trunkMat=new THREE.MeshStandardMaterial({color:0x806044,roughness:1});
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.38*scale,5*scale,7),trunkMat);
  trunk.position.set(x,y+2.5*scale,z);trunk.rotation.z=.08;trunk.castShadow=true;scene.add(trunk);
  const leafMat=new THREE.MeshStandardMaterial({color:0x236b48,roughness:.9,side:THREE.DoubleSide});
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(.48*scale,4.5*scale,5),leafMat);
    leaf.position.set(x+Math.cos(a)*1.65*scale,y+4.8*scale,z+Math.sin(a)*1.65*scale);
    leaf.rotation.z=Math.cos(a)*.9;leaf.rotation.x=Math.sin(a)*.9;leaf.castShadow=true;scene.add(leaf);
  }
}
export function buildIsland(scene) {
  // Ocean plane
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshStandardMaterial({color:0x087f9c,metalness:.28,roughness:.24}));
  ocean.rotation.x=-Math.PI/2;ocean.position.y=-1.8;ocean.receiveShadow=true;scene.add(ocean);

  // Procedural island terrain
  const nx=180,nz=240,sizeX=320,sizeZ=440,verts=[],colors=[],indices=[];
  const cLow=new THREE.Color(0x7e9a62),cMid=new THREE.Color(0x587b4c),cHigh=new THREE.Color(0x77766b),cRock=new THREE.Color(0x777b78);
  for(let iz=0;iz<=nz;iz++) for(let ix=0;ix<=nx;ix++){
    const x=(ix/nx-.5)*sizeX,z=(iz/nz-.5)*sizeZ,y=heightAt(x,z);
    verts.push(x,y,z);
    const r=islandRadius(x,z), col=new THREE.Color();
    if(r>.94) col.set(0xd6c69a);
    else if(y>18) col.copy(cRock);
    else if(y>8) col.copy(cHigh).lerp(cMid,.45);
    else col.copy(cLow).lerp(cMid,Math.min(1,y/8));
    const variation=.96+.04*Math.sin(x*1.4+z*.7);col.multiplyScalar(variation);
    colors.push(col.r,col.g,col.b);
    if(ix<nx&&iz<nz){const a=iz*(nx+1)+ix;indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
  const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));land.receiveShadow=true;land.castShadow=true;scene.add(land);

  // City districts and a road network
  const districts=[
    [-42,-20,10,12,23],[0,-15,12,13,34],[42,-5,13,15,28],[70,30,10,12,18],
    [-70,40,11,13,15],[-35,65,14,12,19],[5,75,12,14,25],[43,92,11,13,17],
    [-10,125,12,14,14],[22,145,10,12,12],[-82,-5,9,11,12]
  ];
  for(const [cx,cz,w,d,h] of districts){
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const x=cx+(i-2)*w*1.35,z=cz+(j-1.5)*d*1.35;
      if(islandRadius(x,z)<.91) addBuilding(scene,x,z,w*(.72+Math.random()*.45),d*(.72+Math.random()*.45),h*(.55+Math.random()*.9),[0xc5b9a4,0x9caaa9,0xd0c7b5,0x8d9899][Math.floor(Math.random()*4)]);
    }
  }
  makeRoad(scene,[[-5,-175],[-10,-110],[5,-60],[0,0],[18,65],[5,125],[0,185]],10);
  makeRoad(scene,[[-115,-25],[-75,-5],[-35,15],[15,18],[65,35],[115,65]],8);
  makeRoad(scene,[[-105,95],[-55,65],[-15,55],[35,65],[90,100]],7);
  makeRoad(scene,[[-100,-115],[-65,-75],[-35,-25],[10,20],[65,75],[105,125]],6);

  // Coastal palms
  for(let i=0;i<95;i++){
    const a=Math.random()*Math.PI*2;
    const rx=145*(.84+Math.random()*.12), rz=202*(.84+Math.random()*.12);
    const x=Math.cos(a)*rx,z=Math.sin(a)*rz;
    if(islandRadius(x,z)<.99 && Math.random()>.12) addPalm(scene,x,z,.7+Math.random()*.55);
  }
  // A few offshore islets
  for(const [x,z,s] of [[-165,130,15],[158,-120,19],[112,218,12],[-130,-190,10]]){
    const mound=new THREE.Mesh(new THREE.SphereGeometry(s,18,10),new THREE.MeshStandardMaterial({color:0x829766,roughness:1}));
    mound.scale.y=.22;mound.position.set(x,-.7,z);scene.add(mound);
    const beach=new THREE.Mesh(new THREE.TorusGeometry(s*.85,.8,6,32),new THREE.MeshStandardMaterial({color:0xd5c59a,roughness:1}));
    beach.rotation.x=Math.PI/2;beach.position.set(x,-.45,z);scene.add(beach);
  }
}
