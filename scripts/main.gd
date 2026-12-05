# Scene 1, Ayodhya today: the look-and-feel proof of concept.
# Traverse (temple wall, market, scaffold), story beat (the title gag), stealth (statues on the ghats),
# set piece (the riverbank repaints into forest behind Narada), hook (his first line without a joke).
# Run with  -- --autoplay --shots=<dir>  to play itself and save screenshots (used by the GitHub build).
extends Node3D

const PlayerScript = preload("res://scripts/player.gd")
const LevelScript = preload("res://scripts/level.gd")
const UIScript = preload("res://scripts/ui.gd")

var level
var player
var ui
var cam: Camera3D
var cam_pos := Vector3(-3, 8, 20)
var shake := 0.0
var backdrops: Array = []
var sfx := {}
var drone: AudioStreamPlayer
var env: Environment

var autoplay := false
var shots_dir := ""
var time := 0.0
var flags := {}
var lines: Array = []
var line_t := 0.0
var gap_t := 0.0
var waiting_jump := false
var gate_freeze := false
var action_wait := ""
var action_hit := false
var stealth_on := false
var strikes := 0
var grace := 0.0
var checkpoint := Vector2(74, 0)
var kids: Array = []
var run_on := false
var edge_x := -1000.0
var forest_all := false
var rng := RandomNumberGenerator.new()
var frozen_time := 0.0
var auto_scaffold_done := false
var auto_jump_hold := 0.0
var drift_from := Vector3.ZERO
var drift_to := Vector3.ZERO

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	for a in args:
		if a == "--autoplay":
			autoplay = true
		elif a.begins_with("--shots="):
			shots_dir = a.substr(8)
			DirAccess.make_dir_recursive_absolute(shots_dir)
	rng.seed = 7
	_environment()
	level = LevelScript.new()
	add_child(level)
	player = PlayerScript.new()
	add_child(player)
	player.position = Vector3(-4.0, 6.0, 0)
	ui = UIScript.new()
	add_child(ui)
	_camera()
	_audio()
	for k in level.children_nodes:
		var mark: Label3D = level.label("!", Vector3(0, 1.9, 0), 120, Color(1, 0.4, 0.2))
		level.remove_child(mark)
		(k as Node3D).add_child(mark)
		mark.visible = false
		kids.append({"node": k, "mark": mark, "state": "away", "timer": rng.randf_range(1.0, 3.0)})
	_intro()

# ---------------------------------------------------------------- world look

func _environment() -> void:
	var we := WorldEnvironment.new()
	env = Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.93, 0.66, 0.6)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.66, 0.52, 0.6)
	env.ambient_light_energy = 0.55
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 1.05
	env.glow_enabled = true
	env.glow_intensity = 0.35
	env.glow_bloom = 0.05
	env.fog_enabled = true
	env.fog_light_color = Color(0.95, 0.72, 0.66)
	env.fog_density = 0.0025
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.15
	env.adjustment_contrast = 1.1
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.light_color = Color(1.0, 0.8, 0.62)
	sun.light_energy = 1.35
	sun.rotation_degrees = Vector3(-32, 58, 0)
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 45.0
	sun.name = "Sun"
	add_child(sun)
	var rim := DirectionalLight3D.new()
	rim.light_color = Color(0.62, 0.58, 0.95)
	rim.light_energy = 0.45
	rim.rotation_degrees = Vector3(-18, -150, 0)
	add_child(rim)

func _camera() -> void:
	cam = Camera3D.new()
	cam.fov = 32.0
	cam.near = 0.3
	cam.far = 200.0
	cam.position = cam_pos
	cam.rotation_degrees = Vector3(-4, 0, 0)
	add_child(cam)
	cam.make_current()
	var sky_a: Texture2D = load("res://assets/art/sky_dawn.png")
	var sky_b: Texture2D = load("res://assets/art/sky_forest.png")
	_backdrop(sky_a, sky_b, 95.0, 1.0, 0.5, 0.0, 2.0, 0.0006)
	_backdrop(load("res://assets/art/city_far.png"), load("res://assets/art/forest_far.png"), 70.0, 0.42, 0.86, -0.22, 4.0, 0.0035)
	_backdrop(load("res://assets/art/city_mid.png"), load("res://assets/art/forest_mid.png"), 45.0, 0.5, 0.93, -0.34, 4.0, 0.008)
	# drifting dust and petals in the dawn light
	var motes := CPUParticles3D.new()
	motes.amount = 50
	motes.lifetime = 9.0
	motes.preprocess = 9.0
	motes.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	motes.emission_box_extents = Vector3(16, 7, 5)
	motes.direction = Vector3(1, 0.3, 0)
	motes.spread = 40.0
	motes.initial_velocity_min = 0.1
	motes.initial_velocity_max = 0.4
	motes.gravity = Vector3(0, -0.02, 0)
	var q := QuadMesh.new()
	q.size = Vector2(0.06, 0.06)
	var qm := StandardMaterial3D.new()
	qm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	qm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	qm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	qm.albedo_color = Color(1, 0.9, 0.7, 0.7)
	q.material = qm
	motes.mesh = q
	motes.position = Vector3(0, 0, -12)
	cam.add_child(motes)

# hfrac: layer height as a share of the screen; base: where the painted skyline's foot sits in the texture
# (0 top, 1 bottom); at: where on screen that foot goes (-0.5 bottom edge, 0 centre, 0.5 top edge).
func _backdrop(a: Texture2D, b: Texture2D, dist: float, hfrac: float, base: float, at: float, tex_aspect: float, factor: float) -> void:
	var view_h := 2.0 * dist * tan(deg_to_rad(cam.fov * 0.5))
	var full_h := view_h * 1.3
	var w := full_h * 2.7
	var h := full_h * hfrac
	var mi := MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(w, h)
	mi.mesh = q
	var m := ShaderMaterial.new()
	m.shader = load("res://scripts/backdrop.gdshader")
	m.set_shader_parameter("tex_a", a)
	m.set_shader_parameter("tex_b", b)
	m.set_shader_parameter("tiles", (w / h) / tex_aspect)
	m.set_shader_parameter("edge", -1.0)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.position = Vector3(0, at * view_h + h * (base - 0.5), -dist)
	cam.add_child(mi)
	backdrops.append({"mat": m, "factor": factor})

func _audio() -> void:
	for n in ["bell", "pluck", "pluck_sour"]:
		var p := AudioStreamPlayer.new()
		p.stream = load("res://assets/audio/%s.wav" % n)
		add_child(p)
		sfx[n] = p
	drone = AudioStreamPlayer.new()
	drone.stream = load("res://assets/audio/drone.wav")
	drone.volume_db = -14.0
	drone.finished.connect(func(): drone.play())
	add_child(drone)

func play(n: String, vol := 0.0) -> void:
	if sfx.has(n):
		sfx[n].volume_db = vol
		sfx[n].play()

func clang() -> void:
	play("bell")
	shake = 0.35
	var tw := create_tween()
	tw.tween_property(level.bell, "rotation:z", 0.35, 0.12)
	tw.tween_property(level.bell, "rotation:z", -0.25, 0.35)
	tw.tween_property(level.bell, "rotation:z", 0.12, 0.35)
	tw.tween_property(level.bell, "rotation:z", 0.0, 0.4)

# ---------------------------------------------------------------- dialogue

func say(who: String, text: String) -> void:
	lines.append([who, text])

# A new story beat: drop older lines still waiting, so what's said matches what's on screen.
func beat() -> void:
	lines.clear()

func lines_done() -> bool:
	return lines.is_empty() and line_t <= 0.0

func until_lines_done() -> void:
	while not lines_done():
		await get_tree().process_frame

func wait(s: float) -> void:
	await get_tree().create_timer(s, false).timeout

func _run_lines(dt: float) -> void:
	if line_t > 0.0:
		line_t -= dt
		if line_t <= 0.0:
			ui.hide_line()
			gap_t = 0.3
		return
	if gap_t > 0.0:
		gap_t -= dt
		return
	if lines.size() > 0:
		var l: Array = lines.pop_front()
		ui.show_line(l[0], l[1])
		line_t = clampf(1.2 + String(l[1]).length() * 0.048, 2.2, 5.5)

func caption(text: String, hold := 3.0) -> void:
	ui.caption.text = text
	var tw := create_tween()
	tw.tween_property(ui.caption, "modulate:a", 1.0, 0.6)
	tw.tween_interval(hold)
	tw.tween_property(ui.caption, "modulate:a", 0.0, 0.8)

func shot(name: String) -> void:
	if shots_dir == "":
		return
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	img.save_png(shots_dir.path_join(name + ".png"))
	print("shot ", name, " at x=", snappedf(player.position.x, 0.1))

# ---------------------------------------------------------------- the scene, beat by beat

func _intro() -> void:
	player.controlled = false
	player.state = "idle"
	var tw := create_tween()
	tw.tween_property(ui.fade, "color:a", 0.0, 1.6)
	drone.play()
	caption("Ayodhya, today. Dawn at the temple.", 2.5)
	await wait(1.6)
	play("pluck_sour")
	await wait(1.0)
	play("pluck")
	await wait(0.5)
	clang()
	await wait(1.4)
	play("pluck")
	await wait(0.4)
	clang()
	shot("01_temple_wall")
	await wait(1.0)
	say("Narada", "…You weren't supposed to see that.")
	say("Narada", "Let's start again. I had an entrance planned.")
	await until_lines_done()
	ui.set_prompt("Press Space to step off. Hold it to float.", "Tap JUMP to step off. Hold it to float.")
	waiting_jump = true
	while waiting_jump:
		await get_tree().process_frame
	ui.set_prompt("")
	# a very graceful drift down… into the flower basket
	player.state = "float"
	drift_from = player.position
	drift_to = level.basket.position + Vector3(0, 0.35, -0.4)
	var drift := create_tween()
	drift.tween_method(_drift_step, 0.0, 1.0, 3.0).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	await drift.finished
	player.position.z = 0
	_marigolds(level.basket.position + Vector3(0, 0.8, 0))
	player.state = "idle"
	play("pluck_sour", -6.0)
	shake = 0.15
	say("Flower seller", "Monkey! Again!")
	shot("02_marigolds")
	await wait(0.6)
	player.position = Vector3(4.6, 0, 0)
	player.controlled = true
	ui.set_prompt("Run right →", "Left thumb: run")
	say("Narada", "Narada. Sage, musician, messenger of the gods. Three worlds, no visa, no passport.")
	say("Narada", "Try that at an embassy. Nailed it.")
	say("Narada", "Narayana, Narayana. Yes, that's my catchphrase. Every franchise needs one.")
	say("Narada", "You're here for the Ramayana, like everyone else. Nobody remembers who told it first.")
	await wait(3.0)
	ui.set_prompt("")

func _drift_step(k: float) -> void:
	player.position = drift_from.lerp(drift_to, k) + Vector3(sin(k * TAU * 1.5) * 0.6 * (1.0 - k), sin(k * PI) * 0.6, 0)
	player.state = "float"

func _marigolds(at: Vector3) -> void:
	var p := CPUParticles3D.new()
	p.one_shot = true
	p.amount = 60
	p.lifetime = 2.2
	p.explosiveness = 0.95
	p.direction = Vector3(0, 1, 0)
	p.spread = 70.0
	p.initial_velocity_min = 3.0
	p.initial_velocity_max = 6.5
	p.gravity = Vector3(0, -7, 0)
	p.angular_velocity_min = -200
	p.angular_velocity_max = 200
	var s := SphereMesh.new()
	s.radius = 0.07
	s.height = 0.1
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(1, 0.55, 0.05)
	m.emission_enabled = true
	m.emission = Color(0.5, 0.2, 0.0)
	s.material = m
	p.mesh = s
	p.position = at
	add_child(p)
	p.emitting = true

func _triggers() -> void:
	var x: float = player.position.x
	var y: float = player.position.y
	if x > 9.0 and not flags.has("market"):
		flags["market"] = true
		beat()
		say("Father", "…and the Pushpaka Vimana had everything. Even wifi.")
		say("Narada", "It did not have wifi. I've been on it. Terrible legroom.")
	if x > 29.0 and y > 3.0 and not flags.has("tv"):
		flags["tv"] = true
		beat()
		say("Narada", "That monkey is me. I'll be on four channels by noon, and none of them will get my name right.")
		shot("03_market_tv")
	if y > 9.3 and x > 47.0 and x < 57.0 and not flags.has("hoarding"):
		flags["hoarding"] = true
		beat()
		say("Narada", "He built one toilet.")
		say("Narada", "The river has looked after this town for ten thousand years and never once put up a poster.")
		shot("04_hoarding")
	if x > 60.0 and not flags.has("gag"):
		flags["gag"] = true
		_title_gag()
	if x > 70.0 and not flags.has("girl"):
		flags["girl"] = true
		_girl()
	if x > 102.5 and not flags.has("river"):
		flags["river"] = true
		_river()
	if run_on and x > 186.0 and not flags.has("hook"):
		flags["hook"] = true
		_hook()

func _title_gag() -> void:
	beat()
	say("Boy", "…and Rohan got the new phone, and his dad also got him the game, and his sister also got…")
	await until_lines_done()
	var gm: Node3D = level.get_node("Grandmother")
	var tw := create_tween()
	tw.tween_property(gm, "rotation:z", -0.12, 0.6)
	say("Grandmother", "(a long sigh)  Again Ramayana.")
	shot("05_again_ramayana")
	say("Narada", "Around here, \"again Ramayana\" means: here comes a long story nobody asked for.")
	say("Narada", "Rude. Accurate, about the boy.")

func _girl() -> void:
	beat()
	var girl: Node3D = level.get_node("Girl")
	gate_freeze = true
	player.vel.x = 0.0
	var tw := create_tween()
	tw.tween_property(girl, "rotation:y", PI, 0.4)
	ui.set_prompt("She can see you! Hold F to freeze.", "She can see you! Hold FREEZE.")
	frozen_time = 0.0
	while frozen_time < 1.6:
		await get_tree().process_frame
	ui.set_prompt("")
	shot("06_freeze")
	var tw2 := create_tween()
	tw2.tween_property(girl, "rotation:y", 0.0, 0.5)
	tw2.tween_property(girl, "position:x", 79.0, 2.0)
	say("Narada", "And that's stealth. It'll be on the test.")
	await wait(1.0)
	gate_freeze = false
	girl.visible = false
	checkpoint = Vector2(74.0, 0.0)
	stealth_on = true
	ui.set_prompt("Children can see him. Freeze whenever one turns around.", "Children can see him. Hold FREEZE when one turns around.")
	await wait(3.5)
	ui.set_prompt("")

func _stealth(dt: float) -> void:
	if not stealth_on:
		ui.strikes.text = ""
		return
	ui.strikes.text = "Seen  " + "●".repeat(strikes) + "○".repeat(3 - strikes)
	grace = maxf(grace - dt, 0.0)
	for k in kids:
		var n: Node3D = k.node
		var kx: float = n.position.x
		var active: bool = player.position.x < kx + 2.0
		k["timer"] = float(k.timer) - dt
		if k.timer <= 0.0:
			match k.state:
				"away":
					k["state"] = "turn"
					k["timer"] = 0.55
				"turn":
					k["state"] = "watch"
					k["timer"] = 1.7
				"watch":
					k["state"] = "away"
					k["timer"] = rng.randf_range(2.0, 3.6)
		var looking: bool = k.state == "watch"
		n.rotation.y = PI if looking else 0.0
		k.mark.visible = active and (k.state == "turn" or looking)
		k.mark.modulate = Color(1, 0.2, 0.1) if looking else Color(1, 0.75, 0.3)
		if active and looking and grace <= 0.0 and absf(player.position.x - kx) < 11.0 and not player.frozen:
			strikes += 1
			grace = 1.6
			k["state"] = "away"
			k["timer"] = 2.5
			play("pluck_sour", -4.0)
			shake = 0.12
			if strikes >= 3:
				_caught()
			else:
				say("Child", "There! A man with a guitar!")
	if player.position.x > 101.0:
		stealth_on = false
		ui.strikes.text = ""

func _caught() -> void:
	stealth_on = false
	player.controlled = false
	var tw := create_tween()
	tw.tween_property(ui.fade, "color:a", 1.0, 0.4)
	await tw.finished
	player.position = Vector3(checkpoint.x, checkpoint.y, 0)
	player.vel = Vector2.ZERO
	strikes = 0
	for k in kids:
		k["state"] = "away"
		k["timer"] = rng.randf_range(1.5, 3.0)
	var tw2 := create_tween()
	tw2.tween_property(ui.fade, "color:a", 0.0, 0.5)
	say("Narada", "Caught three times. The children win. Again.")
	player.controlled = true
	stealth_on = true

func _river() -> void:
	ui.set_prompt("Press E to play the veena.", "Tap PLAY.")
	ui.set_action("PLAY")
	action_wait = "pluck"
	action_hit = false
	while not action_hit:
		await get_tree().process_frame
	action_hit = false
	play("pluck")
	ui.set_prompt("…Nothing happens. Pluck harder.", "…Nothing. Pluck harder.")
	await wait(0.6)
	while not action_hit:
		await get_tree().process_frame
	action_wait = ""
	ui.set_action("")
	play("pluck", 4.0)
	await wait(0.15)
	clang()
	_ripple()
	ui.set_prompt("")
	await wait(1.2)
	ui.set_prompt("Run! Stay ahead of the repainting.", "Run! Stay ahead of the repainting.")
	edge_x = player.position.x - 9.0
	run_on = true
	await wait(2.5)
	ui.set_prompt("")

func _ripple() -> void:
	var ring := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.9
	tm.outer_radius = 1.0
	ring.mesh = tm
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(1, 0.95, 0.8, 0.8)
	ring.material_override = m
	ring.position = Vector3(player.position.x + 1.0, -3.3, 2.5)
	ring.scale = Vector3(0.3, 0.05, 0.3)
	add_child(ring)
	var tw := create_tween().set_parallel(true)
	tw.tween_property(ring, "scale", Vector3(9, 0.05, 9), 2.5)
	tw.tween_property(m, "albedo_color:a", 0.0, 2.5)

func _run(dt: float) -> void:
	if not run_on:
		return
	edge_x += 5.6 * dt
	level.set_repaint(edge_x)
	if not flags.has("shot_run") and player.position.x > 136.0:
		flags["shot_run"] = true
		shot("07_repaint_run")
	if edge_x > player.position.x - 0.4 and player.controlled:
		_run_caught()

func _run_caught() -> void:
	run_on = false
	player.controlled = false
	var tw := create_tween()
	tw.tween_property(ui.fade, "color:a", 1.0, 0.35)
	await tw.finished
	player.position = Vector3(106.0, -3.0, 0)
	player.vel = Vector2.ZERO
	edge_x = 97.0
	level.set_repaint(edge_x)
	var tw2 := create_tween()
	tw2.tween_property(ui.fade, "color:a", 0.0, 0.4)
	say("Narada", "The past caught up with me. That's usually my job.")
	player.controlled = true
	run_on = true

func _hook() -> void:
	run_on = false
	player.controlled = false
	player.vel = Vector2.ZERO
	player.state = "idle"
	var tw := create_tween()
	tw.tween_property(self, "edge_x", player.position.x + 120.0, 2.5)
	tw.parallel().tween_property(drone, "volume_db", -24.0, 3.0)
	await tw.finished
	forest_all = true
	level.set_repaint(10000.0)
	say("Narada", "Everyone here knows the Ramayana. Rama wins. Ravana falls. The lamps are lit.")
	say("Narada", "What they don't know is that it almost didn't happen. That part's on me.")
	await until_lines_done()
	caption("The Tamasa river. A forest at dawn, and smoke from an ashram.", 3.0)
	shot("08_forest")
	await wait(4.0)
	var tw2 := create_tween()
	tw2.tween_property(ui.fade, "color:a", 0.85, 1.5)
	await tw2.finished
	ui.title.text = "Again Ramayana"
	var tw3 := create_tween()
	tw3.tween_property(ui.title, "modulate:a", 1.0, 1.0)
	ui.caption.text = "Scene 1 · look-and-feel test\nNext: Valmiki's ashram"
	ui.caption.modulate.a = 1.0
	ui.caption.offset_top = 520
	ui.set_prompt("Press Space to play again.", "Tap JUMP to play again.")
	await wait(1.2)
	shot("09_end_card")
	if autoplay:
		await wait(0.5)
		print("AUTOPLAY DONE in ", snappedf(time, 0.1), " s")
		get_tree().quit(0)
		return
	waiting_jump = true
	while waiting_jump:
		await get_tree().process_frame
	get_tree().reload_current_scene()

# ---------------------------------------------------------------- per frame

func _process(delta: float) -> void:
	var dt := minf(delta, 1.0 / 30.0)
	time += dt
	var inp: Dictionary = _auto_input() if autoplay else ui.read_input()
	inp = ui.edges(inp)
	if waiting_jump and inp.jump_pressed:
		waiting_jump = false
		inp.jump_pressed = false
	if action_wait != "" and inp.action_pressed:
		action_hit = true
	if gate_freeze:
		inp.x = 0.0
		inp.y = 0.0
		inp.jump = false
		inp.jump_pressed = false
	player.step(dt, inp, level)
	if gate_freeze and player.frozen:
		frozen_time += dt
	player.render(dt, level)
	_run_lines(dt)
	_triggers()
	_stealth(dt)
	_run(dt)
	if player.position.y < -12.0:
		player.position = Vector3(checkpoint.x, checkpoint.y + 1.0, 0)
		player.vel = Vector2.ZERO
	_update_camera(dt)
	if autoplay and Engine.get_process_frames() % 300 == 0:
		print("t=", snappedf(time, 0.1), " x=", snappedf(player.position.x, 0.1), " y=", snappedf(player.position.y, 0.1), " ", player.state)
	if autoplay and time > 300.0:
		print("AUTOPLAY STUCK at x=", player.position.x, " y=", player.position.y, " state=", player.state)
		get_tree().quit(1)

func _update_camera(dt: float) -> void:
	var target := Vector3(player.position.x + player.face * 1.8, player.position.y + 1.9, 13.5)
	if not player.controlled and player.position.y > 5.0:
		target = Vector3(-3.6, 7.4, 14.0)  # the opening shot: Narada on the temple wall, the bell above
	cam_pos = cam_pos.lerp(target, minf(1.0, dt * 3.0))
	shake = maxf(shake - dt * 0.8, 0.0)
	var jitter := Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), 0) * shake * 0.5
	cam.position = cam_pos + jitter
	var vp := get_viewport().get_visible_rect().size
	var e := -1.0
	if forest_all:
		e = 2.0
	elif edge_x > -999.0:
		e = cam.unproject_position(Vector3(edge_x, cam.position.y, 0)).x / maxf(vp.x, 1.0)
	for b in backdrops:
		var m: ShaderMaterial = b.mat
		m.set_shader_parameter("scroll", cam.position.x * float(b.factor))
		m.set_shader_parameter("edge", e)

# A simple player for the automated test run: runs right, hops obstacles, climbs the scaffold,
# freezes when watched, and presses the buttons the scene asks for.
func _auto_input() -> Dictionary:
	var inp := {"x": 1.0, "y": 0.0, "jump": false, "freeze": false, "action": false}
	var px: float = player.position.x
	var py: float = player.position.y
	if waiting_jump:
		inp.jump = Engine.get_process_frames() % 10 < 5
		return inp
	if gate_freeze:
		inp.freeze = true
		return inp
	if action_wait != "":
		inp.x = 0.0
		inp.action = Engine.get_process_frames() % 30 < 4
		return inp
	if stealth_on:
		for k in kids:
			var kx: float = (k.node as Node3D).position.x
			if k.state != "away" and kx > px - 2.0 and kx - px < 13.0:
				inp.x = 0.0
				inp.freeze = true
				return inp
	if player.hanging or (player.climbing and py < 9.5):
		inp.y = 1.0
		inp.x = 0.0
	if not auto_scaffold_done and px > 48.6 and px < 51.0:
		if py >= 9.5:
			auto_scaffold_done = true
		else:
			inp.y = 1.0
			inp.x = 0.0 if absf(px - 50.0) < 0.2 else signf(50.0 - px)
			return inp
	# hop obstacles: hold jump for a moment, then let go so the next jump is a fresh press
	auto_jump_hold = maxf(auto_jump_hold - 1.0 / 60.0, -1.0)
	if player.on_ground and auto_jump_hold <= -0.08:
		for s in level.solids:
			var r: Rect2 = s.rect
			if s.oneway:
				continue
			if r.position.x > px + 0.2 and r.position.x < px + 1.8 and r.end.y > py + 0.3 and r.end.y < py + 3.5:
				auto_jump_hold = 0.4
	inp.jump = auto_jump_hold > 0.0
	return inp
