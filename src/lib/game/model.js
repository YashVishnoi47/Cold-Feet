import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { variants } from "./constants";

const navy=0x101927, coal=0x111722, white=0xf7fcff, gold=0xffb431, red=0xdd1231;
const up=new T.Vector3(0,1,0);

// Bake colors and local transforms into one mesh per articulated part.
function part(parent,material,x=0,y=0,z=0){
  const pieces=[];
  function piece(geometry,color,a,b,c,rotation=0){
    geometry.rotateZ(rotation);
    geometry.translate(a,b,c);
    const rgb=new T.Color(color), p=geometry.attributes.position;
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++) rgb.toArray(colors,i*3);
    geometry.setAttribute("color",new T.BufferAttribute(colors,3));
    pieces.push(geometry);
    return geometry;
  }
  function ball(color,a,b,c,r,h=r,d=r,rotation=0){
    const n=r>12?40:r>4?20:12;
    return piece(new T.SphereGeometry(1,n,n/2).scale(r,h,d),color,a,b,c,rotation);
  }
  function tube(color,start,end,r,s=r,n=12){
    const a=new T.Vector3(...start), b=new T.Vector3(...end);
    const mid=a.clone().lerp(b,.5);
    const geometry=new T.CylinderGeometry(s,r,a.distanceTo(b),n);
    geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,b.sub(a).normalize()));
    piece(geometry,color,mid.x,mid.y,mid.z);
  }
  function finish(){
    const mesh=new T.Mesh(mergeGeometries(pieces),material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    pieces.forEach(p=>p.dispose());
    return mesh;
  }
  return {piece,ball,tube,finish};
}

function snowball(part,y,r,h){
  const geo=part.ball(white,0,y,0,r,h,r);
  const p=geo.attributes.position, colors=geo.attributes.color;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), b=p.getY(i)-y, z=p.getZ(i);
    const jitter=1+.008*Math.sin(1.5*x+b)*Math.cos(z*2);
    p.setXYZ(i,x*jitter,y+b*jitter,z*jitter);
    const ao=1-.22*Math.pow(Math.abs(b/h),5);
    colors.setXYZ(i,.93*ao,.98*ao,1);
  }
  geo.computeVertexNormals();
}

function outfit(head,id,material){
  const {ball,tube,piece,finish}=part(head,material,0,0,0);
  if(id===0||id===4){
    const gent=id===4;
    tube(navy,[0,13,0],[0,15.3,0],24,24,48);
    if(gent) ball(navy,0,18,0,17,14,17);
    else tube(navy,[0,15,0],[0,36,0],16,18,48);
    tube(gent?0x832049:red,[0,15.3,0],[0,21,0],16.6,17,48);
    if(!gent){
      ball(white,0,36,0,18.2,1.15,18.2);
      for(let i=0;i<15;i++){
        const a=.28+i*.047;
        ball(white,21*Math.sin(a),15.3,21*Math.cos(a),1.7,1+Math.sin(i*4)*.46,1.8);
      }
      for(let i=0;i<3;i++) ball(0x007a49,-12-i*2,21+i*1.8,12,2.8,7,1.6,i*.65);
      for(let i=0;i<3;i++) ball(0xf12132,-16+i*3,18+i%2*2,14,2.4);
    }
  }else if(id===1){
    tube(red,[0,13,0],[5,29,0],20,10,36);
    tube(red,[5,29,0],[22,18,0],10,2,28);
    ball(red,5,28,0,10,9,10);
    ball(white,23,16,0,6);
    for(let i=0;i<28;i++) ball(white,18*Math.cos(i*Math.PI/14),14,18*Math.sin(i*Math.PI/14),4.4);
  }else if(id===2){
    ball(0x039f9d,0,13,0,21,17,21);
    tube(0xffe8c1,[0,9,0],[0,16,0],22,21,40);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      ball(0xffedc5,21*Math.cos(a),12.5,21*Math.sin(a),1.6,3.9,1.6);
    }
    ball(white,0,33,0,6);
    for(const d of [-1,1]){
      ball(navy,21*d,0,0,5,11,10);
      ball(0x00b7ae,23*d,0,0,5,9,9);
    }
  }else{
    ball(0x1974b6,0,1,-7,26,26,23);
    for(let i=0;i<25;i++){
      const a=i*2*Math.PI/25;
      ball(0x9ce8ff,22*Math.sin(a),22*Math.cos(a),4,4.6);
    }
    for(const x of [-10,10]){
      ball(navy,x,11,15,11,7,4);
      ball(0x0977bf,x,11,17,9,5,3);
      ball(0x63f6ff,x-2,12,20,1,4,.4,-.7);
    }
  }
  const hat=finish();
  hat.rotation.z=id===3?0:.105;
  if(id===4){
    const glass=part(head,material);
    glass.piece(new T.TorusGeometry(6.6,.8,8,32),gold,9,1,20);
    glass.tube(gold,[15,0,20],[18,-13,16],.4);
    glass.finish();
  }
  return hat;
}

export function buildModel(id,material){
  const root=new T.Group(), torso=new T.Group(), head=new T.Group();
  root.add(torso);
  torso.add(head);
  head.position.y=65;
  const scarf=variants[id].scarf;
  const body=part(torso,material);
  snowball(body,26,24,23);
  for(let i=0;i<3;i++) body.ball(id===4?gold:coal,0,15+i*10,i===1?24:21.5,2.3);
  if(id===1){
    body.tube(navy,[0,21,0],[0,29,0],24.2,24.2,40);
    body.piece(new T.BoxGeometry(12,10,2),gold,0,25,24);
    body.piece(new T.BoxGeometry(8,6,2),navy,0,25,25);
  }
  if(id===3) body.ball(0x123858,0,29,-21,16,18,8);
  body.ball(scarf,0,46,0,19.8,7.4,19.8);
  for(let j=0;j<2;j++){
    const band=new T.TorusGeometry(17.4,5.4,14,44);
    band.rotateX(Math.PI/2);
    body.piece(band,scarf,0,45+j*4,0,.07-j*.11);
  }
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    const x=22.46*Math.cos(a),z=22.46*Math.sin(a);
    body.tube(scarf,[x,42.5+x*.07,z],[x,51-x*.04,z],.43,.4,5);
  }
  if(id===4){
    for(const d of [-1,1]){
      body.ball(red,d*6,46,22,7,5,3,d*.28);
      body.ball(white,d*8,46,24,1.2,4,1,d*.35);
    }
    body.ball(gold,0,46,25,3);
  }
  body.finish();
  const face=part(head,material);
  snowball(face,0,21,20);
  const mouth=part(head,material);
  for(let i=-3;i<=3;i++){
    const y=-9+i*i*.52,x=i*3.1;
    mouth.ball(coal,x,y,Math.sqrt(440-x*x-y*y),1.18,1.36,1.25,i*.65);
  }
  for(const d of [-1,1]){
    const blush=face.ball(0xffa19a,0,0,0,3.3,1.7,.52);
    blush.rotateY(.67*d);
    blush.translate(d*13,-3,16.25);
  }
  face.tube(0xff7210,[0,-1,19],[2,-2,35],4.1,.38,24);
  for(let i=0;i<3;i++){
    const a=i*3;
    face.tube(0xd9590a,[a/8+.35,-1.2-a/16,22+a],[a/8+.4,-1.23-a/16,22.36+a],3.51-a*.23,3.42-a*.23,22);
  }
  face.finish();
  const smile=mouth.finish();
  const open=part(head,material);
  open.ball(coal,0,0,0,3.8,4.6,1.1).rotateX(.48).translate(0,-9,18.6);
  const surprise=open.finish();
  const eyes=part(head,material,0,2,0);
  for(const d of [-1,1]){
    eyes.ball(coal,8*d,0,19.3,2.75,3.3,2);
    eyes.ball(white,8*d-.65,1.25,21,.69);
  }
  const lids=eyes.finish();
  const hat=outfit(head,id,material);
  const limbs=[-1,1].map(d=>{
    const hand=part(torso,material,17*d,32,0);
    hand.tube(0x653617,[0,0,0],[d*16,6,0],2,1.45);
    for(const [x,y] of [[21,15],[26,10],[25,5]]) hand.tube(0x754124,[d*15,6,0],[d*x,y,0],1.45,.83);
    const foot=part(root,material,d*10,5,0);
    foot.ball(white,0,0,2,9,5.8,12);
    return {d,arm:hand.finish(),boot:foot.finish()};
  });
  const tail=part(torso,material,-13,45,12);
  tail.ball(scarf,0,-11,5,5.4,15,3.4);
  for(const y of [-17,-20]) tail.ball(0xffe9cc,0,y,5,5.06,.67,3.3);
  for(let j=0;j<4;j++) tail.tube(scarf,[j*2.4-4,-21,5],[j*2.8-5,-28,5],.95);
  const ribbon=tail.finish();
  return {root,torso,head,hat,lids,limbs,ribbon,smile,surprise};
}
