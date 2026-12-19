struct Uniforms {
  mvp : mat4x4<f32>,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VertexInput {
  @location(0) position : vec3f,
  @location(1) normal   : vec3f,
};

struct VertexOutput {
  @builtin(position) clipPos : vec4f,
  @location(0) normal : vec3f,
};

@vertex
fn vert(input : VertexInput) -> VertexOutput {
  var out : VertexOutput;
  out.clipPos = u.mvp * vec4f(input.position, 1.0);
  out.normal = input.normal;
  return out;
}

@fragment
fn frag(input : VertexOutput) -> @location(0) vec4f {
  let light = normalize(vec3f(0.5, 1.0, 0.8));
  let n = normalize(input.normal);
  let diff = max(dot(n, light), 0.0);
  let color = vec3f(0.8, 0.8, 0.9) * (0.2 + 0.8 * diff);
  return vec4f(color, 1.0);
}