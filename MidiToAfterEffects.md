# SAMPLEO concept description

A SAMPLEO is a sample made of a footage (video + audio)
- Melodic instruments
    - SAMPLEO are pitched via time remaping
    - One SAMPLEO comp per midi track
    - Footage must be stretched in SAMPLEO comp to become a 440Hz tone.
    - To be done once.
    - Can be modified any time (in SAMPLEO comp)
    - Early placement allows footage to be player before start for
    interesting visuel / rythmic / antcipation effects (automated)
- Percussions
    - SAMPLEO are untouched
    - One SAMPLEO comp per played "note" (drum hit) in midi track.
- One SAMPLEO layer in track comp, one for note.


# Structure

## After Effects project global structure
┌─────────────────────────────┐   ┌─┬─┐
│  STRUCTURE minimal example  ├─┼─┤ │ │
└─────────────────────────────┘   └─┴─┘

```
|   main     track           SAMPLEO           footage
|
|   song ─┬─ piano_t / . ─┬─ piano_s / #C4 ─┬─ grinding_door.mp4
|         │               ├─ piano_s / #D4 ─┤
|         │               └─ piano_s / #E4 ─┘
|         ├─ bass_t / . ──┬─ bass_s  / #C4 ─┬─ blowed_straw.mp4
|         │               ├─ bass_s  / #D4 ─┤
|         │               └─ bass_s  / #E4 ─┘
|         └─ drum_t / . ──┬─ drum_1  / . ────── sofa_hit.mp4
|                         ├─ drum_2  / . ────── saucepan_hit.mp4
|                         └─ drum_3  / . ────── broken_glass.mp3

|  compName / layerName
```

## Compositions structures

### Track composition

```
|               |-----1-----2-----3-----4-----5-----6-----|
|   layer 1     |#########################################|
|   time remap  |     k1    k2          k3    k4          |
|   layer 2     |#########################################|
|   time remap  |           k1    k2                      |
|   layer 2     |#########################################|
|   time remap  |                             k1    k2    |
|
```

### SAMPLEO composition

```
|                         0
|                 |-------|----------------------|
|   footage layer |   ###################        |
```


## Keyframes values calculation (with early placement)

### Track composition

```
|                    t1     t0           t2
|               |----|------|------------|-----------|
|   layer n     |####################################|
|   time remap  |    k1                  k2          |
|
```
- key 1 time must be placer before start time, adjusted with speed / pitch
- key 2 time is at start + duration, but value need to be adjusted regarding speed / pitch


# Naming & Structures


## Standard Song

- Song
    - Instrument Partition
        - Note
            - Pitch
            - Duration

## Midi

- Track
    - Note
        - Pitch     `int` `midi` `[0–127]`
        - Time      `int` `tick`
        - Duration  `int` `tick`


## Sampleo

- Track
    - Pitch                 `str` `Oct -2 _ C` to `Oct 8 _ G`
        - Event
            - EarlyStart    `int` `tick`
            - Start         `int` `tick`
            - Stop          `int` `tick`



# Notes / Keys / Pitch / Midi mapping

| C    C#   D    D#   E    F    F#   G    G#    A    A#   B   |    
| Do   Do#  Ré   Ré#  Mi   Fa   Fa#  Sol  Sol#  La   La#  Si  | oct
|[0]                                                          |  -2
| 12                                                          |  -1
|[24]                                                         |   0
| 36                                                          |   1
| 48                                                          |   2
| 60                                           [69]           |   3
| 72                                                          |   4
| 84                                                          |   5
| 96                                                          |   6
|108                                                          |   7
|120                                [127]                     |   8


Pitch  = midi % 12      ; C Do 0
Octave = midi / 12 - 2


# Time

Midi
- ppq   =  pulse / quarter note
- bpm   =  beat  / min

beat  =  quarter note
tick  =  pulse

Sampleo
- calculations
    - tpb   =  ticks / beat     (= ppq)
- other
    - bpm   =  beat  / min
    - tps   =  ticks / sec      = tpb * bps


Sampleo old
- bpm   =  beat  / min
- bps   =  beat / sec       = bpm / 60
- tpb   =  ticks / beat     (= ppq)
- tps   =  ticks / sec      = tpb * bps
