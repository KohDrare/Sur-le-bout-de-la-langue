/* Le plateau vivant : caméra, flammes, projecteurs, écrans, public. */
const PLATEAU=(()=>{
const c=document.getElementById('plateau'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V={cx:.5,cy:.45,zoom:1.04,lum:1,chaud:0,foyer:0,fx:672,fy:480},B={...V};let joie=0,teinte=[0,0,0],vit=2.2,film=null;
const api={V,B,vers(o,v=2.2){Object.assign(B,o);vit=v},saute(o){Object.assign(V,o);Object.assign(B,o)},joie(x=1){joie=x},teinte(r,g,b){teinte=[r,g,b]},film(f){film=f},ecran(){}};
const gl=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return api;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;
uniform vec2 R,C;uniform sampler2D P,T,J;uniform vec4 Z;uniform float t,zoom,lum,chaud,foyer,joie;uniform vec2 F;uniform vec3 tei;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.03+7.)*.29+n(p*4.1+3.)*.16;}
vec3 flamme(vec2 q,vec2 b,float w,float H,float s){float y=(b.y-q.y)/H,x=(q.x-b.x)/w;if(y<-.03||y>1.25||abs(x)>1.6)return vec3(0.);float f=1.05-y*1.15-abs(x)*(.75+y*1.3)+(fb(vec2(x*1.7+s,y*2.3-t*2.1))-.5)*2.1;float i=smoothstep(.05,.75,f)*smoothstep(-.03,.06,y)*smoothstep(1.25,.8,y);return (vec3(.95,.2,.03)*i+vec3(.7,.36,.04)*smoothstep(.35,.95,f)*i+vec3(.3,.28,.18)*smoothstep(.8,1.3,f)*i);}
vec3 ligne(vec2 q,vec2 a,vec2 b,float H,float s){if(q.x<min(a.x,b.x)||q.x>max(a.x,b.x))return vec3(0.);float k=(q.x-a.x)/(b.x-a.x),y=(mix(a.y,b.y,k)-q.y)/H;if(y<-.03||y>1.2)return vec3(0.);float f=.75-y+(fb(vec2(q.x*.035+s,y*1.8-t*2.))-.5)*1.9;float i=smoothstep(.05,.8,f)*smoothstep(-.03,.08,y)*smoothstep(0.,.1,k)*smoothstep(1.,.9,k);return vec3(.95,.22,.03)*i+vec3(.6,.5,.1)*smoothstep(.4,1.,f)*i;}
void main(){vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;float a=R.x/R.y,ia=16./9.;vec2 z=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);
vec2 q=(C+(s-.5)*z/zoom)*vec2(1344.,756.),d=vec2(0.);
float mf=smoothstep(235.,90.,q.y)*smoothstep(125.,85.,abs(q.x-675.))*smoothstep(50.,85.,q.y);
d+=(vec2(n(vec2(q.x*.045,q.y*.028+t*3.2)),n(vec2(q.x*.04+9.,q.y*.028+t*2.6)))-.5)*vec2(20.,46.)*mf;
float pub=step(315.,q.y)*step(q.y,520.)*(step(q.x,470.)+step(890.,q.x))*(1.-step(455.,q.y)*step(400.,q.x)*step(q.x,945.));
d.y+=pub*sin(t*(9.+4.*h(vec2(floor(q.x/17.),floor(q.y/26.))))+h(vec2(floor(q.x/17.),3.))*6.)*(.35+joie*3.2);
float g=step(q.x,549.),x=g>.5?q.x/549.:(q.x-795.)/549.,X=g>.5?x:1.-x,dans=(g+step(795.,q.x));
float K=1.-pow(1.-min(X,1.),1.7),hi=mix(133.,212.,K),lo=mix(255.,291.,K),v=(q.y-hi)/(lo-hi),mur=dans*smoothstep(.05,.12,v)*smoothstep(.97,.9,v);
d+=mur*vec2(sin(q.y*.05+t*.9+q.x*.01)*22.,sin(q.x*.02+t*.7)*7.);
vec3 col=texture2D(P,(q+d)/vec2(1344.,756.)).rgb;
col*=1.+mf*.35*(n(vec2(t*7.,1.))-.4);
if(mur>0.){float on=.5+.5*sin(x*7.+t*1.3+sin(v*4.+t));col+=mur*vec3(.28,.05,.03)*on;float m=texture2D(T,vec2((g>.5?0.:.5)+x*.5,v*.5)).r;col=mix(col*(1.-m*.6),vec3(1.,.86,.55),m*mur*.95);col*=.93+.07*sin(q.y*3.1);}
for(int i=0;i<3;i++){float f=float(i);vec2 A=i==0?vec2(444.,490.):i==1?vec2(643.,502.):vec2(866.,490.),S=i==1?vec2(60.,33.):vec2(37.,32.);vec2 w=(q-A)/S;if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float m=texture2D(T,vec2((f+w.x)/3.,.5+w.y*.5)).r;col=mix(vec3(.25,.02,.03)*(1.2-w.y*.5),vec3(1.,.82,.3),m);}}
vec2 zz=(q-Z.xy)/Z.zw;if(zz.x>0.&&zz.x<1.&&zz.y>0.&&zz.y<1.){vec4 j=texture2D(J,zz);col=col*(1.-j.a)+j.rgb;}
vec3 fais=vec3(0.);
for(int i=0;i<8;i++){float f=float(i);vec2 L=i==0?vec2(214,40):i==1?vec2(293,67):i==2?vec2(428,99):i==3?vec2(537,116):i==4?vec2(806,116):i==5?vec2(915,99):i==6?vec2(1050,67):vec2(1129,40);vec2 w=q-L;float r=length(w);if(w.y>0.&&r<620.){float an=atan(w.x,w.y),ci=(f<4.?.42:-.42)+sin(t*(.45+joie*2.)+f*1.9)*(.42+joie*.2),e=an-ci;fais+=exp(-e*e/.0045)*smoothstep(620.,0.,r)*(mod(f,2.)<.5?vec3(1.,.66,.26):vec3(1.,.2,.12))*(.75+.25*n(w*.02-t*.4));}}
col+=fais*(.26+chaud*.05+joie*.4)*(.25+.75*lum)*(1.-foyer*.75);
float c4=chaud;
if(c4>.6){float H=60.+c4*42.;col+=flamme(q,vec2(520.,415.),30.+c4*4.,H,1.)*min(1.,c4-.6)+flamme(q,vec2(824.,415.),30.+c4*4.,H,5.)*min(1.,c4-.6);}
if(c4>2.4){float H=c4*48.,k=min(1.,c4-2.4);col+=(flamme(q,vec2(300.,560.),42.,H,2.)+flamme(q,vec2(1044.,560.),42.,H,8.))*k;}
if(c4>3.4){float k=min(1.,(c4-3.4)*1.7);col+=(ligne(q,vec2(120.,472.),vec2(515.,426.),70.,1.)+ligne(q,vec2(1224.,472.),vec2(829.,426.),70.,4.)+ligne(q,vec2(0.,133.),vec2(549.,211.),75.,7.)+ligne(q,vec2(1344.,133.),vec2(795.,211.),75.,9.))*k;}
if(joie>.02){col+=(flamme(q,vec2(400.,640.),36.,430.,3.)+flamme(q,vec2(944.,640.),36.,430.,6.))*min(1.,joie*1.4);vec2 ce=floor(q/11.);col+=pub*step(.985,h(ce+floor(t*10.)))*joie*smoothstep(6.,1.,length(q-(ce+.5)*11.))*2.5;}
float r=length((q-F)*vec2(1.,.8));col*=mix(1.,.2+1.*exp(-r*r/22000.),foyer);col+=foyer*vec3(1.,.6,.15)*exp(-dot(q-F+vec2(0.,16.),q-F+vec2(0.,16.))/150.)*(.55+.2*sin(t*14.));
float cone=abs(q.x-F.x)/(12.+max(0.,q.y)*.13);col+=foyer*vec3(1.,.8,.5)*.16*smoothstep(1.,.2,cone)*step(q.y,F.y+90.);
float L=dot(col,vec3(.3,.5,.2));col*=mix(.1,1.,lum);col=mix(col,col*vec3(1.16,.9,.72),min(1.,chaud*.2));col+=tei*(L*1.3+.06);
for(int k=0;k<2;k++){float f=float(k),e=64.+f*46.;vec2 g2=q/e;g2.y+=t*(.7+f*.5);g2.x+=sin(t*.5+g2.y*.7+f)*.3;vec2 id=floor(g2),o=fract(g2)-.5-(vec2(h(id+f),h(id+f+9.))-.5)*.7;float vis=step(.86-chaud*.09-joie*.2,h(id+f*3.+2.));col+=vis*vec3(1.,.5,.12)*smoothstep(.035,.0,length(o))*(.5+.5*sin(t*5.+h(id)*20.))*smoothstep(740.,380.,q.y)*1.4;}
vec2 vi=s-.5;col*=1.-dot(vi,vi)*.75;col+=(h(s*R+fract(t)*50.)-.5)*.03;
gl_FragColor=vec4(col,1.);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return api;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const U=k=>gl.getUniformLocation(pr,k),u=Object.fromEntries(['R','C','P','T','t','zoom','lum','chaud','foyer','joie','F','tei','J','Z'].map(k=>[k,U(k)]));
const tex=i=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)};tex(0);tex(1);tex(2);gl.uniform1i(u.J,2);gl.uniform4f(u.Z,ACTEURS.X0,ACTEURS.Y0,ACTEURS.LA,ACTEURS.HA);gl.uniform1i(u.P,0);gl.uniform1i(u.T,1);
/* les textes affichés sur les écrans géants et les pupitres */
const e=document.createElement('canvas');e.width=2048;e.height=512;const x=e.getContext('2d');let der='';
const poseT=()=>{gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e)};
api.ecran=(g,d,s)=>{const k=g+'|'+d+'|'+s+document.fonts.check('20px "Bowlby One"');if(k===der)return;der=k;x.fillStyle='#000';x.fillRect(0,0,2048,512);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 const m=(t,cx,cy,W,H,ex)=>{let f=H;x.font=`${f}px "Bowlby One",Impact,sans-serif`;const l=x.measureText(t).width*ex;if(l>W)f*=W/l;x.save();x.translate(cx,cy);x.scale(ex,1);x.font=`${f}px "Bowlby One",Impact,sans-serif`;x.fillText(t,0,0);x.restore()};
 m(g.toUpperCase(),600,134,740,150,.72);m(d.toUpperCase(),1448,134,740,150,.72);s.forEach((t,i)=>m(String(t),(i+.5)*2048/3,390,560,190,i===1?2:2.3));poseT()};
let tour=0,pret=false,echelle=1,lent=0,avant=0,T0=0;const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);pret=true};im.src='img/plateau.jpg';
const pas=ms=>{requestAnimationFrame(pas);if(!pret)return;const dt=Math.min(.1,(ms-avant)/1000);avant=ms;T0+=calme?0:dt;
 lent=lent*.95+dt*.05;if(lent>.034&&echelle>.45){echelle*=.85;lent=.018}
 if(film)film(ms);const k=calme?1:1-Math.exp(-dt*vit);for(const i in V)V[i]+=(B[i]-V[i])*k;joie*=Math.exp(-dt*.75);teinte=teinte.map(q=>q*Math.exp(-dt*1.5));
 const r=Math.min(devicePixelRatio||1,1920/innerWidth)*echelle,W=Math.max(2,innerWidth*r|0),H=Math.max(2,innerHeight*r|0);if(c.width!==W||c.height!==H){c.width=W;c.height=H}gl.viewport(0,0,W,H);
 tour++;if(echelle>.7||tour%2){const j=ACTEURS.dessiner(ms);gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,j);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
 const a=W/H,ia=16/9,zx=a>ia?1:a/ia,zy=a>ia?ia/a:1,der=calme?0:1,zo=V.zoom*(1+.012*der*Math.sin(T0*.33)),mx=zx/zo/2,my=zy/zo/2,b=(v,m)=>m>=.5?.5:Math.min(1-m,Math.max(m,v));
 gl.uniform2f(u.R,W,H);gl.uniform2f(u.C,b(V.cx+der*.006*Math.sin(T0*.41),mx),b(V.cy+der*.004*Math.sin(T0*.53),my));gl.uniform1f(u.t,T0+3);gl.uniform1f(u.zoom,zo);gl.uniform1f(u.lum,V.lum);gl.uniform1f(u.chaud,V.chaud);gl.uniform1f(u.foyer,V.foyer);gl.uniform1f(u.joie,joie);gl.uniform2f(u.F,V.fx,V.fy);gl.uniform3f(u.tei,...teinte);gl.drawArrays(gl.TRIANGLES,0,3)};
requestAnimationFrame(pas);return api})();
