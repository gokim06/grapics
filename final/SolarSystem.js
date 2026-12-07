let canvas;
let gl;

let cnt = [];

let cream = vec4(0.90, 0.84, 0.72, 1.0);
let tan   = vec4(0.76, 0.60, 0.42, 1.0);
let brown = vec4(0.55, 0.36, 0.24, 1.0);
let polar = vec4(0.45, 0.40, 0.38, 1.0);

let jupiterBands = [
        [-90, polar], [-50, tan], [-38, cream], [-28, tan], [-18, brown],
        [-8, cream], [0, cream], [8, brown], [18, brown], [25, cream],
        [35, tan], [45, cream], [55, tan], [90, polar]
    ];

let saturnBands = [
        [-90, vec4(0.55, 0.50, 0.40, 1.0)], [-40, vec4(0.82, 0.72, 0.50, 1.0)],
        [-20, vec4(0.92, 0.84, 0.62, 1.0)], [0, vec4(0.95, 0.89, 0.70, 1.0)],
        [20, vec4(0.85, 0.74, 0.52, 1.0)],  [45, vec4(0.90, 0.82, 0.60, 1.0)],
        [90, vec4(0.55, 0.52, 0.45, 1.0)]
    ];

let uranusBands = [
        [-90, vec4(0.72, 0.90, 0.92, 1.0)],
        [0,   vec4(0.56, 0.80, 0.84, 1.0)],
        [90,  vec4(0.72, 0.90, 0.92, 1.0)]
    ];

let blue = vec4(0.22, 0.38, 0.80, 1.0);
let deep = vec4(0.14, 0.24, 0.62, 1.0);
let neptuneBands = [
        [-90, deep], [-60, blue], [-40, deep], [-15, blue], [30, blue], [90, deep]
    ];

let none = vec4(0, 0, 0, 0);

let ringBands = {
    saturn: {
        inner: 1.24, outer: 2.27,
        bands: [
            [1.24, none], [1.25, vec4(0.35, 0.32, 0.28, 1.0)], [1.5, vec4(0.45, 0.41, 0.35, 1.0)],   // C 고리
            [1.53, vec4(0.60, 0.55, 0.46, 1.0)], [1.95, vec4(0.85, 0.77, 0.62, 1.0)],                // B 고리
            [1.96, none], [2.02, none],                                                // 카시니 간극
            [2.03, vec4(0.70, 0.64, 0.52, 1.0)], [2.27, vec4(0.62, 0.57, 0.47, 1.0)]                 // A 고리
        ]
    },
    uranus: {
        inner: 1.64, outer: 2.0,
        bands: [
            [1.64, none], [1.65, vec4(0.30, 0.30, 0.32, 0.6)], [1.67, none],
            [1.85, none], [1.86, vec4(0.30, 0.30, 0.32, 0.5)], [1.88, none],
            [1.96, none], [1.97, vec4(0.45, 0.45, 0.48, 0.9)], [2.0, vec4(0.45, 0.45, 0.48, 0.9)]
        ]
    },
    neptune: {
        inner: 1.7, outer: 2.5,
        bands: [
            [1.7, none], [1.71, vec4(0.28, 0.30, 0.38, 0.5)], [1.73, none],
            [2.1, none], [2.11, vec4(0.28, 0.30, 0.38, 0.5)], [2.13, none],
            [2.2, none], [2.21, vec4(0.35, 0.37, 0.45, 0.6)], [2.4, vec4(0.30, 0.32, 0.40, 0.4)],
            [2.5, none]
        ]
    }
};

let orbits = {
    sun: {a: 0, e: 0, orbitalPeriod: 0, spin: 0, tilt: 7.25, rotationPeriod: 25.38, r: 695700000, colorFunc: sunColor, type: "sun"},
    mercury: { a: 0.387, e: 0.206, orbitalPeriod: 87.97, minH: -5380, maxH: 4980, minColor: vec4(0.25, 0.23, 0.22, 1.0), maxColor: vec4(0.75, 0.72, 0.68, 1.0), tilt: 0.01, rotationPeriod: 58.65, r: 2439400, colorFunc: rockyPlanetColor, type: "rocky", id: 0, elevation: elevation_mercury },
    venus:   { a: 0.723, e: 0.007, orbitalPeriod: 224.70, minH: -2950, maxH: 11690, minColor: vec4(0.45, 0.22, 0.08, 1.0), maxColor: vec4(0.95, 0.78, 0.45, 1.0), tilt: 2.64, rotationPeriod: -243.02, r: 6051000, colorFunc: rockyPlanetColor, type: "rocky", id: 1, elevation: elevation_venus },
    earth:   { a: 1.000, e: 0.017, orbitalPeriod: 365.26, tilt: 23.44, rotationPeriod: 0.997, r: 6371000, colorFunc: elevationColor, type: "earth", id: 2, elevation: elevation },
    mars:    { a: 1.524, e: 0.093, orbitalPeriod: 686.98, minH: -8070, maxH: 21130, minColor: vec4(0.35, 0.12, 0.07, 1.0), maxColor: vec4(0.90, 0.60, 0.40, 1.0), tilt: 25.19, rotationPeriod: 1.026, r: 3396000, colorFunc: rockyPlanetColor, type: "rocky", id: 3, elevation: elevation_mars },
    jupiter: { a: 5.203, e: 0.048, orbitalPeriod: 4332.6, rotationPeriod: 0.414, tilt: 3.13,  r: 69911000, colorFunc: gasPlanetColor, type: "gas", bands: jupiterBands, id: 4 },
    saturn: { a: 9.537, e: 0.054, orbitalPeriod: 10759,  rotationPeriod: 0.444, tilt: 26.73, r: 58232000, colorFunc: gasPlanetColor, type: "gas", bands: saturnBands, id: 5 },
    uranus: { a: 19.19, e: 0.047, orbitalPeriod: 30687,  rotationPeriod: 0.718, tilt: 97.77, r: 25362000, colorFunc: gasPlanetColor, type: "gas", bands: uranusBands, id: 6 },
    neptune: { a: 30.07, e: 0.009, orbitalPeriod: 60190,  rotationPeriod: 0.671, tilt: 28.32, r: 24622000, colorFunc: gasPlanetColor, type: "gas", bands: neptuneBands, id: 7 },
};
let AU_SCALE = 10;

let orbitPos = [0, 0, 0, 0, 0, 0, 0, 0];

let radius = 50;                      
let theta = 0;                        
let phi = Math.atan2(30, 40);         
let dr = 5.0 * Math.PI / 180.0;       
let zoom = 1.0;
let PHI_LIMIT = 89 * Math.PI / 180; 

let pointsArray = [];
let normalsArray = [];
let colorsArray = [];

let lightPosition = vec4(0.0, 0.0, 0.0, 1.0 );
let lightAmbient = vec4(0.2, 0.2, 0.2, 1.0 );
let lightDiffuse = vec4( 1.0, 1.0, 1.0, 1.0 );
let lightSpecular = vec4( 1.0, 1.0, 1.0, 1.0 );

// let materialAmbient = vec4( 1.0, 0.0, 1.0, 1.0 );
// let materialDiffuse = vec4( 1.0, 0.0, 1.0, 1.0 );
// let materialSpecular = vec4( 0.8, 0.8, 0.8, 1.0 );
let materialShininess = 20.0;

let fpd = 40;
let frame = 0;

let modelViewMatrixLoc, projectionMatrixLoc, normalMatrixLoc, lightPositionLoc, ambientLoc;
let occludersLoc, indexLoc;

function sunColor(v, orbit){
    if(Math.random() > 0.5) return vec4(1.0, 0.0, 0.0, 1.0);
    return vec4(1.0, 1.0, 0.0, 1.0);
}

//지구 색
function elevationColor(v, orbit) {
    let h = v[3];
    let r = orbit.r
    let deepSea = vec4(0.08, 0.2, 0.5, 1.0);
    let sea  = vec4(0.1, 0.3, 0.7, 1.0);
    let low  = vec4(0.2, 0.6, 0.2, 1.0);
    let hill = vec4(0.8, 0.7, 0.3, 1.0);
    let mt   = vec4(0.6, 0.4, 0.2, 1.0);
    let snow = vec4(0.95, 0.95, 0.95, 1.0);

    let seaBoundary = 5000 / r, lowBoundary = 500 / r, hillBoundary = 1000 / r, mtBoundary = 1500 / r, snowBoundary = 1000 / r; //누적

    if (h <= 1) return mix(sea, deepSea, (1 - h) / seaBoundary);   // 바다
    h -= 1;
    if (h < lowBoundary) return mix(sea, low, h / lowBoundary);   // 저지대
    h -= lowBoundary;
    if (h < hillBoundary)  return mix(low, hill, h / hillBoundary);   // 구릉
    h -= hillBoundary;
    if (h < mtBoundary)  return mix(hill, mt, h / mtBoundary);   // 산지
    h -= mtBoundary;
    return mix(mt, snow, h / snowBoundary);          // 고산
}

//암석형 행성 색(지구 제외)
function rockyPlanetColor(v, orbit) {
    let h = v[3];
    let elev = (h - 1) * orbit.r;                    
    let t = (elev - orbit.minH) / (orbit.maxH - orbit.minH);     
    t = Math.min(Math.max(t, 0), 1);           
    return mix(orbit.minColor, orbit.maxColor, t);
}

function gasPlanetColor(v, orbit){
    let bands = orbit.bands;
    let y = v[1] / Math.hypot(v[0], v[1], v[2]);
    let lat = Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI;
    for(let i = 1; i < bands.length; i++){
        if(bands[i][0] >= lat) 
            return mix(bands[i - 1][1], bands[i][1], (lat - bands[i - 1][0]) / (bands[i][0] - bands[i - 1][0]));
    }
    return bands[bands.length - 1][1];
}

function triangle(a, b, c, orbit, color) {
    if(Object.hasOwn(orbit, "id")){
        colorsArray.push(orbit.colorFunc(a, orbit));
        colorsArray.push(orbit.colorFunc(b, orbit));
        colorsArray.push(orbit.colorFunc(c, orbit));
    }else{
        colorsArray.push(color);
        colorsArray.push(color);
        colorsArray.push(color);
    }

    pointsArray.push(vec4(a[0], a[1], a[2], 1.0));
    pointsArray.push(vec4(b[0], b[1], b[2], 1.0));
    pointsArray.push(vec4(c[0], c[1], c[2], 1.0));

    normalsArray.push(vec4(a[0],a[1], a[2], 0.0));
    normalsArray.push(vec4(b[0],b[1], b[2], 0.0));
    normalsArray.push(vec4(c[0],c[1], c[2], 0.0));
}

function spherePoint(i, j, stacks, slices, orbit) {
    let lat = Math.PI * i / stacks;
    let lon = 2.0 * Math.PI * j / slices;
    let h = 1.0;
    if(Object.hasOwn(orbit, "elevation"))
        h = 1.0 + orbit.elevation[i][j % slices] / orbit.r;

    return vec4(h * Math.sin(lat) * Math.cos(lon),
                h * Math.sin(lat) * Math.sin(lon),
                h * Math.cos(lat),
                h);
}

function sphere(stacks, slices, orbit) {
    let cnt = 0;
    for (let i = 0; i < stacks; i++) {
        for (let j = 0; j < slices; j++) {
            let a = spherePoint(i, j, stacks, slices, orbit);
            let b = spherePoint(i + 1, j, stacks, slices, orbit);
            let c = spherePoint(i + 1, j + 1, stacks, slices, orbit);
            let d = spherePoint(i, j + 1, stacks, slices, orbit);

            let color = orbit.colorFunc(a, orbit);
            if (i != stacks - 1){
                triangle(a, b, c, orbit, color);
                cnt += 3;
            }
            if (i != 0){
                triangle(a, c, d, orbit, color);
                cnt += 3;
            }
        }
    }

    return cnt;
}

function ellipsePosition(a, e, theta) {
    let r = a * (1 - e * e) / (1 + e * Math.cos(theta));
    return vec3(r * Math.cos(theta) * AU_SCALE, 0, -r * Math.sin(theta) * AU_SCALE);
}

function solveKepler(M, e) {
    let E = e < 0.8 ? M : Math.PI;
    for (let i = 0; i < 10; i++) {
        let d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        E -= d;
        if (Math.abs(d) < 1e-8) break;
    }
    return E;
}

function orbitPosition(name, t) {
    let { a, e, orbitalPeriod } = orbits[name];
    if (a === 0) return vec3(0, 0, 0);

    let M = 2 * Math.PI * (t / orbitalPeriod % 1);          // 평균 근점 이각
    let E = solveKepler(M, e);                              // 이심 근점 이각
    let theta = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));   // 진근점 이각
    return ellipsePosition(a, e, theta);
}

// 모델 행렬: 크기 -> 자전 -> 궤도 위치로 이동
function planetModelMatrix(name, t, size) {
    let p = orbitPosition(name, t);
    let spinDeg = 360 * (t / orbits[name].rotationPeriod % 1);
    size = size * Math.pow(orbits[name].r / orbits.earth.r, 0.4);

    orbitPos[orbits[name].id] = p;

    let m = translate(p[0], p[1], p[2]);
    m = mult(m, rotate(orbits[name].tilt, vec3(0, 0, 1)));
    m = mult(m, rotate(spinDeg, vec3(0, 1, 0)));
    m = mult(m, scalem(size, size, size));
    return m;
}

function ringColorAt(radiusRatio, bands) {
    if (radiusRatio <= bands[0][0]) return bands[0][1];
    for (let i = 1; i < bands.length; i++) {
        if (radiusRatio <= bands[i][0]) {
            let [r0, c0] = bands[i - 1];
            let [r1, c1] = bands[i];
            return mix(c0, c1, (radiusRatio - r0) / (r1 - r0));
        }
    }
    return bands[bands.length - 1][1];
}

function addRingMesh(ringBands, segments = 128, rings = 64) {
    let cnt = 0;
    let p = (r, a) => vec4(r * Math.cos(a), 0, -r * Math.sin(a), 1.0);

    for (let k = 0; k < rings; k++) {
        let r0 = ringBands.inner + (ringBands.outer - ringBands.inner) * k / rings;
        let r1 = ringBands.inner + (ringBands.outer - ringBands.inner) * (k + 1) / rings;
        let c0 = ringColorAt(r0, ringBands.bands), c1 = ringColorAt(r1, ringBands.bands);   // 반지름별 색

        for (let j = 0; j < segments; j++) {
            let a0 = 2 * Math.PI * j / segments;
            let a1 = 2 * Math.PI * (j + 1) / segments;

            let verts = [[r0, a0, c0], [r1, a0, c1], [r1, a1, c1],
                         [r0, a0, c0], [r1, a1, c1], [r0, a1, c0]];
            for (let [r, a, c] of verts) {
                cnt += 1;
                pointsArray.push(p(r, a));
                colorsArray.push(c);
                normalsArray.push(vec4(0, 1, 0, 0));
            }
        }
    }

    return cnt;
}

function moveCamera(dx, dz) {
    let horizontal = vec3(Math.cos(theta), 0, -Math.sin(theta));
    let vertical = vec3(-Math.sin(theta), 0, -Math.cos(theta));

    at = vec3(at[0] + dx * horizontal[0] + dz * vertical[0], at[1], at[2] + dx * horizontal[2] + dz * vertical[2]);
}

function rotateCamera(dTheta, dPhi) {
    theta += dTheta;
    phi = Math.max(-PHI_LIMIT, Math.min(PHI_LIMIT, phi + dPhi));
}

function setupCameraEvents() {
    let dragging = false;

    canvas.addEventListener("pointerdown", e => {
        dragging = true;
        canvas.setPointerCapture(e.pointerId);   // 캔버스 밖으로 나가도 계속 받기
    });
    canvas.addEventListener("pointerup", () => dragging = false);
    canvas.addEventListener("pointercancel", () => dragging = false);
    canvas.addEventListener("pointermove", e => {
        if (dragging) rotateCamera(-e.movementX * 0.01, e.movementY * 0.01);
    });

    canvas.addEventListener("wheel", e => {
        e.preventDefault();                      
        zoom *= (e.deltaY > 0) ? 1.1 : 1 / 1.1; 
        zoom = Math.max(0.05, Math.min(3, zoom));
    }, { passive: false });

    window.addEventListener("keydown", e => {
        let step = 2.0 * zoom;      // 확대할수록 조금씩 이동

        switch (e.code) {
            case "KeyA":  moveCamera(-step, 0); break;
            case "KeyD": moveCamera(step, 0);  break;
            case "KeyW":    moveCamera(0, step);  break;
            case "KeyS":  moveCamera(0, -step); break;
            case "ArrowLeft": rotateCamera(-dr, 0); break;
            case "ArrowRight": rotateCamera(dr, 0);  break;
            case "ArrowUp": rotateCamera(0, dr);  break;
            case "ArrowDown": rotateCamera(0, -dr); break;
            case "KeyR":                        // 처음 상태로
                at = vec3(0, 0, 0);
                theta = 0;
                phi = Math.atan2(30, 40);
                zoom = 1.0;
                break;
            default: return;
        }
        e.preventDefault();
    });
}

function plus(a, b){
    a[0] += b[0];
    a[1] += b[1];
    a[2] += b[2];
    return a;
}

function div(a, b){
    a[0] /= b;
    a[1] /= b;
    a[2] /= b;
    return a;
}

window.onload = function init(){
    canvas = document.getElementById( "gl-canvas" );

    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); }

    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 0.0, 0.0, 0.0, 1.0 );

    gl.enable(gl.DEPTH_TEST);

    let program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    for(let name in orbits){
        let stacks = 72;
        if(name == "sun") stacks = 500;
        let value = 0;
        let orbit = orbits[name];
        value = sphere(stacks, stacks, orbit);
        if(Object.hasOwn(ringBands, name)){
            value += addRingMesh(ringBands[name]);
        }
        cnt.push(value);
    }

    //vNormal
    let nBuffer = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, nBuffer);
    gl.bufferData( gl.ARRAY_BUFFER, flatten(normalsArray), gl.STATIC_DRAW );

    let vNormal = gl.getAttribLocation( program, "vNormal" );
    gl.vertexAttribPointer( vNormal, 4, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vNormal);

    //vPos
    let vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(pointsArray), gl.STATIC_DRAW);

    let vPosition = gl.getAttribLocation( program, "vPosition");
    gl.vertexAttribPointer(vPosition, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);

    //vColor
    let cBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(colorsArray), gl.STATIC_DRAW);

    let vColor = gl.getAttribLocation(program, "vColor");
    gl.vertexAttribPointer(vColor, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vColor);

    modelViewMatrixLoc = gl.getUniformLocation( program, "modelViewMatrix" );
    projectionMatrixLoc = gl.getUniformLocation( program, "projectionMatrix" );
    normalMatrixLoc = gl.getUniformLocation( program, "normalMatrix" );
    lightPositionLoc = gl.getUniformLocation(program, "lightPosition");
    ambientLoc = gl.getUniformLocation(program, "lightAmbient");
    occludersLoc = gl.getUniformLocation(program, "occluders");
    selfIndexLoc = gl.getUniformLocation(program, "selfIndex");
    gl.uniform4fv( gl.getUniformLocation(program, "lightDiffuse"),flatten(lightDiffuse) );
    gl.uniform4fv( gl.getUniformLocation(program, "lightSpecular"),flatten(lightSpecular) );
    gl.uniform1f( gl.getUniformLocation(program, "shininess"),materialShininess );

    let fpdSlider = document.getElementById("fpdSlider");
    fpdSlider.addEventListener('input', () => {
        fpd = fpdSlider.value;
    });

    setupCameraEvents();
    render();
}

function draw(viewMatrix, modelMatrix, projectionMatrix, start, cnt){
    modelViewMatrix = mult(viewMatrix, modelMatrix);

    let normalMatrix = [
        vec3(modelViewMatrix[0][0], modelViewMatrix[0][1], modelViewMatrix[0][2]),
        vec3(modelViewMatrix[1][0], modelViewMatrix[1][1], modelViewMatrix[1][2]),
        vec3(modelViewMatrix[2][0], modelViewMatrix[2][1], modelViewMatrix[2][2])
    ];
    normalMatrix.matrix = true;

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix) );
    gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix) );
    gl.uniformMatrix3fv(normalMatrixLoc, false, flatten(normalMatrix) );

    gl.drawArrays( gl.TRIANGLES, start, cnt );
}

let eye = vec3(radius * Math.cos(phi) * Math.sin(theta),
            radius * Math.sin(phi),
            radius * Math.cos(phi) * Math.cos(theta));;
let at = vec3(0.0, 0.0, 0.0);
let up = vec3(0.0, 1.0, 0.0);

let len = 50;
let near = -10;
let far = 100;
let left = -len;
let right = len;
let ytop = len;
let bottom = -len;

let orbitName = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"]

//1day: 20frame
function render(){
    gl.clear( gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    t = frame / 100;

    eye = vec3(at[0] + radius * Math.cos(phi) * Math.sin(theta),
           at[1] + radius * Math.sin(phi),
           at[2] + radius * Math.cos(phi) * Math.cos(theta));

    let viewMatrix = lookAt(eye, at, up);
    let fovy = Math.min(120, 60 * zoom);
    projectionMatrix = perspective(fovy, canvas.width / canvas.height, 0.1, 1000);
    gl.uniform4fv(lightPositionLoc, flatten(mult(viewMatrix, lightPosition)));

    let occluders = [];
    for(let i = 0; i < 8; i++){
        let p = mult(viewMatrix, vec4(orbitPos[i][0], orbitPos[i][1], orbitPos[i][2], 1.0))
        occluders.push(vec4(p[0], p[1], p[2], Math.pow(orbits[orbitName[i]].r / orbits.earth.r, 0.4)));
    }
    gl.uniform4fv(occludersLoc, flatten(occluders));

    let sum = 0;

    gl.uniform4fv(ambientLoc, flatten(vec4(1.0, 1.0, 1.0, 1.0)));
    draw(viewMatrix, planetModelMatrix("sun", t, 0.4), projectionMatrix, sum, cnt[0]);
    sum += cnt[0];

    gl.uniform4fv(ambientLoc, flatten(lightAmbient));
    let idx = 1;
    for(let name in orbits){
        if(name == "sun") continue;
        gl.uniform1i(indexLoc, orbits[name].id);
        let modelMatrix = planetModelMatrix(name, t, 0.4);
        draw(viewMatrix, modelMatrix, projectionMatrix, sum, cnt[idx]);
        // console.log(sum);
        // console.log(cnt[idx]);
        sum += cnt[idx];
        idx += 1;
    }

    frame += 100 / fpd;
    window.requestAnimFrame(render);
}