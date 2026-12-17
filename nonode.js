const fs = require('fs');
const content = fs.readFileSync("./visible/discotheque/disco.json", 'utf8');
const ouais = JSON.parse(content);

if(true)
for(const [ar, al] of Object.entries(ouais))
    if(ar === al[0])
        al.shift();


if(true)
fs.writeFileSync(
    './visible/discotheque/disco.json',
    JSON.stringify(ouais, null, 4),
    "utf8"
);