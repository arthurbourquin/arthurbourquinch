# ANNEX 1 D-Cinema Subtitle Document example (Informative)

https://pub.smpte.org/doc/st428-7/20140211-pub/

https://files.isdcf.com/papers/ISDCF-Doc-16_EmptyTimedText_draft/ISDCF-Doc-16_428-7-Minimal%20Empty%20Document%20Requirements_20201022_draft.pdf

# xml pour PNGs

```xml
<?xml version="1.0" encoding="UTF-8"?>
<SubtitleReel xmlns="http://www.smpte-ra.org/schemas/428-7/2014/DCST">
    <Id>urn:uuid:1d4fc9bb-beda-4385-bde1-49b15606e723</Id>
    <ContentTitleText>MyTitle</ContentTitleText>
    <IssueDate>2020-11-03T11:07:39-00:00</IssueDate>
    <ReelNumber>1</ReelNumber>
    <Language>en</Language>
    <EditRate>24 1</EditRate>
    <TimeCodeRate>24</TimeCodeRate>
    <StartTime>00:00:00:00</StartTime>
    <DisplayType>MainSubtitle</DisplayType>
    <SubtitleList>
        <Font>
            <Subtitle TimeIn="00:00:04:00" TimeOut="00:00:04:15">
                <Image>spot_00001.png</Image>
            </Subtitle>
            <Subtitle TimeIn="00:00:14:00" TimeOut="00:00:14:15">
                <Image>spot_00002.png</Image>
            </Subtitle>
            <Subtitle TimeIn="00:00:24:00" TimeOut="00:00:24:15">
                <Image>spot_00002.png</Image>
            </Subtitle>
        </Font>
    </SubtitleList>
</SubtitleReel>
```

## note

normalement 
<Image>>urn:uuid:0392ad89-30a2-471c-b289-c210ab8b371e</Image>
(avec fichier pkl qui fait le mappage uuid -> png ?)
mais 
<Image>spot_00002.png</Image> 
est toléré
