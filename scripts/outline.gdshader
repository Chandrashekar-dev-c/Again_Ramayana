// Soft dark outline for characters: the mesh drawn again, a little larger, back faces only.
shader_type spatial;
render_mode unshaded, cull_front, depth_draw_opaque;

uniform float width = 0.012;
uniform vec4 color : source_color = vec4(0.17, 0.09, 0.06, 1.0);

void vertex() {
	VERTEX += NORMAL * width;
}

void fragment() {
	ALBEDO = color.rgb;
}
