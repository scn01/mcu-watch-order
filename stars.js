// Animated starfield background
{
const cv=document.getElementById("stars"),cx=cv.getContext("2d");let st=[];
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function size(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;
  st=Array.from({length:Math.min(260,innerWidth/4)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,z:Math.random()*.8+.2,t:Math.random()*6}))}
function draw(){cx.clearRect(0,0,cv.width,cv.height);
  for(const s of st){s.t+=.02;s.y+=s.z*.25*devicePixelRatio;if(s.y>cv.height){s.y=0;s.x=Math.random()*cv.width}
    cx.globalAlpha=(.35+.65*Math.abs(Math.sin(s.t)))*s.z;cx.fillStyle="#fff";
    cx.beginPath();cx.arc(s.x,s.y,s.z*1.3*devicePixelRatio,0,7);cx.fill()}
  if(!still)requestAnimationFrame(draw)}
addEventListener("resize",()=>{size();if(still)draw()});size();draw();
}
