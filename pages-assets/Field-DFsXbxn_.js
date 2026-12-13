import{j as e,r as a}from"./index-BjSk17aH.js";import{C as h,u as m,F as x}from"./renderer-CKpqfWNm.js";import"./webgl-Zel-nCrQ.js";import{C as g,g as v,bs as u}from"./three-core-DEcG90xN.js";import"./index-DxAVUvDD.js";function y({m:r}){const n=a.useRef(null),l=a.useRef(null),c=a.useRef(null),f=440,[d,p]=a.useMemo(()=>{const t=new Float32Array(f*3);for(let o=0;o<f;o++){const s=o*2.39996,i=1+2.06*(1+Math.sin(o*187.24));t.set([Math.cos(s)*i,Math.sin(s)*i,Math.sin(o*1320)*1.9],o*3)}return[t,{t:{value:0},focus:{value:new v},color:{value:new g("#5dabff")}}]},[]);return m(({camera:t,clock:o})=>{const s=o.elapsedTime;n.current.rotation.set(r.y*.4,r.x*.38+r.turn*.4,s*.015),l.current.rotation.z=.21+r.lift*.4+Math.sin(s*.36)*.08;const i=n.current.material;i.uniforms.t.value=s,i.uniforms.focus.value.set(r.x,-r.y),c.current.position.set(r.x*5,2.5-r.y*3.7,3.4),t.position.z=7.35-r.progress*1.45}),e.jsxs(e.Fragment,{children:[e.jsxs("points",{ref:n,frustumCulled:!1,children:[e.jsx("bufferGeometry",{children:e.jsx("bufferAttribute",{attach:"attributes-position",args:[d,3]})}),e.jsx("shaderMaterial",{transparent:!0,blending:u,depthWrite:!1,uniforms:p,vertexShader:`
          uniform float t;uniform vec2 focus;varying float intensity;
          void main(){
            vec3 p=position;
            p.y+=.095*sin(t*.62+position.z*11.);
            vec2 dv=p.xy-focus*3.5;
            float d=length(dv);
            p.xy+=.19*dv*exp(-d*d*.62);
            vec4 mv=modelViewMatrix*vec4(p,1.);
            gl_Position=projectionMatrix*mv;
            intensity=(.55+.4*sin(p.x*56.+t*.7))*(.28+.47*exp(-d));
            gl_PointSize=(2.+intensity*9.)*6./-mv.z;
          }`,fragmentShader:`
          varying float intensity;uniform vec3 color;
          void main(){float s=length(gl_PointCoord-.5)*2.;
            gl_FragColor=vec4(color, pow(max(1.-s,0.),1.65)*intensity);
            #include <colorspace_fragment>
          }`})]}),e.jsx("hemisphereLight",{color:"#d8edff",groundColor:"#1248ef",intensity:1.45}),e.jsx("pointLight",{ref:c,color:"#b5edff",intensity:78,distance:11}),e.jsx("directionalLight",{position:[-4,-2,3],intensity:2.8,color:"#2f90ff"}),e.jsx(x,{speed:.7,rotationIntensity:.55,floatIntensity:.4,children:e.jsxs("group",{ref:l,children:[[0,1].map(t=>e.jsxs("mesh",{rotation:[1.06+t*.22,-.11-t*.14,0],scale:[1,.92,1],children:[e.jsx("torusGeometry",{args:[3.1+t*.31,.004,5,160]}),e.jsx("meshBasicMaterial",{color:"#438cff",transparent:!0,opacity:.26-t*.11,depthWrite:!1,blending:u})]},t)),[-2.75,-.2,2.8,1].map((t,o)=>e.jsx("group",{rotation:[1.06+o%2*.22,-.11-o%2*.14,0],children:e.jsxs("mesh",{position:[Math.cos(t)*(3.1+o%2*.31),Math.sin(t)*.92*(3.1+o%2*.31),0],rotation:[t,.5,t*.7],children:[e.jsx("octahedronGeometry",{args:[o%2?.068:.092]}),e.jsx("meshStandardMaterial",{color:"#a9ceff",emissive:"#0c3075",metalness:.56,roughness:.22,flatShading:!0})]})},"node"+o))]})})]})}function F({m:r,active:n}){return e.jsx(h,{gl:{alpha:!0,antialias:!1,powerPreference:"low-power"},dpr:[1,1.35],camera:{fov:50,position:[0,0,7.35]},frameloop:n?"always":"never",children:e.jsx(y,{m:r})})}export{F as default};
