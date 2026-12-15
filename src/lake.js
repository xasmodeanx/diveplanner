// A shared display-space torch for custom survey and vehicle shaders.
globalThis.createLake = function createLake(T, scene, grid, site) {
  const { nx, nz, x0, z0, x1, z1, survey: floorAt } = grid;
  const level = site.level.reference,
    clamp = (x, min, max) => Math.max(min, Math.min(x, max));
  const lamp = `
uniform float night;
uniform vec3 beam;
vec3 illuminate(vec3 color,vec3 point){
  vec3 ray=point-cameraPosition;
  float spot=smoothstep(.88,.992,dot(normalize(ray),beam));
  float light=spot*exp(-.009*length(ray));
  vec3 shade=color*vec3(.12,.24,.39)+vec3(.004,.025,.058);
  return mix(color, mix(shade,color*vec3(1.17,1.11,.90),light), night);
}
`;
  let seed = 690171;
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const grain = new T.DataTexture(
    Uint8Array.from({ length: 256 * 256 * 4 }, (_, i) => Math.round(noise() * 255)),
    256,
    256,
    T.RGBAFormat,
  );
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  const uniforms = {
    grain: { value: grain },
    water: { value: level - 4800 },
    cutaway: { value: 0 },
    natural: { value: 0 },
    contours: { value: 0 },
    fade: { value: 0 },
    night: { value: 0 },
    beam: { value: new T.Vector3() },
    wreckCenter: { value: new T.Vector2(site.wreck.x, site.wreck.z) },
    showTruck: { value: 1 },
  };
  // Colors for the plotted surface are authored in display space.
  const vertexSource = `
varying vec3 pos;
varying vec3 nrm;
varying float light;
attribute float relief;
void main(){
  pos=(modelMatrix*vec4(position,1.)).xyz;
  light=relief;
  nrm=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
  const commonSource = `
varying vec3 pos;
varying vec3 nrm;
varying float light;
uniform float water;
uniform float natural;
uniform float contours;
uniform float fade,cutaway;
${lamp}

uniform sampler2D grain;
float noise2(vec2 p){return texture2D(grain,p).r;}
float iso(float h,float stepSize){
  float d=abs(fract(h/stepSize+.5)-.5)*stepSize;
  float width=max(fwidth(h),0.018);
  return (1.-smoothstep(.0,width*.94,d))*(1.-smoothstep(stepSize*.22,stepSize*.72,width));
}
`;
  const earthShader =
    commonSource +
    `
uniform float side; uniform float showTruck; uniform vec2 wreckCenter;
void main(){
  vec3 normal=normalize(nrm);
  vec3 V=normalize(cameraPosition-pos);
  float dist=length(cameraPosition-pos);
  vec2 uv=.0012*(pos.xz+pos.y*vec2(-.21,.17));
  float a=noise2(uv);
  float b=noise2(uv*4.16);
  float c=noise2(uv*13.73);
  float d=noise2(uv*56.22);
  float f=a*.38+b*.30+c*.20+d*.12;
  float band=pos.y+.8*a+.38*b+.17*c+pos.x*.02;
  float shale=noise2(vec2((pos.x+pos.z)*.0025,band*.004));
  float ledge=1.-smoothstep(.39,.95,normal.y);
  float sun=clamp(dot(normal,normalize(vec3(-.65,.83,.44))),0.,1.);
  float occl=clamp(.49+.61*light+.27*(sun-.5),.36,1.27);
  vec3 earth=mix(vec3(.48,.294,.18),vec3(.97,.818,.58),.16+f*.95);
  float scrub=noise2(uv*.094)*.6+noise2(uv*.31)*.3+a*.19;
  earth=mix(earth,vec3(.405,.431,.245),smoothstep(63.,86.,pos.y)*smoothstep(.33,.81,scrub)*.9);
  earth=mix(earth,vec3(.44,.33,.27),.15+.37*smoothstep(.0,70.,46.-pos.y));
  earth*=.81+.32*noise2(uv*.11)+.13*(shale-.5);
  vec3 rock=mix(vec3(.39,.25,.19),vec3(.91,.719,.505),.05+.9*shale);
  earth=mix(earth,rock,ledge*.86);
  earth*=.77+.46*f+.15*(d-.5)+ledge*.15*(shale-.5);
  earth*=occl;
  float depth=water-pos.y;
  vec3 deep=mix(vec3(.022,.163,.246),vec3(.015,.107,.192),natural);
  vec3 shelf=mix(vec3(.036,.565,.616),vec3(.069,.39,.372),natural);
  vec3 pool=mix(vec3(.42,.903,.794),vec3(.38,.715,.53),natural);
  vec3 sea=mix(shelf,pool,exp(-max(0.,depth)*.119));
  sea=mix(sea,deep,smoothstep(4.,90.-natural*48.,depth));
  float grainLight=.83+.31*f+.12*(c-.5);
  sea*=grainLight*(.28+.86*occl);
  sea+=vec3(.02,.032,.017)*ledge;
  float shore=max(fwidth(depth),.045);
  vec3 color=mix(earth,sea,smoothstep(-shore*.65,shore*.35,depth));
  // A pale band on exposed reservoir banks, independent of the selected pool.
  color=mix(color,earth*vec3(1.08,1.04,.99)+vec3(.09,.085,.083),
    smoothstep(0.,3.,depth*-1.)*(1.-smoothstep(72.,83.,pos.y))*.87);
  color=mix(color,vec3(.911,.967,.805),1.-smoothstep(.08,shore*1.36+.17,abs(depth)));
  if(side>.5){
    float bottom=smoothstep(-109.,-57.,pos.y);
    color=mix(vec3(.042,.081,.109),vec3(.312,.201,.14),bottom)*(.60+.64*shale);
    color*=.8+normal.z*.15+normal.x*.12;
    color+=vec3(.028,.041,.037)*iso(pos.y,10.);
  }else{
    color=mix(color,earth,cutaway*.88*smoothstep(.2,1.,depth));
    vec3 tracing=depth>0.?vec3(.6,.96,1.):vec3(.205,.11,.024);
    color=mix(color,tracing,contours*iso(pos.y+4800.,10.)*.68);
    color=mix(color,earth,fade*mix(.46,.22,natural)*smoothstep(.2,1.,depth));
    vec2 offset=pos.xz-wreckCenter;
    vec2 box=max(abs(offset-vec2(1.,.1))-vec2(2.95,6.3),vec2(0.));
    float shadow=(1.-smoothstep(0.,3.2,length(box)));
    color*=1.-.61*shadow*showTruck;
    if(fade>.05){
      float fog=1.-exp(-dist*.045);
      color=mix(color,vec3(.035,.33,.30),fog*natural*fade);
      vec3 distanceTint=mix(vec3(.208,.526,.592),vec3(.286,.431,.376),natural);
      color=mix(color,distanceTint,smoothstep(42.,155.,dist)*fade);
    }
  }
  gl_FragColor=vec4(illuminate(color,pos),1.);
}`;
  const waterShader =
    commonSource +
    `
uniform float edge;
void main(){
 vec3 V=normalize(cameraPosition-pos);
 float fresnel=pow(1.-abs(V.y),3.);
 vec2 p=pos.xz*vec2(.0012,.0037);
 float sh=noise2(p*2.+noise2(p)*.016);
 float spec=pow(sh,5.);
 float swell=noise2(p*.22);
 float glint=pow(clamp(.52+.42*cos(pos.x*.009+pos.z*.003),.0,1.),3.);
 vec3 sea=mix(vec3(.1,.66,.76),vec3(.08,.44,.42),natural);
 sea=mix(sea,vec3(.75,.93,1.),clamp(spec*1.5+.34*fresnel,0.,1.));
 float alpha=.045+natural*.24+fresnel*.20+glint*spec*.58+.07*swell;
 if(edge>.5){
  sea=mix(vec3(.015,.18,.29),vec3(.084,.637,.681),exp(-max(0.,water-pos.y)*.041));
  alpha=.51;
  if(water-pos.y<max(.2,fwidth(pos.y)*.9)){sea=vec3(.42,.98,.94);alpha=.9;}
 }
 gl_FragColor=vec4(illuminate(sea,pos),alpha*(1.-fade));
}`;
  function terrainMat(kind) {
    const isWater = kind >= 2;
    return new T.ShaderMaterial({
      vertexShader: vertexSource,
      fragmentShader: isWater ? waterShader : earthShader,
      uniforms: { ...uniforms, side: { value: kind === 1 ? 1 : 0 }, edge: { value: kind === 3 ? 1 : 0 } },
      transparent: isWater,
      depthWrite: !isWater,
      side: kind === 0 ? T.DoubleSide : T.FrontSide,
      extensions: { derivatives: true },
    });
  }
  function addMesh(geo, mat) {
    const mesh = new T.Mesh(geo, mat);
    scene.add(mesh);
    return mesh;
  }
  function surfaceGeometry() {
    // Midpoints reproduce the bilinear interpolant of the unchanged five-foot grid.
    const xyz = [],
      indices = [],
      amb = [],
      cols = (nx - 1) * 2 + 1,
      rows = (nz - 1) * 2 + 1;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * 2.5,
          z = z0 + j * 2.5,
          y = floorAt(x, z);
        xyz.push(x, y, z);
        let occ = 0,
          shadow = 0;
        for (const [dx, dz] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
          [0.707, 0.707],
          [-0.707, 0.707],
          [0.707, -0.707],
          [-0.707, -0.707],
        ]) {
          let horizon = 0;
          for (const step of [6, 18, 50])
            horizon = Math.max(horizon, (floorAt(x + dx * step, z + dz * step) - y) / step);
          occ += Math.atan(horizon) / 8;
        }
        for (const t of [5, 10, 20, 40, 60, 90])
          shadow = Math.max(shadow, (floorAt(x - t, z + t * 0.68) - y) / t - 1.18);
        amb.push(clamp(0.97 - 0.91 * occ - 0.29 * Math.min(1, shadow), 0.15, 1.0));
        const k = j * cols + i;
        if (i < cols - 1 && j < rows - 1) indices.push(k, k + cols, k + 1, k + 1, k + cols, k + cols + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('relief', new T.Float32BufferAttribute(amb, 1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  function sides(wet) {
    const xyz = [],
      id = [],
      points = [];
    for (let i = 0; i < nx - 1; i++) points.push([x0 + 5 * i, z0]);
    for (let j = 0; j < nz - 1; j++) points.push([x1, z0 + 5 * j]);
    for (let i = nx - 1; i > 0; i--) points.push([x0 + i * 5, z1]);
    for (let j = nz - 1; j > 0; j--) points.push([x0, z0 + 5 * j]);
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i],
        height = floorAt(x, z),
        u = i * 2,
        v = (u + 2) % (points.length * 2);
      xyz.push(x, wet ? Math.max(height, level - 4800) : height, z, x, wet ? height : -46, z);
      id.push(u, v, u + 1, u + 1, v, v + 1);
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(id);
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.computeVertexNormals();
    return geo;
  }

  const geo = surfaceGeometry();
  addMesh(geo, terrainMat(0));
  addMesh(sides(false), terrainMat(1));
  const sheet = addMesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), terrainMat(2));
  sheet.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  sheet.renderOrder = 2;
  const curtains = addMesh(sides(true), terrainMat(3));
  curtains.renderOrder = 1;
  curtains.frustumCulled = false;
  function pool(value) {
    const y = value - site.level.origin;
    sheet.position.y = uniforms.water.value = y;
    const pos = curtains.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 2) pos.setY(i, Math.max(pos.getY(i + 1), y));
    pos.needsUpdate = true;
  }
  let reconstructed = false;
  function reconstruction(visible) {
    if (visible === reconstructed) return;
    reconstructed = visible;
    uniforms.showTruck.value = visible ? 1 : 0;
    const pos = geo.attributes.position;
    const height = visible ? grid.bed : grid.survey;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      if (Math.hypot(x - site.wreck.x, z - site.wreck.z) < 21) pos.setY(i, height(x, z));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  function light(mode, night, first, close) {
    sheet.visible = curtains.visible = mode !== 2;
    uniforms.night.value = Number(night);
    uniforms.cutaway.value = Number(mode === 2);
    uniforms.natural.value = Number(mode === 1);
    uniforms.fade.value = first ? 1 : close ? 0.7 : 0;
  }
  pool(level);
  return { uniforms, lamp, pool, light, reconstruction };
};
