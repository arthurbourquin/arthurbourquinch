const fs = require("fs");
const path = require("path");

const CONFIG = {
    source: path.resolve(__dirname, "visible"),
    output: path.resolve(__dirname, "visible.json"),
    maxDepth: 100,
    indentation: 4
};

function buildTree(directory, depth = 0) {
    if (depth > CONFIG.maxDepth)
        throw new Error(`Maximum directory depth exceeded (${CONFIG.maxDepth}).`);
    const tree = {};
    const entries = fs.readdirSync(directory, {withFileTypes: true});
    for (const entry of entries) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory())
            tree[entry.name] = buildTree(entryPath, depth + 1);
        else if (entry.isFile())
            tree[entry.name] = {};
    }
    return tree;
}

function main() {
    try {
        if (!fs.existsSync(CONFIG.source)) {
            throw new Error(`Source directory not found: ${CONFIG.source}`);
        }

        const tree = buildTree(CONFIG.source);

        if (process.argv.includes("w")) {
            fs.writeFileSync(
                CONFIG.output,
                JSON.stringify(tree, null, CONFIG.indentation) + "\n",
                "utf8"
            );

            console.log(`JSON successfully generated: ${CONFIG.output}`);
        } else {
            console.log(JSON.stringify(tree, null, CONFIG.indentation));
            console.log("\nTo generate the JSON file, run:");
            console.log("node build-visible-json.js w");
        }
    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    }
}

main();
