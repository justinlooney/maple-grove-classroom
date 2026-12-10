export function placeValueCheck(){
 const title='Place the zero, then cross the decimal point';
 const method='Yesterday you expanded whole numbers. Today find the empty column, then use the same idea to the right of the decimal point.';
 const example='Make columns for thousands, hundreds, tens and ones. For 4 thousands, 0 hundreds, 3 tens and 6 ones, write 4 | 0 | 3 | 6. That gives 4,036. Leaving out the zero would make 436, which has only four hundreds. Now try 2 ones, 0 tenths and 5 hundredths: 2 | . | 0 | 5 gives 2.05.';
 const practice='Sketch ones, tenths and hundredths. Put 3, 0 and 7 in those columns and read 3.07 aloud. For extra practice, compare 3.70 and 3.07.';
 const steps=[['Work on paper',practice],['Check your work','Read your number back one column at a time, naming any empty place.']];
 return {title,board:title,intro:method,example,activity:'Place-value check',steps,
 reader:{book:'Maple Grove Fifth-Grade Arithmetic',chapter:title,pages:'2',pdf:'math-book.html?day=2',steps,plan:'Review the example · Try one together · Complete three independent checks'},
 together:{q:'Write 3 thousands, 0 hundreds, 2 tens and 4 ones as one number.',answer:'3024',hint:'Write one digit per column, including a zero for hundreds.',solution:'3 thousands = 3,000. There are no hundreds. Two tens and four ones add 24. The number is 3,024.'},
 items:[{q:'Write 6 thousands, 0 hundreds, 5 tens and 2 ones as a number.',answer:'6052',hint:'Make four columns and put zero in the hundreds column.'},
 {q:'Write 7 ones, 0 tenths and 4 hundredths as a decimal.',answer:'7.04',form:'decimal',hint:'The first place right of the decimal point is tenths. Keep its zero.'},
 {q:'A pupil wrote 7.4 for seven and four hundredths. Name the value of the 4 in each number and explain the correction.',rubric:'Describe tenths and hundredths and explain where the zero belongs.',model:'In 7.4 the 4 is four tenths. In 7.04 it is four hundredths. The zero holds the empty tenths place.'}]};
}
