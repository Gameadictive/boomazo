"""Contorno del icono de Boomazo, con las mismas medidas que render-icono-3d.py (Blender)."""
import json, math
from shapely.geometry import Polygon

def punto(x, y):
    return ((x - 256) / 100, (262 - y) / 100)

estrella = []
for i in range(20):
    a = math.radians(-90 + i * 18)
    r = .95 * (206 if i % 2 == 0 else 150)
    estrella.append(punto(256 + r * math.cos(a), 262 + r * math.sin(a)))
estrella = Polygon(estrella).buffer(-.1).buffer(.215, quad_segs=8)
triangulo = Polygon([punto(216, 186), punto(336, 262), punto(216, 338)]).buffer(.13, quad_segs=8)

def lista(g):
    return json.dumps([[round(x, 4), round(y, 4)] for x, y in list(g.simplify(.0005).exterior.coords)[:-1]])

print("// Generado por formas.py; no editar a mano.")
print("export const ESTRELLA = " + lista(estrella) + ";")
print("export const TRIANGULO = " + lista(triangulo) + ";")
