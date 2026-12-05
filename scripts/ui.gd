# Screen layer: subtitles, prompts, title cards, the fade, and two-thumb touch controls.
#   left 45% of the screen: a floating joystick (run; push up to climb)
#   right side: JUMP (hold in the air to float), FREEZE (hold), and an action button that appears only when needed
extends CanvasLayer

var font_hand: Font
var font_hand_bold: Font
var font_title: Font

var sub_panel: PanelContainer
var sub_name: Label
var sub_text: Label
var prompt: Label
var title: Label
var caption: Label
var strikes: Label
var hint: Label
var fade: ColorRect

var touch_root: Control
var stick_base: Panel
var stick_knob: Panel
var btn_jump: Panel
var btn_freeze: Panel
var btn_action: Panel
var btn_action_label: Label
var touch_enabled := false

var stick_index := -1
var stick_origin := Vector2.ZERO
var stick := Vector2.ZERO
var held := {}  # touch index -> "jump" / "freeze" / "action"
var prev_jump := false
var prev_action := false
var action_label := ""
var t := 0.0

func _ready() -> void:
	layer = 10
	font_hand = load("res://assets/fonts/kalam-400.woff2")
	font_hand_bold = load("res://assets/fonts/kalam-700.woff2")
	font_title = load("res://assets/fonts/yatra-one.woff2")
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)

	# The fade sits under every label, so title cards and prompts stay readable over it
	fade = ColorRect.new()
	fade.color = Color(0.1, 0.05, 0.04, 1)
	fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(fade)

	# Subtitles
	sub_panel = PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.13, 0.07, 0.05, 0.72)
	sb.set_corner_radius_all(14)
	sb.content_margin_left = 22
	sb.content_margin_right = 22
	sb.content_margin_top = 8
	sb.content_margin_bottom = 10
	sub_panel.add_theme_stylebox_override("panel", sb)
	sub_panel.anchor_left = 0.18
	sub_panel.anchor_right = 0.82
	sub_panel.anchor_top = 1.0
	sub_panel.anchor_bottom = 1.0
	sub_panel.offset_top = -150
	sub_panel.offset_bottom = -24
	sub_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 0)
	sub_panel.add_child(vb)
	sub_name = _label(font_hand_bold, 24, Color(1.0, 0.68, 0.28))
	sub_text = _label(font_hand, 28, Color(0.99, 0.95, 0.88))
	sub_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vb.add_child(sub_name)
	vb.add_child(sub_text)
	sub_panel.visible = false
	root.add_child(sub_panel)

	prompt = _label(font_hand_bold, 34, Color(1, 0.93, 0.75))
	prompt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt.anchor_left = 0.0
	prompt.anchor_right = 1.0
	prompt.anchor_top = 0.5
	prompt.anchor_bottom = 0.5
	prompt.offset_top = 70
	prompt.offset_bottom = 130
	prompt.add_theme_constant_override("outline_size", 10)
	prompt.add_theme_color_override("font_outline_color", Color(0.2, 0.08, 0.04, 0.9))
	root.add_child(prompt)

	title = _label(font_title, 96, Color(1.0, 0.86, 0.55))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	title.set_anchors_preset(Control.PRESET_FULL_RECT)
	title.offset_bottom = -120
	title.add_theme_constant_override("outline_size", 18)
	title.add_theme_color_override("font_outline_color", Color(0.25, 0.08, 0.04, 0.95))
	title.modulate.a = 0.0
	root.add_child(title)

	caption = _label(font_hand, 30, Color(1, 0.95, 0.85))
	caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	caption.set_anchors_preset(Control.PRESET_FULL_RECT)
	caption.offset_top = 60
	caption.vertical_alignment = VERTICAL_ALIGNMENT_TOP
	caption.add_theme_constant_override("outline_size", 8)
	caption.add_theme_color_override("font_outline_color", Color(0.2, 0.08, 0.04, 0.8))
	caption.modulate.a = 0.0
	root.add_child(caption)

	strikes = _label(font_hand_bold, 30, Color(1, 0.85, 0.7))
	strikes.position = Vector2(28, 20)
	strikes.add_theme_constant_override("outline_size", 8)
	strikes.add_theme_color_override("font_outline_color", Color(0.2, 0.08, 0.04, 0.8))
	root.add_child(strikes)

	hint = _label(font_hand, 22, Color(1, 0.95, 0.85, 0.85))
	hint.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	hint.anchor_left = 0.0
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	hint.offset_right = -24
	hint.offset_top = 18
	hint.add_theme_constant_override("outline_size", 6)
	hint.add_theme_color_override("font_outline_color", Color(0.2, 0.08, 0.04, 0.8))
	root.add_child(hint)

	_build_touch(root)


	touch_enabled = DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios") or OS.has_feature("mobile")
	touch_root.visible = touch_enabled
	if not touch_enabled:
		hint.text = "← →  run    ↑  climb    Space  jump (hold to float)    F  freeze    E  act"

func _label(f: Font, size: int, c: Color) -> Label:
	var l := Label.new()
	l.add_theme_font_override("font", f)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", c)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

func _circle(r: float, c: Color, border := Color(1, 1, 1, 0.5)) -> Panel:
	var p := Panel.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = c
	sb.set_corner_radius_all(int(r))
	sb.border_color = border
	sb.set_border_width_all(3)
	p.add_theme_stylebox_override("panel", sb)
	p.size = Vector2(r * 2, r * 2)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p

func _button(root: Control, text: String, r: float, right: float, bottom: float) -> Panel:
	var p := _circle(r, Color(0.16, 0.08, 0.05, 0.45), Color(1, 0.86, 0.6, 0.7))
	p.anchor_left = 1.0
	p.anchor_right = 1.0
	p.anchor_top = 1.0
	p.anchor_bottom = 1.0
	p.offset_left = -right - r * 2
	p.offset_right = -right
	p.offset_top = -bottom - r * 2
	p.offset_bottom = -bottom
	var l := _label(font_hand_bold, 22, Color(1, 0.93, 0.8))
	l.text = text
	l.set_anchors_preset(Control.PRESET_FULL_RECT)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	p.add_child(l)
	root.add_child(p)
	return p

func _build_touch(root: Control) -> void:
	touch_root = Control.new()
	touch_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	touch_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(touch_root)
	stick_base = _circle(70, Color(0.16, 0.08, 0.05, 0.3), Color(1, 0.86, 0.6, 0.5))
	stick_knob = _circle(32, Color(1, 0.86, 0.6, 0.55))
	stick_base.add_child(stick_knob)
	stick_knob.position = Vector2(70 - 32, 70 - 32)
	stick_base.position = Vector2(150, 520)
	stick_base.modulate.a = 0.5
	touch_root.add_child(stick_base)
	btn_jump = _button(touch_root, "JUMP", 62, 40, 40)
	btn_freeze = _button(touch_root, "FREEZE", 48, 190, 30)
	btn_action = _button(touch_root, "PLAY", 48, 70, 190)
	btn_action_label = btn_action.get_child(0) as Label
	btn_action.visible = false

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		touch_enabled = true
		touch_root.visible = true
		hint.text = ""
		var e := event as InputEventScreenTouch
		var vp := get_viewport().get_visible_rect().size
		if e.pressed:
			for pair in [[btn_jump, "jump"], [btn_freeze, "freeze"], [btn_action, "action"]]:
				var b: Panel = pair[0]
				if b.visible and b.get_global_rect().grow(18).has_point(e.position):
					held[e.index] = pair[1]
					return
			if e.position.x < vp.x * 0.5 and stick_index == -1:
				stick_index = e.index
				stick_origin = e.position
				stick_base.position = e.position - Vector2(70, 70)
				stick_base.modulate.a = 1.0
				stick = Vector2.ZERO
		else:
			held.erase(e.index)
			if e.index == stick_index:
				stick_index = -1
				stick = Vector2.ZERO
				stick_knob.position = Vector2(70 - 32, 70 - 32)
				stick_base.modulate.a = 0.5
	elif event is InputEventScreenDrag:
		var d := event as InputEventScreenDrag
		if d.index == stick_index:
			var v := d.position - stick_origin
			if v.length() > 60.0:
				v = v.normalized() * 60.0
			stick_knob.position = Vector2(70 - 32, 70 - 32) + v
			stick = Vector2(v.x / 60.0 if absf(v.x) > 12.0 else 0.0, -v.y / 60.0 if absf(v.y) > 22.0 else 0.0)

func _holding(role: String) -> bool:
	for k in held:
		if held[k] == role:
			return true
	return false

func read_input() -> Dictionary:
	var kx := 0.0
	if Input.is_physical_key_pressed(KEY_RIGHT) or Input.is_physical_key_pressed(KEY_D):
		kx += 1.0
	if Input.is_physical_key_pressed(KEY_LEFT) or Input.is_physical_key_pressed(KEY_A):
		kx -= 1.0
	var ky := 0.0
	if Input.is_physical_key_pressed(KEY_UP) or Input.is_physical_key_pressed(KEY_W):
		ky += 1.0
	if Input.is_physical_key_pressed(KEY_DOWN) or Input.is_physical_key_pressed(KEY_S):
		ky -= 1.0
	var jx := Input.get_joy_axis(0, JOY_AXIS_LEFT_X)
	var jy := -Input.get_joy_axis(0, JOY_AXIS_LEFT_Y)
	var x := kx if kx != 0.0 else (stick.x if stick.x != 0.0 else (jx if absf(jx) > 0.3 else 0.0))
	var y := ky if ky != 0.0 else (stick.y if stick.y != 0.0 else (jy if absf(jy) > 0.4 else 0.0))
	var jump := Input.is_physical_key_pressed(KEY_SPACE) or Input.is_physical_key_pressed(KEY_Z) or Input.is_joy_button_pressed(0, JOY_BUTTON_A) or _holding("jump")
	var freeze := Input.is_physical_key_pressed(KEY_F) or Input.is_physical_key_pressed(KEY_SHIFT) or Input.is_joy_button_pressed(0, JOY_BUTTON_B) or _holding("freeze")
	var action := Input.is_physical_key_pressed(KEY_E) or Input.is_physical_key_pressed(KEY_ENTER) or Input.is_joy_button_pressed(0, JOY_BUTTON_X) or _holding("action")
	return {"x": x, "y": y, "jump": jump, "freeze": freeze, "action": action}

# Turn held buttons into "pressed this frame" edges. Shared by real input and the autoplay script.
func edges(inp: Dictionary) -> Dictionary:
	inp["jump_pressed"] = inp.jump and not prev_jump
	inp["action_pressed"] = inp.action and not prev_action
	prev_jump = inp.jump
	prev_action = inp.action
	return inp

func set_action(label_text: String) -> void:
	action_label = label_text
	btn_action.visible = label_text != "" and touch_enabled
	btn_action_label.text = label_text

func show_line(who: String, text: String) -> void:
	sub_name.text = who
	sub_name.visible = who != ""
	sub_text.text = text
	sub_panel.visible = true

func hide_line() -> void:
	sub_panel.visible = false

func set_prompt(text: String, touch_text := "") -> void:
	prompt.text = touch_text if (touch_enabled and touch_text != "") else text

func _process(dt: float) -> void:
	t += dt
	prompt.modulate.a = 0.75 + 0.25 * sin(t * 4.0)
	btn_jump.modulate = Color(1, 1, 1, 1.0 if _holding("jump") else 0.85)
	btn_freeze.modulate = Color(1, 1, 1, 1.0 if _holding("freeze") else 0.85)
