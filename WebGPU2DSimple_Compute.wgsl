@group(0) @binding(0) var src : texture_2d<f32>;
@group(0) @binding(1) var dst : texture_storage_2d<rgba8unorm, write>;

fn custom_code(r0: f32, g0: f32, b0: f32, a0:f32, x0: f32, y0: f32) -> vec4f {
    var r = r0; var g = g0; var b = b0; var a = a0; var x = x0; var y = y0;
    return vec4f(r, g, b, a);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid : vec3u) {    
    let x = gid.x;
    let y = gid.y;

    let dims = textureDimensions(src);
    if (x >= dims.x || y >= dims.y) { return; }

    let c = textureLoad(src, vec2u(x, y), 0);

    let out = custom_code(c.r, c.g, c.b, c.a, f32(x), f32(y));
    textureStore(dst, vec2u(x, y), out);
}

/*

@ : instructions pour le compilateur ; précèdent des variables ou des fonctions
    @group(0) @binding(0) var src : texture_2d<f32>;
        @group(0) @binding(0)
            - "Adresse logique" de la variable (pas une vraie adresse physique)
            - Nécessaire car entre les appels les noms sont perdus
        var src : texture_2d<f32>
            - Nom et type de la variable qu'on utilise dans le code, on peut la voir comme un alias (interprété) de @group(0) @binding(0)

    @compute / @vertex / @fragmennt
        point d'entrée du pipeline
            - donner un 'entryPoint', les nommer dans le JS (appel)
            - @compute :  appelé pour chaque thread ; souvent entryPoint : 'main'
            - @vertex :   appelé pour chaque vertex ; souvent entryPoint : 'vertex'
            - @fragment : appelé pour chaque pixel  ; souvent entryPoint : 'fragment'
    @workgroup_size()
        obligatoire pour @compute


    @builtin
        @compute : 
            - global_invocation_id
            - local_invocation_id
            - workgroup_id
            - local_invocation_index
            - num_workgroups
        @vertex et @fragment :
            - vertex_index
            - instance_index
            - position
            - point_size
            - front_facing
            - sample_index
            - sample_mask
        - Les valeurs sont prises dans le registre matériel et copié dans le registre du thread
        - Agit comme une fonction : elle va lire puis retourner par copie les valeurs qu'on lui demande


Registres mémoires :
| MEMOIRE              | ACCES          | SCOPE               | VITESSE   | NOTE

| registre scratch     | var<private>   | thread              |   1 cycle |
| shared memory        | var<workgroup> | workgroup           |  10 cycles| explicite
| VRAM                 | var<uniform>   | global GPU          |           | plus rapide que <storage>
|                      | var<storage>   | global GP           | 800 cycles| bindings, textures, buffers

| registre matériel    | @builtin       | thread              |   1 cycle |
| cache L1             |                | multiprocesseur     |  30 cycles| automatique
| cache L2             |                | global GPU          | 200 cycles| automatique
| RAM CPU (via PCIe)   |                | global système      | 100000+   | à éviter absolument



PIPELINE

mesh {verts[], triangles[]}   → VRAM (storage/vertex buffers)
cam (matrix)                  → VRAM, accédée via var<uniform> (passe par cache L1/L2, mais "uniform" = même valeur pour tous les threads d'un draw, donc très bien cachée)
texture[]                     → VRAM (texture storage)
pixels[] (= framebuffer)      → VRAM (render target / depth buffer)

Etape 1 : vertex shader + rasterization
for each triangle of mesh                   // en parallèle, par le hardware
    truc = 3 sommets transformés            // registres scratch (var<private>) du thread vertex ; existent UNIQUEMENT le temps du shader, jamais stockés en VRAM
    inPixels = rasterize(truc)              // fait par une unité fixe du GPU (rasterizer), pas un shader
    for pixel of inPixels
        if pixel le plus proche de cam      // depth test
            pixels[i].depth = pixel.depth   // écrit dans le depth buffer, en VRAM

Etape 2 : fragment
for each pixel survivant du depth test          // en parallèle
    out = fragment(interpolated_attributes)     // interpolated_attributes vient du "truc", interpolé automatiquement
    texture[i] = out                            // écrit dans VRAM (render target)




@location
Faire transiter des données entre vertex shader et fragment shader 

struct VertexOutput {
    @builtin(position) pos : vec4f,  // position écran — builtin obligatoire
    @location(0) color : vec4f,      // donnée custom passée au fragment shader
    @location(1) uv : vec2f,         // coordonnées texture passées au fragment shader
}

@vertex
fn vs_main(...) -> VertexOutput { ... }

@fragment
fn fs_main(
    @location(0) color : vec4f,   // reçoit ce que le vertex shader a mis en @location(0)
    @location(1) uv : vec2f,      // reçoit ce que le vertex shader a mis en @location(1)
) -> @location(0) vec4f { ... }   // @location(0) en sortie = quelle render target




PRINCIPES SYNTAXIQUES WGSL

@location var variableName : type;
- @location, où est situé la variable
- var mutable / immutable (encore que...)
- :, spécification du type
- type, type de la variable

@instructions fn functionName( 'arg' ) -> type { 'instructions' }
- @instruction, instructions pour le compilateur
- fn, pour dire que c'est une fonction
- functionName, nom de la fonction
- 'arg', les arguments passés à la fonction
- ->, indique le retour de la fonction
- type, type de la variable de retour de la fonction
- 'instructions', bloc d'instructions exécuté à l'appel de la fonction

notes :
- @quelqueChose n'est pas toujours nécessaire
- @quelqueChose ne s'applique qu'à la variable ou fonction qui suit
- -> n'est pas obligatoire, fn main() ne retourne rien

*/
