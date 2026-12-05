# Scene 1, Ayodhya today: the temple wall, the market, the hoarding scaffold, the grandmother's step,
# the ghats down to the river, and the riverbank where the world repaints into forest.
# Collision is a list of boxes on the play plane; everything else is set dressing.
extends Node3D

var solids: Array = []    # {rect: Rect2(left, bottom, w, h), oneway: bool}
var climbs: Array = []    # Rect2 zones Narada can climb
var repaint_slots: Array = []  # {x, town: Node3D, forest: Node3D}
var children_nodes: Array = []
var mats := {}
var font_title: Font
var font_hand: Font
var bell: Node3D
var basket: Node3D

const STONE := Color(0.84, 0.6, 0.42)
const STONE_DARK := Color(0.6, 0.38, 0.3)
const GROUND := Color(0.56, 0.36, 0.28)
const GHAT := Color(0.78, 0.62, 0.48)
const WOOD := Color(0.55, 0.34, 0.2)
const SIL := Color(0.25, 0.14, 0.17)

func _ready() -> void:
	font_title = load("res://assets/fonts/yatra-one.woff2")
	font_hand = load("res://assets/fonts/kalam-700.woff2")
	_build()

func mat(c: Color, unshaded := false) -> StandardMaterial3D:
	var key := "%s%s" % [c.to_html(), unshaded]
	if mats.has(key):
		return mats[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = 1.0
	m.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	if unshaded:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mats[key] = m
	return m

func box(x0: float, y0: float, x1: float, y1: float, z0: float, z1: float, c: Color, parent: Node = self) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var b := BoxMesh.new()
	b.size = Vector3(x1 - x0, y1 - y0, z1 - z0)
	mi.mesh = b
	mi.material_override = mat(c)
	mi.position = Vector3((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5)
	parent.add_child(mi)
	return mi

func solid(x0: float, y0: float, x1: float, y1: float, c: Color, oneway := false, z0 := -1.5, z1 := 1.2) -> void:
	solids.append({"rect": Rect2(x0, y0, x1 - x0, y1 - y0), "oneway": oneway})
	if c.a > 0:
		box(x0, y0, x1, y1, z0, z1, c)

func cyl(x: float, y0: float, y1: float, z: float, r: float, c: Color, parent: Node = self) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var m := CylinderMesh.new()
	m.top_radius = r
	m.bottom_radius = r
	m.height = y1 - y0
	m.radial_segments = 8
	mi.mesh = m
	mi.material_override = mat(c)
	mi.position = Vector3(x, (y0 + y1) * 0.5, z)
	parent.add_child(mi)
	return mi

func label(text: String, pos: Vector3, size := 64, c := Color(0.2, 0.1, 0.08), f: Font = null, w := 0) -> Label3D:
	var l := Label3D.new()
	l.text = text
	l.font = f if f != null else font_title
	l.font_size = size
	l.pixel_size = 0.01
	l.modulate = c
	l.outline_size = 0
	l.position = pos
	l.shaded = false
	l.double_sided = true
	if w > 0:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD
		l.width = w
	add_child(l)
	return l

# A person in the background: a flat dark silhouette, so only Narada is a real model in this test.
func person(x: float, y: float, z: float, h := 1.65, sitting := false) -> Node3D:
	var n := Node3D.new()
	n.position = Vector3(x, y, z)
	var body := MeshInstance3D.new()
	var cap := CapsuleMesh.new()
	cap.radius = 0.26 * h / 1.65
	cap.height = (h * 0.62) if not sitting else h * 0.45
	body.mesh = cap
	body.position.y = cap.height * 0.5
	body.material_override = mat(SIL, true)
	n.add_child(body)
	var head := MeshInstance3D.new()
	var sp := SphereMesh.new()
	sp.radius = 0.17 * h / 1.65
	sp.height = sp.radius * 2
	head.mesh = sp
	head.position.y = cap.height + sp.radius * 0.9
	head.material_override = mat(SIL, true)
	head.name = "Head"
	n.add_child(head)
	add_child(n)
	return n

func ground_below(x: float, y: float) -> float:
	var best := -50.0
	for s in solids:
		var r: Rect2 = s.rect
		if x >= r.position.x and x <= r.end.x and r.end.y <= y + 0.05 and r.end.y > best:
			best = r.end.y
	return best

func _build() -> void:
	# --- Walls at the ends
	solid(-16, -1, -14, 20, Color(0, 0, 0, 0))
	solid(205, -6, 207, 20, Color(0, 0, 0, 0))

	# --- 1. The temple wall where Narada sits, with the bell above him
	solid(-14, -14, 76, 0, GROUND, false, -3.0, 1.5)
	solid(-8, 0, -1, 6, STONE)
	for i in 7:  # crenellations
		box(-7.8 + i * 1.0, 6, -7.4 + i * 1.0, 6.45, -1.5, -0.6, STONE_DARK)
	box(-13, 0, -8, 11, -6, -3.5, STONE_DARK)  # temple tower behind
	var top := MeshInstance3D.new()
	var cone := CylinderMesh.new()
	cone.top_radius = 0.2
	cone.bottom_radius = 2.6
	cone.height = 6.0
	top.mesh = cone
	top.material_override = mat(STONE)
	top.position = Vector3(-10.5, 14, -4.75)
	add_child(top)
	box(-10.6, 17, -10.4, 18.6, -4.8, -4.7, Color(0.85, 0.4, 0.15))
	box(-10.4, 18.0, -9.4, 18.6, -4.76, -4.74, Color(0.95, 0.5, 0.15))  # flag
	cyl(-6.2, 6, 9.5, -0.6, 0.12, STONE_DARK)  # bell arch
	cyl(-2.6, 6, 9.5, -0.6, 0.12, STONE_DARK)
	box(-6.5, 9.4, -2.3, 9.7, -0.75, -0.45, STONE_DARK)
	bell = Node3D.new()
	bell.position = Vector3(-4.4, 9.4, -0.6)
	var bm := MeshInstance3D.new()
	var bc := CylinderMesh.new()
	bc.top_radius = 0.22
	bc.bottom_radius = 0.5
	bc.height = 0.85
	bm.mesh = bc
	bm.position.y = -0.6
	bm.material_override = mat(Color(0.86, 0.66, 0.24))
	bell.add_child(bm)
	add_child(bell)

	# Flower seller and her basket, where he lands
	basket = Node3D.new()
	basket.position = Vector3(3.2, 0, 0.4)
	var bk := MeshInstance3D.new()
	var bkm := CylinderMesh.new()
	bkm.top_radius = 0.8
	bkm.bottom_radius = 0.55
	bkm.height = 0.55
	bk.mesh = bkm
	bk.position.y = 0.27
	bk.material_override = mat(Color(0.72, 0.55, 0.3))
	basket.add_child(bk)
	for i in 14:
		var fl := MeshInstance3D.new()
		var s := SphereMesh.new()
		s.radius = 0.13
		s.height = 0.22
		fl.mesh = s
		fl.material_override = mat(Color(1.0, 0.55, 0.08) if i % 3 else Color(0.98, 0.78, 0.1))
		fl.position = Vector3(sin(i * 2.3) * 0.55, 0.55, cos(i * 1.7) * 0.4)
		basket.add_child(fl)
	add_child(basket)
	person(5.0, 0, -0.6, 1.5, true)

	# --- 2. The market: awnings to bounce across, crates up to the temple wall
	var awn := [[7.5, 10.5, 2.3, Color(0.92, 0.48, 0.16)], [12.5, 15.8, 2.6, Color(0.2, 0.55, 0.55)], [18.5, 21.5, 2.3, Color(0.85, 0.3, 0.42)]]
	for a in awn:
		solid(a[0], a[2] - 0.15, a[1], a[2], a[3], true, -1.2, 0.8)
		cyl(a[0] + 0.15, 0, a[2], -1.0, 0.06, WOOD)
		cyl(a[1] - 0.15, 0, a[2], -1.0, 0.06, WOOD)
		box(a[0], 0, a[1], 0.9, -1.4, -0.6, WOOD.darkened(0.2))  # stall table
		for k in 4:
			box(a[0] + 0.3 + k * 0.7, 0.9, a[0] + 0.7 + k * 0.7, 1.2, -1.2, -0.8, Color(0.95, 0.6 - k * 0.1, 0.2 + k * 0.15))
	solid(24.8, 0, 26.0, 1.2, WOOD)
	solid(26.0, 0, 27.3, 2.4, WOOD.lightened(0.1))
	solid(27.3, 0, 37, 3.4, STONE)
	box(27.3, 3.4, 37, 3.6, -1.5, 1.2, STONE_DARK)
	# sweet shop with its TV on the wall
	box(29.5, 3.6, 34.5, 7.2, -3.0, -1.6, Color(0.93, 0.8, 0.6))
	box(30.2, 4.6, 33.8, 6.6, -1.62, -1.55, Color(0.1, 0.1, 0.14))
	label("BREAKING:\nMONKEY STEALS\nTEMPLE MARIGOLDS", Vector3(32, 5.6, -1.5), 34, Color(1, 0.85, 0.3))
	label("Mithai", Vector3(32, 7.6, -1.5), 60, Color(0.6, 0.15, 0.1))
	# father and son walking through the market
	var fa := person(11.0, 0, -0.4, 1.75)
	fa.name = "Father"
	var so := person(11.9, 0, -0.4, 1.15)
	so.name = "Son"
	solid(37, -1, 37.01, 0, Color(0, 0, 0, 0))
	# the selfie crowd under the sign
	label("No Selfies", Vector3(41, 3.6, -2.0), 70, Color(0.7, 0.12, 0.1))
	box(39.2, 3.0, 42.8, 4.2, -2.1, -2.05, Color(0.98, 0.94, 0.84))
	for i in 7:
		var p := person(38.5 + i * 0.9, 0, -2.6 - (i % 2) * 0.5, 1.5 + (i % 3) * 0.12)
		var ph := MeshInstance3D.new()
		var pb := BoxMesh.new()
		pb.size = Vector3(0.12, 0.2, 0.02)
		ph.mesh = pb
		ph.material_override = mat(Color(0.85, 0.95, 1.0), true)
		ph.position = Vector3(0.15, 1.75 + (i % 3) * 0.12, 0.25)
		p.add_child(ph)

	# --- 3. The hoarding scaffold over the ghats
	climbs.append(Rect2(49.3, 0, 1.4, 9.9))
	for py in [3.2, 6.4, 9.6]:
		solid(48.0, py - 0.15, 55.5, py, WOOD, true, -0.8, 0.8)
	for px in [48.2, 51.8, 55.3]:
		cyl(px, 0, 9.6, 0.6, 0.07, WOOD.darkened(0.25))
		cyl(px, 0, 9.6, -0.6, 0.07, WOOD.darkened(0.25))
	for ry in range(1, 10):
		box(49.4, ry * 1.0 - 0.04, 50.6, ry * 1.0 + 0.04, 0.55, 0.65, WOOD.lightened(0.15))  # ladder rungs
	cyl(49.4, 0, 9.9, 0.6, 0.05, WOOD.lightened(0.15))
	cyl(50.6, 0, 9.9, 0.6, 0.05, WOOD.lightened(0.15))
	box(50.5, 7.0, 60.5, 13.0, -1.6, -1.4, Color(0.98, 0.93, 0.78))
	box(50.3, 6.8, 60.7, 13.2, -1.7, -1.62, Color(0.2, 0.4, 0.6))
	var face := MeshInstance3D.new()
	var fs := SphereMesh.new()
	fs.radius = 2.0
	fs.height = 4.0
	face.mesh = fs
	face.scale = Vector3(1, 1.1, 0.12)
	face.position = Vector3(57.5, 10.0, -1.3)
	face.material_override = mat(Color(0.86, 0.62, 0.45))
	add_child(face)
	box(56.0, 9.0, 59.0, 9.3, -1.06, -1.0, Color(0.98, 0.98, 0.95))  # the smile
	box(55.9, 9.35, 59.1, 9.75, -1.07, -1.02, Color(0.15, 0.1, 0.08))  # moustache
	box(56.3, 10.6, 56.9, 11.0, -1.06, -1.0, Color(0.15, 0.1, 0.08))  # eyes
	box(58.1, 10.6, 58.7, 11.0, -1.06, -1.0, Color(0.15, 0.1, 0.08))
	box(55.6, 11.6, 59.4, 12.4, -1.08, -1.03, Color(0.12, 0.08, 0.06))  # hair
	box(56.4, 6.8, 58.6, 8.0, -1.4, -1.3, Color(1, 1, 1))  # collar
	label("New public toilet,\nthanks to me", Vector3(53.2, 11.2, -1.35), 52, Color(0.15, 0.25, 0.5), font_title, 0)

	# --- 4. The grandmother's step
	solid(61.5, 0, 67.5, 0.45, GHAT)
	box(60, 0, 69, 3.2, -3.5, -1.8, STONE)  # small shrine behind
	box(62.5, 3.2, 66.5, 4.0, -3.4, -1.9, STONE_DARK)
	var gm := person(63.4, 0.45, -0.7, 1.45, true)
	gm.name = "Grandmother"
	var boy := person(65.0, 0.45, -0.5, 1.15, true)
	boy.name = "Boy"
	var girl := person(73.0, 0, -0.5, 1.1)
	girl.name = "Girl"

	# --- 5. The ghat steps down to the river, full of children playing statues
	for i in 5:
		var x0 := 76.0 + i * 5.0
		solid(x0, -16, x0 + 5.0, -0.6 * (i + 1), GHAT.darkened(i * 0.03), false, -3.0, 1.5)
	solid(101, -16, 205, -3.0, GROUND.lightened(0.05), false, -3.0, 1.0)
	for cx in [83.0, 92.0, 99.5]:
		var c := person(cx, ground_below(cx, 5), -0.3, 1.1)
		children_nodes.append(c)
	# the river: the one thing that never changes
	var water := MeshInstance3D.new()
	var wp := PlaneMesh.new()
	wp.size = Vector2(320, 30)
	water.mesh = wp
	water.position = Vector3(110, -3.35, 13.0)
	var ws := ShaderMaterial.new()
	ws.shader = load("res://scripts/water.gdshader")
	water.material_override = ws
	add_child(water)

	# --- 6. The riverbank run: the town repaints into forest behind him
	for xo in [119.0, 131.0, 144.0, 157.0, 170.0]:
		var h := 1.0 + fmod(xo, 3.0) * 0.25
		solid(xo, -3.0, xo + 1.1, -3.0 + h, WOOD if xo < 150 else STONE_DARK)
	var bx := 96.0
	var idx := 0
	while bx < 205:
		var town := Node3D.new()
		var forest := Node3D.new()
		add_child(town)
		add_child(forest)
		var hh := 2.2 + fmod(idx * 1.7, 2.6)
		var col: Color = [Color(0.8, 0.6, 0.5), Color(0.72, 0.46, 0.42), Color(0.62, 0.58, 0.66), Color(0.84, 0.7, 0.54)][idx % 4]
		box(bx, -3.0, bx + 4.6, -3.0 + hh, -11.0, -8.0, col, town)
		box(bx + 0.6, -3.0 + hh - 1.2, bx + 1.4, -3.0 + hh - 0.5, -7.99, -7.95, Color(0.95, 0.7, 0.4), town)
		box(bx + 2.6, -3.0 + hh - 1.2, bx + 3.4, -3.0 + hh - 0.5, -7.99, -7.95, Color(0.3, 0.22, 0.2), town)
		if idx % 3 == 0:
			cyl(bx + 2.3, -3.0 + hh, -3.0 + hh + 1.8, -9.5, 0.04, Color(0.2, 0.2, 0.2), town)  # antenna
		cyl(bx + 2.3, -3.0, -3.0 + hh * 0.6, -5.5, 0.22, Color(0.36, 0.24, 0.16), forest)
		for k in 3:
			var leaf := MeshInstance3D.new()
			var ls := SphereMesh.new()
			ls.radius = 1.3 + k * 0.2
			ls.height = ls.radius * 1.6
			leaf.mesh = ls
			leaf.material_override = mat(Color(0.25 + k * 0.05, 0.45 + k * 0.05, 0.3))
			leaf.position = Vector3(bx + 1.5 + k * 0.9, -3.0 + hh * 0.6 + 0.6 + (k % 2) * 0.8, -5.5 - k * 0.3)
			forest.add_child(leaf)
		forest.visible = false
		repaint_slots.append({"x": bx + 2.3, "town": town, "forest": forest})
		bx += 5.4
		idx += 1

func set_repaint(edge_x: float) -> void:
	for s in repaint_slots:
		var done: bool = s.x < edge_x
		s.town.visible = not done
		s.forest.visible = done
