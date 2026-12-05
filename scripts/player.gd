# Narada on the side-scrolling plane (x right, y up, z = 0).
# Run, jump (coyote time, jump buffer, short hop on release), float (hold jump while falling),
# climb (scaffolds, crates), ledge grab and pull-up, freeze (a statue pose that keeps him unseen).
# Movement is our own box physics, so it feels the same on every device.
extends Node3D

const RUN := 6.5
const ACCEL := 45.0
const AIR_ACCEL := 28.0
const GRAVITY := 32.0
const JUMP := 11.5
const CUT_JUMP := 0.45
const FLOAT_FALL := 1.3
const FLOAT_TIME := 1.5
const COYOTE := 0.1
const BUFFER := 0.12
const CLIMB := 4.0
const MAX_FALL := 18.0
const W := 0.6
const H := 1.7
const MODEL_HEIGHT := 1.75

var vel := Vector2.ZERO
var face := 1
var on_ground := false
var ground_t := 0.0
var buffer_t := 0.0
var float_t := 0.0
var jumped := false
var floating := false
var climbing := false
var hanging := false
var hang_top := Vector2.ZERO
var frozen := false
var controlled := true
var state := "idle"
var landed := false

var model: Node3D
var pivot: Node3D
var anim: AnimationPlayer
var anim_names := {}
var shadow: MeshInstance3D
var t := 0.0
var turn := 0.0

func _ready() -> void:
	pivot = Node3D.new()
	add_child(pivot)
	_load_model()
	shadow = MeshInstance3D.new()
	var disc := CylinderMesh.new()
	disc.top_radius = 0.42
	disc.bottom_radius = 0.42
	disc.height = 0.01
	shadow.mesh = disc
	var sm := StandardMaterial3D.new()
	sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	sm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	sm.albedo_color = Color(0.12, 0.05, 0.03, 0.35)
	shadow.material_override = sm
	shadow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	shadow.top_level = true
	add_child(shadow)

func _load_model() -> void:
	var packed: PackedScene = load("res://assets/narada.glb")
	if packed == null:
		push_error("narada.glb did not load")
		return
	model = packed.instantiate()
	pivot.add_child(model)
	# Tripo exports at 1 unit tall: scale him to his game height, feet on the origin.
	var aabb := _model_aabb(model)
	var s := MODEL_HEIGHT / maxf(aabb.size.y, 0.01)
	model.scale = Vector3.ONE * s
	model.position.y = -aabb.position.y * s
	_style_model(model)
	var found := model.find_children("*", "AnimationPlayer", true, false)
	if found.size() > 0:
		anim = found[0]
		for n in anim.get_animation_list():
			var a := anim.get_animation(n)
			a.loop_mode = Animation.LOOP_LINEAR
			_strip_root_motion(a)
			anim_names[String(n).to_lower()] = n
		print("Narada animations: ", anim.get_animation_list())

func _model_aabb(n: Node) -> AABB:
	var box := AABB()
	var first := true
	for mi in n.find_children("*", "MeshInstance3D", true, false):
		var m := mi as MeshInstance3D
		var b: AABB = m.get_aabb()
		if first:
			box = b
			first = false
		else:
			box = box.merge(b)
	return box

# Painted look: toon-lit diffuse, no shine, and a soft dark outline drawn as an inverted hull.
func _style_model(n: Node) -> void:
	var outline := ShaderMaterial.new()
	outline.shader = load("res://scripts/outline.gdshader")
	for mi in n.find_children("*", "MeshInstance3D", true, false):
		var m := mi as MeshInstance3D
		for i in m.mesh.get_surface_count():
			var src: Material = m.get_active_material(i)
			if src is StandardMaterial3D:
				var mat: StandardMaterial3D = src.duplicate()
				mat.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
				mat.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
				mat.roughness = 1.0
				mat.cull_mode = BaseMaterial3D.CULL_BACK
				mat.rim_enabled = true
				mat.rim = 0.35
				mat.rim_tint = 0.6
				mat.next_pass = outline
				m.set_surface_override_material(i, mat)

# Tripo's walk carries the character forward. We move him ourselves, so take the drift out of the hip track
# and keep the bob.
func _strip_root_motion(a: Animation) -> void:
	for tr in a.get_track_count():
		if a.track_get_type(tr) != Animation.TYPE_POSITION_3D:
			continue
		var path := String(a.track_get_path(tr))
		if not (path.ends_with(":Hip") or path.ends_with(":BoneRoot") or path.ends_with(":Hips")):
			continue
		var n := a.track_get_key_count(tr)
		if n < 3:
			continue
		var first: Vector3 = a.track_get_key_value(tr, 0)
		var last: Vector3 = a.track_get_key_value(tr, n - 1)
		var drift := last - first
		var t0 := a.track_get_key_time(tr, 0)
		var t1 := a.track_get_key_time(tr, n - 1)
		for k in n:
			var f := (a.track_get_key_time(tr, k) - t0) / maxf(t1 - t0, 0.001)
			var v: Vector3 = a.track_get_key_value(tr, k)
			a.track_set_key_value(tr, k, v - drift * f)

func _find_anim(keys: Array) -> String:
	for k in keys:
		for n in anim_names:
			if String(n).contains(k):
				return anim_names[n]
	return ""

func _rect(px: float, py: float) -> Rect2:
	return Rect2(px - W * 0.5, py, W, H)

func pos2() -> Vector2:
	return Vector2(position.x, position.y)

func step(dt: float, inp: Dictionary, level) -> void:
	landed = false
	if not controlled:
		return
	var solids: Array = level.solids
	var x := position.x
	var y := position.y
	frozen = inp.freeze and on_ground and not climbing and not hanging
	if frozen:
		vel.x = 0.0
		state = "freeze"
		return

	if hanging:
		vel = Vector2.ZERO
		state = "hang"
		if inp.jump_pressed or inp.y > 0.5:
			position.x = hang_top.x + face * 0.45
			position.y = hang_top.y
			hanging = false
			on_ground = true
			state = "idle"
		elif inp.y < -0.5 or inp.x * face < -0.5:
			hanging = false
			position.y -= 0.25
		return

	# Climbing
	var zone := Rect2()
	var has_zone := false
	for c in level.climbs:
		var cr: Rect2 = c
		if cr.intersects(_rect(x, y)):
			zone = cr
			has_zone = true
			break
	if has_zone and absf(inp.y) > 0.4 and not climbing and not (on_ground and inp.y < 0):
		climbing = true
		floating = false
	if climbing:
		if not has_zone:
			climbing = false
		elif inp.jump_pressed:
			climbing = false
			vel.y = JUMP * 0.8
			vel.x = inp.x * RUN
		else:
			vel = Vector2(inp.x * CLIMB * 0.6, inp.y * CLIMB)
			state = "climb"
			x += vel.x * dt
			y = clampf(y + vel.y * dt, zone.position.y, zone.end.y - 0.3)
			# step off the top of a ladder onto a platform
			for s in solids:
				var r: Rect2 = s.rect
				if s.oneway and absf(y - r.end.y) < 0.3 and x > r.position.x and x < r.end.x and inp.y >= 0:
					y = r.end.y
					if inp.x != 0:
						climbing = false
			position.x = x
			position.y = y
			_collide_y(solids, y)
			if on_ground and inp.y < 0:
				climbing = false
			return

	# Run
	var target: float = inp.x * RUN
	var a := ACCEL if on_ground else AIR_ACCEL
	vel.x += signf(target - vel.x) * minf(absf(target - vel.x), a * dt)
	if inp.x != 0:
		face = 1 if inp.x > 0 else -1

	# Jump with coyote time and a buffer
	ground_t = COYOTE if on_ground else ground_t - dt
	buffer_t = BUFFER if inp.jump_pressed else buffer_t - dt
	if buffer_t > 0 and ground_t > 0:
		vel.y = JUMP
		on_ground = false
		ground_t = 0
		buffer_t = 0
		float_t = FLOAT_TIME
		jumped = true
	if not inp.jump and vel.y > 0 and jumped:
		vel.y *= CUT_JUMP
		jumped = false

	# Float: hold jump while falling, for a limited time each time he leaves the ground
	floating = not on_ground and inp.jump and vel.y <= 0 and float_t > 0
	if floating:
		float_t -= dt
		vel.y = maxf(vel.y - GRAVITY * dt * 0.25, -FLOAT_FALL)
	else:
		vel.y = maxf(vel.y - GRAVITY * dt, -MAX_FALL)

	# Move x, colliding with walls (one-way platforms only block from above)
	x += vel.x * dt
	for s in solids:
		if s.oneway:
			continue
		var r: Rect2 = s.rect
		if not r.intersects(_rect(x, y)):
			continue
		var pushing: float = signf(vel.x) if vel.x != 0 else signf(inp.x)
		if pushing > 0:
			x = r.position.x - W * 0.5 - 0.001
		elif pushing < 0:
			x = r.end.x + W * 0.5 + 0.001
		# ledge grab: in the air, pushing into a wall whose top is near his hands
		var hand := y + H
		if not on_ground and inp.x * pushing > 0 and vel.y < 3 and hand > r.end.y - 0.15 and hand < r.end.y + 0.7 and not s.get("nograb", false):
			hanging = true
			hang_top = Vector2(r.position.x if pushing > 0 else r.end.x, r.end.y)
			y = r.end.y - H + 0.05
			floating = false
			vel = Vector2.ZERO
		vel.x = 0
	position.x = x
	var was := on_ground
	position.y = y + vel.y * dt
	_collide_y(solids, y)
	if on_ground:
		float_t = FLOAT_TIME
		jumped = false
	landed = on_ground and not was
	if hanging:
		state = "hang"
	elif on_ground:
		state = "run" if absf(vel.x) > 0.3 else "idle"
	else:
		state = "float" if floating else ("jump" if vel.y > 0 else "fall")

func _collide_y(solids: Array, prev_y: float) -> void:
	on_ground = false
	for s in solids:
		var r: Rect2 = s.rect
		if not r.intersects(_rect(position.x, position.y)):
			continue
		if s.oneway:
			if vel.y <= 0 and prev_y >= r.end.y - 0.05:
				position.y = r.end.y
				vel.y = 0
				on_ground = true
			continue
		if vel.y <= 0 and position.y > r.end.y - 0.7:
			position.y = r.end.y
			vel.y = 0
			on_ground = true
		elif vel.y > 0:
			position.y = r.position.y - H
			vel.y = 0

# Visuals: pick an animation for the state, turn to face, lean and sway.
func render(dt: float, level) -> void:
	t += dt
	var want := 0.5 * PI * face
	if state == "climb" or state == "hang":
		want = PI
	turn = lerp_angle(turn, want, minf(1.0, dt * 12.0))
	pivot.rotation = Vector3(0, turn, 0)
	pivot.position = Vector3.ZERO
	var gy: float = level.ground_below(position.x, position.y)
	shadow.global_position = Vector3(position.x, gy + 0.02, 0)
	var k: float = clampf(1.0 - (position.y - gy) * 0.12, 0.3, 1.0)
	shadow.scale = Vector3(k, 1, k)
	match state:
		"run":
			pivot.rotation.z = -0.06 * face
		"float":
			pivot.rotation.z = sin(t * 3.5) * 0.12
			pivot.position.y = sin(t * 7.0) * 0.03
		"freeze":
			pivot.rotation.z = 0.22 * face
			pivot.rotation.x = 0.12
		"hang":
			pivot.position.y = -0.1
	_play_anim()

func _play_anim() -> void:
	if anim == null:
		return
	var walk := _find_anim(["walk"])
	var name := ""
	var speed := 1.0
	var hold := -1.0
	match state:
		"run":
			name = _find_anim(["run"])
			if name == "":
				name = walk
				speed = 1.7
		"idle":
			name = _find_anim(["idle"])
			if name == "":
				name = walk
				hold = 0.0
		"jump":
			name = _find_anim(["jump"])
			if name == "":
				name = walk
				hold = 0.35
		"fall":
			name = _find_anim(["fall"])
			if name == "":
				name = walk
				hold = 0.35
		"float":
			name = _find_anim(["float", "fall"])
			if name == "":
				name = walk
				hold = 0.9
		"climb":
			name = _find_anim(["climb"])
			if name == "":
				name = walk
				speed = 0.8 if absf(vel.y) > 0.1 else 0.0
		"hang":
			name = _find_anim(["climb", "hang"])
			if name == "":
				name = walk
			hold = 0.2
		"freeze":
			name = walk
			hold = 0.6
	if name == "":
		return
	if anim.current_animation != name:
		anim.play(name, 0.15)
	if hold >= 0.0:
		anim.seek(hold, true)
		anim.speed_scale = 0.0
	else:
		anim.speed_scale = speed
