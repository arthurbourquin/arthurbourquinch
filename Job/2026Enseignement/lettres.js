async function main() {

let DATA = await fetch("./lettres.md");
DATA = await DATA.text();
DATA = DATA.replace(/\n+/g, "\n").split("# NEW").filter(str => str !== "");

async function e(elm, innerHTML, parent, style) {
    const htmlElm = document.createElement(elm);
    parent.appendChild(htmlElm);
    if(innerHTML) htmlElm.innerHTML = innerHTML;
    Object.assign(htmlElm.style, style);
    return htmlElm;
}


const style = document.createElement("style");
style.textContent = `
    @page {
        size: A4;
        margin: 0;
    }

    @media print {
        .noPrint {
            display: none;
        }
    }
`;
document.head.appendChild(style);


async function createLetter(data) {
    const ouais = data.split(/# [A-Z]+/).map(str => str.trim()).filter(str => str !== "");
    if(ouais.length !== 3) throw new Error("fuck me")
    const [DEST, OBJT, BODY] = ouais.map(arr => arr.split("\n"));

    const MARGIN = [2.5, 3.2, 1, 2.5]; // top right bottom left
    const TAB = 8.5;
    const cm = v => String(v) + "cm";
    let i = 2;

    const page = await e("div", "", document.body, {
        width: "21cm",
        fontSize: "11pt",
        backgroundColor: "white",
        padding: MARGIN.map(n => cm(n)).join(" "),
        boxSizing: "border-box",   // sinon le padding agrandit la page au-delà de 210x297
        position: "relative",      // sert de repère aux enfants en absolute
        breakAfter: "page"
    });
    page.className = "page";

    const arthur = await e("div", "", page, {
        display: "flex", flexDirection: "column",
        position: "relative"
    });
    [
        "Arthur Bourquin",
        "Ave des Boveresses 51",
        "1010 Lausanne",
        "arthur@tohm.ch",
        "078 406 57 14"
    ].forEach(async txt => {
        await e("span", txt, arthur, {});
    })

    const dest = await e("div", "", page, {
        display: "flex", flexDirection: "column",
        paddingLeft: cm(TAB)
    });
    for(const l of DEST)
        await e("div", l, dest, {});

    const maintenant = "Lausanne, le 14 décembre 2026";
    const dateText = maintenant ?? "Lausanne, le " + new Date().toLocaleDateString("fr-CH", {
        day: "numeric", month: "long", year: "numeric"
    });
    const date = await e ("div", dateText, page, {
        display: "flex", flexDirection: "column",
        paddingLeft: cm(TAB), marginTop: cm(1.5)
    })

    const obj = await e("div", OBJT, page, {
        margin: "1cm 0", fontWeight: "bold",
    });

    for(const l of BODY)
        await e("div", l, page, {
            marginBottom: "18pt", textIndent: "2mm", textAlign: "justify"
        });

    const signatur = await e("div", "Arthur Bourquin", page, {
        paddingLeft: cm(TAB), marginTop: "2cm"
    });
}

Object.assign(document.body.style, {
    fontFamily: "Arial", fontSize: "12pt",
    display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "10mm",
    backgroundColor: "grey"
});

for(const data of DATA) {
    await createLetter(data);
}


}
main();