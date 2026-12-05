// The river: the one thing that stays the same through every time jump.
shader_type spatial;
render_mode unshaded, cull_disabled, blend_mix, shadows_disabled;

uniform vec3 deep : source_color = vec3(0.24, 0.36, 0.45);
uniform vec3 shallow : source_color = vec3(0.55, 0.62, 0.62);
uniform vec3 glint : source_color = vec3(1.0, 0.86, 0.62);

varying vec3 wpos;

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	float d = clamp((wpos.z + 1.0) / 6.0, 0.0, 1.0);
	vec3 c = mix(deep, shallow, d);
	float w = sin(wpos.x * 1.7 + TIME * 1.3 + sin(wpos.z * 3.0)) * sin(wpos.x * 0.6 - TIME * 0.7 + wpos.z * 2.0);
	float line = smoothstep(0.82, 0.95, w) * (0.4 + 0.6 * d);
	c = mix(c, glint, line * 0.55);
	ALBEDO = c;
	ALPHA = 0.94;
}
