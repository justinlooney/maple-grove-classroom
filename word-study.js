// Each week moves from a modeled word to an unfamiliar word using the same pattern.
const weeks = [
 ['un + pack','reverse an action','unfold','reverse a fold'],['re + paint','paint again','recheck','check again'],
 ['dis + agree','hold a different view','disconnect','break a connection'],['pre + view','see beforehand','preheat','heat beforehand'],
 ['mis + print','print incorrectly','misread','read incorrectly'],['help + less','without help','harmless','causing no harm'],
 ['care + ful','full of care','hopeful','full of hope'],['teach + er','a person who teaches','builder','a person who builds'],
 ['quick + ly','in a quick way','silently','in a silent way'],['kind + ness','the quality of being kind','fairness','the quality of being fair'],
 ['en + joy + ment','the feeling of enjoying something','employment','the state of being employed'],['read + able','possible to read','washable','possible to wash'],
 ['un + predict + able','hard to predict','unbreakable','unable to be broken'],['re + use + able','able to be used again (reusable drops the final e)','refillable','able to be filled again'],
 ['act + ion','the process of acting','collection','the act of collecting or the things collected'],['in + spect','look into','inspectors','people who examine something'],
 ['trans + port','carry across','transplant','move a plant to another place'],['sub + merge','go beneath the surface','subsoil','soil beneath the surface'],
 ['inter + act','act on one another','interconnect','connect with each other'],['bi + cycle','a vehicle with two wheels','bilingual','able to use two languages'],
 ['tri + angle','a shape with three angles','tripod','a stand with three feet'],['auto + pilot','a system that controls a vehicle automatically','autobiography','a person’s account of their own life'],
 ['tele + scope','an instrument for seeing far away','telephone','a device for transmitting sound over a distance'],['micro + scope','an instrument for seeing very small things','microorganism','an organism too small to see unaided'],
 ['geo + logy','the study of Earth','geothermal','relating to heat within Earth'],['bio + logy','the study of life','biosphere','the parts of Earth where life exists'],
 ['hydro + power','power from water','hydroelectric','producing electricity using moving water'],['photo + graph','an image made using light','photography','making images with light'],
 ['port + able','able to be carried','exporter','a person or business that sends goods out of a country'],['struct + ure','the way something is built','reconstruct','build again'],
 ['predict + ion','a statement about what may happen','predicted','said beforehand'],['dis + appear + ance','the act of passing out of sight','reappearance','the act of appearing again'],
 ['move + ment','the act of moving','improvement','the act or result of improving'],['equal + ity','the state of being equal','similarity','the quality of being similar'],
 ['un + comfort + able','causing discomfort','unreasonable','difficult to justify with reason'],['re + consider + ation','thinking about something again','reorganization','the act of organizing again']
];
const transferSentences = [
 'Unfold the map before tracing the path.', 'Please recheck the sum before we hand it in.', 'We disconnect the wires before storing our model.',
 'Preheat the oven before baking the rolls.', 'I misread the last digit on the ruler.', 'The harmless moth rested on a leaf.',
 'We felt hopeful when the clouds cleared.', 'The builder measured the board twice.', 'The class read silently for ten minutes.',
 'The referee explained how the rule promoted fairness.', 'Her summer employment began in June.', 'The washable cover dried in the sun.',
 'We tested the claim that the cup was unbreakable.', 'A refillable bottle sat beside the fountain.', 'She labeled each stone in her collection.',
 'The inspectors examined the bridge together.', 'We will transplant the seedlings tomorrow.', 'Beneath the topsoil we found reddish subsoil.',
 'The paths interconnect at the pond.', 'Our bilingual guide greeted us in two languages.', 'The camera stood on a tripod.',
 'Her autobiography begins on a farm.', 'The telephone rang in the empty office.', 'A microorganism can be too small to see without help.',
 'The station uses geothermal heat.', 'A pond and its living things are part of the biosphere.', 'Moving water powers a hydroelectric station.',
 'Early photography required long exposures.', 'An exporter sent the fruit overseas.', 'The class will reconstruct the model bridge.',
 'We predicted a longer shadow at sunset.', 'The bird’s reappearance surprised the group.', 'The second draft showed improvement.',
 'Name one similarity between the two prints.', 'It seemed unreasonable to expect snow in summer.', 'The reorganization moved the maps beside the atlases.'
];
export function wordStudy(week, weekday) {
 const [parts, meaning, transfer, definition] = weeks[week];
 const word = parts.replaceAll(' + ', '').replace('reuseable','reusable');
 const stages = [
  'Point to each part in “'+parts+'.” Say the parts slowly, then blend them: '+word+'. It means '+meaning+'.',
  'Read “'+word+'” aloud. Tap once for each spoken syllable, then blend the syllables back together. For example, predict has two beats (pre / dict); prediction has three (pre / dic / tion). Find the base or root of today’s word. Explain how a prefix or ending changes what it means.',
  'Read the new word “'+transfer+'” aloud. Cover the example and use its parts to predict the meaning. Write a sentence using it.',
  'Use dictation with “'+transfer+'.” Ask a partner to say the word, or read it once and cover it. Spell it from memory, uncover it, then correct one part if needed.',
  'Read this sentence aloud: “'+transferSentences[week]+'” Note a difficult part, any self-correction and what helped.'
 ];
 return {step:['Word study · '+word,stages[weekday]],item:{q:'Word study: '+stages[weekday]+' Record what you tried.',rubric:'Read or spell the word, identify a meaningful part and use the word accurately.',model:parts+' → '+word+' means '+meaning+'. The transfer word '+transfer+' means '+definition+'.'}};
}
