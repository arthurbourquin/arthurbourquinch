@group(0) @binding(0) var src : texture_2d<f32>;
@group(0) @binding(1) var smp : sampler;

@vertex
fn vert(@builtin(vertex_index) vi : u32) -> @builtin(position) vec4f {
    // Ici on construit directement un mesh ultra minimal de 4 
    // vertices au lieu de passer un mesh via la VRAM.
    // 
    // "fn vert()" doit être appelé exactement 4 fois et chaque appel
    // ne va retourner que l'un des 4 vertices en fonction de "vi" 
    //
    // Le screen space est NDC, de -1 à 1 en x et en y,
    // Les positions 3D sont sous la forme (x/w, y/w, z/w)
    return array<vec4f, 4>(
        vec4f(-1, -1, 0, 1), // 1e appel vert() où vi = 0
        vec4f( 1, -1, 0, 1), // 2e appel vert() où vi = 1
        vec4f(-1,  1, 0, 1), // 3e appel vert() où vi = 2
        vec4f( 1,  1, 0, 1)  // 4e appel vert() où vi = 3
    )[vi];
}

// Des triplets de vert() – 3 vertices formant un triangle du mesh – appellent 
// chacun un rast() (rasterization).
// rast() est un peu caché entre vert() et frag().
// Il y a un rast() par triangle, ici il y a deux triangles faits des
// 4 vertices donc il yaura deux rast().
// Chaque rast() appelle autant de frag() qu'il y a de pixels
// couverts par le triangle projeté sur le screen space.

@fragment
fn frag(@builtin(position) pos : vec4f) -> @location(0) vec4f {
    // @builtin(position) pos : vec4f qui était avant, dans vert(), en
    // coordonnées NDC est maintenant en coordonnées pixels (toujours
    // en screen space!)
    let dims = textureDimensions(src);
    var uv = vec2f(pos.x / f32(dims.x), pos.y / f32(dims.y));
    // uv en coordonnées UV, dans l'espace de "src" (pas screen space!)
    return textureSample(src, smp, uv);
    // retourne un vec4f qui est simplement la couleur à (u,v) dans la
    // texture source, intepolée selon le mode du sampler (nearest, bilinear, ...)
}


/*

textureDimensions() et textureSample() sont des fonctions wgsl
    textureSample(t, s, uv) 
        — échantillonnage avec filtrage (bilinéaire, etc.)
        - utilisable seulement dans @fragment
    textureSampleLevel(t, s, uv, level)
        — comme textureSample mais tu choisis le mip level explicitement
        - (utilisable en dehors du fragment shader, ex: compute)
    textureLoad(t, coords, level)
        — lecture directe d'un texel par coordonnées entières, sans filtrage ni sampler
    textureStore(t, coords, value)
        — écriture directe dans une texture de storage (compute shaders surtout)
    textureDimensions(t)
        — retourne la taille (width, height, [depth]) d'une texture
    textureNumLevels(t)
        — nombre de mip levels
    textureSampleCompare
        — pour les shadow maps (comparaison + PCF)
    textureGather
        — récupère les 4 texels utilisés pour l'interpolation bilinéaire, sans les mélanger
    ...
*/
