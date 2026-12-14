@group(0) @binding(0) var src : texture_2d<f32>;
@group(0) @binding(1) var smp : sampler;

@vertex
fn vert(@builtin(vertex_index) vi : u32) -> @builtin(position) vec4f {
    // Ici on déclare une sorte de mesh ultra minimal de 4 vertices
    // au lieu de passer un mesh dans un espace VRAM comme on doit le
    // faire pour un maillage 3D (ou une texture), c'est plus rapide.
    // 
    // fn vert() doit être appelé exactement 4 fois.
    // Avec l'index de l'appel vi, on prend
    //
    // L'espace écran de base du GPU est NDC, de -1 à 1 en x et en y,
    // pas en uv de 0 à 1.
    var pos = array<vec2f, 4>(
        vec2f(-1, -1), // pour le 1e appel vert() avec vi = 0
        vec2f( 1, -1), // pour le 2e appel vert() avec vi = 1
        vec2f(-1,  1), // pour le 3e appel vert() avec vi = 2
        vec2f( 1,  1)  // pour le 4e appel vert() avec vi = 3
    );
    // les vecNf() sont toujours "aplatis", [[a,b],c,d] -> [a,b,c,d]
    // vec4f(vec2f(1.0,2.0), vec2f(3.0,4.0)) == vec4f(1.0, 2.0, 3.0, 4.0)
    return vec4f(pos[vi], 0.0, 1.0);
}

// rasterization (étape un peu cachée entre vertex et fragent) :
// appelle fragment pour chaque pixel 

@fragment
fn frag(@builtin(position) pos : vec4f) -> @location(0) vec4f {
    let dims = textureDimensions(src);
    var uv = vec2f(pos.x / f32(dims.x), pos.y / f32(dims.y));
    return textureSample(src, smp, uv);
}

/*
position vec4 x,y,z,w
astuce pour calculer plus vite
point 3D réel = (x/w, y/w, z/w)
*/