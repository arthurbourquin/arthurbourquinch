const fs = require('fs');
const content = fs.readFileSync("C:\\Users\\arthu\\Downloads\\Arthur_Theque - Musique.tsv", 'utf8');

const tsv =
    content
    .split("\n")
    .map(
        row =>
            row.
            split("\t")
            .filter(album =>
                album
                .trim()
            )
            .filter(
                row =>
                    row.length !== 0
            )
        );

const THEQUE = {};

for(const l of tsv) {
    const a = l[0];
    if(!a || a.length <= 1) continue;
    THEQUE[a] = [];
    for(const album of l) {
        if(album !== "")
            THEQUE[a].push(album);
    }
}


fs.writeFileSync(
    './visible/discotheque/discotheque.json',
    JSON.stringify(THEQUE, null, 4),
    "utf8"
);