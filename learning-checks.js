const windows=[1,90,180];
const prompts={
 reading:[
  ['The creek','Mia set a twig at the water’s edge. After lunch the twig stood in dry sand. She moved her chair closer to the creek.','What probably changed? Read the passage aloud once, then explain what two details support your idea.','The water level probably fell. The twig remained on dry sand and Mia moved closer to the water.'],
  ['The greenhouse','Before recess the label on the flowerpot faced the door. After recess it faced the wall. A damp ring marked the table beside the pot.','What probably moved? Read aloud and give two details that support your inference.','The flowerpot probably turned and moved. The label changed direction and a damp circle marked its original position.'],
  ['The delivery','Nora left the heavy crate on the porch. At noon the porch was bare. A muddy wheel track ran from the step to the shed.','Read aloud. Infer how the crate may have traveled. Which two details support the inference, and what remains uncertain?','The crate may have been moved on something wheeled. It vanished from the porch and a track led toward the shed. The record does not identify the person or prove the crate is in the shed.']
 ],
 math:[
  ['Place value and reasoning','A display shows 3206 steps. A second walker takes 90 more.','Give the value of the 2, calculate the second total and explain a check.','The 2 is 200. The total is 3,296. Subtracting 90 gives 3,206.'],
  ['Fractional distance','A walker travels 1/2 mile, rests, then walks 3/4 mile.','Find the total, explain how you used a common unit and check that your answer is reasonable.','Two fourths plus three fourths equals five fourths, or 1¼ miles. It must exceed one mile since the second part exceeds a half.'],
  ['Decimal measurement','Six lengths of ribbon each measure 0.45 meter.','Estimate, find the total, then explain how the estimate helps you check.','Six halves would be 3 meters. Six times 45 hundredths is 270 hundredths or 2.70 meters, just under the estimate.']
 ]
};
export function learningCheck(day,side){
 const i=windows.indexOf(day);
 if(i<0||!prompts[side])return null;
 const [title,record,task,model]=prompts[side][i];
 return {title:['Beginning','Middle','End'][i]+' of year · '+title,record,task,model};
}
