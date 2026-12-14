const params = process.argv;
const fs = require('fs');
const Path = require('path');
const tree = {};
let security = 0;
function walk(node, path) {
    security++;
    if(security > 100) throw new Error("AH 1000 !");
    const elms = fs.readdirSync(path, {withFileTypes: true});
    for(const e of elms) {
        if(e.isFile()) {
            node[e.name] = null;
        } else if(e.isDirectory()) {
            node[e.name] = {};
            walk(node[e.name], Path.join(path, e.name));
        }
    }
}
walk(tree, './visible');
if(params.includes("w"))
    fs.writeFileSync("./visible.json", JSON.stringify(tree, null, 4));
else {
    console.log(tree);
    console.log("Write file with command:");
    console.log("node build-visible-json.js w")
}