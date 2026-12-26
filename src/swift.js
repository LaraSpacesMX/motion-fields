// After Effects checks every sum and product of an expression, in case it is between vectors. Code made by Function runs as it is, some sixty times faster. It only pays off where there is a lot to work out: the function has to be made every time.
// body: the expression as the inside of a function, with return. names: what it needs from After Effects, in one string.
const given = n => n === 'parent' ? 'hasParent?parent:null' : n === 'createPath' ? 'typeof createPath=="undefined"?null:createPath' : n;
export const args = names => names.split(',').map(given).join(',');
export const swift = (names, body, head = '') => head + 'new Function("' + names + '",' + JSON.stringify(body) + ')(' + args(names) + ');';
// The code inside, for the tests.
export const inside = text => [...text.matchAll(/new Function\("([\w,]*)",("(?:[^"\\]|\\.)*")\)/g)].map(m => [m[1], JSON.parse(m[2])]);
