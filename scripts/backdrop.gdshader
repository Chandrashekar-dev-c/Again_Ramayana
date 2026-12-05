// A painted backdrop layer that scrolls for parallax. Left of `edge` (a screen x from 0 to 1) it shows the
// second painting, so the world can repaint stroke by stroke during the time jump.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, shadows_disabled;

uniform sampler2D tex_a : source_color, repeat_enable, filter_linear_mipmap;
uniform sampler2D tex_b : source_color, repeat_enable, filter_linear_mipmap;
uniform float scroll = 0.0;
uniform float tiles = 1.0;
uniform float edge = -1.0;
uniform vec3 tint = vec3(1.0);

void fragment() {
	vec2 uv = vec2(UV.x * tiles + scroll, clamp(UV.y, 0.004, 0.996));
	vec4 a = texture(tex_a, uv);
	vec4 b = texture(tex_b, uv);
	float wobble = sin(SCREEN_UV.y * 37.0) * 0.006 + sin(SCREEN_UV.y * 11.0 + 2.0) * 0.014;
	float m = 1.0 - smoothstep(edge - 0.004, edge + 0.004, SCREEN_UV.x + wobble);
	vec4 c = mix(a, b, m);
	ALBEDO = c.rgb * tint;
	ALPHA = c.a;
}
