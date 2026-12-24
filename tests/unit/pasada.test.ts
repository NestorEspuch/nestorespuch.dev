import { describe, expect, it, vi, afterEach } from "vitest";
import { CALMA, crearPasada, espera, posicion, puedePasar, type Pasada, Agenda } from "../../src/lib/pasada";

const secuencia = (valores: number[]) => {
  let i = 0;
  return () => valores[i++ % valores.length];
};

describe("espera", () => {
  it("entre pasadas espera de 7 a 14 s", () => {
    expect(espera(() => 0)).toBe(7);
    expect(espera(() => 0.999999)).toBeCloseTo(14, 3);
    expect(espera(() => 0.5)).toBeCloseTo(10.5, 6);
  });
  it("la primera llega antes, de 3 a 5 s", () => {
    expect(espera(() => 0, true)).toBe(3);
    expect(espera(() => 0.999999, true)).toBeCloseTo(5, 3);
  });
});

describe("puedePasar", () => {
  it("no pasa si el usuario movió el cursor sobre el nombre hace menos de 2 s", () => {
    expect(CALMA).toBe(2);
    expect(puedePasar(10, 8.5)).toBe(false);
    expect(puedePasar(10, 8)).toBe(true);
    expect(puedePasar(10, -Infinity)).toBe(true);
  });
});

describe("crearPasada", () => {
  const caja = { x: 0, y: 40, ancho: 1000, alto: 300 };
  const muestras = [
    [0, 0, 0, 0, 0],
    [0.999, 0.999, 0.999, 0.999, 0.999],
    [0.5, 0.5, 0.5, 0.5, 0.5],
    [0.2, 0.8, 0.1, 0.9, 0.3],
    [0.7, 0.3, 0.6, 0.05, 0.95],
  ];

  it("dura entre 350 y 600 ms y empieza y acaba dentro del nombre", () => {
    for (const m of muestras) {
      const p = crearPasada(caja, secuencia(m));
      expect(p.duracion).toBeGreaterThanOrEqual(0.35);
      expect(p.duracion).toBeLessThanOrEqual(0.6);
      for (const [x, y] of [[p.x0, p.y0], [p.x1, p.y1]]) {
        expect(x).toBeGreaterThanOrEqual(caja.x);
        expect(x).toBeLessThanOrEqual(caja.x + caja.ancho);
        expect(y).toBeGreaterThanOrEqual(caja.y);
        expect(y).toBeLessThanOrEqual(caja.y + caja.alto);
      }
    }
  });

  it("cruza solo parte del nombre", () => {
    for (const m of muestras) {
      const p = crearPasada(caja, secuencia(m));
      const tramo = Math.abs(p.x1 - p.x0);
      expect(tramo).toBeGreaterThanOrEqual(caja.ancho * 0.4 - 1e-9);
      expect(tramo).toBeLessThanOrEqual(caja.ancho * 0.85 + 1e-9);
    }
  });

  it("va en las dos direcciones según el azar", () => {
    const ida = crearPasada(caja, secuencia([0.2, 0.5, 0.5, 0.5, 0.5]));
    const vuelta = crearPasada(caja, secuencia([0.8, 0.5, 0.5, 0.5, 0.5]));
    expect(Math.sign(ida.x1 - ida.x0)).not.toBe(Math.sign(vuelta.x1 - vuelta.x0));
  });

  it("la trayectoria es algo curva, nunca recta ni muy curvada", () => {
    for (const m of muestras) {
      const p = crearPasada(caja, secuencia(m));
      const mx = (p.x0 + p.x1) / 2;
      const my = (p.y0 + p.y1) / 2;
      const largo = Math.hypot(p.x1 - p.x0, p.y1 - p.y0);
      const flecha = Math.hypot(p.cx - mx, p.cy - my);
      expect(flecha).toBeGreaterThan(largo * 0.04);
      expect(flecha).toBeLessThanOrEqual(largo * 0.25);
    }
  });

  it("reutiliza el objeto que recibe", () => {
    const destino = crearPasada(caja, secuencia([0.5]));
    const otra = crearPasada(caja, secuencia([0.1, 0.9]), destino);
    expect(otra).toBe(destino);
  });
});

describe("posicion", () => {
  const p: Pasada = { x0: 0, y0: 0, cx: 50, cy: 20, x1: 100, y1: 0, duracion: 0.5 };

  it("empieza en el origen y acaba en el destino", () => {
    const q = { x: -1, y: -1 };
    expect(posicion(p, 0, q)).toBe(true);
    expect(q).toEqual({ x: 0, y: 0 });
    expect(posicion(p, 0.5, q)).toBe(false);
    expect(q.x).toBeCloseTo(100, 9);
    expect(q.y).toBeCloseTo(0, 9);
    expect(posicion(p, 2, q)).toBe(false);
    expect(q.x).toBeCloseTo(100, 9);
  });

  it("avanza siempre hacia delante y pasa cerca del punto de control", () => {
    const q = { x: 0, y: 0 };
    let previa = -1;
    for (let t = 0; t <= 0.5; t += 0.01) {
      posicion(p, t, q);
      expect(q.x).toBeGreaterThanOrEqual(previa);
      previa = q.x;
    }
    posicion(p, 0.25, q);
    expect(q.x).toBeCloseTo(50, 6);
    expect(q.y).toBeCloseTo(10, 6);
  });
});

describe("Agenda", () => {
  const preparar = () => {
    vi.useFakeTimers();
    let ahora = 0;
    const llamadas: number[] = [];
    const agenda = new Agenda(() => llamadas.push(ahora), () => ahora, () => 0);
    const pasar = (segundos: number) => {
      ahora += segundos;
      vi.advanceTimersByTime(segundos * 1000);
    };
    return { agenda, llamadas, pasar };
  };
  afterEach(() => vi.useRealTimers());

  it("la primera pasada llega a los 3 s y las siguientes cada 7 s", () => {
    const { agenda, llamadas, pasar } = preparar();
    agenda.empezar();
    pasar(2.9);
    expect(llamadas).toEqual([]);
    pasar(0.2);
    expect(llamadas).toHaveLength(1);
    agenda.siguiente();
    pasar(6.9);
    expect(llamadas).toHaveLength(1);
    pasar(0.2);
    expect(llamadas).toHaveLength(2);
  });

  it("aplazar retrasa la pasada pendiente sin adelantarla nunca", () => {
    const { agenda, llamadas, pasar } = preparar();
    agenda.empezar();
    pasar(2);
    agenda.aplazar(2);
    pasar(6.9);
    expect(llamadas).toEqual([]);
    pasar(0.2);
    expect(llamadas).toHaveLength(1);
  });

  it("parar cancela la pasada pendiente", () => {
    const { agenda, llamadas, pasar } = preparar();
    agenda.empezar();
    agenda.parar();
    pasar(20);
    expect(llamadas).toEqual([]);
  });
});
