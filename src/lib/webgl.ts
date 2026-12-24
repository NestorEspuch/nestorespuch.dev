const VERTICE_PANTALLA = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const TRIANGULO_PANTALLA = new Float32Array([-1, -1, 3, -1, -1, 3]);

export type Uniformes<K extends string> = Record<K, WebGLUniformLocation | null>;

function compilar(gl: WebGLRenderingContext, tipo: number, fuente: string): WebGLShader | null {
  const shader = gl.createShader(tipo);
  if (!shader) return null;
  gl.shaderSource(shader, fuente);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export function prepararPantalla(gl: WebGLRenderingContext, fragmento: string): WebGLProgram | null {
  const vertices = compilar(gl, gl.VERTEX_SHADER, VERTICE_PANTALLA);
  const pixeles = compilar(gl, gl.FRAGMENT_SHADER, fragmento);
  const programa = gl.createProgram();
  if (!vertices || !pixeles || !programa) return null;
  gl.attachShader(programa, vertices);
  gl.attachShader(programa, pixeles);
  gl.bindAttribLocation(programa, 0, "p");
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, TRIANGULO_PANTALLA, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return programa;
}

export function prepararTextura(gl: WebGLRenderingContext, programa: WebGLProgram): void {
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.uniform1i(gl.getUniformLocation(programa, "tx"), 0);
}

export function leerUniformes<K extends string>(gl: WebGLRenderingContext, programa: WebGLProgram, nombres: readonly K[]): Uniformes<K> {
  return Object.fromEntries(nombres.map((nombre) => [nombre, gl.getUniformLocation(programa, nombre)])) as Uniformes<K>;
}
