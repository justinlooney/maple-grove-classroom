const rows=[-2.66,-1.27,.08,1.4];
const columns=[-2.65,-.89,1.26,3.13];
export const desks=rows.flatMap((z,row)=>columns.map((x,col)=>({
 x:x+(col===2?0:.09*(row%2)),
 z:z+(col===2?0:.055*(col%2))
})));
