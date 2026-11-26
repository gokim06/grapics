let gl;
let points = [];
let divideTarget = 0;
let colorLoc;
let red = 1.0;
let green = 0.0;
let blue = 0.0;

window.onload = function init(){
    let canvas = document.getElementById("gl-canvas");

    gl = WebGLUtils.setupWebGL(canvas);
    if(!gl){
        alert("WebGL isn't available");
    }
    
    //canvas init
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 0.0, 0.0, 1.0)

    let program = initShaders(gl, "vertex-shader", "fragment-shader")
    gl.useProgram(program);

    colorLoc = gl.getUniformLocation(program, "color");
    gl.uniform4fv(colorLoc, vec4(red, green, blue, 1.0));

    let bufferId = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, bufferId );
    gl.bufferData( gl.ARRAY_BUFFER, 2*Math.pow(8, 8), gl.STATIC_DRAW );

    let vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition ); 

    document.getElementById("divideSlider").onchange = function(event){
        divideTarget = Number(event.target.value);
        render();
    }

    document.getElementById("redSlider").onchange = function(event){
        changeColor(event);
    }

    document.getElementById("greenSlider").onchange = function(event){
        changeColor(event);
    }

    document.getElementById("blueSlider").onchange = function(event){
        changeColor(event);
    }

    render();
};

function changeColor(event, program){
    switch(event.target.id){
        case "redSlider":
            red = Number(event.target.value) / 255;
            break;
        case "greenSlider":
            green = Number(event.target.value) / 255;
            break;
        case "blueSlider":
            blue = Number(event.target.value) / 255;
            break;
    }

    gl.uniform4fv(colorLoc, vec4(red, green, blue, 1.0));
    render();

    return;
}

function divideRectangle(a, b, c, d, divTarget){
    // if(divTarget == 0){
    //     console.log("find (" + a[0] + ", " + a[1] + ") "+"(" + b[0] + ", " + b[1] + ") "+"(" + c[0] + ", " + c[1] + ") "+"(" + d[0] + ", " + d[1] + ") ");
    //     points.push(a, b, c);
    //     points.push(a, c, d);
    //     return;
    // }
    if(divTarget == 0) return;

    console.log("(" + a[0] + ", " + a[1] + ") "+"(" + b[0] + ", " + b[1] + ") "+"(" + c[0] + ", " + c[1] + ") "+"(" + d[0] + ", " + d[1] + ") ");

    divTarget--;

    //Legacy logic

    // let aab = mix(a, b, 1 / 3);
    // let aad = mix(a, d, 1 / 3);
    // let aac = mix(a, c, 1 / 3);
    // let bba = mix(b, a, 1 / 3);
    // let bbc = mix(b, c, 1 / 3);
    // let bbd = mix(b, d, 1 / 3);
    // let ccb = mix(c, b, 1 / 3);
    // let ccd = mix(c, d, 1 / 3);
    // let cca = mix(c, a, 1 / 3);
    // let ddc = mix(d, c, 1 / 3);
    // let dda = mix(d, a, 1 / 3);
    // let ddb = mix(d, b, 1 / 3);

    // divideRectangle(a, aab, aac, aad, divTarget);
    // divideRectangle(aad, aac, ddb, dda, divTarget);
    // divideRectangle(dda, ddb, ddc, d, divTarget);
    // divideRectangle(ddb, cca, ccd, ddc, divTarget);
    // divideRectangle(cca, ccb, c, ccd, divTarget);
    // divideRectangle(bbd, bbc, ccb, cca, divTarget);
    // divideRectangle(bba, b, bbc, bbd, divTarget);
    // divideRectangle(aab, bba, bbd, aac, divTarget);

    let dy = (a[1] - b[1]) / 3;
    let dx = (d[0] - a[0]) / 3;

    for(let i = 0; i < 3; i++){
        for(let j = 0; j < 3; j++){
            
            let nxtA = vec2(a[0] + dx * j, a[1] - dy * i);
            let nxtB = vec2(a[0] + dx * j, a[1] - dy * (i + 1));
            let nxtC = vec2(a[0] + dx * (j + 1), a[1] - dy * (i + 1));
            let nxtD = vec2(a[0] + dx * (j + 1), a[1] - dy * i);
            if(i == 1 && j == 1){
                points.push(nxtA, nxtB, nxtC);
                points.push(nxtA, nxtC, nxtD);
                continue;
            }
            divideRectangle(nxtA, nxtB, nxtC, nxtD, divTarget);
        }
    }
}

function render(){
    let vertices = [
        vec2(-1, 1),
        vec2(-1, -1),
        vec2(1, -1),
        vec2(1, 1)
    ];

    points = [];
    divideRectangle(vertices[0], vertices[1], vertices[2], vertices[3], divideTarget);

    gl.bufferSubData( gl.ARRAY_BUFFER, 0, flatten(points));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, points.length)
}
