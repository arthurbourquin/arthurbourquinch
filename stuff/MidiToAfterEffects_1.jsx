// =============================================================================
// CONFIG
// =============================================================================
var W       = 600;
var H       = 300;
var gridX   = 3;
var gridY   = 3;
var nW      = 200;
var nH      = 100;

var fps                 = 30;
var compositionDuration = 10;
var noteDuration        = 5;
var noteEarlyPlacement  = 1;

var isDrumTypeChannel = [9];

// =============================================================================
// UI
// =============================================================================
function askUserInput() {
    var win = new Window("dialog", "Config");
    var col = win.add("group");
    col.orientation = "column";

    function addField(label, defaultVal) {
                    col.add("statictext", undefined, label);
        var field = col.add("edittext",   undefined, defaultVal);
        field.characters = 20;
        return field;
    }

    var wInput         = addField("Main Comp Width:",              "512");
    var hInput         = addField("Main Comp Height:",             "256");
    var gridXInput     = addField("Grid X:",                       "3");
    var gridYInput     = addField("Grid Y:",                       "3");
    var fpsInput       = addField("Framerate:",                    "30");
    var offsetInput    = addField("Note Early Placement (sec):",   "1");

    var isDrumTypeChannelInput = [];
    for(let i = 0; i < midiData.tracks.length; i++) {
        var isMelodic = midiData.tracks[i].channel === 9 ? false : true;
        var label = midiData.tracks[i].name + " is melodic:";
        col.add("statictext", undefined, label);
        var field = col.add("edittext", undefined, isMelodic);
        field.characters = 20;
        isDrumTypeChannelInput.push(field);
    }

    var btns   = win.add("group");
    var okBtn  = btns.add("button", undefined, "OK");
    var canBtn = btns.add("button", undefined, "Cancel");

    okBtn.onClick = function() {
        W = parseInt(wInput.text, 10);
        H = parseInt(hInput.text, 10);
        gridX = parseInt(gridXInput.text,  10);
        gridY = parseInt(gridYInput.text,  10);
        // compute and adapt for nice alignments
        // avoid odd size numbers
        gridX = Math.floor(gridX/2)*2;
        gridY = Math.floor(gridY/2)*2;
        nW = Math.round(W / gridX)
        nH = Math.round(H / gridY)
        W = nW * gridX;
        H = nH * gridX;

        fps = parseFloat(fpsInput.text);
        noteEarlyPlacement = parseFloat(offsetInput.text);

        for(var i = 0; i < isDrumTypeChannel.length; i++) {
            isDrumTypeChannel.push(isDrumTypeChannelInput[i]);
        }

        win.close();
    };

    canBtn.onClick = function() { win.close(); };

    win.center();
    win.show();
}


// =============================================================================
// UTILS
// =============================================================================
function getDuration(midiData) { // endOfTrackTicks non reliable
    var max = 0;
    for(var i = 0; i < midiData.tracks.length; i++) {
        if(midiData.tracks[i].endOfTrackTicks) {
            max
        }
        for(var j = 0; j < midiData.tracks[i].notes.length; j++) {
            var noteStart = midiData.tracks[i].notes[j].time;
            var noteDur =  midiData.tracks[i].notes[j].duration;
            var endTime = noteStart + noteDur;
            if(endTime > max)
                max = endTime;
        }
    }
    return max;
}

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

function getNoteName(height,en) {
    switch(height) {
        case  0: return en? 'A'  : 'La'  ;
        case  1: return en? 'A#' : 'La#' ;
        case  2: return en? 'B'  : 'Si'  ;
        case  3: return en? 'C'  : 'Do'  ;
        case  4: return en? 'C#' : 'Do#' ;
        case  5: return en? 'D'  : 'Ré'  ;
        case  6: return en? 'D#' : 'Ré#' ;
        case  7: return en? 'E'  : 'Mi'  ;
        case  8: return en? 'F'  : 'Fa'  ;
        case  9: return en? 'F#' : 'Fa#' ;
        case 10: return en? 'G'  : 'Sol' ;
        case 11: return en? 'G#' : 'Sol#';
        default: return 'X';
    }
}

function getNoteFullName(midiNote,en) {
    // A 440 = La 440 = midi 69
    midiNote -= 69;
    var mag = Math.floor(midiNote/12);
    var height = midiNote - mag*12;
    var note = getNoteName(height,en);
    var octave = String(mag + 4);
    return note + octave;
}

function getKeys(midiNote,start,duration) {
    var ep = noteEarlyPlacement;
    var dt = duration;
    var s = Math.pow( 2 , (midiNote-69)/12);

    var t0 = start;
    var t1 = t0 - ep / s;
    var t2 = t0 + dt;

    var v0 = 0;
    var v1 = -ep;
    var v2 = dt * s;

    return {
        key1: {time: t1, val: v1},
        key2: {time: t2, val: v2}
    }
}

// =============================================================================
// MAIN
// =============================================================================
askUserInput();
compositionDuration = getDuration(midiData);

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