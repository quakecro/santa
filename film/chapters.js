// The film after Nashville, oldest first. One entry per batch of new sightings; see README.md for the scene types.
// This one tells everything from Vernon to the chimney as one story, with the gift passed from scene to scene.
const CHAPTERS=[
{time:'2026-12-29T13:23',scenes:[
 {type:'map',dur:4,from:{name:'Nashville',lon:-86.78,lat:36.16},to:{name:'Vernon',lon:-118.23,lat:34},caption:'Rudolph followed the sunset for days.',bubble:{text:'Follow that sunset!',until:2.8}},
 {type:'stop',dur:3.4,cues:[[1.4,'hit'],[1.45,'boing'],[1.75,'pop'],[.3,'whoosh']]},
 {type:'hush',dur:4.3,cues:[[0,'hush:1.8'],[1.75,'honk'],[1.85,'hit'],[2.1,'tick'],[2.25,'tick'],[2.4,'tick'],[2.55,'tick'],[2.75,'tick'],[3.45,'whoosh']]},
 {type:'coaster',dur:4.9,cues:[[.2,'rattle'],[1.15,'pop'],[1.4,'whoosh'],[2.5,'whoosh'],[3.95,'hit'],[4.05,'boing']]},
 {type:'beep',dur:4.6,cues:[[.5,'hit'],[1.5,'beep'],[2.15,'pop'],[2.55,'nope'],[3.3,'nope'],[3.7,'pop'],[4.15,'nope']]},
 {type:'count',dur:4.7,cues:[...[0,1,2,3,4,5,6,7].map(j=>[.55+j*.24,'tick']),[2.6,'pop'],[3.5,'boing']]},
 {type:'poster',dur:4.3,cues:[[.2,'sad'],[1.55,'whoosh'],[2.15,'chew'],[3.2,'pop']]},
 {type:'stamps',dur:4.8,cues:[[.2,'chew'],[1.5,'chew'],[3.05,'burp'],[3.4,'hit'],[3.5,'chime']]},
 {type:'miss',dur:4.9,cues:[[.2,'whoosh'],[1.75,'pop'],[2.8,'beep'],[3.3,'beep'],[3.8,'beep'],[3,'pop']]},
 {type:'drop',dur:4,cues:[[.55,'hit'],[.6,'boing'],[.85,'pop'],[1.95,'hit'],[1.97,'poof'],[2.7,'pop']]},
 {type:'hearth',dur:6.4,cues:[[.5,'hit'],[.52,'poof'],[1.15,'whoosh'],[2.05,'boing'],[2.3,'chime'],[3.4,'chew']]},
 {type:'bye',dur:5.6,cues:[[.2,'whoosh'],[.5,'chime'],[2.2,'pop'],[2.3,'honk']]}
]}
];
