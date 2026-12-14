function getComp(name) {
    for (var i = 1; i <= app.project.items.length; i++) {
        var item = app.project.items[i];
        if (item instanceof CompItem && item.name === name)
            return item;
    }
    return null;
}

function getLayer(comp,name) {
    for( var i = 1; i < comp.layers.length; i++) {
        var layer = comp.layers[name];
        if(layer)
            return layer;
    }
    return null;
}

function randomColor() {
    var min = 0.3, max = 0.7;
    function rnd() { return min + Math.random() * (max - min); }
    return [rnd(), rnd(), rnd()];
}



var midiComp = app.project.items.addComp("MIDI", W, H, 1, compositionDuration, fps);

var trackIndex = 0;

var trackNamePos    = [ W/2 , H*0.3 , 0];
var noteNamePos     = [ W/2 , H*0.6 , 0];

// for every tracks
for (var i = 0; i < midiData.tracks.length; i++) {
    var track = midiData.tracks[i];
    if (track.notes.length === 0) continue;

    var c               = Number(midiData.tracks[i].channel);
    var isMelodic       = !isDrumTypeChannel[c];
    var trackName       = track.name + "_track";
    var instruName      = track.instrument.name;


    var trackComp = getComp(trackName);
    if (!trackComp) {
        trackComp  = app.project.items.addComp(trackName, nW, nH, 1, compositionDuration, fps);
        var trackLayer = midiComp.layers.add(trackComp);

        var posX =           (trackIndex % gridX) * nW + nW/2;
        var posY = Math.floor(trackIndex / gridX) * nH + nH/2;
        trackLayer.transform.position.setValue([posX, posY, 0]);

        var trackText = trackComp.layers.addText(trackName);
        trackText.transform.position.setValue(trackNamePos);
        var trackDoc = trackText.property("Source Text").value;
        trackDoc.fontSize = 50;
        trackDoc.fillColor = [1, 1, 1];
        trackDoc.justification = ParagraphJustification.CENTER_JUSTIFY;
        trackText.property("Source Text").setValue(trackDoc);

        trackIndex++;
    }


    // for every notes
    for (var j = 0; j < track.notes.length; j++) {
        var note = track.note[j];
        if(note.length === 0) continue;

        var midiNote = note.midi;
        var noteName = getNoteFullName(midiNote);

        var sampleoName = "";
        var sampleoCompName = "";
        var sampleoLayerName = "";
        if(isMelodic) {
            sampleoCompName = trackName + "_sampleo";
            sampleoLayerName = noteName;
        } else {
            sampleoCompName = noteName + "_" + noteName;
        }

        if(isMelodic) {
            var sampleoComp = getComp(sampleoCompName);
            if(!sampleoComp) {
                sampleoComp  = app.project.items.addComp(noteName, nW, nH, 1, compositionDuration, fps);
                var sampleoLayer = midiComp.layers[trackName].add(sampleoComp);
                var sampleoText = noteComp.layers.addText(noteName);


            }
        }

        var sampleoComp = getComp(sampleoCompName);
        if(!sampleoComp) {
            sampleoComp  = app.project.items.addComp(noteName, nW, nH, 1, compositionDuration, fps);
            var sampleoLayer = midiComp.layers[trackName].add(noteComp);

            var sampleoText = noteComp.layers.addText(noteName);
            sampleoLayer.transform.position.setValue(noteNamePos);
            var noteDoc = sampleoLayer.property("Source Text").value;
            noteDoc.fontSize = 100;
            noteDoc.fillColor = [1, 1, 1];
            noteDoc.justification = ParagraphJustification.CENTER_JUSTIFY;
            sampleoLayer.property("Source Text").setValue(noteDoc);
        }

        var sampleoLayer

    }
}